// Exercise the real consent and event handlers without contacting Google.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function visit(choice, options = {}) {
  const listeners = {}, scripts = [], elements = {};
  const location = new URL('https://chencaijie.com/deskboi/?src=reddit&email=secret#hidden');
  let reloads = 0;
  location.reload = () => reloads++;
  const document = {
    documentElement: {dataset: {}},
    querySelector: key => elements[key] ??= { focus() {}, addEventListener(event, fn) { listeners[key] = fn; } },
    referrer: 'https://example.org/private?secret=1',
    createElement: () => ({}),
    head: { append: script => scripts.push(script) },
    addEventListener(event, fn) { listeners[event] = fn; },
  };
  const window = { addEventListener: document.addEventListener };
  const localStorage = {
    getItem() { if (options.blocked) throw Error(); return choice; },
    setItem(_, value) { if (options.blocked) throw Error(); choice = value; },
  };
  runInNewContext(readFileSync('src/analytics.js', 'utf8'), {
    window, document, location, URL, navigator: options, localStorage, Date,
  });
  const click = href => listeners.click?.({target: {closest: () => new URL(href, location)}});
  return { scripts, listeners, window, click, location, localStorage, reloads: () => reloads };
}

test('no Google requests before consent or on privacy signals', () => {
  for (const page of [visit(), visit('no'), visit('yes', {globalPrivacyControl:true}),
                     visit('yes', {doNotTrack:'1'}), visit('yes', {blocked:true})]) {
    page.click('https://testflight.apple.com/join/sample');
    assert.equal(page.scripts.length, 0);
    assert.equal(page.window.dataLayer, undefined);
  }
});

test('one tag, sanitized campaign, no raw URLs or duplicate enhanced events in custom counts', () => {
  const page = visit();
  page.listeners['#analytics-yes']();
  page.listeners['#analytics-yes']();
  assert.equal(page.scripts.length, 1);
  page.click('/deskboi/zh-hans/mac/#requirements');
  page.click('/deskboi/support/');
  page.click('https://testflight.apple.com/join/secret');
  page.click('https://github.com/rbth7e5/rbth7e5.github.io/releases/download/deskboi-mac-46/Deskboi-46.zip');
  page.click('https://example.com/secret.zip');
  page.location.pathname = '/';
  page.click('/deskboi/');
  const calls = Array.from(page.window.dataLayer);
  assert.deepEqual(calls.filter(c => c[0] === 'event').map(c => c[1]), [
    'deskboi_entry_reddit', 'deskboi_mac_setup_click', 'deskboi_support_click',
    'deskboi_testflight_click', 'deskboi_mac_download', 'deskboi_portfolio_click',
  ]);
  const config = calls.find(c => c[0] === 'config')[2];
  assert.equal(config.page_location, 'https://chencaijie.com/deskboi/');
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.doesNotMatch(JSON.stringify(calls), /secret|hidden|private/);
  page.listeners['#analytics-no']();
  assert.equal(page.reloads(), 1);
  page.click('/deskboi/');
  assert.equal(page.window.dataLayer.length, calls.length);
});

test('saved consent applies in both languages and closes across tabs', () => {
  const page = visit('yes');
  assert.equal(page.scripts.length, 1);
  page.click('/deskboi/zh-hans/support/');
  assert.equal(page.window.dataLayer.at(-1)[1], 'deskboi_support_click');
  page.localStorage.setItem('site.analytics', 'no');
  page.listeners.storage({key:'site.analytics'});
  assert.equal(page.window['ga-disable-G-60YF2FY9NW'], true);
  assert.equal(page.reloads(), 1);
});
