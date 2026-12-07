#!/usr/bin/env node
// Copied from shared/scripts/contrast.mjs by scripts/sync-shared.mjs. Do not edit this copy: edit the source, then run `npm run sync-shared`.
// Checks WCAG 2.x contrast between colour pairs.
//
// Usage:
//   node contrast.mjs <foreground> <background> [--min 4.5]
//   node contrast.mjs --pairs pairs.json
//
// pairs.json is an array of { "label"?, "fg", "bg", "min"? }. A translucent
// foreground is composited over its (opaque) background first.
// Prints one line per pair and exits 1 when any pair with a `min` falls below it.

import { readFileSync } from "node:fs";
import { isMain } from "./cli.mjs";
import { contrastRatio } from "./color.mjs";

/**
 * Checks each { label?, fg, bg, min? } pair.
 * Returns the pairs with `ratio` (rounded to 2 decimals) and `pass` added;
 * `pass` is true when no `min` is given.
 */
export function checkPairs(pairs) {
  return pairs.map((pair) => {
    const ratio = Math.round(contrastRatio(pair.fg, pair.bg) * 100) / 100;
    return { ...pair, ratio, pass: pair.min === undefined || ratio >= pair.min };
  });
}

function formatResult({ label, fg, bg, min, ratio, pass }) {
  const name = label ? `${label}: ` : "";
  const verdict = min === undefined ? "" : pass ? `  pass (>= ${min})` : `  FAIL (< ${min})`;
  return `${name}${fg} on ${bg}  ${ratio.toFixed(2)}:1${verdict}`;
}

function main(argv) {
  let pairs;
  const pairsIndex = argv.indexOf("--pairs");
  if (pairsIndex !== -1) {
    pairs = JSON.parse(readFileSync(argv[pairsIndex + 1], "utf8"));
  } else {
    const minIndex = argv.indexOf("--min");
    const [fg, bg] = argv.filter((_, index) => index !== minIndex && index !== minIndex + 1);
    if (!fg || !bg) {
      console.error("Usage: node contrast.mjs <foreground> <background> [--min 4.5]\n       node contrast.mjs --pairs pairs.json");
      process.exit(2);
    }
    pairs = [{ fg, bg, ...(minIndex !== -1 ? { min: Number(argv[minIndex + 1]) } : {}) }];
  }
  const results = checkPairs(pairs);
  console.log(results.map(formatResult).join("\n"));
  if (results.some((result) => !result.pass)) process.exit(1);
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
