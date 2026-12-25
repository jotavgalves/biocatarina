import { escapeHtml, safeUrl } from "./html.js";

const jvgaMark = '<svg viewBox="0 0 290 290" width="18" height="18" aria-hidden="true"><path d="M0 290V59C0 21 23 0 60 0H230C267 0 290 21 290 59V216H223V69H67V290Z"/><path class="credit-block" d="M223 245h67v45h-67z"/></svg>';

const outside = 'target="_blank" rel="noopener"';

function renderLinks(links) {
  const items = links.filter((link) => link.visible !== false && safeUrl(link.url));
  if (!items.length) return "";
  return `<ul class="links">${items.map((link) => `
    <li><a href="${safeUrl(link.url)}" ${outside} data-track="link" data-label="${escapeHtml(link.label)}"><strong>${escapeHtml(link.label)}</strong><span>${escapeHtml(link.detail)}</span></a></li>`).join("")}
  </ul>`;
}

function renderTreatments({ visible, title, items }) {
  const shown = items.filter((item) => item.label && safeUrl(item.url));
  if (!visible || !shown.length) return "";
  return `
    <h2>${escapeHtml(title)}</h2>
    <ul class="treatments">${shown.map((item) => `
      <li><a href="${safeUrl(item.url)}" ${outside} data-track="link" data-label="${escapeHtml(item.label)}">${safeUrl(item.image) ? `<span class="treatment-photo"><img src="${safeUrl(item.image)}" alt="" width="336" height="336" loading="lazy"></span>` : ""}${escapeHtml(item.label)}</a></li>`).join("")}
    </ul>`;
}

/** A página inteira, igual no servidor, no navegador e na prévia do painel. */
export function renderPage({ site, featured, links, treatments, footer }) {
  const name = escapeHtml(site.name).replace(/\n/g, "<br>");
  const button = featured.visible && safeUrl(featured.url)
    ? `<a class="button" href="${safeUrl(featured.url)}" ${outside} data-track="featured" data-label="${escapeHtml(featured.label)}"><img src="/assets/whatsapp.svg" alt="" width="24" height="24">${escapeHtml(featured.label)}</a>`
    : "";
  return `
    <div class="photo">${safeUrl(site.photo) ? `<img src="${safeUrl(site.photo)}" alt="" fetchpriority="high">` : ""}</div>
    <main class="content">
      <h1>${name}</h1>
      <p class="intro">${escapeHtml(site.intro)}</p>
      ${button}
      ${renderLinks(links)}
      ${renderTreatments(treatments)}
      <footer><span>${escapeHtml(footer)}</span><a class="credit" href="https://jvga.com.br" ${outside}>Site by ${jvgaMark} JVGA</a></footer>
    </main>`;
}

export function renderHead({ site }, origin) {
  const title = escapeHtml(site.title);
  const description = escapeHtml(site.description);
  const image = safeUrl(new URL(site.shareImage || "/og.jpg", origin).href);
  return `
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${origin}/">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:url" content="${origin}/">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  `;
}
