/**
 * Conteúdo que vale enquanto o painel não gravar outro.
 * O painel grava uma cópia no Cloudflare KV, com `version: 2`.
 */
export const defaultContent = {
  version: 2,
  site: {
    title: "Catarina Queiroz | Estética em Boa Viagem",
    description: "WhatsApp, endereço e tratamentos da Catarina Queiroz Clínica Estética, em Boa Viagem, Recife.",
    shareImage: "/og.jpg",
    name: "Catarina\nQueiroz",
    intro: "Estética facial e corporal em Boa Viagem, com hora marcada.",
    photo: "/assets/fotos/abertura.jpg",
  },
  featured: { visible: true, label: "Marcar uma avaliação", url: "https://trizup.app/t/MOVXtzF8" },
  links: [
    { visible: true, label: "Ver o site", detail: "Tratamentos e dúvidas", url: "https://catarinaqueiroz.com.br/" },
    {
      visible: true,
      label: "Como chegar",
      detail: "Rua Ribeiro de Brito, 554",
      url: "https://www.google.com/maps/search/?api=1&query=R.%20Ribeiro%20de%20Brito%2C%20554%20Boa%20Viagem%20Recife%20PE",
    },
    { visible: true, label: "Instagram", detail: "@catarinaqueirozesteticista", url: "https://www.instagram.com/catarinaqueirozesteticista/" },
  ],
  treatments: {
    visible: true,
    title: "Tratamentos",
    items: [
      { label: "Limpeza de pele", image: "/assets/fotos/limpeza.jpg", url: "https://catarinaqueiroz.com.br/#limpeza-de-pele" },
      { label: "Drenagem facial", image: "/assets/fotos/drenagem-facial.jpg", url: "https://catarinaqueiroz.com.br/#drenagem-facial" },
      { label: "Peeling químico", image: "/assets/fotos/peeling.jpg", url: "https://catarinaqueiroz.com.br/#peeling-quimico" },
      { label: "Botox", image: "/assets/fotos/botox.jpg", url: "https://catarinaqueiroz.com.br/#botox" },
      { label: "Drenagem HD", image: "/assets/fotos/drenagem.jpg", url: "https://catarinaqueiroz.com.br/#drenagem-hd" },
      { label: "Endolaser", image: "/assets/fotos/endolaser.jpg", url: "https://catarinaqueiroz.com.br/#endolaser" },
    ],
  },
  footer: "© 2026 Catarina Queiroz Clínica Estética",
  marketing: {
    mode: "direct",
    meta: { enabled: false, pixelId: "" },
    ga4: { enabled: false, measurementId: "" },
    gtm: { enabled: false, containerId: "" },
    clickTracking: true,
  },
};

const isOn = (value) => [true, "true", 1, "1", "on"].includes(value);

function currentMarketing(saved = {}) {
  return {
    mode: saved.mode === "gtm" ? "gtm" : "direct",
    meta: { enabled: isOn(saved.meta?.enabled), pixelId: String(saved.meta?.pixelId ?? "").trim() },
    ga4: { enabled: isOn(saved.ga4?.enabled), measurementId: String(saved.ga4?.measurementId ?? "").trim() },
    gtm: { enabled: isOn(saved.gtm?.enabled), containerId: String(saved.gtm?.containerId ?? "").trim() },
    clickTracking: saved.clickTracking !== false && saved.clickTracking !== "off",
  };
}

/**
 * Junta o que está gravado com o conteúdo padrão.
 * O que foi gravado antes do desenho de dezembro de 2026 não tem `version`: dele ficam a medição e o link do botão.
 */
export function currentContent(saved) {
  const marketing = currentMarketing(saved?.marketing);
  if (saved?.version !== 2) {
    const url = saved?.featured?.url || defaultContent.featured.url;
    return { ...structuredClone(defaultContent), featured: { ...defaultContent.featured, url }, marketing };
  }
  return {
    ...structuredClone(defaultContent),
    ...saved,
    site: { ...defaultContent.site, ...saved.site },
    featured: { ...defaultContent.featured, ...saved.featured },
    treatments: { ...defaultContent.treatments, ...saved.treatments },
    marketing,
  };
}
