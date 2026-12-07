import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contrastRatio, deltaEOK, relativeLuminance, parseColor, rgbToOklch } from "../scripts/color.mjs";
import { CONTRAST_TARGETS, nearest, ramp, reverse, STEPS } from "../scripts/palette.mjs";

// Seeds across the hue wheel and lightness range, including awkward ones.
const SEEDS = ["#2F5D50", "#1A73E8", "#D93025", "#F9AB00", "#1E8E3E", "#7C3AED", "#E9DDD6", "#C8553D", "#D97706", "#B45309", "#BE123C", "#00FFFF", "#FFFF00", "#000000", "#FFFFFF"];

describe("ramp", () => {
  for (const seed of SEEDS) {
    it(`builds ten steps from ${seed}, darkest last`, () => {
      const { steps } = ramp(seed);
      assert.deepEqual(Object.keys(steps).map(Number), STEPS);
      const luminance = STEPS.map((step) => relativeLuminance(parseColor(steps[step])));
      for (let i = 1; i < luminance.length; i++) assert.ok(luminance[i] < luminance[i - 1], `${seed}: step ${STEPS[i]} not darker`);
    });

    it(`keeps ${seed} exactly at its anchor step`, () => {
      const { anchorStep, steps } = ramp(seed);
      assert.equal(steps[anchorStep], seed.toUpperCase());
    });

    it(`keeps neighbouring steps from ${seed} visibly apart`, () => {
      const { steps } = ramp(seed);
      for (const step of STEPS.slice(1)) assert.ok(deltaEOK(steps[step - 10], steps[step]) >= 0.025, `${seed}: ${step - 10}/${step}`);
    });

    it(`meets every contrast target from ${seed} or reports the miss`, () => {
      const { steps, warnings } = ramp(seed);
      for (const { step, on, min } of CONTRAST_TARGETS) {
        const ratio = contrastRatio(steps[step], steps[on]);
        if (ratio < min) assert.ok(warnings.some((warning) => warning.startsWith(`step ${step} on step ${on}`)), `${seed}: unreported miss`);
      }
    });
  }

  it("meets every target for typical brand and feedback seeds", () => {
    for (const seed of ["#2F5D50", "#2563EB", "#7C3AED", "#F9AB00", "#D97706", "#B45309", "#BE123C"]) {
      assert.deepEqual(ramp(seed).warnings, [], seed);
    }
  });

  it("moves a seed too light for text at step 60 down to step 50", () => {
    assert.equal(ramp("#1A73E8").anchorStep, 50);
  });

  it("keeps neutrals nearly achromatic and meets every target", () => {
    for (const seed of ["#6B7280", "#78716C", "#808080"]) {
      const { anchorStep, steps, warnings } = ramp(seed, { neutral: true });
      assert.equal(anchorStep, null);
      assert.deepEqual(warnings, []);
      assert.ok(relativeLuminance(parseColor(steps[10])) > 0.9);
    }
  });

  it("rejects input that is not a colour", () => {
    assert.throws(() => ramp("not-a-colour"), /Not a colour/);
  });
});

describe("reverse", () => {
  it("gives dark step N the light value of step 110 - N", () => {
    const { steps } = ramp("#2F5D50");
    const dark = reverse(steps);
    for (const step of STEPS) assert.equal(dark[step], steps[110 - step]);
  });
});

describe("nearest", () => {
  it("finds the closest step across families", () => {
    const families = { green: ramp("#2F5D50").steps, blue: ramp("#1A73E8").steps };
    assert.deepEqual(nearest("#2F5D50", families), { family: "green", step: 70, value: "#2F5D50", distance: 0 });
    assert.equal(nearest("#284F44", families).step, 80);
  });
});

describe("step 100", () => {
  it("stays a tinted dark rather than near-black, so dark-mode weak fills keep their hue", () => {
    for (const seed of ["#1A73E8", "#1E8E3E", "#D93025", "#C8553D"]) {
      const { l } = rgbToOklch(parseColor(ramp(seed).steps[100]));
      assert.ok(l >= 0.179, `${seed}: ${l}`);
    }
  });

  it("always secures 3:1 for icons, even when dark-mode text cannot be met", () => {
    for (const seed of ["#1A73E8", "#1E8E3E", "#D93025", "#C8553D", "#BE123C"]) {
      assert.ok(!ramp(seed).warnings.some((warning) => warning.startsWith("step 60 on step 100")), seed);
    }
  });
});
