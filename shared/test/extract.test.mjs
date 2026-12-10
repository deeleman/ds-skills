import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseColor, rgbToOklch } from "../scripts/color.mjs";
import { classifyFamilies, extract, neutralSeedOf, statusOf } from "../scripts/extract.mjs";

const fixture = fileURLToPath(new URL("../../fixtures/legacy-react-app", import.meta.url));
const result = extract(fixture);
const variable = (name) => result.variables.find((entry) => entry.name === name);
const values = (category) => result.values[category].map((entry) => entry.value);

describe("extract on the legacy fixture", () => {
  it("scans style and script files, skipping package.json", () => {
    assert.equal(result.filesScanned, 9);
  });

  it("detects both React DOM and React Native code, and the Tailwind config", () => {
    assert.equal(result.platform.reactDom, 4);
    assert.equal(result.platform.reactNative, 2);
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

  it("collects class names", () => {
    assert.ok(result.classNames.some((entry) => entry.className === "rounded-pill"));
  });

  it("counts definitions apart from uses, and gives each colour its OKLCH values", () => {
    const brand = result.colors.find((color) => color.hex === "#2F5D50");
    assert.equal(brand.definitions, 2);
    assert.equal(brand.oklch.h, 173);
  });

  it("reads Tailwind theme keys and counts the classes that use them", () => {
    assert.equal(variable("colors.brand").value, "#2F5D50");
    assert.equal(variable("colors.brand").references, 1);
    assert.equal(variable("colors.danger").references, 0);
    assert.equal(variable("borderRadius.pill").references, 1);
  });

  it("counts uses through variables, and leaves pure definitions at zero", () => {
    assert.equal(result.colors.find((color) => color.hex === "#E4E4E7").uses, 1);
    assert.equal(result.colors.find((color) => color.hex === "#284F44").uses, 0);
    assert.equal(result.colors.find((color) => color.hex === "#2F5D50").uses, 6);
  });

  it("marks Tailwind keys applied by base styles as implicit", () => {
    assert.equal(variable("fontFamily.sans").implicit, true);
    assert.equal(variable("fontFamily.display").implicit, undefined);
  });

  it("finds CSS variables that are defined but never referenced", () => {
    assert.equal(variable("--primary").references, 0);
    assert.equal(variable("$card-border").references, 1);
  });

  it("files React Native shadow parts under shadow, not radius or sizing", () => {
    assert.ok(values("shadow").includes("shadowRadius: 6"));
    assert.ok(values("shadow").includes("shadowOffset: { width: 0, height: 2 }"));
    assert.ok(!values("radius").includes("6px") || result.values.radius.find((entry) => entry.value === "6px").count === 1);
    assert.ok(!values("sizing").includes("2px"));
  });

  it("records outline widths for focus rings", () => {
    assert.ok(result.values.borderWidth.find((entry) => entry.value === "2px").properties.outline);
  });

  it("accepts several paths, including single files", () => {
    const split = extract([join(fixture, "src"), join(fixture, "tailwind.config.js")]);
    assert.equal(split.filesScanned, 9);
    assert.equal(split.platform.tailwindConfig, true);
  });

  it("hints each colour's family, telling pale tints from greys", () => {
    const family = (hex) => result.colors.find((color) => color.hex === hex).family;
    assert.equal(family("#F6F1E7"), "tint");
    assert.equal(family("#E5E7EB"), "neutral");
    assert.equal(family("#2F5D50"), "hue");
    assert.equal(typeof result.neutralHue, "number");
  });

  it("picks the most used mid-lightness grey as the neutral seed", () => {
    assert.equal(result.neutralSeed, "#1F2328");
  });

  it("caps locations per entry", () => {
    const capped = extract(fixture, { maxLocations: 1 });
    assert.ok(capped.colors.every((color) => color.locations.length <= 1));
  });
});

describe("extract on the no-neutral fixture", () => {
  const noNeutral = extract(fileURLToPath(new URL("../../fixtures/no-neutral-app", import.meta.url)));

  it("finds no neutral seed when the only greys are white, black and a translucent shadow", () => {
    const neutrals = noNeutral.colors.filter((color) => color.family === "neutral").map((color) => color.hex);
    assert.deepEqual(neutrals.sort(), ["#000000", "#0000001F", "#FFFFFF"]);
    assert.equal(noNeutral.neutralSeed, null);
  });
});

describe("neutralSeedOf", () => {
  const seedOf = (entries) => {
    const colorList = entries.map(([hex, uses]) => ({ hex, uses, oklch: rgbToOklch(parseColor(hex)) }));
    return neutralSeedOf(colorList, classifyFamilies(colorList).families);
  };

  it("falls back to a pale grey when there is no mid-lightness one", () => {
    assert.equal(seedOf([["#FFFFFF", 9], ["#F5F5F5", 2], ["#000000", 4]]), "#F5F5F5");
  });

  it("ignores greys nothing uses", () => {
    assert.equal(seedOf([["#6B7280", 0], ["#FFFFFF", 3]]), null);
  });
});

describe("classifyFamilies", () => {
  const classify = (hexes) => classifyFamilies(hexes.map((hex) => ({ hex, uses: 1 })));
  const slate = ["#F8FAFC", "#F1F5F9", "#E2E8F0", "#CBD5E1", "#64748B", "#334155", "#0F172A"];
  const gray = ["#F9FAFB", "#F3F4F6", "#E5E7EB", "#D1D5DB", "#6B7280", "#374151", "#111827"];
  const stone = ["#FAFAF9", "#F5F5F4", "#E7E5E4", "#D6D3D1", "#78716C", "#44403C", "#1C1917"];
  const tints = ["#F6F1E7", "#E9DDD6", "#FEF2F2", "#EFF6FF", "#E3F1EC"];

  for (const [name, greys] of Object.entries({ slate, gray, stone })) {
    it(`keeps every ${name} grey neutral and every pale tint apart`, () => {
      const { families } = classify([...greys, ...tints]);
      for (const hex of greys) assert.equal(families.get(hex), "neutral", hex);
      for (const hex of tints) assert.equal(families.get(hex), "tint", hex);
    });
  }

  it("tells a blue tint from slate greys of the same hue", () => {
    const { families, neutralHue } = classify([...slate, "#EFF6FF"]);
    assert.ok(Math.abs(neutralHue - 255) <= 10, String(neutralHue));
    assert.equal(families.get("#E2E8F0"), "neutral");
    assert.equal(families.get("#EFF6FF"), "tint");
  });

  it("keeps saturated colours as hues", () => {
    assert.equal(classify([...gray, "#2F5D50"]).families.get("#2F5D50"), "hue");
  });

  it("without mid-lightness greys, has no undertone and keeps only achromatic colours neutral", () => {
    const { families, neutralHue } = classify(["#FFFFFF", "#F5F5F5", "#000000", "#F6F1E7"]);
    assert.equal(neutralHue, null);
    assert.deepEqual(["#FFFFFF", "#F5F5F5", "#000000"].map((hex) => families.get(hex)), ["neutral", "neutral", "neutral"]);
    assert.equal(families.get("#F6F1E7"), "tint");
  });
});

describe("statusOf", () => {
  it("reads the feedback role a name mentions, whatever its casing or separators", () => {
    assert.equal(statusOf("--toast-success"), "success");
    assert.equal(statusOf("errorBg"), "error");
    assert.equal(statusOf("colors.danger"), "error");
    assert.equal(statusOf("$caution-text"), "warning");
    assert.equal(statusOf("notice"), "info");
  });

  it("returns null for names without a feedback role, and does not match inside words", () => {
    assert.equal(statusOf("--brand-dark"), null);
    assert.equal(statusOf("infrastructure"), null);
    assert.equal(statusOf("tokenize"), null);
  });
});

describe("statusHints on the legacy fixture", () => {
  it("lists the colour under each role it is named for, with its usage and hue", () => {
    const error = result.statusHints.find((hint) => hint.status === "error");
    assert.equal(error.hex, "#D93025");
    assert.ok(error.names.includes("danger"));
    assert.equal(error.family, "hue");
    assert.ok(error.oklch.h > 0);
    assert.ok(error.locations.length > 0);
  });

  it("finds the success colour", () => {
    assert.ok(result.statusHints.some((hint) => hint.status === "success" && hint.hex === "#1E8E3E"));
  });
});
