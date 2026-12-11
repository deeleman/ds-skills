import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { buildCatalogue, readOptions } from "../scripts/build-catalogue.mjs";
import { preview, serveCatalogue } from "../scripts/serve-catalogue.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const fixture = fileURLToPath(new URL("../../fixtures/design-system", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "serve-catalogue-"));
cpSync(fixture, root, { recursive: true });
writeFileSync(join(root, "package.json"), '{ "type": "module" }\n');
const entry = join(root, "src/tokens/index.ts");
const brand = join(root, "src/brands/fernwood/index.ts");
const out = join(root, "tokens-catalogue");

let served;
before(async () => {
  served = await serveCatalogue({ ...readOptions([entry, "--brand", brand, "--out", out]) });
});
after(() => {
  served.server.close();
  rmSync(root, { recursive: true, force: true });
});

// A raw request, so the Host header can be set.
function call(path, { method = "GET", body, session = served.session, host } = {}) {
  const { port } = served.server.address();
  return new Promise((done, fail) => {
    const req = request({ host: "127.0.0.1", port, path, method, headers: { "content-type": "application/json", "x-ds-session": session, ...(host && { host }) } }, (res) => {
      let text = "";
      res.on("data", (chunk) => (text += chunk));
      res.on("end", () => done({ status: res.statusCode, text, json: () => JSON.parse(text) }));
    });
    req.on("error", fail);
    req.end(body && JSON.stringify(body));
  });
}

const darker = [{ tier: "brand", path: "brand.color.forest.light", value: "#8FB5A8" }];

describe("the static catalogue", () => {
  it("marks every token name as an Edit Mode slot but stays inert without the server", async () => {
    const html = buildCatalogue(await loadTokenSet(fixture + "/src/tokens/index.ts", fixture + "/src/brands/fernwood/index.ts"));
    assert.match(html, /data-token="bg\.brand\.strong"/);
    assert.match(html, /data-token="button\.radius" data-tier="component"/);
    assert.match(html, /class="edit-toggle" aria-pressed="false" hidden/);
    assert.doesNotMatch(html, /<meta name="ds-skills:edit"/);
  });
});

describe("serveCatalogue", () => {
  it("serves the page in Edit Mode and guards the API with the session key and host", async () => {
    const page = await call("/");
    assert.equal(page.status, 200);
    assert.match(page.text, /<meta name="ds-skills:edit"/);
    assert.equal((await call("/api/model", { session: "wrong" })).status, 401);
    assert.equal((await call("/", { host: "attacker.example" })).status, 403);
  });

  it("describes every token: per-mode brand colours as two fields, code as not editable, references with targets", async () => {
    const { entries } = (await call("/api/model")).json();
    assert.deepEqual(entries["brand.color.forest"].fields.map(({ path, kind }) => [path, kind]), [
      ["brand.color.forest.light", "color"],
      ["brand.color.forest.dark", "color"],
    ]);
    assert.equal(entries["shadow.sm"].fields[0].editable, false);
    const radius = entries["component:button.radius"].fields[0];
    assert.equal(radius.kind, "reference");
    assert.ok(radius.targets.every((target) => target.startsWith("radius.")));
  });

  it("previews Dependent Tokens, contrast pairs that move and the CSS for a live preview", async () => {
    const result = (await call("/api/preview", { method: "POST", body: { edits: darker } })).json();
    const strong = result.dependents.find(({ path }) => path === "bg.brand.strong");
    assert.deepEqual(strong.modes.light, { before: "#2F5D50", after: "#8FB5A8" });
    assert.equal(strong.modes.dark.before, strong.modes.dark.after);
    assert.ok(result.pairs.some(({ fg, bg, pass, passedBefore }) => fg === "text.onBrand" && bg === "bg.brand.strong" && !pass && passedBefore));
    assert.match(result.css, /--bg-brand-strong: #8FB5A8/);
  });

  it("reports values that are not valid instead of applying them", async () => {
    const result = (await call("/api/preview", { method: "POST", body: { edits: [{ tier: "primitive", path: "color.teal.60", value: "teal-ish" }] } })).json();
    assert.deepEqual(result.invalid, [{ path: "color.teal.60", error: '"teal-ish" is not a colour' }]);
  });

  it("refuses an edit that breaks a contrast pair until it is accepted, then writes the source and the page", async () => {
    const refused = await call("/api/apply", { method: "POST", body: { edits: darker } });
    assert.equal(refused.status, 409);
    assert.ok(refused.json().failing.length > 0);
    assert.match(readFileSync(brand, "utf8"), /forest: \{ light: "#2F5D50"/);

    const applied = await call("/api/apply", { method: "POST", body: { edits: darker, acceptFailures: true } });
    assert.equal(applied.status, 200);
    assert.match(readFileSync(brand, "utf8"), /forest: \{ light: "#8FB5A8", dark: "#A4C7BB" \}, \/\/ primary/);
    assert.match(readFileSync(join(out, "index.html"), "utf8"), /--bg-brand-strong: #8FB5A8/);
    const reloaded = (await call("/api/model")).json();
    assert.equal(reloaded.entries["brand.color.forest"].fields[0].value, "#8FB5A8");
  });
});

describe("preview", () => {
  it("follows a re-pointed semantic token to the components using it", async () => {
    const set = await loadTokenSet(fixture + "/src/tokens/index.ts", fixture + "/src/brands/fernwood/index.ts");
    const result = preview(set, [{ tier: "semantic", path: "textVariant.label.md.fontSize", value: "fontSize.md" }], { modes: ["light", "dark"] });
    assert.ok(result.dependents.some(({ tier, path, changed }) => tier === "component" && path === "button.text.sm" && changed));
    assert.ok(result.dependents.some(({ path, changed }) => path === "textVariant.label.md.fontSize" && changed));
  });
});

describe("preview with focus", () => {
  it("lists a token's Dependent Tokens before anything is edited, and no CSS", async () => {
    const set = await loadTokenSet(fixture + "/src/tokens/index.ts", fixture + "/src/brands/fernwood/index.ts");
    const result = preview(set, [], { modes: ["light", "dark"], focus: [{ tier: "brand", path: "brand.color.forest.light" }] });
    assert.ok(result.dependents.some(({ path, changed }) => path === "bg.brand.strong" && !changed));
    assert.ok(result.pairs.some(({ fg }) => fg === "text.onBrand"));
    assert.equal(result.css, "");
  });
});
