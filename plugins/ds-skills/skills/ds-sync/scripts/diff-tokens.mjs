#!/usr/bin/env node
// Copied from shared/scripts/diff-tokens.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Compares a token set with the same set at a git revision, for /ds-sync's
// commit and pull request summaries: the tokens that changed, the Dependent
// Tokens whose resolved value moved with them, and the contrast pairs whose
// ratio changed.
//
// Usage:
//   node diff-tokens.mjs <tokens entry> [--brand <brand entry>] [--base HEAD] [--modes light,dark] [--json]
//
// The base revision's token and Brand Theme folders are extracted with
// `git archive` into a temporary folder and loaded from there, so the working
// tree is never touched. Prints Markdown tables (or JSON with --json).

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { isMain } from "./cli.mjs";
import { isReference, loadTokenSetFresh, MODES, resolveReference, walkLeaves } from "./tokens.mjs";
import { validate } from "./validate.mjs";

const show = (value) => (value === undefined ? "—" : `\`${typeof value === "string" ? value : JSON.stringify(value)}\``);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function leaves(set) {
  const all = new Map();
  walkLeaves(set.primitive, (path, value) => all.set(`primitive:${path}`, { tier: "primitive", path, value }));
  // A per-mode brand colour is two values, so a diff names the mode that changed.
  const brandLeaf = (path, value) => all.set(`brand:${path}`, { tier: "brand", path, value });
  if (set.brand) {
    walkLeaves({ brand: set.brand }, (path, value) => {
      if (value !== null && typeof value === "object" && "light" in value && "dark" in value) for (const mode of MODES) brandLeaf(`${path}.${mode}`, value[mode]);
      else brandLeaf(path, value);
    });
  }
  for (const tier of ["semantic", "component"]) {
    walkLeaves(set[tier], (path, value) => all.set(`${tier}:${path}`, { tier, path, value }), { referencing: true });
  }
  return all;
}

/** Compares two loaded token sets. Returns { changed, dependent, contrast }. */
export function diffTokenSets(base, head, { modes = MODES } = {}) {
  const before = leaves(base);
  const after = leaves(head);
  const changed = [];
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const { tier, path } = after.get(key) ?? before.get(key);
    const was = before.get(key)?.value;
    const now = after.get(key)?.value;
    if (!same(was, now)) changed.push({ tier, path, before: was, after: now });
  }

  const direct = new Set(changed.map(({ tier, path }) => `${tier}:${path}`));
  const dependent = [];
  for (const [key, { tier, path, value }] of after) {
    if (direct.has(key) || !before.has(key) || (tier !== "semantic" && tier !== "component") || !isReference(value)) continue;
    for (const mode of modes) {
      const was = resolveReference(base, before.get(key).value, mode);
      const now = resolveReference(head, value, mode);
      if (was.composite || now.composite || was.error || now.error) continue;
      if (!same(was.value, now.value) || was.alpha !== now.alpha) dependent.push({ tier, path, mode, before: was.value, after: now.value });
    }
  }

  const pairKey = ({ fg, bg, mode }) => `${fg}|${bg}|${mode}`;
  const basePairs = new Map(validate(base, { modes }).pairs.map((pair) => [pairKey(pair), pair]));
  const contrast = [];
  for (const pair of validate(head, { modes }).pairs) {
    const was = basePairs.get(pairKey(pair));
    if (was && was.ratio === pair.ratio) continue;
    contrast.push({ fg: pair.fg, bg: pair.bg, mode: pair.mode, min: pair.min, before: was?.ratio, after: pair.ratio, passedBefore: was?.pass, pass: pair.pass });
  }
  return { changed, dependent, contrast };
}

/** The diff as Markdown, for a commit body or a pull request description. */
export function diffMarkdown({ changed, dependent, contrast }) {
  if (changed.length === 0) return "No token changes.";
  const lines = ["### Changed tokens", "", "| Token | Tier | Before | After |", "| --- | --- | --- | --- |"];
  for (const { tier, path, before, after } of changed) lines.push(`| \`${path}\` | ${tier} | ${show(before)} | ${show(after)} |`);
  if (dependent.length > 0) {
    lines.push("", "### Dependent tokens", "", "| Token | Mode | Before | After |", "| --- | --- | --- | --- |");
    // One row per token and change, naming every mode it happens in.
    const rows = Map.groupBy(dependent, ({ path, before, after }) => JSON.stringify([path, before, after]));
    for (const group of rows.values()) {
      const { path, before, after } = group[0];
      lines.push(`| \`${path}\` | ${group.map(({ mode }) => mode).join(", ")} | ${show(before)} | ${show(after)} |`);
    }
  }
  if (contrast.length > 0) {
    const failing = contrast.filter((pair) => !pair.pass).length;
    lines.push("", "### Contrast", "");
    if (failing > 0) lines.push(`⚠️ ${failing} pair${failing === 1 ? "" : "s"} below the contract minimum.`, "");
    lines.push("| Pair | Mode | Before | After | Min | |", "| --- | --- | --- | --- | --- | --- |");
    for (const { fg, bg, mode, min, before, after, pass } of contrast.toSorted((a, b) => Number(a.pass) - Number(b.pass))) {
      const ratio = (value) => (value === undefined ? "—" : `${value.toFixed(2)}:1`);
      lines.push(`| \`${fg}\` on \`${bg}\` | ${mode} | ${ratio(before)} | ${ratio(after)} | ${min ?? "—"}:1 | ${pass ? "✅" : "⚠️ fails"} |`);
    }
  }
  return lines.join("\n");
}

// Extracts the folders holding the given files, as they were at a revision,
// into a temporary folder. Returns the folder and the files' paths in it.
function checkoutBase(base, entries) {
  // git reports the real path of the repository, so compare real paths (macOS links /var to /private/var).
  const files = entries.map((file) => realpathSync(file));
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dirname(files[0]), encoding: "utf8" }).trim();
  const folders = [...new Set(files.map((file) => relative(root, dirname(file))))];
  const temp = mkdtempSync(join(tmpdir(), "ds-sync-"));
  writeFileSync(join(temp, "package.json"), '{ "type": "module" }\n');
  for (const folder of folders) {
    let archive;
    try {
      archive = execFileSync("git", ["archive", "--format=tar", base, "--", folder], { cwd: root, maxBuffer: 1 << 28 });
    } catch {
      continue; // The folder is new since the base revision.
    }
    execFileSync("tar", ["-x", "-C", temp], { input: archive });
  }
  return { temp, files: files.map((file) => join(temp, relative(root, file))) };
}

/** Diffs the token set at its paths against the same paths at a git revision. */
export function diffAgainstRevision(tokensEntry, brandEntry, { base = "HEAD", modes = MODES } = {}) {
  const entries = [tokensEntry, brandEntry].filter(Boolean).map((file) => resolve(file));
  const checkout = checkoutBase(base, entries);
  try {
    const [baseEntry, baseBrand] = checkout.files;
    const empty = { primitive: {}, semantic: {}, component: {}, pairs: [], brand: undefined };
    const before = existsSync(baseEntry) ? loadTokenSetFresh(baseEntry, baseBrand && existsSync(baseBrand) ? baseBrand : undefined) : empty;
    return diffTokenSets(before, loadTokenSetFresh(tokensEntry, brandEntry), { modes });
  } finally {
    rmSync(checkout.temp, { recursive: true, force: true });
  }
}

function main(argv) {
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const optionValues = new Set([option("--brand"), option("--base"), option("--modes")]);
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  if (!entry) {
    console.error("Usage: node diff-tokens.mjs <tokens entry> [--brand <brand entry>] [--base HEAD] [--modes light,dark] [--json]");
    process.exit(2);
  }
  const diff = diffAgainstRevision(entry, option("--brand"), { base: option("--base") ?? "HEAD", modes: option("--modes")?.split(",") ?? MODES });
  console.log(argv.includes("--json") ? JSON.stringify(diff, null, 2) : diffMarkdown(diff));
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
