import { currentContent } from "./lib/content.js";
import { renderPage } from "./lib/page.js";
import { startTracking } from "./tracking.js";

/** O servidor entrega a página pronta. Isto só monta quando ele não conseguiu. */
async function buildHere(root) {
  const saved = await fetch("/api/config").then((response) => response.json()).catch(() => null);
  const content = currentContent(saved?.config);
  root.innerHTML = renderPage(content);
  return content.marketing;
}

const root = document.querySelector("#bio");
const data = document.querySelector("#medicao");
const marketing = data ? JSON.parse(data.textContent) : await buildHere(root);
const isPreview = window.top !== window;
if (!isPreview) startTracking(marketing);
