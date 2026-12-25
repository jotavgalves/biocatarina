/** Pixel da Meta, GA4 ou Tag Manager, conforme o painel. Os nomes dos eventos são os mesmos desde 2026-08. */
const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];

function campaign() {
  const params = new URLSearchParams(location.search);
  const current = Object.fromEntries(campaignKeys.filter((key) => params.get(key)).map((key) => [key, params.get(key).slice(0, 300)]));
  try {
    const all = { ...JSON.parse(sessionStorage.getItem("bio_attribution") ?? "{}"), ...current };
    sessionStorage.setItem("bio_attribution", JSON.stringify(all));
    return all;
  } catch {
    return current;
  }
}

function loadScript(src) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.append(script);
}

function startMeta({ enabled, pixelId }) {
  if (!enabled || !/^\d{5,25}$/.test(pixelId)) return false;
  const fbq = (...args) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args));
  Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [] });
  window.fbq = fbq;
  window._fbq = fbq;
  loadScript("https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", pixelId);
  fbq("track", "PageView");
  return true;
}

function startAnalytics({ enabled, measurementId }) {
  if (!enabled || !/^G-[A-Z0-9]+$/i.test(measurementId)) return false;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: true });
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`);
  return true;
}

function startTagManager({ enabled, containerId }, source) {
  if (!enabled || !/^GTM-[A-Z0-9]+$/i.test(containerId)) return false;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`);
  window.dataLayer.push({ event: "bio_page_view", page_path: location.pathname, ...source });
  return true;
}

function clickData(link, source) {
  const { hostname, pathname } = new URL(link.href, location.href);
  return {
    link_type: link.dataset.track,
    link_label: link.dataset.label,
    link_url: link.getAttribute("href").slice(0, 500),
    page_path: location.pathname,
    destination_host: hostname,
    destination_path: pathname,
    is_whatsapp: /(^|\.)(wa\.me|whatsapp\.com)$/i.test(hostname),
    ...source,
  };
}

export function startTracking(marketing) {
  const source = campaign();
  const useTagManager = marketing.mode === "gtm";
  const tagManager = useTagManager && startTagManager(marketing.gtm, source);
  const meta = !useTagManager && startMeta(marketing.meta);
  const analytics = !useTagManager && startAnalytics(marketing.ga4);
  if (!marketing.clickTracking) return;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-track]");
    if (!link) return;
    const data = clickData(link, source);
    const name = link.dataset.track === "featured" ? "featured_click" : "link_click";
    if (tagManager) {
      window.dataLayer.push({ event: `bio_${name}`, ...data });
      if (data.is_whatsapp) window.dataLayer.push({ event: "whatsapp_click", ...data });
    }
    if (meta) {
      window.fbq("trackCustom", name === "featured_click" ? "BioFeaturedClick" : "BioLinkClick", data);
      if (data.is_whatsapp) window.fbq("track", "Contact", data);
    }
    if (analytics) {
      window.gtag("event", `bio_${name}`, data);
      if (data.is_whatsapp) window.gtag("event", "whatsapp_click", data);
    }
  }, { capture: true });
}
