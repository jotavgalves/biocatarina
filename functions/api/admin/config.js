import { currentContent } from "../../../lib/content.js";
import { json, methodNotAllowed, readJson } from "../../../lib/http.js";
import { readContent, saveContent } from "../../../lib/store.js";

const maxBytes = 200_000;
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

function problemWith(content) {
  if (!isObject(content) || content.version !== 2) return "O painel aberto é de uma versão antiga. Atualize a página.";
  if (!["site", "featured", "treatments", "marketing"].every((key) => isObject(content[key]))) return "Faltou uma parte do conteúdo.";
  if (!Array.isArray(content.links) || !Array.isArray(content.treatments.items)) return "Faltou uma lista do conteúdo.";
  return "";
}

export async function onRequestGet({ env }) {
  const saved = await readContent(env);
  return json({ config: currentContent(saved) });
}

export async function onRequestPut({ request, env }) {
  const content = (await readJson(request))?.config;
  const problem = problemWith(content);
  if (problem) return json({ error: problem }, 400);
  if (JSON.stringify(content).length > maxBytes) return json({ error: "O conteúdo passou do tamanho máximo." }, 413);
  return json({ ok: true, updatedAt: await saveContent(env, content) });
}

export const onRequest = () => methodNotAllowed("GET, PUT");
