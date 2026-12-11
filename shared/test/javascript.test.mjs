import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { emitCss } from "../scripts/emit-css.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";
import { validate } from "../scripts/validate.mjs";

// The JavaScript Code Language (ADR 0007): the JS token set and theme runtime
// must behave exactly like their TypeScript sources.
const path = (relative) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const runtime = (language, file) =>
  import(path(`plugins/ds-skills/skills/ds-generate/assets/${language === "javascript" ? "js/" : ""}theme/${file}.${language === "javascript" ? "js" : "ts"}`));

const ts = await loadTokenSet(path("fixtures/design-system/src/tokens/index.ts"), path("fixtures/design-system/src/brands/fernwood/index.ts"));
const js = await loadTokenSet(path("fixtures/design-system-js/src/tokens/index.js"), path("fixtures/design-system-js/src/brands/fernwood/index.js"));
const plain = (value) => JSON.parse(JSON.stringify(value));

describe("JavaScript token set", () => {
  it("fixtures/design-system-js holds the same tokens as fixtures/design-system", () => {
    assert.deepEqual(plain(js), plain(ts));
  });

  it("validates and emits CSS from a .js entry as from a .ts one", () => {
    const result = validate(js);
    assert.deepEqual(result.errors, []);
    assert.equal(emitCss(js), emitCss(ts));
  });
});

describe("JavaScript theme runtime", () => {
  it("createTheme resolves every token as the TypeScript runtime does", async () => {
    const { createTheme: fromJs } = await runtime("javascript", "create-theme");
    const { createTheme: fromTs } = await runtime("typescript", "create-theme");
    for (const options of [{}, { modes: ["dark"] }, { overrides: { "radius.md": 6 } }]) {
      assert.deepEqual(plain(fromJs(js, js.brand, options)), plain(fromTs(ts, ts.brand, options)));
    }
  });

  it("css helpers name variables as the TypeScript ones do", async () => {
    const fromJs = await runtime("javascript", "css");
    const fromTs = await runtime("typescript", "css");
    for (const token of ["bg.neutral.default", "space.2xl", "textVariant.body.md"]) {
      assert.equal(fromJs.cssVariableName(token), fromTs.cssVariableName(token));
      assert.equal(fromJs.cssVar(token), fromTs.cssVar(token));
    }
  });
});
