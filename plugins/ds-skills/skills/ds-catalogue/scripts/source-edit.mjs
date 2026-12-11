// Copied from shared/scripts/source-edit.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Finds and rewrites single token values in a token set's source files, so
// the catalogue's Edit Mode can apply an edit without regenerating the set.
// Only the value literal changes: comments, formatting and every other token
// stay as written.
//
// Works on the shapes /ds-generate writes, in TypeScript or JavaScript:
//   export const color = { gray: { 10: "#F7F7F5", … } } as const;
//   export const color = /** @type {const} */ ({ … });
// and the tokens entry that gathers them:
//   import { color } from "./primitive/color.ts";
//   export const primitive = { color, space, … } as const;
//   export const component = { …, switch: switchToken } as const;
// A value written as code (a spread, a call, a computed key) cannot be
// located; it is reported as not editable, with the reason.
//
// A token is addressed as in graph.mjs: { tier, path }, with brand paths
// starting "brand." and optionally ending in ".light" or ".dark". A Semantic
// or Component Token written as { ref, dark?, alpha? } has its `ref` edited.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { normalizeColor } from "./color.mjs";

// --- A small parser for the object-literal subset token files use ----------

function skipTrivia(source, at) {
  for (;;) {
    while (at < source.length && /\s/.test(source[at])) at++;
    if (source.startsWith("//", at)) at = source.indexOf("\n", at) === -1 ? source.length : source.indexOf("\n", at);
    else if (source.startsWith("/*", at)) at = source.indexOf("*/", at) + 2;
    else return at;
  }
}

function readString(source, at) {
  const quote = source[at];
  let end = at + 1;
  while (end < source.length && source[end] !== quote) end += source[end] === "\\" ? 2 : 1;
  if (quote === "`" && source.slice(at, end).includes("${")) return null;
  return { end: end + 1, value: JSON.parse(quote === '"' ? source.slice(at, end + 1) : JSON.stringify(source.slice(at + 1, end))) };
}

// Skips any expression up to the next top-level `,`, `}` or `]`.
function skipExpression(source, at) {
  let depth = 0;
  while (at < source.length) {
    const char = source[at];
    if (`"'\``.includes(char)) at = readString(source, at)?.end ?? at + 1;
    else if (source.startsWith("//", at) || source.startsWith("/*", at)) at = skipTrivia(source, at);
    else {
      if ("({[".includes(char)) depth++;
      else if (")}]".includes(char)) {
        if (depth === 0) return at;
        depth--;
      } else if (char === "," && depth === 0) return at;
      at++;
    }
  }
  return at;
}

// Parses a value at `at`. Returns a node { kind, start, end, value?, entries? }:
// kind is "object" (entries: Map of key -> node), "string", "number" or "code".
function parseValue(source, at) {
  at = skipTrivia(source, at);
  const char = source[at];
  if (char === "{") return parseObject(source, at);
  if (`"'\``.includes(char)) {
    const string = readString(source, at);
    if (string) return { kind: "string", start: at, end: string.end, value: string.value, quote: char };
  }
  const number = source.slice(at).match(/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?=\s*[,}\]])/i);
  if (number) return { kind: "number", start: at, end: at + number[0].length, value: Number(number[0]) };
  const end = skipExpression(source, at);
  return { kind: "code", start: at, end: end, text: source.slice(at, end).trim() };
}

function parseObject(source, open) {
  const entries = new Map();
  let at = open + 1;
  for (;;) {
    at = skipTrivia(source, at);
    if (source[at] === "}") return { kind: "object", start: open, end: at + 1, entries };
    if (source.startsWith("...", at)) {
      entries.set(Symbol("spread"), { kind: "code", start: at, end: skipExpression(source, at) });
      at = skipExpression(source, at);
    } else {
      let key;
      let keyEnd;
      if (`"'`.includes(source[at])) {
        const string = readString(source, at);
        key = string.value;
        keyEnd = string.end;
      } else {
        const match = source.slice(at).match(/^[\w$]+/);
        if (!match) throw new Error(`unsupported key at ${at}`);
        key = match[0];
        keyEnd = at + key.length;
      }
      at = skipTrivia(source, keyEnd);
      if (source[at] === ":") {
        const value = parseValue(source, at + 1);
        entries.set(key, value);
        at = value.end;
      } else {
        entries.set(key, { kind: "shorthand", name: key, start: keyEnd, end: keyEnd });
      }
    }
    at = skipTrivia(source, at);
    if (source[at] === ",") at++;
  }
}

/** The object literal an `export const <name> = …` holds in a source text, or null. */
export function findExport(source, name) {
  const declaration = new RegExp(`export\\s+const\\s+${name.replace(/\$/g, "\\$")}\\s*=`).exec(source);
  if (!declaration) return null;
  let at = skipTrivia(source, declaration.index + declaration[0].length);
  if (source[at] === "(") at = skipTrivia(source, at + 1);
  if (source[at] !== "{") return null;
  return parseObject(source, at);
}

/** The value node at a dot path inside an object node, or { reason } when it cannot be reached. */
export function findPath(node, path) {
  let current = node;
  for (const [index, key] of path.entries()) {
    if (current.kind !== "object") return { reason: `${path.slice(0, index).join(".")} is written as code` };
    const next = current.entries.get(key);
    if (!next) {
      const spread = [...current.entries.keys()].some((entry) => typeof entry === "symbol");
      return { reason: spread ? `${path.slice(0, index + 1).join(".")} comes from a spread` : `${path.slice(0, index + 1).join(".")} is not in the file` };
    }
    current = next;
  }
  return { node: current };
}

// --- Mapping token paths to files -------------------------------------------

function importsOf(source, file) {
  const imports = new Map();
  for (const match of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)) {
    for (const part of match[1].split(",").map((name) => name.trim()).filter(Boolean)) {
      const [exported, local = exported] = part.split(/\s+as\s+/);
      imports.set(local, { file: resolve(dirname(file), match[2]), exported });
    }
  }
  return imports;
}

/**
 * Reads a token set's entry (and Brand Theme) and maps each tier's top-level
 * key to the file and export that hold it.
 */
export function sourceMap(tokensEntry, brandEntry) {
  const entry = resolve(tokensEntry);
  const source = readFileSync(entry, "utf8");
  const imports = importsOf(source, entry);
  const roots = { primitive: new Map(), semantic: new Map(), component: new Map() };
  for (const tier of Object.keys(roots)) {
    const object = findExport(source, tier);
    if (!object) continue;
    for (const [key, value] of object.entries) {
      if (typeof key !== "string") continue;
      const local = value.kind === "shorthand" ? value.name : value.kind === "code" ? value.text : null;
      const imported = local && imports.get(local);
      roots[tier].set(key, imported ? { file: imported.file, exported: imported.exported, path: [] } : { file: entry, exported: tier, path: [key] });
    }
  }
  return { roots, brand: brandEntry ? { file: resolve(brandEntry), exported: "brand", path: [] } : null };
}

const COLOR_PATH = /^(?:color\.|brand\.color\.)/;

/**
 * Finds a token's value literal. Returns { file, start, end, value, quote? }
 * or { reason } when the token cannot be edited in its source.
 */
export function locate(map, { tier, path }) {
  let origin;
  let rest;
  if (tier === "brand") {
    if (!map.brand) return { reason: "no Brand Theme" };
    origin = map.brand;
    rest = path.split(".").slice(1);
  } else {
    const [root, ...tail] = path.split(".");
    origin = map.roots[tier]?.get(root);
    if (!origin) return { reason: `${tier}.${root} is not gathered by name in the tokens entry` };
    rest = tail;
  }
  const source = readFileSync(origin.file, "utf8");
  const object = findExport(source, origin.exported);
  if (!object) return { reason: `${origin.exported} is not an object literal in ${origin.file}` };
  let found = findPath(object, [...origin.path, ...rest]);
  if (found.node?.kind === "object" && (tier === "semantic" || tier === "component") && found.node.entries.has("ref")) {
    found = { node: found.node.entries.get("ref") };
  }
  if (found.reason) return { reason: found.reason };
  const { node } = found;
  if (node.kind !== "string" && node.kind !== "number") return { reason: `${path} is not a single literal value` };
  return { file: origin.file, start: node.start, end: node.end, value: node.value, quote: node.quote };
}

/** Checks and formats a new value for a token: colours become #RRGGBB, numbers stay numbers. */
export function formatValue({ tier, path }, value, current) {
  if ((tier === "primitive" || tier === "brand") && COLOR_PATH.test(path)) {
    const hex = normalizeColor(String(value));
    if (!hex) return { error: `"${value}" is not a colour` };
    return { value: hex };
  }
  if (typeof current === "number") {
    const number = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(number)) return { error: `"${value}" is not a number` };
    return { value: number };
  }
  if (typeof value !== "string" || value.trim() === "") return { error: "the value is empty" };
  return { value: value.trim() };
}

const literal = (value, quote = '"') =>
  typeof value === "number" ? String(value) : quote === '"' ? JSON.stringify(value) : `${quote}${value.replaceAll(quote, `\\${quote}`)}${quote}`;

/**
 * Applies edits ([{ tier, path, value }]) to the source files. Validates every
 * edit before writing any file. Returns [{ tier, path, file, before, after }]
 * or throws, naming every edit that cannot be applied.
 */
export function applyEdits(map, edits) {
  const planned = [];
  const problems = [];
  for (const edit of edits) {
    const at = locate(map, edit);
    if (at.reason) {
      problems.push(`${edit.path}: ${at.reason}`);
      continue;
    }
    const formatted = formatValue(edit, edit.value, at.value);
    if (formatted.error) problems.push(`${edit.path}: ${formatted.error}`);
    else planned.push({ tier: edit.tier, path: edit.path, file: at.file, start: at.start, end: at.end, quote: at.quote, before: at.value, after: formatted.value });
  }
  if (problems.length > 0) throw new Error(`Cannot apply edits:\n  - ${problems.join("\n  - ")}`);

  const byFile = Map.groupBy(planned, (change) => change.file);
  for (const [file, changes] of byFile) {
    let source = readFileSync(file, "utf8");
    for (const change of changes.toSorted((a, b) => b.start - a.start)) {
      source = source.slice(0, change.start) + literal(change.after, change.quote) + source.slice(change.end);
    }
    writeFileSync(file, source);
  }
  return planned.map(({ tier, path, file, before, after }) => ({ tier, path, file, before, after }));
}
