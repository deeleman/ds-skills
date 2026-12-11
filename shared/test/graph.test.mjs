import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { affectedPairs, allowedTargets, dependents } from "../scripts/graph.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const path = (relative) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const set = await loadTokenSet(path("fixtures/design-system/src/tokens/index.ts"), path("fixtures/design-system/src/brands/fernwood/index.ts"));
const paths = (found) => found.map(({ path }) => path);

describe("dependents", () => {
  it("finds the semantic tokens a per-mode brand colour reaches, in that mode only", () => {
    const found = dependents(set, { tier: "brand", path: "brand.color.forest.light" });
    assert.ok(paths(found).includes("bg.brand.strong"));
    assert.ok(paths(found).includes("text.brand"));
    assert.ok(found.every(({ modes }) => modes.join() === "light"));
  });

  it("follows the Reversed Palette: a step is reached in dark mode through its mirror", () => {
    const found = dependents(set, { tier: "primitive", path: "color.gray.10" });
    const inverse = found.find(({ path }) => path === "text.inverse.primary");
    assert.deepEqual(inverse.modes, ["light"]);
    const primary = found.find(({ path }) => path === "text.primary");
    assert.deepEqual(primary.modes, ["dark"]);
  });

  it("reaches component tokens through a Text Variant", () => {
    const found = dependents(set, { tier: "primitive", path: "fontSize.sm" });
    assert.ok(paths(found).includes("textVariant.label.md.fontSize"));
    assert.ok(found.some(({ tier, path }) => tier === "component" && path === "button.text.sm"));
  });

  it("reaches component tokens from a re-pointed semantic token, and never lists the token itself", () => {
    const found = dependents(set, { tier: "semantic", path: "textVariant.label.md.fontSize" });
    assert.ok(paths(found).includes("button.text.sm"));
    assert.ok(!paths(found).includes("textVariant.label.md.fontSize"));
  });
});

describe("affectedPairs", () => {
  it("lists the contrast pairs either side of which is affected", () => {
    const pairs = affectedPairs(set, ["text.onBrand"]);
    assert.ok(pairs.some(({ fg, bg }) => fg === "text.onBrand" && bg === "bg.brand.strong"));
    assert.ok(pairs.every(({ fg, bg }) => fg === "text.onBrand" || bg === "text.onBrand"));
  });
});

describe("allowedTargets", () => {
  it("offers a semantic colour every primitive and brand colour", () => {
    const targets = allowedTargets(set, { tier: "semantic", path: "bg.brand.strong" });
    assert.ok(targets.includes("color.teal.60"));
    assert.ok(targets.includes("brand.color.forest"));
    assert.ok(!targets.includes("space.md"));
  });

  it("offers a component token only steps of its own scale", () => {
    const targets = allowedTargets(set, { tier: "component", path: "button.radius" });
    assert.ok(targets.length > 1);
    assert.ok(targets.every((target) => target.startsWith("radius.")));
  });

  it("offers a Text Variant reference whole Text Variants", () => {
    const targets = allowedTargets(set, { tier: "component", path: "button.text.md" });
    assert.ok(targets.includes("textVariant.body.md"));
    assert.ok(!targets.some((target) => target.endsWith(".fontSize")));
  });
});
