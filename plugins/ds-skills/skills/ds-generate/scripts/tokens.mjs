// Copied from shared/scripts/tokens.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Loads a token set and resolves references between tiers. Shared by
// validate.mjs and emit-dtcg.mjs; the generated `createTheme` follows the
// same rules at runtime.
//
// Token set contract (the entry module, usually <tokens path>/index.ts, or index.js in JavaScript):
//   export const primitive = { color: { white, black, gray: { 10..100 }, <hue>: { 10..100 } }, space, radius, … }
//   export const semantic  = { bg, text, border, …, textVariant }
//   export const component = { button, … }
//   export const pairs     = [{ fg: "text.primary", bg: "bg.surface.default", min: 4.5 }, …]
// and the Brand Theme module:
//   export const brand = { name, color: { <name>: "#…" | { light: "#…", dark: "#…" } }, fontFamily, … }
//
// Primitive leaves hold raw values. Semantic and Component leaves hold
// references, written as a path string ("color.gray.10", "brand.color.forest",
// "radius.md") or as { ref, dark?, alpha? }. Plain objects without `ref` are
// groups or composites (such as a Text Variant) whose leaves are references.
// A primitive may be a platform composite, { web, native }, holding one value
// per Target Platform (a shadow: a box-shadow string on web, shadow props and
// elevation on React Native); it is a single token.

import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export const MODES = ["light", "dark"];
const NEUTRAL_FAMILIES = new Set(["gray", "neutral"]);

/** Imports the token set and, when given, the Brand Theme. */
export async function loadTokenSet(tokensEntry, brandEntry) {
  const tokens = await import(pathToFileURL(resolve(tokensEntry)).href);
  const brand = brandEntry ? (await import(pathToFileURL(resolve(brandEntry)).href)).brand : undefined;
  return {
    primitive: tokens.primitive ?? {},
    semantic: tokens.semantic ?? {},
    component: tokens.component ?? {},
    pairs: tokens.pairs ?? [],
    brand,
  };
}

/**
 * Loads a token set in a child Node process, so files edited since this
 * process started are read afresh: imports are cached for a process's life.
 */
export function loadTokenSetFresh(tokensEntry, brandEntry) {
  const script = `const { loadTokenSet } = await import(${JSON.stringify(import.meta.url)});
const [tokens, brand] = JSON.parse(process.argv[1]);
process.stdout.write(JSON.stringify(await loadTokenSet(tokens, brand ?? undefined)));`;
  const args = JSON.stringify([resolve(tokensEntry), brandEntry ? resolve(brandEntry) : null]);
  return JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", script, args], { encoding: "utf8", maxBuffer: 1 << 26 }));
}

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
export const isReference = (value) => typeof value === "string" || (isPlainObject(value) && "ref" in value);
export const isPlatformComposite = (value) => isPlainObject(value) && "web" in value && "native" in value;

/**
 * Visits every leaf of a tier. Leaves are values that are not plain objects,
 * plus { ref } objects in referencing tiers and { light, dark } brand colours.
 */
export function walkLeaves(tree, visit, { referencing = false } = {}, path = []) {
  for (const [key, value] of Object.entries(tree)) {
    const here = [...path, key];
    const isLeaf =
      !isPlainObject(value) ||
      (referencing && "ref" in value) ||
      ("light" in value && "dark" in value) ||
      isPlatformComposite(value);
    if (isLeaf) visit(here.join("."), value);
    else walkLeaves(value, visit, { referencing }, here);
  }
}

function lookup(tree, path) {
  return path.split(".").reduce((node, key) => (isPlainObject(node) || Array.isArray(node) ? node[key] : undefined), tree);
}

/** The colour families of a primitive set, split into neutral and hues. */
export function colorFamilies(primitive) {
  const families = Object.entries(primitive.color ?? {}).filter(([, value]) => isPlainObject(value));
  return {
    neutral: families.filter(([name]) => NEUTRAL_FAMILIES.has(name)).map(([name]) => name),
    hues: families.filter(([name]) => !NEUTRAL_FAMILIES.has(name)).map(([name]) => name),
  };
}

/**
 * The reference a light-mode path takes in dark mode under the Reversed
 * Palette: color.<family>.<N> -> color.<family>.<110 - N>, white <-> black.
 * Everything else (scales, brand references) keeps its path. See darkPath for
 * the full rule, which also covers Overrides and translucent references.
 */
export function reversedPath(path) {
  if (path === "color.white") return "color.black";
  if (path === "color.black") return "color.white";
  const step = path.match(/^color\.([\w-]+)\.(\d+)$/);
  return step ? `color.${step[1]}.${110 - Number(step[2])}` : path;
}

/**
 * The path a reference takes in a mode. Translucent references (with alpha:
 * scrims, washes) keep their colour in dark mode, since a scrim stays dark;
 * everything else follows the Reversed Palette unless it gives `dark`.
 */
export function darkPath(reference, mode) {
  const { ref, dark, alpha } = typeof reference === "string" ? { ref: reference } : reference;
  if (mode !== "dark") return ref;
  return dark ?? (alpha !== undefined ? ref : reversedPath(ref));
}

/** Which tier a reference path points into. */
export function targetTier(set, path) {
  if (path.startsWith("brand.")) return "brand";
  const root = path.split(".")[0];
  if (root in set.semantic) return "semantic";
  if (root in set.primitive) return "primitive";
  return null;
}

/**
 * Resolves a reference to a raw value in one Theme Mode, following chains
 * (component -> semantic -> primitive). Returns { value, alpha?, path } or
 * { error } describing why it cannot be resolved.
 */
export function resolveReference(set, reference, mode, seen = []) {
  const { ref, dark, alpha } = typeof reference === "string" ? { ref: reference } : reference;
  if (typeof ref !== "string") return { error: `reference is not a path: ${JSON.stringify(reference)}` };
  const path = darkPath(reference, mode);
  if (seen.includes(path)) return { error: `circular reference: ${[...seen, path].join(" -> ")}` };

  const tier = targetTier(set, path);
  if (tier === "brand") {
    if (!set.brand) return { error: `${path} needs a Brand Theme` };
    const value = lookup(set.brand, path.slice("brand.".length));
    if (value === undefined) return { error: `${path} is not in the Brand Theme` };
    const modeValue = isPlainObject(value) && "light" in value ? value[mode] : value;
    return { value: modeValue, path, ...(alpha !== undefined && { alpha }) };
  }
  if (tier === "primitive") {
    const value = lookup(set.primitive, path);
    if (value === undefined || (isPlainObject(value) && !isPlatformComposite(value))) return { error: `${path} is not a primitive token` };
    return { value, path, ...(alpha !== undefined && { alpha }) };
  }
  if (tier === "semantic") {
    const target = lookup(set.semantic, path);
    if (target === undefined) return { error: `${path} is not a semantic token` };
    if (!isReference(target)) return { value: target, path, composite: true };
    // A component referencing a semantic token takes that token's own mode rule.
    const resolved = resolveReference(set, target, mode, [...seen, path]);
    return resolved.error || alpha === undefined ? resolved : { ...resolved, alpha };
  }
  return { error: `${path} does not point into any tier` };
}

/**
 * Why a tier may not reference a path, or null when it may: semantic tokens
 * point at primitives or the Brand Theme, component tokens at semantic tokens
 * or non-colour primitive scales.
 */
export function tierRuleViolation(set, tier, ref) {
  const target = targetTier(set, ref);
  if (tier === "semantic" && target === "semantic") return `references ${ref}, another semantic token; reference a primitive or the Brand Theme`;
  if (tier === "component" && (target === "brand" || ref.startsWith("color."))) return `references ${ref} directly; components use semantic colours`;
  return null;
}
