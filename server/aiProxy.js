// Vite plugin that exposes POST /api/ai/messages on the dev and preview
// servers and forwards it to the Anthropic Messages API.
// The API key stays on the server side (read from .env / .env.local).

import { loadEnv } from "vite";

const DEFAULT_BASE_URL = "https://api.anthropic.com";
const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_BODY_BYTES = 20 * 1024 * 1024;

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function createHandler(env) {
  return async (req, res, next) => {
    if (req.url !== "/api/ai/messages") return next();
    if (req.method !== "POST") return send(res, 405, { error: { message: "Method not allowed" } });

    const apiKey = env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return send(res, 500, {
        error: {
          message:
            "A IA não está configurada. Crie um arquivo .env.local com ANTHROPIC_API_KEY=sua_chave e reinicie o servidor.",
        },
      });
    }

    try {
      const body = await readJson(req);
      const payload = {
        model: env.ANTHROPIC_MODEL || DEFAULT_MODEL,
        max_tokens: Math.min(Number(body.max_tokens) || 4096, 16000),
        messages: body.messages || [],
      };
      if (body.system) payload.system = body.system;
      if (body.tools) payload.tools = body.tools;
      if (body.tool_choice) payload.tool_choice = body.tool_choice;
      if (body.temperature !== undefined) payload.temperature = body.temperature;

      const baseUrl = (env.ANTHROPIC_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, "");
      const upstream = await fetch(`${baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(payload),
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return send(res, upstream.status, {
          error: { message: data?.error?.message || `Erro da API (${upstream.status})` },
        });
      }
      return send(res, 200, data);
    } catch (error) {
      return send(res, error.status || 500, { error: { message: error.message || "Erro interno" } });
    }
  };
}

export default function aiProxy() {
  let env = {};
  return {
    name: "inclusor-ai-proxy",
    configResolved(config) {
      env = { ...loadEnv(config.mode, config.envDir || process.cwd(), ""), ...process.env };
    },
    configureServer(server) {
      server.middlewares.use(createHandler(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createHandler(env));
    },
  };
}
