// Exercise the generated Pages output. No requests to Kit, TestFlight or Google.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const invite = "https://testflight.apple.com/join/example";

function build(t, { id = "", zh = "", beta = "", invalid = false }) {
  // Astro needs the output inside the project to find source images on a cold build.
  const out = mkdtempSync("deskboi-signup-");
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const result = spawnSync("npm", ["run", "build", "--", "--outDir", out], {
    encoding: "utf8",
    env: {
      ...process.env, ASTRO_TELEMETRY_DISABLED: "1", DESKBOI_MAC_BUILD: "39",
      DESKBOI_KIT_FORM_ID: id, DESKBOI_KIT_FORM_ID_ZH_HANS: zh, DESKBOI_TESTFLIGHT_URL: beta,
    },
  });
  if (invalid) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Expected a numeric Deskboi Kit form ID/);
    return;
  }
  assert.equal(result.status, 0, result.stderr);
  return path => readFileSync(join(out, path, "index.html"), "utf8");
}

test("launch signup is optional and independent of beta enrollment", t => {
  for (const config of [{ beta: invite }, { id: "123" }, { id: "123", zh: "456", beta: invite }]) {
    const page = build(t, config);
    for (const root of ["/deskboi/", "/deskboi/zh-hans/"]) {
      const zh = root.includes("zh-hans");
      const id = zh ? config.zh || config.id : config.id;
      const privacy = page(root + "privacy/");
      assert.match(privacy, /id="launch"/);
      assert.ok(privacy.includes(zh ? "首发专属优惠" : "exclusive launch discount"));
      for (const path of [root, root + "mac/"]) {
        const html = page(path);
        assert.equal(html.includes(invite), Boolean(config.beta));
        if (path.endsWith("mac/")) assert.ok(html.includes("Deskboi-39.zip"));
        if (!id) {
          assert.doesNotMatch(html, /<form\b|app\.kit\.com|id="launch-title"/);
          continue;
        }
        const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g);
        assert.equal(forms?.length, 1);
        const [form] = forms;
        assert.ok(form.includes(`action="https://app.kit.com/forms/${id}/subscriptions"`));
        assert.match(form, /method="post"/);
        assert.deepEqual(form.match(/name="[^"]+"/g), ['name="email_address"']);
        assert.match(form, /type="email"[^>]*required/);
        assert.ok(form.includes(`href="${root}privacy/#launch"`));
        assert.match(html, /<details\b[^>]*\bopen\b[^>]*>\s*<summary[^>]*id="launch-title"/);
        assert.ok(html.includes(zh ? "领取首发专属优惠" : "Get an exclusive launch offer"));
        assert.ok(form.includes(zh ? "专属折扣" : "special discount"));
        assert.ok(form.includes(zh ? "领取优惠" : "Get the offer"));
        assert.ok(form.includes(zh ? "仅在正式上架时发送一封邮件" : "One email at launch"));
      }
    }
  }
});

test("rejects non-numeric form destinations", t => {
  build(t, { id: "123", zh: "123?unexpected", invalid: true });
});
