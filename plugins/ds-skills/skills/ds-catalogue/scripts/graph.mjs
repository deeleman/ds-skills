// Copied from shared/scripts/graph.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// The reverse of a reference: which Semantic and Component Tokens depend on a
// token, in which Theme Modes, and which contrast pairs they take part in.
// Used by the catalogue's Edit Mode to show the impact of an edit before it is
// applied.
//
// A token is addressed as { tier, path }:
//   primitive  "color.teal.60", "space.md"
//   brand      "brand.color.forest" (all modes) or "brand.color.forest.light" (one mode)
//   semantic   "bg.brand.strong"
//   component  "button.radius"
// Dependencies are traced per mode, so editing color.teal.60 also reaches a
// token written as color.teal.50, which takes step 60 in dark mode.

import { darkPath, isReference, MODES, resolveReference, targetTier, tierRuleViolation, walkLeaves } from "./tokens.mjs";

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const refOf = (reference) => (typeof reference === "string" ? reference : reference.ref);

function lookup(tree, path) {
  return path.split(".").reduce((node, key) => (isPlainObject(node) ? node[key] : undefined), tree);
}

// Every path a reference passes through on its way to a raw value in one mode,
// mode-adjusted (a reversed step appears as the step it lands on). A composite
// target (a Text Variant) contributes its own path and every path its leaves
// pass through.
export function trace(set, reference, mode, seen = []) {
  const path = darkPath(reference, mode);
  if (typeof path !== "string" || seen.includes(path)) return [];
  const paths = [path];
  if (targetTier(set, path) !== "semantic") return paths;
  const target = lookup(set.semantic, path);
  if (target === undefined) return paths;
  if (isReference(target)) paths.push(...trace(set, target, mode, [...seen, path]));
  else walkLeaves(target, (leafPath, leaf) => paths.push(`${path}.${leafPath}`, ...trace(set, leaf, mode, [...seen, path])), { referencing: true });
  return paths;
}

// The node a token address stands for in traces, and the modes it covers.
function nodeOf({ tier, path }, modes) {
  if (tier === "brand") {
    const mode = MODES.find((candidate) => path.endsWith(`.${candidate}`));
    if (mode) return { path: path.slice(0, -mode.length - 1), modes: modes.filter((m) => m === mode) };
  }
  return { path, modes };
}

/**
 * The Semantic and Component Tokens whose value depends on a token, each with
 * the modes in which it does. Never includes the token itself.
 */
export function dependents(set, address, { modes = MODES } = {}) {
  const node = nodeOf(address, modes);
  const found = [];
  for (const tier of ["semantic", "component"]) {
    walkLeaves(set[tier], (path, reference) => {
      if (!isReference(reference)) return;
      if (tier === address.tier && path === address.path) return;
      const hit = node.modes.filter((mode) => trace(set, reference, mode).some((step) => step === node.path || step.startsWith(`${node.path}.`)));
      if (hit.length > 0) found.push({ tier, path, modes: hit });
    }, { referencing: true });
  }
  return found;
}

/** The contrast pairs with a side among the given semantic paths. */
export function affectedPairs(set, semanticPaths) {
  const paths = new Set(semanticPaths);
  return set.pairs.filter(({ fg, bg }) => paths.has(fg) || paths.has(bg));
}

const COLOR_ROOTS = ["color", "brand.color"];
const rootOf = (path) => (path.startsWith("brand.") ? path.split(".").slice(0, 2).join(".") : path.split(".")[0]);

/**
 * The paths a Semantic or Component Token may be re-pointed to: targets of
 * the same kind as its current one (colour for colour, the same scale for a
 * scale, a Text Variant for a Text Variant) that the tier rules allow.
 */
export function allowedTargets(set, { tier, path }) {
  const reference = lookup(set[tier], path);
  if (!isReference(reference)) return [];
  const current = refOf(reference);
  const root = rootOf(current);
  const roots = COLOR_ROOTS.includes(root) ? COLOR_ROOTS : [root];
  const composite = resolveReference(set, current, "light").composite;
  const depth = current.split(".").length;

  const candidates = new Set();
  const consider = (candidate) => {
    if (!roots.includes(rootOf(candidate))) return;
    const target = composite ? candidate.split(".").slice(0, depth).join(".") : candidate;
    if (!tierRuleViolation(set, tier, target)) candidates.add(target);
  };
  walkLeaves(set.primitive, (leaf) => consider(leaf));
  if (set.brand) walkLeaves({ brand: set.brand }, (leaf) => consider(leaf));
  if (tier === "component") walkLeaves(set.semantic, (leaf) => consider(leaf), { referencing: true });
  return [...candidates].filter((candidate) => {
    const resolved = resolveReference(set, candidate, "light");
    return !resolved.error && Boolean(resolved.composite) === Boolean(composite);
  });
}
