import { json } from "../../../lib/http.js";
import { hasSession } from "../../../lib/session.js";

export async function onRequest({ request, env, next }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Falta configurar ADMIN_PASSWORD no Cloudflare." }, 503);
  if (!env.BIO_CONFIG) return json({ error: "Falta ligar o KV BIO_CONFIG no Cloudflare." }, 503);
  if (!(await hasSession(request, env.ADMIN_PASSWORD))) return json({ error: "Entre de novo no painel." }, 401);
  return next();
}
