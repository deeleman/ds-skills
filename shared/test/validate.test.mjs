import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { colorFamilies, loadTokenSet, resolveReference } from "../scripts/tokens.mjs";
import { validate } from "../scripts/validate.mjs";

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const original = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
let set;
beforeEach(() => {
  set = structuredClone(original);
});
const errorsMatching = (pattern) => validate(set).errors.filter((error) => pattern.test(error));

describe("resolveReference", () => {
  it("reverses colour steps in dark mode and keeps them in light mode", () => {
    assert.equal(resolveReference(set, "color.gray.60", "light").value, "#696F7B");
    assert.equal(resolveReference(set, "color.gray.60", "dark").value, "#898E9A");
  });

  it("swaps white and black in dark mode", () => {
    assert.equal(resolveReference(set, "color.white", "dark").value, "#000000");
  });

  it("keeps translucent references dark in dark mode, so scrims stay black", () => {
    const scrim = resolveReference(set, { ref: "color.black", alpha: 0.5 }, "dark");
    assert.equal(scrim.value, "#000000");
    assert.equal(scrim.alpha, 0.5);
  });

  it("uses an Override's dark reference", () => {
    assert.equal(resolveReference(set, { ref: "color.white", dark: "color.gray.90" }, "dark").value, "#2F333A");
  });

  it("takes per-mode brand colours from the Brand Theme", () => {
    assert.equal(resolveReference(set, "brand.color.forest", "light").value, "#2F5D50");
    assert.equal(resolveReference(set, "brand.color.forest", "dark").value, "#A4C7BB");
    assert.equal(resolveReference(set, "brand.color.ember", "dark").value, "#C8553D");
  });

  it("follows component -> semantic -> primitive chains", () => {
    assert.equal(resolveReference(set, "bg.brand.strong", "dark").value, "#A4C7BB");
    assert.equal(resolveReference(set, "radius.md", "light").value, 8);
  });

  it("reports what cannot be resolved", () => {
    assert.match(resolveReference(set, "color.gray.15", "light").error, /not a primitive/);
    assert.match(resolveReference(set, "nowhere.at.all", "light").error, /does not point/);
    assert.match(resolveReference({ ...set, brand: undefined }, "brand.color.forest", "light").error, /needs a Brand Theme/);
  });
});

describe("validate", () => {
  it("accepts the example token set and lists its Overrides", () => {
    const result = validate(set);
    assert.deepEqual(result.errors, []);
    assert.ok(result.pairs.length > 0 && result.pairs.every((pair) => pair.pass));
    assert.deepEqual(result.overrides.map((override) => override.token), ["semantic.bg.surface.raised"]);
  });

  it("checks every pair in each requested Theme Mode", () => {
    assert.equal(validate(set).pairs.length, set.pairs.length * 2);
    assert.equal(validate(set, { modes: ["light"] }).pairs.length, set.pairs.length);
  });

  it("only warns for seven to nine hues, so kept brand hues are valid", () => {
    for (const name of ["orange", "violet", "teal", "pink", "lime", "cyan"]) set.primitive.color[name] = { ...set.primitive.color.blue };
    const result = validate(set);
    assert.equal(colorFamilies(set.primitive).hues.length, 9);
    assert.deepEqual(result.errors.filter((error) => /hues/.test(error)), []);
    assert.deepEqual(result.warnings.filter((warning) => /hues/.test(warning)), ["primitive.color has 9 hues, more than the default 6; record why in the decisions record"]);
  });

  it("rejects more than nine hues", () => {
    for (const name of ["orange", "violet", "teal", "pink", "lime", "cyan", "indigo"]) set.primitive.color[name] = { ...set.primitive.color.blue };
    assert.equal(errorsMatching(/10 hues.*the maximum is 9/).length, 1);
  });

  it("only warns without a Neutral, so a declined Neutral with a Hue substitute is valid", () => {
    delete set.primitive.color.gray;
    set.semantic = JSON.parse(JSON.stringify(set.semantic).replaceAll('"color.gray.', '"color.blue.'));
    const result = validate(set);
    assert.deepEqual(result.warnings, ["primitive.color has no neutral family (gray or neutral)"]);
    assert.deepEqual(result.errors.filter((error) => /neutral|gray|resolve/.test(error)), []);
  });

  it("rejects more than one Neutral", () => {
    set.primitive.color.neutral = { ...set.primitive.color.gray };
    assert.equal(errorsMatching(/2 neutral families/).length, 1);
  });

  it("rejects steps outside 10..100 and loose colours other than white and black", () => {
    set.primitive.color.gray[15] = "#EEEEEE";
    set.primitive.color.accent = "#FF00FF";
    assert.equal(errorsMatching(/steps run 10/).length, 1);
    assert.equal(errorsMatching(/only white and black/).length, 1);
  });

  it("rejects literal values above the primitive tier", () => {
    set.semantic.text.primary = 42;
    assert.equal(errorsMatching(/literal value 42/).length, 1);
  });

  it("rejects semantic tokens that reference other semantic tokens", () => {
    set.semantic.text.primary = "bg.surface.default";
    assert.equal(errorsMatching(/another semantic token/).length, 1);
  });

  it("rejects component tokens that use primitive or brand colours directly", () => {
    set.component.button.background.primary = "color.green.50";
    set.component.button.border = "brand.color.forest";
    assert.equal(errorsMatching(/components use semantic colours/).length, 2);
  });

  it("reports references that do not resolve", () => {
    set.semantic.border.default = "color.gray.35";
    assert.ok(errorsMatching(/border\.default \(light\)/).length === 1);
  });

  it("checks the leaves of composites a component points at", () => {
    set.semantic.textVariant.body.md.fontSize = "fontSize.huge";
    assert.ok(errorsMatching(/button\.text -> textVariant\.body\.md\.fontSize/).length >= 1);
  });

  it("fails pairs below their minimum, naming the mode", () => {
    set.semantic.text.secondary = "color.gray.40";
    const failing = validate(set).pairs.filter((pair) => !pair.pass);
    assert.deepEqual(failing.map((pair) => `${pair.fg}/${pair.mode}`).sort(), ["text.secondary/dark", "text.secondary/light"]);
  });

  it("rejects translucent backgrounds in pairs", () => {
    set.pairs = [{ fg: "text.primary", bg: "overlay.scrim", min: 4.5 }];
    assert.equal(errorsMatching(/background must be opaque/).length, 2);
  });

  it("rejects shared top-level names between tiers", () => {
    set.semantic.radius = { card: "radius.md" };
    assert.equal(errorsMatching(/share top-level names/).length, 1);
  });
});
