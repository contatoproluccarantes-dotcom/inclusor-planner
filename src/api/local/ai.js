import { BackendError } from "./store";

// Talks to the small proxy in /server (mounted on the Vite dev and preview
// servers), which holds the Anthropic API key so it never reaches the browser.

const ENDPOINT = "/api/ai/messages";

export async function callModel(body) {
  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new BackendError("Não foi possível conectar ao servidor local de IA.", 503);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new BackendError(data?.error?.message || "A IA não respondeu. Tente novamente.", response.status, data);
  }
  return data;
}

// --- files -------------------------------------------------------------

async function urlToContentBlock(url) {
  let mediaType;
  let base64;
  if (url.startsWith("data:")) {
    const match = url.match(/^data:([^;,]+)(;base64)?,(.*)$/s);
    if (!match) return null;
    mediaType = match[1];
    base64 = match[2] ? match[3] : btoa(decodeURIComponent(match[3]));
  } else {
    const blob = await fetch(url).then((r) => r.blob());
    mediaType = blob.type || "application/octet-stream";
    base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  if (mediaType.startsWith("image/")) {
    return { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } };
  }
  if (mediaType === "application/pdf") {
    return { type: "document", source: { type: "base64", media_type: mediaType, data: base64 } };
  }
  return null;
}

// --- structured output -------------------------------------------------

function toToolSchema(schema) {
  if (schema && schema.type === "object") return { schema, wrapped: false };
  return {
    schema: { type: "object", properties: { result: schema || {} }, required: ["result"] },
    wrapped: true,
  };
}

/**
 * Same contract the app's pages already use:
 *   InvokeLLM({ prompt, response_json_schema?, file_urls? })
 * Returns a parsed object when a schema is given, otherwise a string.
 */
export async function invokeLLM({ prompt, response_json_schema, file_urls = [], max_tokens } = {}) {
  const content = [];
  for (const url of file_urls || []) {
    const block = await urlToContentBlock(url);
    if (block) content.push(block);
  }
  content.push({ type: "text", text: String(prompt ?? "") });

  const body = {
    max_tokens: max_tokens || 4096,
    messages: [{ role: "user", content }],
  };

  if (response_json_schema) {
    const { schema, wrapped } = toToolSchema(response_json_schema);
    body.tools = [{
      name: "respond",
      description: "Return the final answer using exactly this structure.",
      input_schema: schema,
    }];
    body.tool_choice = { type: "tool", name: "respond" };
    const data = await callModel(body);
    const toolUse = (data.content || []).find((b) => b.type === "tool_use");
    if (!toolUse) throw new BackendError("A IA não retornou uma resposta estruturada.", 502);
    return wrapped ? toolUse.input?.result : toolUse.input;
  }

  const data = await callModel(body);
  return (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}

// --- uploads -------------------------------------------------------------

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function shrinkImage(file, maxSide = 1600, quality = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Images are resized and kept as data URLs so they survive a reload;
// other files become data URLs when small, object URLs otherwise.
export async function uploadFile({ file } = {}) {
  if (!file) throw new BackendError("Nenhum arquivo enviado.", 400);
  if (file.type?.startsWith("image/") && file.type !== "image/gif" && file.type !== "image/svg+xml") {
    return { file_url: await shrinkImage(file) };
  }
  if (file.size <= 3 * 1024 * 1024) return { file_url: await readAsDataUrl(file) };
  return { file_url: URL.createObjectURL(file) };
}

// The local edition has no mail server; messages are only logged.
export async function sendEmail({ to, subject } = {}) {
  console.info(`[local-backend] E-mail não enviado (versão local): "${subject}" para ${to}`);
  return { success: true, sent: false };
}
