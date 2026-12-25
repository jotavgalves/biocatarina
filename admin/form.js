import { checkField, group, listField, photoField, textField } from "./fields.js";

/** O que entra quando se clica em "Incluir". */
export const emptyItems = {
  links: { visible: true, label: "", detail: "", url: "" },
  "treatments.items": { label: "", image: "", url: "" },
};

export function renderForm(content) {
  const text = (...args) => textField(content, ...args);
  const check = (...args) => checkField(content, ...args);
  const photo = (...args) => photoField(content, ...args);

  return [
    group("Abertura", [
      text("site.name", "Nome", { lines: 2, help: "Cada linha daqui vira uma linha na bio." }),
      text("site.intro", "Frase", { lines: 2 }),
      photo("site.photo", "Foto", { width: 1240, height: 1440, help: "Em pé, com o rosto na metade de cima. O nome passa por cima da parte de baixo." }),
    ].join("")),
    group("Botão principal", [
      text("featured.label", "Texto do botão"),
      text("featured.url", "Link do WhatsApp", { type: "url", help: "Pode ser o link de rastreio dos anúncios." }),
      check("featured.visible", "Mostrar o botão"),
    ].join("")),
    group("Links", listField(content, "links", "link", (path) => [
      text(`${path}.label`, "Nome", { half: true }),
      text(`${path}.detail`, "Texto ao lado", { half: true }),
      text(`${path}.url`, "Endereço", { type: "url" }),
      check(`${path}.visible`, "Mostrar este link"),
    ].join(""))),
    group("Tratamentos", [
      check("treatments.visible", "Mostrar os tratamentos"),
      text("treatments.title", "Título"),
      listField(content, "treatments.items", "tratamento", (path) => [
        text(`${path}.label`, "Nome", { half: true }),
        text(`${path}.url`, "Endereço", { half: true, type: "url" }),
        photo(`${path}.image`, "Foto", { width: 480, height: 480 }),
      ].join("")),
    ].join("")),
    group("Link compartilhado e rodapé", [
      text("site.title", "Título que aparece no WhatsApp e no Google"),
      text("site.description", "Descrição", { lines: 2 }),
      photo("site.shareImage", "Foto do link compartilhado", { width: 1200, height: 630 }),
      text("footer", "Rodapé"),
    ].join("")),
    group("Medição dos anúncios", [
      `<p class="help">Mexa aqui só com quem cuida dos anúncios. O painel não dispara nenhuma medição.</p>`,
      check("marketing.meta.enabled", "Usar o pixel da Meta"),
      text("marketing.meta.pixelId", "ID do pixel"),
      check("marketing.ga4.enabled", "Usar o Google Analytics"),
      text("marketing.ga4.measurementId", "ID de medição (GA4)"),
      `<label class="check"><input type="checkbox" data-tag-manager${content.marketing.mode === "gtm" ? " checked" : ""}>Medir só pelo Google Tag Manager</label>`,
      text("marketing.gtm.containerId", "ID do contêiner (GTM)", { help: "Com ele ligado, o pixel e o Analytics de cima ficam parados, para nada contar em dobro." }),
      check("marketing.clickTracking", "Contar os cliques nos botões"),
    ].join("")),
    `<div class="reset"><button type="button" class="button button-quiet button-danger" data-action="reset">Voltar para o conteúdo original</button></div>`,
  ].join("");
}
