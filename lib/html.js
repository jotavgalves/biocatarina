const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };

export const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);

/** Só http, https, tel, mailto e caminhos do próprio site viram link. */
export function safeUrl(value) {
  const url = String(value ?? "").trim();
  return /^(https?:|tel:|mailto:|\/(?!\/)|#)/i.test(url) ? escapeHtml(url) : "";
}
