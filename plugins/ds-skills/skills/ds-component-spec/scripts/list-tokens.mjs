#!/usr/bin/env node
// Copied from shared/scripts/list-tokens.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Lists the names of every token in a set, so a skill can cite tokens that
// exist and never invent one. Used by /ds-component-spec.
//
//   node list-tokens.mjs <tokens entry> [--tier semantic,component] [--prefix button] [--json]
//
// Prints one token per line: tier, path and, for referencing tiers, the path
// it points at. A Text Variant is listed as one token (textVariant.body.md),
// not as its five leaves, because that is how other tokens reference it.
// Tiers default to semantic and component, the two a component may cite.
// Exits 1 when nothing matches.

import { isMain } from "./cli.mjs";
import { isPlatformComposite, loadTokenSet } from "./tokens.mjs";

export const TIERS = ["primitive", "semantic", "component"];
const DEFAULT_TIERS = ["semantic", "component"];

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const refOf = (reference) => (typeof reference === "string" ? reference : reference.ref);

/** True for a Text Variant: a composite of references holding a fontSize. */
const isTextVariant = (value) => isPlainObject(value) && !("ref" in value) && typeof value.fontSize === "string";

// Like walkLeaves in tokens.mjs, but stops at a Text Variant.
function walkTokens(tree, referencing, visit, path = []) {
  for (const [key, value] of Object.entries(tree)) {
    const here = [...path, key];
    if (referencing && isTextVariant(value)) visit(here.join("."), undefined);
    else if (!isPlainObject(value) || (referencing && "ref" in value)) visit(here.join("."), referencing ? refOf(value) : undefined);
    else if (("light" in value && "dark" in value) || isPlatformComposite(value)) visit(here.join("."), undefined);
    else walkTokens(value, referencing, visit, here);
  }
}

/**
 * The tokens of a loaded set, as [{ tier, path, ref }], in source order.
 * `ref` is the path a semantic or component token points at; undefined for
 * primitives and Text Variants. `prefix` keeps paths equal to it or below it.
 */
export function listTokens(set, { tiers = DEFAULT_TIERS, prefix } = {}) {
  const tokens = [];
  for (const tier of TIERS.filter((name) => tiers.includes(name))) {
    walkTokens(set[tier] ?? {}, tier !== "primitive", (path, ref) => {
      if (!prefix || path === prefix || path.startsWith(`${prefix}.`)) tokens.push({ tier, path, ref });
    });
  }
  return tokens;
}

async function main(argv) {
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const optionValues = new Set([option("--tier"), option("--prefix")]);
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  const tiers = option("--tier")?.split(",") ?? DEFAULT_TIERS;
  if (!entry || tiers.some((tier) => !TIERS.includes(tier))) {
    console.error(`Usage: node list-tokens.mjs <tokens entry> [--tier ${TIERS.join(",")}] [--prefix <path>] [--json]`);
    process.exit(2);
  }
  const tokens = listTokens(await loadTokenSet(entry), { tiers, prefix: option("--prefix") });
  if (argv.includes("--json")) console.log(JSON.stringify(tokens, null, 2));
  else console.log(tokens.map(({ tier, path, ref }) => `${tier} ${path}${ref ? ` -> ${ref}` : ""}`).join("\n"));
  if (tokens.length === 0) process.exit(1);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
