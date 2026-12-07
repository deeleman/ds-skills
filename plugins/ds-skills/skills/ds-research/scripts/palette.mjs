#!/usr/bin/env node
// Copied from shared/scripts/palette.mjs by scripts/sync-shared.mjs. Do not edit this copy: edit the source, then run `npm run sync-shared`.
// Generates a 10-step colour family (steps 10..100, 10 lightest) from one seed
// colour, and derives its dark-mode twin with the Reversed Palette rule:
// the dark value of step N is the light value of step 110 - N.
//
// Usage:
//   node palette.mjs ramp <colour> [--neutral]
//   node palette.mjs ramp "#2F5D50"
//   node palette.mjs ramp "#6B7280" --neutral
//
// Prints JSON: { seed, anchorStep, light: { "10": "#…", … }, dark: { … }, contrast, warnings }.
// The seed is kept exactly at the step whose lightness is closest to it.
// Every family is solved to meet CONTRAST_TARGETS; misses are listed in warnings.

import { isMain } from "./cli.mjs";
import { contrastRatio, oklchToRgb, parseColor, rgbToOklch, toHex } from "./color.mjs";

export const STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

// Default OKLCH lightness per step. Steps 50 and 60 are then solved per family
// (see CONTRAST_TARGETS), because equal lightness gives different WCAG
// contrast depending on hue.
export const LIGHTNESS = { 10: 0.975, 20: 0.94, 30: 0.885, 40: 0.8, 50: 0.66, 60: 0.54, 70: 0.47, 80: 0.4, 90: 0.32, 100: 0.24 };

// Share of the family's peak chroma at each step: muted at the light end,
// strongest around 60, easing off again towards the darkest steps.
const CHROMA = { 10: 0.12, 20: 0.25, 30: 0.45, 40: 0.7, 50: 0.9, 60: 1, 70: 0.95, 80: 0.85, 90: 0.7, 100: 0.55 };

// Neutrals keep a hint of the seed's hue (warm or cool grays) and no more.
const NEUTRAL_MAX_CHROMA = 0.02;

// Solved steps aim this far above each target, so rounding to hex never
// drops a ratio below it.
const MARGIN = 0.05;

// Guarantees every family meets, in both modes. With the Reversed Palette,
// dark step 60 is light step 50 and dark step 10 is light step 100, so the
// dark-mode text guarantee is "50 on 100".
//   60 on 10  >= 4.5  text on the lightest surface (light mode)
//   50 on 100 >= 4.5  text on the darkest surface (dark mode)
//   50 on 10  >= 3    icons and control borders (light mode)
//   60 on 100 >= 3    icons and control borders (dark mode)
export const CONTRAST_TARGETS = [
  { step: 60, on: 10, min: 4.5 },
  { step: 50, on: 100, min: 4.5 },
  { step: 50, on: 10, min: 3 },
  { step: 60, on: 100, min: 3 },
];

function closestStep(lightness) {
  return STEPS.reduce((best, step) =>
    Math.abs(LIGHTNESS[step] - lightness) < Math.abs(LIGHTNESS[best] - lightness) ? step : best,
  );
}

// The step a seed is kept at. Usually the step closest in lightness, but a
// seed too light to be text at step 60 moves to 50, and one too light for
// 3:1 at step 50 moves to 40, so the seed never breaks a contrast target.
function anchorFor(color, lightness, lightest) {
  let step = closestStep(lightness);
  if (step === 60 && contrastRatio(color, lightest) < 4.5 + MARGIN) step = 50;
  if (step === 50 && contrastRatio(color, lightest) < 3 + MARGIN) step = 40;
  return step;
}

// The lightest value in [low, high] for which passes(l) holds, assuming
// passes holds for every value below it. Returns null if even low fails.
function lightestPassing(low, high, passes) {
  if (!passes(low)) return null;
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2;
    if (passes(mid)) low = mid;
    else high = mid;
  }
  return low;
}

/**
 * Builds a colour family from a seed colour.
 * Returns { anchorStep, steps: { 10: "#…", …, 100: "#…" }, warnings: string[] }.
 * The seed is kept exactly at the step whose lightness is closest to its own
 * (moved lighter-numbered if it would break a contrast target there), unless
 * the family is neutral. Warnings list contrast targets the family still
 * misses, which only happens with seeds that leave no room to solve around.
 */
export function ramp(seed, { neutral = false } = {}) {
  const color = parseColor(seed);
  if (!color) throw new Error(`Not a colour: ${seed}`);
  const { l, c, h } = rgbToOklch(color);
  const closest = closestStep(l);
  const peakFrom = (step) => (neutral ? Math.min(c, NEUTRAL_MAX_CHROMA) : c / CHROMA[step]);
  const lightest = oklchToRgb({ l: LIGHTNESS[10], c: peakFrom(closest) * CHROMA[10], h });
  const anchorStep = neutral ? null : anchorFor(color, l, lightest);
  const peak = peakFrom(anchorStep ?? closest);
  const at = (step, lightness) => oklchToRgb({ l: lightness, c: peak * CHROMA[step], h });

  const lightness = { ...LIGHTNESS };
  if (anchorStep) lightness[anchorStep] = l;
  const rgb = Object.fromEntries(STEPS.map((step) => [step, at(step, lightness[step])]));
  if (anchorStep) rgb[anchorStep] = { ...color, a: 1 };

  // Step 60: as light as possible while still reaching 4.5:1 on step 10.
  if (anchorStep !== 60) {
    const solved = lightestPassing(0.2, LIGHTNESS[60], (value) => contrastRatio(at(60, value), rgb[10]) >= 4.5 + MARGIN);
    if (solved !== null) {
      lightness[60] = solved;
      rgb[60] = at(60, solved);
    }
  }
  // Step 50: light enough for 4.5:1 on step 100, dark enough for 3:1 on step 10.
  if (anchorStep !== 50) {
    const darkest = lightestPassing(lightness[60], 0.95, (value) => contrastRatio(at(50, value), rgb[10]) >= 3 + MARGIN);
    if (darkest !== null) {
      const value = Math.min(LIGHTNESS[50], darkest);
      lightness[50] = Math.max(value, lightness[60] + 0.02);
      rgb[50] = at(50, lightness[50]);
    }
  }
  // Step 100: dark enough for 4.5:1 under step 50 and 3:1 under step 60.
  // Darkening 100 is safe, unlike lightening 50, which would break 50 on 10.
  if (anchorStep !== 100) {
    const iconsPass = (value) => contrastRatio(rgb[60], at(100, value)) >= 3 + MARGIN;
    const textPasses = (value) => iconsPass(value) && contrastRatio(rgb[50], at(100, value)) >= 4.5 + MARGIN;
    if (!textPasses(lightness[100])) {
      // Some mid-tone seeds cannot reach 4.5:1 even on black; secure 3:1 then.
      const deepest =
        lightestPassing(0.02, lightness[100], textPasses) ?? lightestPassing(0.02, lightness[100], iconsPass);
      if (deepest !== null) {
        lightness[100] = deepest;
        rgb[100] = at(100, deepest);
      }
    }
  }
  // Keep the darker steps strictly darker than step 60.
  for (const step of [70, 80, 90]) {
    const previous = lightness[step - 10];
    if (step !== anchorStep && lightness[step] >= previous - 0.02) {
      lightness[step] = previous - 0.04;
      rgb[step] = at(step, lightness[step]);
    }
  }

  const steps = Object.fromEntries(STEPS.map((step) => [step, toHex(rgb[step])]));
  const warnings = CONTRAST_TARGETS.flatMap(({ step, on, min }) => {
    const ratio = contrastRatio(steps[step], steps[on]);
    return ratio < min ? [`step ${step} on step ${on} is ${ratio.toFixed(2)}:1, below ${min}:1`] : [];
  });
  return { anchorStep, steps, warnings };
}

/** The dark-mode twin of a family: step N takes the light value of step 110 - N. */
export function reverse(steps) {
  return Object.fromEntries(STEPS.map((step) => [step, steps[110 - step]]));
}

// Contrast of each step against the two ends of its own family, which is
// what text and icons are most often placed on.
function contrastSummary(steps) {
  return Object.fromEntries(
    STEPS.map((step) => [
      step,
      {
        onStep10: Number(contrastRatio(steps[step], steps[10]).toFixed(2)),
        onStep100: Number(contrastRatio(steps[step], steps[100]).toFixed(2)),
      },
    ]),
  );
}

function main(argv) {
  const [command, seed, ...flags] = argv;
  if (command !== "ramp" || !seed) {
    console.error("Usage: node palette.mjs ramp <colour> [--neutral]");
    process.exit(2);
  }
  const { anchorStep, steps, warnings } = ramp(seed, { neutral: flags.includes("--neutral") });
  const result = { seed, anchorStep, light: steps, dark: reverse(steps), contrast: contrastSummary(steps), warnings };
  console.log(JSON.stringify(result, null, 2));
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
