import { createStorage, createEventBus, BackendError } from "./store";
import { createEntity } from "./entities";
import { createAuth } from "./auth";
import { invokeLLM, uploadFile, sendEmail, callModel } from "./ai";

/**
 * Builds the app's data layer: entities, auth, AI integrations, server-side
 * style functions and chat agents, all running locally in the browser.
 *
 * @param {object} options
 * @param {string} options.namespace   localStorage namespace for this app
 * @param {Record<string, object>} options.schemas  entity JSON schemas
 * @param {Record<string, Function>} [options.functions]  named async functions
 * @param {Function} [options.createAgents]  factory returning the agents API
 * @param {Function} [options.seed]  runs once per device to load initial data
 */
export function createLocalBackend({ namespace, schemas, functions = {}, createAgents, seed }) {
  const storage = createStorage(namespace);
  const bus = createEventBus();
  const auth = createAuth({ storage, bus });

  const entities = {};
  for (const [name, schema] of Object.entries(schemas)) {
    entities[name] = createEntity({ name, schema, storage, bus, getCurrentUser: auth.currentUser });
  }

  const backend = {
    entities,
    auth,
    integrations: {
      Core: {
        InvokeLLM: invokeLLM,
        UploadFile: uploadFile,
        SendEmail: sendEmail,
      },
    },
    functions: {
      async invoke(name, payload = {}) {
        const fn = functions[name];
        if (!fn) throw new BackendError(`Função "${name}" não existe.`, 404);
        const user = auth.currentUser();
        const data = await fn(payload, { entities, user, auth, invokeLLM, callModel });
        return { data, status: 200 };
      },
    },
    ai: { callModel, invokeLLM },
  };

  if (createAgents) {
    backend.agents = createAgents({ storage, bus, entities, auth, schemas, callModel });
  }

  if (seed) {
    const seedKey = "meta:seeded";
    const version = seed.version || 1;
    if (storage.read(seedKey, 0) < version) {
      Promise.resolve(seed.run({ entities }))
        .then(() => storage.write(seedKey, version))
        .catch((error) => console.error("[local-backend] seed failed", error));
    }
  }

  return backend;
}
