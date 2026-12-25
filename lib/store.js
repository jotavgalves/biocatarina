/** Leitura e escrita do conteúdo no KV. */
const contentKey = "site-config";
const photoPrefix = "foto:";

export async function readContent(env) {
  const raw = await env.BIO_CONFIG?.get(contentKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveContent(env, content) {
  const updatedAt = new Date().toISOString();
  await env.BIO_CONFIG.put(contentKey, JSON.stringify(content), { metadata: { updatedAt } });
  return updatedAt;
}

export async function savePhoto(env, bytes) {
  const id = crypto.randomUUID();
  await env.BIO_CONFIG.put(`${photoPrefix}${id}`, bytes);
  return `/api/fotos/${id}`;
}

export const readPhoto = (env, id) => env.BIO_CONFIG.get(`${photoPrefix}${id}`, "arrayBuffer");
