import { createLocalBackend } from "./local";

// Entity schemas live in ./schemas, one JSON Schema file per collection.
const schemaModules = import.meta.glob("./schemas/*.json", { eager: true, import: "default" });
const schemas = Object.fromEntries(
  Object.entries(schemaModules)
    .map(([path, schema]) => [path.split("/").pop().replace(".json", ""), schema])
    .filter(([name]) => name !== "User")
);

export const backend = createLocalBackend({
  namespace: "inclusor-planner",
  schemas,
});

export default backend;
