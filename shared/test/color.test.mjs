import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contrastRatio, deltaEOK, normalizeColor, oklchToRgb, parseColor, rgbToOklch, toHex } from "../scripts/color.mjs";

describe("parseColor", () => {
  it("reads every supported notation of the same colour as equal", () => {
    const forms = ["#2F5D50", "#2f5d50", "#2f5d50ff", "rgb(47, 93, 80)", "rgb(47 93 80)", "rgba(47,93,80,1)", "hsl(163 33% 27.4%)"];
    for (const form of forms) assert.equal(normalizeColor(form), "#2F5D50", form);
  });

  it("expands short hex and keeps alpha", () => {
    assert.equal(normalizeColor("#fff"), "#FFFFFF");
    assert.equal(normalizeColor("#0008"), "#00000088");
    assert.equal(normalizeColor("rgba(0, 0, 0, 0.5)"), "#00000080");
    assert.equal(normalizeColor("rgb(0 0 0 / 50%)"), "#00000080");
  });

  it("reads named colours and transparent", () => {
    assert.equal(normalizeColor("white"), "#FFFFFF");
    assert.equal(normalizeColor("RebeccaPurple"), "#663399");
    assert.equal(parseColor("transparent").a, 0);
  });

  it("reads oklch", () => {
    assert.equal(normalizeColor("oklch(1 0 0)"), "#FFFFFF");
    assert.equal(normalizeColor("oklch(0% 0 0)"), "#000000");
  });

  it("returns null for anything that is not a colour", () => {
    for (const input of ["#ggg", "#12345", "rgb(1, 2)", "blurple", "", "var(--brand)"]) assert.equal(parseColor(input), null, input);
  });
});

describe("OKLCH conversion", () => {
  it("round-trips sRGB colours", () => {
    for (const hex of ["#2F5D50", "#1A73E8", "#D93025", "#F9AB00", "#777777"]) {
      assert.equal(toHex(oklchToRgb(rgbToOklch(parseColor(hex)))), hex);
    }
  });

  it("maps out-of-gamut colours into sRGB instead of clipping channels", () => {
    const { r, g, b } = oklchToRgb({ l: 0.7, c: 0.4, h: 150 });
    for (const channel of [r, g, b]) assert.ok(channel >= 0 && channel <= 1);
  });
});

describe("contrastRatio", () => {
  it("matches WCAG reference values", () => {
    assert.equal(contrastRatio("#000", "#fff"), 21);
    assert.equal(contrastRatio("#fff", "#fff"), 1);
    assert.equal(contrastRatio("#767676", "#fff").toFixed(2), "4.54");
  });

  it("is symmetric", () => {
    assert.equal(contrastRatio("#2F5D50", "#F6F1E7"), contrastRatio("#F6F1E7", "#2F5D50"));
  });

  it("composites a translucent foreground over the background", () => {
    assert.equal(contrastRatio("#00000000", "#ffffff"), 1);
    assert.ok(contrastRatio("rgba(0,0,0,0.5)", "#fff") < contrastRatio("#000", "#fff"));
  });
});

describe("deltaEOK", () => {
  it("is zero for equal colours and small for near-duplicates", () => {
    assert.equal(deltaEOK("#fff", "white"), 0);
    assert.ok(deltaEOK("#E5E7EB", "#E4E4E7") < 0.015);
    assert.ok(deltaEOK("#2F5D50", "#D93025") > 0.2);
  });
});
