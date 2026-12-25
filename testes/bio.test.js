import assert from "node:assert/strict";
import { test } from "node:test";
import { currentContent, defaultContent } from "../lib/content.js";
import { renderHead, renderPage } from "../lib/page.js";
import { hasSession, newSessionCookie, samePassword } from "../lib/session.js";

test("conteúdo antigo: fica o link do botão e a medição, o resto é o novo", () => {
  const content = currentContent({
    site: { brandLine1: "CATARINA" },
    featured: { url: "https://trizup.app/t/outro", title: "Agendar" },
    marketing: { meta: { enabled: "true", pixelId: "123456" } },
  });
  assert.equal(content.featured.url, "https://trizup.app/t/outro");
  assert.equal(content.featured.label, defaultContent.featured.label);
  assert.deepEqual(content.marketing.meta, { enabled: true, pixelId: "123456" });
  assert.equal(content.site.name, "Catarina\nQueiroz");
});

test("conteúdo gravado pelo painel novo manda", () => {
  const saved = { ...structuredClone(defaultContent), links: [], footer: "Outro rodapé" };
  assert.deepEqual(currentContent(saved).links, []);
  assert.equal(currentContent(saved).footer, "Outro rodapé");
});

test("textos saem escapados e link perigoso não vira link", () => {
  const content = structuredClone(defaultContent);
  content.site.intro = "<script>alert(1)</script>";
  content.links = [{ visible: true, label: "Ruim", url: "javascript:alert(1)" }];
  const html = renderPage(content);
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("javascript:"));
});

test("a imagem do link compartilhado tem endereço completo", () => {
  assert.match(renderHead(defaultContent, "https://bio.exemplo.com"), /og:image" content="https:\/\/bio\.exemplo\.com\/og\.jpg"/);
});

test("a sessão só vale com a mesma senha", async () => {
  const cookie = (await newSessionCookie("segredo")).split(";")[0];
  const request = new Request("https://exemplo.com", { headers: { cookie } });
  assert.equal(await hasSession(request, "segredo"), true);
  assert.equal(await hasSession(request, "outra"), false);
  assert.equal(await hasSession(new Request("https://exemplo.com"), "segredo"), false);
  assert.equal(await samePassword("a", "b"), false);
  assert.equal(await samePassword("a", "a"), true);
});
