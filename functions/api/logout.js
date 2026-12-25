import { json, methodNotAllowed } from "../../lib/http.js";
import { endedSessionCookie } from "../../lib/session.js";

export const onRequestPost = () => json({ ok: true }, 200, { "set-cookie": endedSessionCookie() });

export const onRequest = () => methodNotAllowed("POST");
