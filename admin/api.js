export class SessionEnded extends Error {}

export async function api(path, { method = "GET", json, body } = {}) {
  const response = await fetch(`/api/${path}`, {
    method,
    body: json ? JSON.stringify(json) : body,
    headers: json ? { "content-type": "application/json" } : {},
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== "login") throw new SessionEnded("Sua sessão acabou. Entre de novo.");
  if (!response.ok) throw new Error(data.error ?? "Não deu certo agora. Tente de novo em instantes.");
  return data;
}
