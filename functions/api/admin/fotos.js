import { json, methodNotAllowed } from "../../../lib/http.js";
import { savePhoto } from "../../../lib/store.js";

const maxBytes = 3_000_000;

/** Recebe a foto que o painel já reduziu e converteu para JPEG. */
export async function onRequestPost({ request, env }) {
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > maxBytes) return json({ error: "A foto passou de 3 MB." }, 413);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "O arquivo não é uma foto JPEG." }, 415);
  return json({ url: await savePhoto(env, bytes) });
}

export const onRequest = () => methodNotAllowed("POST");
