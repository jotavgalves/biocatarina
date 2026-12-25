import { currentContent } from "../lib/content.js";
import { renderPage } from "../lib/page.js";
import { api, SessionEnded } from "./api.js";
import { readPath, writePath } from "./fields.js";
import { emptyItems, renderForm } from "./form.js";
import { preparePhoto } from "./photo.js";

const login = document.querySelector("#login");
const panel = document.querySelector("#panel");
const editor = document.querySelector("#editor");
const status = document.querySelector("#status");
const preview = document.querySelector(".preview iframe");
const saveButton = document.querySelector('[data-action="save"]');

let content = null;
let changed = false;

function say(text, isError = false) {
  status.textContent = text;
  status.classList.toggle("is-error", isError);
}

function showLogin(text = "") {
  panel.hidden = true;
  login.hidden = false;
  const message = login.querySelector(".message");
  message.textContent = text;
  message.hidden = !text;
}

function fail(error) {
  if (error instanceof SessionEnded) showLogin(error.message);
  else say(error.message, true);
}

function drawPreview() {
  const root = preview.contentDocument?.querySelector("#bio");
  if (root && content) root.innerHTML = renderPage(content);
}

function edited() {
  changed = true;
  say("Falta salvar");
  drawPreview();
}

function drawForm() {
  editor.innerHTML = renderForm(content);
}

async function openPanel() {
  content = (await api("admin/config")).config;
  changed = false;
  login.hidden = true;
  panel.hidden = false;
  drawForm();
  drawPreview();
  say("");
}

async function save() {
  saveButton.disabled = true;
  say("Salvando");
  try {
    await api("admin/config", { method: "PUT", json: { config: content } });
    changed = false;
    say("Bio salva. Já está no ar.");
  } finally {
    saveButton.disabled = false;
  }
}

/** Volta textos, fotos e links. O link do WhatsApp e a medição ficam, porque os anúncios dependem deles. */
async function reset() {
  if (!window.confirm("Trocar textos, fotos e links pelos originais? O link do WhatsApp e a medição dos anúncios ficam como estão.")) return;
  content = currentContent({ featured: { url: content.featured.url }, marketing: content.marketing });
  drawForm();
  edited();
  say("Conteúdo original de volta. Falta salvar.");
}

async function changePhoto(input) {
  const [file] = input.files;
  if (!file) return;
  say("Enviando a foto");
  const body = await preparePhoto(file, Number(input.dataset.width), Number(input.dataset.height));
  const { url } = await api("admin/fotos", { method: "POST", body });
  writePath(content, input.dataset.photo, url);
  drawForm();
  edited();
}

function changeList({ action, list, index }) {
  const items = readPath(content, list);
  const position = Number(index);
  if (action === "add") items.push({ ...emptyItems[list] });
  if (action === "remove") {
    if (!window.confirm("Excluir este item?")) return;
    items.splice(position, 1);
  }
  if (action === "up" || action === "down") {
    const target = position + (action === "up" ? -1 : 1);
    [items[position], items[target]] = [items[target], items[position]];
  }
  drawForm();
  edited();
  if (action === "add") editor.querySelector(`[data-path="${list}.${items.length - 1}.label"]`)?.focus();
}

const actions = {
  save,
  reset,
  async logout() {
    await api("logout", { method: "POST" });
    showLogin();
  },
};

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const run = actions[button.dataset.action];
  if (run) run().catch(fail);
  else changeList(button.dataset);
});

editor.addEventListener("input", ({ target }) => {
  if (target.dataset.photo) return void changePhoto(target).catch(fail);
  if (target.matches("[data-tag-manager]")) content.marketing.mode = target.checked ? "gtm" : "direct";
  else if (target.dataset.path) writePath(content, target.dataset.path, target.type === "checkbox" ? target.checked : target.value);
  else return undefined;
  return edited();
});

editor.addEventListener("submit", (event) => event.preventDefault());

login.querySelector("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = login.querySelector("#senha");
  try {
    await api("login", { method: "POST", json: { password: input.value } });
    input.value = "";
    await openPanel();
  } catch (error) {
    showLogin(error.message);
  }
});

preview.addEventListener("load", drawPreview);
window.addEventListener("beforeunload", (event) => {
  if (changed) event.preventDefault();
});

const session = await api("session").catch(() => ({}));
if (session.authenticated) await openPanel().catch((error) => showLogin(error.message));
else showLogin();
