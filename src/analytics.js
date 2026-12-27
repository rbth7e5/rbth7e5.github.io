// Basic consent. No Google tag, storage identifiers or pre-consent event queue.
const id = "G-60YF2FY9NW";
const key = "site.analytics";
const panel = document.querySelector("#analytics-choice");
const settings = document.querySelector("#analytics-settings");
const decline = document.querySelector("#analytics-no");
const allow = document.querySelector("#analytics-yes");
const restricted = !!document.documentElement.dataset.redirecting || !!navigator.globalPrivacyControl || navigator.doNotTrack === "1";
let started = false;
let enabled = false;

function preference() {
  try { return localStorage.getItem(key); } catch { return null; }
}

// Only send recognized campaign labels. Never forward query strings or fragments.
function referral() {
  const query = new URL(location.href).searchParams;
  const tag = query.get("utm_source") || query.get("src");
  if (["reddit", "x", "linkedin", "hn", "portfolio"].includes(tag)) return tag;
  if (!document.referrer) return "direct";
  const from = new URL(document.referrer);
  if (from.origin === location.origin) return from.pathname === "/" ? "portfolio" : null;
  const host = from.hostname;
  if (/(^|\.)reddit\.com$/.test(host)) return "reddit";
  if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host)) return "x";
  if (/(^|\.)linkedin\.com$/.test(host)) return "linkedin";
  return host === "news.ycombinator.com" ? "hn" : "other";
}

function start() {
  if (started) return;
  started = true;
  window.dataLayer = [];
  const tag = window.gtag = function () {
    if (enabled) window.dataLayer.push(arguments);
  };
  tag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  tag("js", new Date());
  const source = referral();
  tag("config", id, {
    page_location: location.origin + location.pathname,
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 90 * 86400, cookie_update: false,
  });
  if (source && /^\/deskboi\/(zh-hans\/)?$/.test(location.pathname)) {
    tag("event", "deskboi_entry_" + source);
  }
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(script);
}

function apply(value) {
  enabled = !restricted && value === "yes";
  panel.hidden = restricted || value === "yes" || value === "no";
  settings.hidden = restricted || !panel.hidden;
  window["ga-disable-" + id] = !enabled;
  if (enabled) start();
  else if (started) {
    // Unload automatically registered GA listeners too.
    for (const name of ["_ga", "_ga_" + id.slice(2)]) {
      for (const domain of ["", "; Domain=chencaijie.com"]) {
        document.cookie = name + "=; Path=/; Max-Age=0" + domain;
      }
    }
    location.reload();
  }
}

function choose(value) {
  try { localStorage.setItem(key, value); } catch { /* This page only. */ }
  apply(value);
  settings.focus();
}
settings.addEventListener("click", () => {
  panel.hidden = false;
  settings.hidden = true;
  decline.focus();
});
allow.addEventListener("click", () => choose("yes"));
decline.addEventListener("click", () => choose("no"));
window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) apply(preference());
});
window.addEventListener("pageshow", event => {
  if (event.persisted) apply(preference());
});

document.addEventListener("click", event => {
  if (!enabled) return;
  const link = event.target.closest("a[href]");
  if (!link) return;
  let name;
  if (link.origin === location.origin) {
    const path = link.pathname.replace("/deskboi/zh-hans/", "/deskboi/");
    if (location.pathname === "/" && path === "/deskboi/") name = "portfolio_click";
    if (path === "/deskboi/mac/") name = "mac_setup_click";
    if (path === "/deskboi/support/") name = "support_click";
  } else if (link.origin === "https://testflight.apple.com" && link.pathname.startsWith("/join/")) {
    name = "testflight_click";
  } else if (link.origin === "https://github.com" &&
      /^\/rbth7e5\/rbth7e5\.github\.io\/releases\/download\/deskboi-mac-\d+\/Deskboi-\d+\.zip$/.test(link.pathname)) {
    name = "mac_download";
  }
  if (name) window.gtag("event", "deskboi_" + name);
});
apply(preference());
