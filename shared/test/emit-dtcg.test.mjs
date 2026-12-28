import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { emitDtcg } from "../scripts/emit-dtcg.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const set = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
const files = emitDtcg(set);
const get = (tree, path) => path.split(".").reduce((node, key) => node?.[key], tree);

describe("emitDtcg", () => {
  it("writes primitive, brand, one semantic file per mode, and component files", () => {
    assert.deepEqual(Object.keys(files).sort(), [
      "brand.tokens.json", "component.tokens.json", "primitive.tokens.json", "semantic.dark.tokens.json", "semantic.light.tokens.json",
    ]);
  });

  it("types primitives in DTCG 2025.10 value formats", () => {
    const primitive = files["primitive.tokens.json"];
    assert.deepEqual(primitive.color.white, { $type: "color", $value: { colorSpace: "srgb", components: [1, 1, 1], alpha: 1, hex: "#ffffff" } });
    assert.deepEqual(primitive.space[5], { $type: "dimension", $value: { value: 16, unit: "px" } });
    assert.deepEqual(primitive.duration.fast, { $type: "duration", $value: { value: 150, unit: "ms" } });
    assert.deepEqual(primitive.easing.standard, { $type: "cubicBezier", $value: [0.2, 0, 0, 1] });
    assert.equal(primitive.fontWeight.bold.$type, "fontWeight");
  });

  it("types container widths as dimensions", () => {
    const withContainers = emitDtcg({ ...set, primitive: { ...set.primitive, container: { sm: 320 } } });
    assert.deepEqual(get(withContainers["primitive.tokens.json"], "container.sm.$value"), { value: 320, unit: "px" });
  });

  it("keeps values DTCG cannot type, with a note", () => {
    const tight = files["primitive.tokens.json"].letterSpacing.tight;
    assert.equal(tight.$value, "-0.02em");
    assert.equal(tight.$type, undefined);
    assert.match(tight.$extensions["ds-skills"].note, /px or rem/);
  });

  it("aliases semantic tokens, reversed in dark mode, with Overrides honoured", () => {
    assert.equal(files["semantic.light.tokens.json"].text.secondary.$value, "{color.gray.60}");
    assert.equal(files["semantic.dark.tokens.json"].text.secondary.$value, "{color.gray.50}");
    assert.equal(files["semantic.dark.tokens.json"].bg.surface.raised.$value, "{color.gray.90}");
  });

  it("points brand references at the mode's brand group", () => {
    assert.equal(files["semantic.dark.tokens.json"].bg.brand.strong.$value, "{brand.dark.color.forest}");
    assert.equal(files["brand.tokens.json"].brand.dark.color.forest.$value.hex, "#a4c7bb");
  });

  it("writes translucent references as resolved colours", () => {
    const scrim = files["semantic.light.tokens.json"].overlay.scrim;
    assert.equal(scrim.$value.alpha, 0.5);
    assert.equal(scrim.$extensions["ds-skills"].ref, "color.black");
  });

  it("expands components that point at composites into field aliases", () => {
    assert.equal(files["component.tokens.json"].button.text.fontSize.$value, "{textVariant.body.md.fontSize}");
  });

  it("produces aliases that all resolve when a mode's files are loaded together", () => {
    for (const mode of ["light", "dark"]) {
      const combined = { ...files["primitive.tokens.json"], ...files["brand.tokens.json"], ...files[`semantic.${mode}.tokens.json`] };
      const unresolved = [];
      const visit = (node, path) => {
        for (const [key, value] of Object.entries(node)) {
          if (key.startsWith("$") || typeof value !== "object") continue;
          if ("$value" in value) {
            if (typeof value.$value === "string" && value.$value.startsWith("{")) {
              const target = get(combined, value.$value.slice(1, -1));
              if (!target || !("$value" in target)) unresolved.push(`${path}${key}`);
            }
          } else visit(value, `${path}${key}.`);
        }
      };
      visit(files[`semantic.${mode}.tokens.json`], "");
      visit(files["component.tokens.json"], "");
      assert.deepEqual(unresolved, [], mode);
    }
  });
});
