// Small persistence helpers shared by the local backend.
// Everything lives in the browser's localStorage, namespaced per app.

export function createStorage(namespace) {
  const prefix = `${namespace}:`;

  const read = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(prefix + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  const write = (key, value) => {
    try {
      window.localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch (error) {
      if (error?.name === "QuotaExceededError") {
        throw new Error(
          "O armazenamento local do navegador está cheio. Apague dados antigos em Configurações ou limpe o armazenamento do site."
        );
      }
      throw error;
    }
  };

  const remove = (key) => window.localStorage.removeItem(prefix + key);

  const keys = () =>
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length));

  return { read, write, remove, keys, prefix };
}

export function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.slice(0, 24);
}

export function nowIso() {
  return new Date().toISOString();
}

export function clone(value) {
  if (value === undefined) return undefined;
  return typeof structuredClone === "function"
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

// Tiny pub/sub used for entity subscriptions and chat updates.
export function createEventBus() {
  const listeners = new Map();
  return {
    on(channel, callback) {
      if (!listeners.has(channel)) listeners.set(channel, new Set());
      listeners.get(channel).add(callback);
      return () => listeners.get(channel)?.delete(callback);
    },
    emit(channel, payload) {
      const set = listeners.get(channel);
      if (!set) return;
      for (const callback of [...set]) {
        try {
          callback(payload);
        } catch (error) {
          console.error(`[local-backend] listener for "${channel}" failed`, error);
        }
      }
    },
  };
}

export class BackendError extends Error {
  constructor(message, status = 400, data = undefined) {
    super(message);
    this.name = "BackendError";
    this.status = status;
    this.response = { status, data: data ?? { message } };
    this.data = data;
  }
}
