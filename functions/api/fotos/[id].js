import { readPhoto } from "../../../lib/store.js";

export async function onRequestGet({ env, params }) {
  const photo = await readPhoto(env, params.id);
  if (!photo) return new Response("Foto não encontrada.", { status: 404 });
  return new Response(photo, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
