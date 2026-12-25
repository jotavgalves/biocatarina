/** Sessão do painel: um cookie assinado com a senha, válido por 12 horas. */
const encoder = new TextEncoder();
const cookieName = "cq_admin";
const maxAge = 12 * 60 * 60;

const importKey = (secret, usage) => crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage]);

function toBase64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

const cookie = (value, age) => `${cookieName}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

export const endedSessionCookie = () => cookie("", 0);

export async function newSessionCookie(secret) {
  const payload = toBase64Url(encoder.encode(JSON.stringify({ exp: Date.now() + maxAge * 1000, v: 1 })));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await importKey(secret, "sign"), encoder.encode(payload)));
  return cookie(`${payload}.${toBase64Url(signature)}`, maxAge);
}

export async function hasSession(request, secret) {
  const part = (request.headers.get("cookie") ?? "").split(/;\s*/).find((item) => item.startsWith(`${cookieName}=`));
  const [payload, signature] = (part?.slice(cookieName.length + 1) ?? "").split(".");
  if (!secret || !payload || !signature) return false;
  try {
    const valid = await crypto.subtle.verify("HMAC", await importKey(secret, "verify"), fromBase64Url(signature), encoder.encode(payload));
    const data = valid && JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return data?.v === 1 && Number(data.exp) > Date.now();
  } catch {
    return false;
  }
}

/** Compara os resumos, para o tempo de resposta não revelar quanto da senha está certa. */
export async function samePassword(given, expected) {
  const [a, b] = await Promise.all([given, expected].map(async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)))));
  return a.reduce((difference, byte, index) => difference | (byte ^ b[index]), 0) === 0;
}
