(() => {
  "use strict";

  if (/^\/admin(?:\/|$)/.test(location.pathname)) return;
  if (window.__BIO_TRACKING_BOOTED__) return;
  window.__BIO_TRACKING_BOOTED__ = true;

  const DEFAULT = {
    mode: "direct",
    meta: { enabled: false, pixelId: "" },
    ga4: { enabled: false, measurementId: "" },
    gtm: { enabled: false, containerId: "" },
    clickTracking: true
  };

  function merge(base, incoming) {
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) return { ...base };
    const out = { ...base };
    Object.entries(incoming).forEach(([key, value]) => {
      if (value && typeof value === "object" && !Array.isArray(value)) out[key] = merge(base[key] || {}, value);
      else out[key] = value;
    });
    return out;
  }

  function asEnabled(value) {
    return value === true || value === "true" || value === 1 || value === "1" || value === "on";
  }

  function cleanId(value) {
    return String(value || "").trim();
  }

  function getAttribution() {
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
    const params = new URLSearchParams(location.search);
    const current = {};
    keys.forEach((key) => {
      const value = params.get(key);
      if (value) current[key] = value.slice(0, 300);
    });

    try {
      const previous = JSON.parse(sessionStorage.getItem("bio_attribution") || "{}");
      const combined = { ...previous, ...current };
      sessionStorage.setItem("bio_attribution", JSON.stringify(combined));
      return combined;
    } catch {
      return current;
    }
  }

  const attribution = getAttribution();

  function injectScript(src, attrs = {}) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    Object.entries(attrs).forEach(([key, value]) => script.setAttribute(key, value));
    document.head.appendChild(script);
    return script;
  }

  function initMeta(pixelId) {
    if (!/^\d{5,25}$/.test(pixelId)) return false;
    if (window.fbq) return true;

    const f = window;
    const b = document;
    const e = "script";
    const v = "https://connect.facebook.net/en_US/fbevents.js";
    let n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e);
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
    fbq("init", pixelId);
    fbq("track", "PageView");
    return true;
  }

  function initGA4(measurementId) {
    if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, { send_page_view: true });
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`);
    return true;
  }

  function initGTM(containerId) {
    if (!/^GTM-[A-Z0-9]+$/i.test(containerId)) return false;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`);
    window.dataLayer.push({ event: "bio_page_view", page_path: location.pathname, ...attribution });
    return true;
  }

  function destinationInfo(url) {
    try {
      const parsed = new URL(url, location.href);
      return {
        destination_host: parsed.hostname,
        destination_path: parsed.pathname,
        is_whatsapp: /(^|\.)wa\.me$|(^|\.)whatsapp\.com$/i.test(parsed.hostname)
      };
    } catch {
      return { destination_host: "", destination_path: "", is_whatsapp: false };
    }
  }

  function eventPayload(anchor, kind) {
    const label = (anchor.querySelector("strong")?.textContent || anchor.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120);
    const href = anchor.getAttribute("href") || "";
    const destination = destinationInfo(href);
    return {
      link_type: kind,
      link_label: label,
      link_url: href.slice(0, 500),
      page_path: location.pathname,
      ...destination,
      ...attribution
    };
  }

  function trackDirect(name, payload, metaReady, gaReady) {
    if (metaReady && window.fbq) window.fbq("trackCustom", name, payload);
    if (gaReady && window.gtag) window.gtag("event", name.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`).replace(/^_/, ""), payload);
  }

  async function resolveConfig() {
    const fallback = window.BIO_CONFIG || {};
    try {
      const response = await fetch("/api/config", { cache: "no-store" });
      if (!response.ok) return fallback;
      const data = await response.json();
      return data?.config ? merge(fallback, data.config) : fallback;
    } catch {
      return fallback;
    }
  }

  async function boot() {
    const config = await resolveConfig();
    const marketing = merge(DEFAULT, config.marketing || {});
    const mode = marketing.mode === "gtm" ? "gtm" : "direct";

    let metaReady = false;
    let gaReady = false;
    let gtmReady = false;

    if (mode === "gtm") {
      if (asEnabled(marketing.gtm?.enabled)) gtmReady = initGTM(cleanId(marketing.gtm?.containerId));
    } else {
      if (asEnabled(marketing.meta?.enabled)) metaReady = initMeta(cleanId(marketing.meta?.pixelId));
      if (asEnabled(marketing.ga4?.enabled)) gaReady = initGA4(cleanId(marketing.ga4?.measurementId));
    }

    if (marketing.clickTracking === false || marketing.clickTracking === "off") return;

    document.addEventListener("click", (event) => {
      const anchor = event.target.closest("a");
      if (!anchor) return;

      let kind = "";
      if (anchor.id === "featuredLink") kind = "featured";
      else if (anchor.classList.contains("link-card")) kind = "link";
      else return;

      const payload = eventPayload(anchor, kind);
      const customName = kind === "featured" ? "BioFeaturedClick" : "BioLinkClick";

      if (mode === "gtm") {
        if (gtmReady && window.dataLayer) {
          window.dataLayer.push({ event: kind === "featured" ? "bio_featured_click" : "bio_link_click", ...payload });
          if (payload.is_whatsapp) window.dataLayer.push({ event: "whatsapp_click", ...payload });
        }
        return;
      }

      trackDirect(customName, payload, metaReady, gaReady);
      if (payload.is_whatsapp) {
        if (metaReady && window.fbq) window.fbq("track", "Contact", payload);
        if (gaReady && window.gtag) window.gtag("event", "whatsapp_click", payload);
      }
    }, { capture: true });
  }

  boot();
})();
