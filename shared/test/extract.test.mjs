import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { extract } from "../scripts/extract.mjs";

const fixture = fileURLToPath(new URL("../../fixtures/legacy-react-app", import.meta.url));
const result = extract(fixture);
const values = (category) => result.values[category].map((entry) => entry.value);

describe("extract on the legacy fixture", () => {
  it("scans style and script files, skipping package.json", () => {
    assert.equal(result.filesScanned, 9);
  });

  it("detects both React DOM and React Native code, and the Tailwind config", () => {
    assert.ok(result.platform.reactDom > 0);
    assert.ok(result.platform.reactNative > 0);
    assert.equal(result.platform.tailwindConfig, true);
  });

  it("merges every spelling of a colour into one entry", () => {
    const white = result.colors.find((color) => color.hex === "#FFFFFF");
    for (const spelling of ["#fff", "white", "#FFFFFF", "#ffffff"]) assert.ok(white.written.includes(spelling), spelling);
    const brand = result.colors.find((color) => color.hex === "#2F5D50");
    assert.equal(brand.count, 7);
  });

  it("records the property or config key a colour sits under", () => {
    assert.ok(result.colors.find((color) => color.hex === "#234740").properties["brand-dark"]);
    assert.ok(result.colors.find((color) => color.hex === "#D93025").properties.danger);
  });

  it("keeps translucent colours apart from opaque ones", () => {
    assert.ok(result.colors.some((color) => color.hex === "#00000080"));
  });

  it("clusters near-duplicate colours without lumping pale tints of different hues", () => {
    assert.ok(result.colorClusters.some((cluster) => cluster.hexes.includes("#E5E7EB") && cluster.hexes.includes("#E4E4E7")));
    assert.ok(!result.colorClusters.some((cluster) => cluster.hexes.includes("#F6F1E7") && cluster.hexes.includes("#FCE8E6")));
  });

  it("collects CSS custom properties and Sass variables, multi-layer values included", () => {
    const names = result.variables.map((variable) => variable.name);
    assert.ok(names.includes("--primary") && names.includes("$card-border"));
    assert.match(result.variables.find((variable) => variable.name === "$card-shadow").value, /0 1px 2px/);
  });

  it("reads full font stacks", () => {
    assert.ok(values("fontFamily").includes("Inter, Helvetica Neue, Arial, sans-serif"));
  });

  it("treats unitless numbers in scripts as pixels and splits shorthands", () => {
    assert.ok(values("spacing").includes("16px"));
    assert.ok(values("spacing").includes("18px"));
    assert.ok(values("radius").includes("999px"));
  });

  it("keeps unitless CSS line heights as ratios", () => {
    assert.ok(values("lineHeight").includes("1.5"));
  });

  it("records hairline borders, border shorthands, durations and easings", () => {
    assert.ok(values("borderWidth").includes("hairline"));
    assert.ok(values("borderWidth").includes("4px"));
    assert.deepEqual(values("duration").sort(), ["150ms", "200ms", "250ms"]);
    assert.ok(values("easing").includes("cubic-bezier(0.2, 0, 0, 1)"));
    assert.ok(values("zIndex").includes("9999"));
    assert.ok(values("elevation").includes("3"));
  });

  it("collects Tailwind utility classes", () => {
    assert.ok(result.tailwind.some((entry) => entry.className === "rounded-pill"));
  });

  it("caps locations per entry", () => {
    const capped = extract(fixture, { maxLocations: 1 });
    assert.ok(capped.colors.every((color) => color.locations.length <= 1));
  });
});
