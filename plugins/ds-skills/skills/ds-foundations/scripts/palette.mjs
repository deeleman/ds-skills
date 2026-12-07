#!/usr/bin/env node
// Copied from shared/scripts/palette.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Generates a 10-step colour family (steps 10..100, 10 lightest) from one seed
// colour, and derives its dark-mode twin with the Reversed Palette rule:
// the dark value of step N is the light value of step 110 - N.
//
// Usage:
//   node palette.mjs ramp <colour> [--neutral]
//   node palette.mjs ramp "#2F5D50"
//   node palette.mjs ramp "#6B7280" --neutral
//   node palette.mjs nearest <colour> <family.json> [<family.json> …]
//
// Prints JSON: { seed, hue, chroma, anchorStep, light: { "10": "#…", … }, dark: { … }, contrast, warnings }.
// hue and chroma are the seed's OKLCH values, for checking families stay apart
// (hue is null for an achromatic seed). The seed is kept exactly at the step
// whose lightness is closest to it. Steps 50, 60 and 100 are solved towards
// CONTRAST_TARGETS; a target the seed leaves no room for is listed in warnings.

import { readFileSync } from "node:fs";
import { isMain } from "./cli.mjs";
import { contrastRatio, deltaEOK, oklchToRgb, parseColor, rgbToOklch, toHex } from "./color.mjs";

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

// The least OKLCH lightness between neighbouring steps, and the least OKLab
// distance below which two neighbours are reported as nearly identical.
const MIN_GAP = 0.04;
const MIN_DISTINCT = 0.025;

// The darkest step 100 may get when solving for text contrast: dark enough
// for text, light enough to still read as a tinted fill rather than black.
const MIN_DEEPEST = 0.18;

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
 * misses and neighbouring steps that came out nearly identical; both only
 * happen with seeds that leave no room to solve around.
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
  // A seed anchored at 40 or lighter-numbered moves the steps above it: spread
  // them between step 10 and the seed in the default proportions, so the
  // family has no jump into the seed.
  if (anchorStep && anchorStep > 10 && anchorStep <= 40) {
    for (const step of STEPS.filter((step) => step > 10 && step < anchorStep)) {
      const share = (LIGHTNESS[10] - LIGHTNESS[step]) / (LIGHTNESS[10] - LIGHTNESS[anchorStep]);
      lightness[step] = LIGHTNESS[10] - (LIGHTNESS[10] - l) * share;
    }
  }
  const rgb = Object.fromEntries(STEPS.map((step) => [step, at(step, lightness[step])]));
  if (anchorStep) rgb[anchorStep] = { ...color, a: 1 };
  const place = (step, value) => {
    lightness[step] = value;
    rgb[step] = at(step, value);
  };

  // Step 50: as light as its default allows while still reaching 3:1 on step
  // 10, and visibly darker than step 40.
  if (anchorStep !== 50) {
    const darkest = lightestPassing(0.2, 0.95, (value) => contrastRatio(at(50, value), rgb[10]) >= 3 + MARGIN);
    place(50, Math.min(LIGHTNESS[50], darkest ?? LIGHTNESS[50], lightness[40] - MIN_GAP));
  }
  // Step 60: as light as possible while still reaching 4.5:1 on step 10, and
  // visibly darker than step 50.
  if (anchorStep !== 60) {
    const solved = lightestPassing(0.15, LIGHTNESS[60], (value) => contrastRatio(at(60, value), rgb[10]) >= 4.5 + MARGIN);
    place(60, Math.min(solved ?? LIGHTNESS[60], lightness[50] - MIN_GAP));
  }
  // Steps 70 to 90: never closer than MIN_GAP to the step before.
  for (const step of [70, 80, 90]) {
    if (step !== anchorStep && lightness[step] > lightness[step - 10] - MIN_GAP) place(step, lightness[step - 10] - MIN_GAP);
  }
  // Step 100: dark enough for 4.5:1 under step 50 and 3:1 under step 60.
  // Darkening 100 is safe, unlike lightening 50, which would break 50 on 10.
  if (anchorStep !== 100) {
    if (lightness[100] > lightness[90] - MIN_GAP) place(100, lightness[90] - MIN_GAP);
    const iconsPass = (value) => contrastRatio(rgb[60], at(100, value)) >= 3 + MARGIN;
    const textPasses = (value) => iconsPass(value) && contrastRatio(rgb[50], at(100, value)) >= 4.5 + MARGIN;
    if (!textPasses(lightness[100])) {
      // Some mid-tone seeds cannot reach 4.5:1 even on black; secure 3:1 then.
      // Never below MIN_DEEPEST: a near-black step 100 becomes the dark
      // mode's weak fill and would vanish into the page.
      // Icons (3:1) may go deeper when they must; text gives way first, and the
      // warning tells /ds-generate to use step 40 for dark-mode text instead.
      const deepest =
        lightestPassing(MIN_DEEPEST, lightness[100], textPasses) ??
        lightestPassing(MIN_DEEPEST, lightness[100], iconsPass) ??
        lightestPassing(0.08, lightness[100], iconsPass);
      if (deepest !== null) place(100, deepest);
    }
  }

  const steps = Object.fromEntries(STEPS.map((step) => [step, toHex(rgb[step])]));
  const warnings = [
    ...CONTRAST_TARGETS.flatMap(({ step, on, min }) => {
      const ratio = contrastRatio(steps[step], steps[on]);
      return ratio < min ? [`step ${step} on step ${on} is ${ratio.toFixed(2)}:1, below ${min}:1`] : [];
    }),
    ...STEPS.slice(1).flatMap((step) =>
      deltaEOK(steps[step - 10], steps[step]) < MIN_DISTINCT
        ? [`steps ${step - 10} and ${step} are nearly identical (${steps[step - 10]}, ${steps[step]})`]
        : [],
    ),
  ];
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

/**
 * The step closest to a colour across families, as { family, step, value,
 * distance } (OKLab distance). families maps a name to { 10: "#…", … }.
 */
export function nearest(colour, families) {
  let best = null;
  for (const [family, steps] of Object.entries(families)) {
    for (const [step, value] of Object.entries(steps)) {
      const distance = deltaEOK(colour, value);
      if (!best || distance < best.distance) best = { family, step: Number(step), value, distance: Math.round(distance * 1000) / 1000 };
    }
  }
  return best;
}

function usage(problem) {
  if (problem) console.error(problem);
  console.error("Usage: node palette.mjs ramp <colour> [--neutral]\n       node palette.mjs nearest <colour> <family.json> [<family.json> …]");
  process.exit(2);
}

function main(argv) {
  const [command, seed, ...flags] = argv;
  if (command === "nearest" && seed && flags.length > 0) {
    // Each file is the JSON this script prints for "ramp"; its light steps are compared.
    const families = Object.fromEntries(
      flags.map((file) => [file.replace(/^.*\//, "").replace(/\.json$/, ""), JSON.parse(readFileSync(file, "utf8")).light]),
    );
    if (!parseColor(seed)) usage(`"${seed}" is not a colour.`);
    console.log(JSON.stringify(nearest(seed, families)));
    return;
  }
  if (command !== "ramp" || !seed) usage();
  if (!parseColor(seed)) usage(`"${seed}" is not a colour. Use hex with its # (quoted in the shell), rgb(), hsl(), oklch() or a CSS colour name.`);
  const { anchorStep, steps, warnings } = ramp(seed, { neutral: flags.includes("--neutral") });
  const { c, h } = rgbToOklch(parseColor(seed));
  const result = {
    seed,
    hue: c < 0.005 ? null : Math.round(h),
    chroma: Math.round(c * 1000) / 1000,
    anchorStep,
    light: steps,
    dark: reverse(steps),
    contrast: contrastSummary(steps),
    warnings,
  };
  console.log(JSON.stringify(result, null, 2));
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
