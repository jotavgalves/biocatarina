import { escapeHtml, safeUrl } from "../lib/html.js";

/** Cada campo guarda em `data-path` o lugar dele no conteúdo, como "site.name" ou "links.0.url". */
export function readPath(content, path) {
  return path.split(".").reduce((part, key) => part?.[key], content);
}

export function writePath(content, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  readPath(content, keys.join("."))[last] = value;
}

const id = (path) => `campo-${path.replace(/\./g, "-")}`;
const note = (help) => (help ? `<small>${escapeHtml(help)}</small>` : "");

export function textField(content, path, label, { help, lines, half, type = "text" } = {}) {
  const value = escapeHtml(readPath(content, path));
  const control = lines
    ? `<textarea id="${id(path)}" data-path="${path}" rows="${lines}">${value}</textarea>`
    : `<input id="${id(path)}" data-path="${path}" type="${type}" value="${value}">`;
  return `<div class="field${half ? " field-half" : ""}"><label for="${id(path)}">${escapeHtml(label)}</label>${control}${note(help)}</div>`;
}

export function checkField(content, path, label) {
  return `<label class="check"><input type="checkbox" data-path="${path}"${readPath(content, path) ? " checked" : ""}>${escapeHtml(label)}</label>`;
}

/** `width` e `height` são o tamanho em que a foto é guardada, cortada pelo centro. */
export function photoField(content, path, label, { width, height, help } = {}) {
  const image = safeUrl(readPath(content, path));
  return `
    <div class="field photo-field">
      <span class="label">${escapeHtml(label)}</span>
      ${image ? `<img src="${image}" alt="">` : ""}
      <div><label class="button file">${image ? "Trocar foto" : "Escolher foto"}<input type="file" accept="image/*" data-photo="${path}" data-width="${width}" data-height="${height}"></label>${note(help)}</div>
    </div>`;
}

export function group(title, fields) {
  return `<fieldset><legend>${escapeHtml(title)}</legend><div class="fields">${fields}</div></fieldset>`;
}

/** Lista com ordem, exclusão e botão de incluir. */
export function listField(content, path, noun, renderItem) {
  const items = readPath(content, path);
  const rows = items.map((item, index) => `
    <li>
      <div class="item-head">
        <strong>${escapeHtml(item.label || `${noun} ${index + 1}`)}</strong>
        <button type="button" class="icon" data-action="up" data-list="${path}" data-index="${index}" aria-label="Subir"${index === 0 ? " disabled" : ""}>↑</button>
        <button type="button" class="icon" data-action="down" data-list="${path}" data-index="${index}" aria-label="Descer"${index === items.length - 1 ? " disabled" : ""}>↓</button>
        <button type="button" class="button button-quiet button-danger" data-action="remove" data-list="${path}" data-index="${index}">Excluir</button>
      </div>
      <div class="fields">${renderItem(`${path}.${index}`)}</div>
    </li>`).join("");
  return `<ol class="items">${rows}</ol><button type="button" class="button" data-action="add" data-list="${path}">Incluir ${escapeHtml(noun)}</button>`;
}
