#!/usr/bin/env node
// Copied from shared/scripts/validate.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Validates a generated token set against the kit's ground rules. Run at the
// end of every /ds-generate run; any error or failing pair is a blocker.
//
// Usage:
//   node validate.mjs <tokens entry> [--brand <brand entry>] [--modes light,dark] [--json]
//   node validate.mjs src/tokens/index.ts --brand src/brands/acme/index.ts
//
// Checks:
//   - primitive colours: at most one neutral family (none only warns: the user may
//     decline it), six hues by default and at most nine (seven to nine only warn: kept
//     brand hues, ADR 0008), steps 10..100, valid colours
//   - each tier references only the tier below: semantic -> primitive or Brand Theme,
//     component -> semantic or non-colour primitive scales; no literal values above primitives
//   - every reference resolves in every Theme Mode
//   - every contrast pair meets its minimum in every Theme Mode
// Lists Overrides (explicit dark values on reversible references) for review.
// Exits 1 when there is any error or failing pair.

import { isMain } from "./cli.mjs";
import { contrastRatio, parseColor, toHex } from "./color.mjs";
import { STEPS } from "./palette.mjs";
import { colorFamilies, darkPath, isReference, loadTokenSet, MODES, resolveReference, targetTier, walkLeaves } from "./tokens.mjs";

const DEFAULT_HUES = 6;
const MAX_HUES = 9;

function withAlpha(value, alpha) {
  const color = parseColor(value);
  if (!color) return null;
  return alpha === undefined ? color : { ...color, a: color.a * alpha };
}

function checkPrimitives(set, errors, warnings) {
  const { neutral, hues } = colorFamilies(set.primitive);
  if (neutral.length === 0) warnings.push("primitive.color has no neutral family (gray or neutral)");
  if (neutral.length > 1) errors.push(`primitive.color has ${neutral.length} neutral families; keep one`);
  if (hues.length > MAX_HUES) errors.push(`primitive.color has ${hues.length} hues (${hues.join(", ")}); the maximum is ${MAX_HUES}`);
  else if (hues.length > DEFAULT_HUES) {
    warnings.push(`primitive.color has ${hues.length} hues, more than the default ${DEFAULT_HUES}; record why in the decisions record`);
  }

  for (const [name, value] of Object.entries(set.primitive.color ?? {})) {
    if (typeof value === "string") {
      if (!["white", "black"].includes(name)) errors.push(`color.${name}: only white and black may sit outside a family`);
      if (!parseColor(value)) errors.push(`color.${name}: "${value}" is not a colour`);
      continue;
    }
    for (const [step, hex] of Object.entries(value)) {
      if (!STEPS.includes(Number(step))) errors.push(`color.${name}.${step}: steps run 10, 20, … 100`);
      if (!parseColor(hex)) errors.push(`color.${name}.${step}: "${hex}" is not a colour`);
    }
  }

  const overlap = Object.keys(set.semantic).filter((key) => key in set.primitive);
  if (overlap.length > 0) errors.push(`semantic and primitive share top-level names (${overlap.join(", ")}); references would be ambiguous`);
  if ("brand" in set.primitive || "brand" in set.semantic) errors.push(`"brand" is reserved for Brand Theme references`);
}

// Resolves one referencing leaf in every mode, checking which tier it may
// point into. Composites (a component pointing at a Text Variant) are
// expanded and each of their leaves resolved too.
function checkReference(set, tier, path, reference, modes, errors, overrides) {
  if (!isReference(reference)) {
    errors.push(`${tier}.${path}: literal value ${JSON.stringify(reference)}; ${tier} tokens must reference another token`);
    return;
  }
  const ref = typeof reference === "string" ? reference : reference.ref;
  const target = targetTier(set, ref);
  if (tier === "semantic" && target === "semantic") {
    errors.push(`${tier}.${path}: references ${ref}, another semantic token; reference a primitive or the Brand Theme`);
    return;
  }
  if (tier === "component" && (target === "brand" || ref.startsWith("color."))) {
    errors.push(`${tier}.${path}: references ${ref} directly; components use semantic colours`);
    return;
  }
  if (typeof reference === "object") {
    if (reference.alpha !== undefined && !(reference.alpha >= 0 && reference.alpha <= 1)) {
      errors.push(`${tier}.${path}: alpha must be between 0 and 1`);
    }
    const derived = darkPath({ ...reference, dark: undefined }, "dark");
    if (reference.dark !== undefined && ref.startsWith("color.") && reference.dark !== derived) {
      overrides.push({ token: `${tier}.${path}`, ref, reversed: derived, dark: reference.dark });
    }
  }
  for (const mode of modes) {
    const resolved = resolveReference(set, reference, mode);
    if (resolved.error) {
      errors.push(`${tier}.${path} (${mode}): ${resolved.error}`);
    } else if (resolved.composite) {
      walkLeaves(resolved.value, (leafPath, leaf) => {
        const leafResolved = resolveReference(set, leaf, mode);
        if (leafResolved.error) errors.push(`${tier}.${path} -> ${ref}.${leafPath} (${mode}): ${leafResolved.error}`);
      }, { referencing: true });
    }
  }
}

function checkPairs(set, modes, errors) {
  const results = [];
  for (const { fg, bg, min } of set.pairs) {
    for (const mode of modes) {
      const fgResolved = resolveReference(set, fg, mode);
      const bgResolved = resolveReference(set, bg, mode);
      if (fgResolved.error || bgResolved.error) {
        errors.push(`pair ${fg} on ${bg} (${mode}): ${fgResolved.error ?? bgResolved.error}`);
        continue;
      }
      const fgColor = withAlpha(fgResolved.value, fgResolved.alpha);
      const bgColor = withAlpha(bgResolved.value, bgResolved.alpha);
      if (!fgColor || !bgColor) {
        errors.push(`pair ${fg} on ${bg} (${mode}): both sides must resolve to colours`);
        continue;
      }
      if (bgColor.a < 1) {
        errors.push(`pair ${fg} on ${bg} (${mode}): the background must be opaque`);
        continue;
      }
      const ratio = Math.round(contrastRatio(fgColor, bgColor) * 100) / 100;
      results.push({ fg, bg, mode, fgValue: toHex(fgColor), bgValue: toHex(bgColor), min, ratio, pass: min === undefined || ratio >= min });
    }
  }
  return results;
}

/** Validates a loaded token set. Returns { errors, warnings, overrides, pairs, counts }. */
export function validate(set, { modes = MODES } = {}) {
  const errors = [];
  const warnings = [];
  const overrides = [];
  checkPrimitives(set, errors, warnings);

  const counts = { primitive: 0, semantic: 0, component: 0 };
  walkLeaves(set.primitive, () => counts.primitive++);
  for (const tier of ["semantic", "component"]) {
    walkLeaves(set[tier], (path, reference) => {
      counts[tier]++;
      checkReference(set, tier, path, reference, modes, errors, overrides);
    }, { referencing: true });
  }
  const pairs = checkPairs(set, modes, errors);
  return { errors, warnings, overrides, pairs, counts };
}

function report({ errors, warnings, overrides, pairs, counts }) {
  const lines = [`Tokens: ${counts.primitive} primitive, ${counts.semantic} semantic, ${counts.component} component.`];
  if (errors.length) lines.push("", `Errors (${errors.length}):`, ...errors.map((error) => `  - ${error}`));
  if (warnings.length) lines.push("", `Warnings (${warnings.length}):`, ...warnings.map((warning) => `  - ${warning}`));
  if (overrides.length) {
    lines.push("", `Overrides (${overrides.length}):`);
    for (const { token, ref, reversed, dark } of overrides) lines.push(`  - ${token}: dark uses ${dark} instead of ${reversed} (light ${ref})`);
  }
  const failing = pairs.filter((pair) => !pair.pass);
  lines.push("", `Contrast pairs: ${pairs.length - failing.length} of ${pairs.length} pass.`);
  for (const { fg, bg, mode, fgValue, bgValue, ratio, min } of failing) {
    lines.push(`  - FAIL ${fg} on ${bg} (${mode}): ${fgValue} on ${bgValue} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
  }
  return lines.join("\n");
}

async function main(argv) {
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const optionValues = new Set([option("--brand"), option("--modes")]);
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  if (!entry) {
    console.error("Usage: node validate.mjs <tokens entry> [--brand <brand entry>] [--modes light,dark] [--json]");
    process.exit(2);
  }
  const modes = option("--modes")?.split(",") ?? MODES;
  const result = validate(await loadTokenSet(entry, option("--brand")), { modes });
  console.log(argv.includes("--json") ? JSON.stringify(result, null, 2) : report(result));
  if (result.errors.length > 0 || result.pairs.some((pair) => !pair.pass)) process.exit(1);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
