import { json, methodNotAllowed, readJson } from "../../lib/http.js";
import { newSessionCookie, samePassword } from "../../lib/session.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Falta configurar ADMIN_PASSWORD no Cloudflare." }, 503);
  const password = String((await readJson(request))?.password ?? "");
  if (!password || !(await samePassword(password, env.ADMIN_PASSWORD))) return json({ error: "Senha incorreta." }, 401);
  return json({ ok: true }, 200, { "set-cookie": await newSessionCookie(env.ADMIN_PASSWORD) });
}

export const onRequest = () => methodNotAllowed("POST");
