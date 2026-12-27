// Run the shipped inline script with browser state isolated for each visit.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const site = "https://chencaijie.com";
const home = "/deskboi/";
const chinese = home + "zh-hans/";

function visit(path, languages, preferences = new Map()) {
  const location = new URL(path, site);
  const page = readFileSync("dist" + location.pathname + "index.html", "utf8");
  const [, script] = page.match(/<script data-deskboi-language>([\s\S]*?)<\/script>/);
  const [, language, href] = page.match(/<a class="language"[^>]*hreflang="([^"]+)" href="([^"]+)"/);
  const link = new URL(href, location);
  link.hreflang = language;
  const events = {};
  const addEventListener = (event, handler) => { events[event] = handler; };
  link.addEventListener = addEventListener;
  let redirect;
  location.replace = url => { redirect = url; };
  runInNewContext(script, {
    URL, location, navigator: { languages, language: languages[0] },
    document: { documentElement: { dataset: {} }, addEventListener, querySelector: selector => selector === "a.language" && link },
    window: { addEventListener },
    localStorage: {
      getItem: key => preferences.get(key),
      setItem: (key, value) => preferences.set(key, value),
    },
  });
  events.DOMContentLoaded?.();
  return { redirect, link, events, location };
}

test("only the automatic homepage follows the primary browser language", () => {
  for (const tag of ["zh-CN", "zh-SG", "zh-Hans", "zh-Hans-MY", "zh-Hans-HK"]) {
    const path = "?source=invite#readiness-title";
    const storage = new Map();
    assert.equal(visit(home + path, [tag, "en"], storage).redirect, site + chinese + path);
    assert.equal(storage.size, 0);
  }
  for (const tag of ["en-SG", "zh-TW", "zh-HK", "zh-MO", "zh-Hant-CN", "de", "invalid!"]) {
    assert.equal(visit(home, [tag, "zh-CN"]).redirect, undefined);
  }
});

test("explicit links override a contrary preference without changing it", () => {
  for (const [root, saved] of [[home, "zh-Hans"], [chinese, "en"]]) {
    const storage = new Map([["deskboi.language", saved]]);
    for (const page of [root === home ? "?lang=en" : "", "mac/", "support/#typing", "privacy/#network"]) {
      assert.equal(visit(root + page, [saved], storage).redirect, undefined);
      assert.equal(storage.get("deskboi.language"), saved);
    }
  }
});

test("a manual switch follows the current section and is remembered in both directions", () => {
  const storage = new Map();
  const first = visit(home + "support/#typing", ["en"], storage);
  assert.equal(first.link.href, site + chinese + "support/#typing");
  first.location.hash = "#testflight";
  first.events.hashchange();
  assert.equal(first.link.hash, "#testflight");
  first.events.click();
  assert.equal(visit(home, ["en"], storage).redirect, site + chinese);
  const next = visit(chinese, ["zh-CN"], storage);
  next.events.click();
  assert.equal(next.link.href, site + home + "?lang=en");
  assert.equal(visit(home, ["zh-CN"], storage).redirect, undefined);
});

test("blocked storage still allows automatic selection and a one-click return to English", () => {
  const blocked = null;
  assert.equal(visit(home, ["zh-CN"], blocked).redirect, site + chinese);
  const { events, link } = visit(chinese, ["zh-CN"], blocked);
  events.click();
  assert.equal(visit(link.href, ["zh-CN"], blocked).redirect, undefined);
});
