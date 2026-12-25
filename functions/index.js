import { currentContent } from "../lib/content.js";
import { renderHead, renderPage } from "../lib/page.js";
import { readContent } from "../lib/store.js";

const between = (name) => new RegExp(`<!-- ${name} -->[\\s\\S]*<!-- /${name} -->`);

/** Entrega a bio já montada. Se algo falhar, sai o arquivo como está e o navegador monta. */
export async function onRequestGet({ request, env }) {
  const page = await env.ASSETS.fetch(new URL("/", request.url));
  try {
    const content = currentContent(await readContent(env));
    const data = JSON.stringify(content.marketing).replace(/</g, "\\u003c");
    const html = (await page.clone().text())
      .replace(between("cabeca"), () => renderHead(content, new URL(request.url).origin))
      .replace(between("bio"), () => `<div id="bio">${renderPage(content)}</div><script type="application/json" id="medicao">${data}</script>`);
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
  } catch (error) {
    console.error("Bio sem montagem no servidor", error);
    return page;
  }
}
