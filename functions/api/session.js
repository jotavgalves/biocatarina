import { json, methodNotAllowed } from "../../lib/http.js";
import { hasSession } from "../../lib/session.js";

export async function onRequestGet({ request, env }) {
  return json({ authenticated: await hasSession(request, env.ADMIN_PASSWORD) });
}

export const onRequest = () => methodNotAllowed("GET");
