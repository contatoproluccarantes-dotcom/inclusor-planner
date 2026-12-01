import { BackendError, clone, createId, nowIso } from "./store";

// Document store for one entity type, persisted in localStorage.
// API: list, filter, get, create, bulkCreate, update, updateMany,
// delete, deleteMany, subscribe, schema.

const OPERATORS = {
  $eq: (value, expected) => equals(value, expected),
  $ne: (value, expected) => !equals(value, expected),
  $in: (value, expected) => Array.isArray(expected) && expected.some((e) => equals(value, e)),
  $nin: (value, expected) => Array.isArray(expected) && !expected.some((e) => equals(value, e)),
  $gt: (value, expected) => value != null && value > expected,
  $gte: (value, expected) => value != null && value >= expected,
  $lt: (value, expected) => value != null && value < expected,
  $lte: (value, expected) => value != null && value <= expected,
  $exists: (value, expected) => (expected ? value !== undefined && value !== null : value === undefined || value === null),
  $regex: (value, expected) => typeof value === "string" && new RegExp(expected, "i").test(value),
};

function equals(value, expected) {
  if (Array.isArray(value) && !Array.isArray(expected)) return value.some((v) => equals(v, expected));
  if (value === expected) return true;
  if (value == null || expected == null) return false;
  if (typeof value === "object" || typeof expected === "object") {
    return JSON.stringify(value) === JSON.stringify(expected);
  }
  return String(value) === String(expected);
}

function getPath(record, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), record);
}

export function matches(record, query = {}) {
  if (!query || typeof query !== "object") return true;
  return Object.entries(query).every(([field, condition]) => {
    if (field === "$or" && Array.isArray(condition)) return condition.some((q) => matches(record, q));
    if (field === "$and" && Array.isArray(condition)) return condition.every((q) => matches(record, q));
    const value = getPath(record, field);
    const isOperatorObject =
      condition && typeof condition === "object" && !Array.isArray(condition) &&
      Object.keys(condition).length > 0 && Object.keys(condition).every((k) => k.startsWith("$"));
    if (isOperatorObject) {
      return Object.entries(condition).every(([op, expected]) => {
        const fn = OPERATORS[op];
        return fn ? fn(value, expected) : true;
      });
    }
    return equals(value, condition);
  });
}

function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const da = Date.parse(a);
  const db = Date.parse(b);
  if (typeof a === "string" && typeof b === "string" && !Number.isNaN(da) && !Number.isNaN(db) && /\d{4}-\d{2}-\d{2}/.test(a)) {
    return da - db;
  }
  return String(a).localeCompare(String(b), "pt-BR", { numeric: true });
}

export function sortRecords(records, sort) {
  if (!sort) return records;
  const fields = String(sort).split(",").map((s) => s.trim()).filter(Boolean);
  return [...records].sort((x, y) => {
    for (const raw of fields) {
      const desc = raw.startsWith("-");
      const field = desc ? raw.slice(1) : raw.replace(/^\+/, "");
      const result = compareValues(getPath(x, field), getPath(y, field));
      if (result !== 0) return desc ? -result : result;
    }
    return 0;
  });
}

function applyDefaults(schema, data) {
  const out = { ...data };
  const properties = schema?.properties || {};
  for (const [key, def] of Object.entries(properties)) {
    if (out[key] === undefined && def && Object.prototype.hasOwnProperty.call(def, "default")) {
      out[key] = clone(def.default);
    }
  }
  return out;
}

function applyUpdate(record, changes) {
  if (changes && typeof changes === "object" && changes.$set) {
    return { ...record, ...changes.$set };
  }
  return { ...record, ...changes };
}

export function createEntity({ name, schema, storage, bus, getCurrentUser }) {
  const key = `db:${name}`;
  const channel = `entity:${name}`;

  // Honors per-user read rules declared in the schema ("rls.read").
  const ownerOnly = Boolean(schema?.rls?.read?.created_by_id);
  const readAll = () => storage.read(key, []);
  const readVisible = () => {
    const rows = readAll();
    if (!ownerOnly) return rows;
    const user = getCurrentUser();
    return rows.filter((r) => r.created_by_id === user?.id);
  };
  const writeAll = (rows) => storage.write(key, rows);
  const emit = (type, data) => bus.emit(channel, { type, id: data.id, data: clone(data) });

  const page = (rows, sort, limit, skip) => {
    let result = sortRecords(rows, sort);
    if (skip) result = result.slice(Number(skip));
    if (limit) result = result.slice(0, Number(limit));
    return clone(result);
  };

  const stamp = (data) => {
    const user = getCurrentUser();
    const now = nowIso();
    const record = applyDefaults(schema, clone(data) || {});
    return {
      ...record,
      id: record.id || createId(),
      created_date: record.created_date || now,
      updated_date: now,
      created_by_id: record.created_by_id || user?.id || null,
      created_by: record.created_by || user?.email || null,
    };
  };

  return {
    name,

    async schema() {
      return clone(schema);
    },

    async list(sort, limit, skip) {
      return page(readVisible(), sort, limit, skip);
    },

    async filter(query, sort, limit, skip) {
      return page(readVisible().filter((r) => matches(r, query)), sort, limit, skip);
    },

    async get(id) {
      const record = readVisible().find((r) => r.id === id);
      if (!record) throw new BackendError(`${name} não encontrado`, 404);
      return clone(record);
    },

    async create(data) {
      const record = stamp(data);
      writeAll([...readAll(), record]);
      emit("create", record);
      return clone(record);
    },

    async bulkCreate(items = []) {
      const records = items.map(stamp);
      writeAll([...readAll(), ...records]);
      records.forEach((r) => emit("create", r));
      return clone(records);
    },

    async update(id, changes) {
      const rows = readAll();
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) throw new BackendError(`${name} não encontrado`, 404);
      const updated = { ...applyUpdate(rows[index], changes), id, updated_date: nowIso() };
      rows[index] = updated;
      writeAll(rows);
      emit("update", updated);
      return clone(updated);
    },

    async updateMany(query, changes) {
      const rows = readAll();
      const touched = [];
      const next = rows.map((r) => {
        if (!matches(r, query)) return r;
        const updated = { ...applyUpdate(r, changes), id: r.id, updated_date: nowIso() };
        touched.push(updated);
        return updated;
      });
      writeAll(next);
      touched.forEach((r) => emit("update", r));
      return { updated: touched.length };
    },

    async delete(id) {
      const rows = readAll();
      const record = rows.find((r) => r.id === id);
      if (!record) return { deleted: 0 };
      writeAll(rows.filter((r) => r.id !== id));
      emit("delete", record);
      return { deleted: 1 };
    },

    async deleteMany(query) {
      const rows = readAll();
      const removed = rows.filter((r) => matches(r, query));
      writeAll(rows.filter((r) => !matches(r, query)));
      removed.forEach((r) => emit("delete", r));
      return { deleted: removed.length };
    },

    subscribe(callback) {
      return bus.on(channel, callback);
    },
  };
}
