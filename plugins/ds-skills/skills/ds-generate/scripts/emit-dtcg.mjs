#!/usr/bin/env node
// Copied from shared/scripts/emit-dtcg.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Emits a token set as W3C Design Tokens (DTCG 2025.10) JSON. The TypeScript
// files stay the source of truth; these files are regenerated, never edited.
//
// Usage:
//   node emit-dtcg.mjs <tokens entry> --out <directory> [--brand <brand entry>] [--modes light,dark]
//
// Writes, into --out:
//   primitive.tokens.json         raw values
//   brand.tokens.json             the Brand Theme under brand.<mode> (brand.light, brand.dark)
//   semantic.<mode>.tokens.json   aliases into primitive or brand, one file per Theme Mode
//   component.tokens.json         aliases into semantic or primitive scales
// DTCG has no modes, so each mode is its own file; load primitive, brand and one
// semantic file together. Aliases use DTCG's "{group.token}" syntax. A
// component pointing at a composite (a Text Variant) aliases each of its fields.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isMain } from "./cli.mjs";
import { parseColor } from "./color.mjs";
import { isReference, loadTokenSet, MODES, resolveReference, reversedPath, targetTier, walkLeaves } from "./tokens.mjs";

// DTCG $type for each primitive group; references inherit their target's type.
const GROUP_TYPES = {
  color: "color",
  space: "dimension",
  size: "dimension",
  radius: "dimension",
  borderWidth: "dimension",
  fontSize: "dimension",
  lineHeight: "dimension",
  letterSpacing: "dimension",
  fontFamily: "fontFamily",
  fontWeight: "fontWeight",
  duration: "duration",
  easing: "cubicBezier",
  opacity: "number",
  zIndex: "number",
  shadow: "shadow",
};

const round = (value) => Math.round(value * 10000) / 10000;

function colorValue(raw, alpha = 1) {
  const color = parseColor(raw);
  if (!color) throw new Error(`Not a colour: ${raw}`);
  const hex = `#${[color.r, color.g, color.b].map((channel) => Math.round(channel * 255).toString(16).padStart(2, "0")).join("")}`;
  return { colorSpace: "srgb", components: [round(color.r), round(color.g), round(color.b)], alpha: round(color.a * alpha), hex };
}

// Splits a CSS box-shadow into DTCG shadow layers. Returns null when a layer
// cannot be read, so the caller can keep the raw string instead.
function shadowValue(css) {
  const layers = [];
  let depth = 0;
  let current = "";
  for (const character of css) {
    if (character === "(") depth++;
    if (character === ")") depth--;
    if (character === "," && depth === 0) {
      layers.push(current);
      current = "";
    } else current += character;
  }
  layers.push(current);
  const parsed = layers.map((layer) => {
    const parts = layer.trim().match(/(?:[a-z-]+\([^)]*\)|#[0-9a-fA-F]+|[^\s]+)/g) ?? [];
    const inset = parts[0] === "inset";
    const rest = inset ? parts.slice(1) : parts;
    const colorPart = rest.find((part) => parseColor(part));
    const lengths = rest.filter((part) => part !== colorPart).map(dimensionValue);
    if (!colorPart || lengths.length < 2 || lengths.some((length) => !length)) return null;
    const [offsetX, offsetY, blur = { value: 0, unit: "px" }, spread = { value: 0, unit: "px" }] = lengths;
    return { color: colorValue(colorPart), offsetX, offsetY, blur, spread, ...(inset && { inset: true }) };
  });
  if (parsed.some((layer) => layer === null)) return null;
  return parsed.length === 1 ? parsed[0] : parsed;
}

function dimensionValue(raw) {
  if (typeof raw === "number") return { value: raw, unit: "px" };
  if (raw === "0") return { value: 0, unit: "px" };
  const match = String(raw).match(/^(-?\d*\.?\d+)(px|rem)$/);
  return match ? { value: Number(match[1]), unit: match[2] } : null;
}

// A raw primitive value as a DTCG token. Values DTCG cannot express in the
// group's type (such as letter spacing in em) are kept as a string, untyped,
// with the reason under $extensions.
function primitiveToken(type, raw) {
  switch (type) {
    case "color":
      return { $type: type, $value: colorValue(raw) };
    case "dimension": {
      const value = dimensionValue(raw);
      return value
        ? { $type: type, $value: value }
        : { $value: raw, $extensions: { "ds-skills": { note: `"${raw}" has no DTCG dimension unit (px or rem only)` } } };
    }
    case "duration":
      return { $type: type, $value: typeof raw === "number" ? { value: raw, unit: "ms" } : raw };
    case "shadow": {
      const value = shadowValue(raw.web);
      const native = { "ds-skills": { native: raw.native } };
      return value
        ? { $type: type, $value: value, $extensions: native }
        : { $value: raw.web, $extensions: { "ds-skills": { native: raw.native, note: "box-shadow could not be read as DTCG shadow layers" } } };
    }
    case "fontFamily":
    case "fontWeight":
    case "cubicBezier":
    case "number":
      return { $type: type, $value: raw };
    default:
      return { $value: raw };
  }
}

function setPath(tree, path, value) {
  const keys = path.split(".");
  let node = tree;
  for (const key of keys.slice(0, -1)) node = node[key] ??= {};
  node[keys.at(-1)] = value;
}

const alias = (path) => `{${path}}`;

function primitiveFile(set) {
  const file = {};
  walkLeaves(set.primitive, (path, raw) => setPath(file, path, primitiveToken(GROUP_TYPES[path.split(".")[0]], raw)));
  return file;
}

function brandFile(set, modes) {
  if (!set.brand) return null;
  const { name, ...groups } = set.brand;
  const file = { brand: { $description: `Brand Theme "${name}"` } };
  for (const mode of modes) {
    walkLeaves(groups, (path, raw) => {
      const value = raw !== null && typeof raw === "object" && "light" in raw ? raw[mode] : raw;
      setPath(file, `brand.${mode}.${path}`, primitiveToken(GROUP_TYPES[path.split(".")[0]], value));
    });
  }
  return file;
}

// The DTCG alias for a reference in one mode. Brand references point into
// that mode's brand group. References with alpha cannot be plain aliases in
// DTCG, so they are written as resolved colours with the source noted.
function referenceToken(set, reference, mode) {
  const { ref, dark, alpha } = typeof reference === "string" ? { ref: reference } : reference;
  const path = mode === "dark" ? (dark ?? reversedPath(ref)) : ref;
  const target = targetTier(set, path) === "brand" ? `brand.${mode}.${path.slice("brand.".length)}` : path;
  if (alpha === undefined) return { $value: alias(target) };
  const resolved = resolveReference(set, reference, mode);
  return {
    $type: "color",
    $value: colorValue(resolved.value, alpha),
    $extensions: { "ds-skills": { ref: target, alpha } },
  };
}

function semanticFile(set, mode) {
  const file = {};
  walkLeaves(set.semantic, (path, reference) => {
    if (isReference(reference)) setPath(file, path, referenceToken(set, reference, mode));
  }, { referencing: true });
  return file;
}

// Component tokens point at semantic tokens or scales, whose paths are the
// same in every mode, so one file serves all modes.
function componentFile(set) {
  const file = {};
  walkLeaves(set.component, (path, reference) => {
    if (!isReference(reference)) return;
    const ref = typeof reference === "string" ? reference : reference.ref;
    const resolved = resolveReference(set, ref, MODES[0]);
    if (resolved.composite) {
      walkLeaves(resolved.value, (field) => setPath(file, `${path}.${field}`, { $value: alias(`${ref}.${field}`) }), { referencing: true });
    } else {
      setPath(file, path, { $value: alias(ref) });
    }
  }, { referencing: true });
  return file;
}

/** Builds every DTCG file for a loaded token set, keyed by file name. */
export function emitDtcg(set, { modes = MODES } = {}) {
  const files = { "primitive.tokens.json": primitiveFile(set) };
  const brand = brandFile(set, modes);
  if (brand) files["brand.tokens.json"] = brand;
  for (const mode of modes) files[`semantic.${mode}.tokens.json`] = semanticFile(set, mode);
  files["component.tokens.json"] = componentFile(set);
  return files;
}

async function main(argv) {
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const optionValues = new Set([option("--brand"), option("--modes"), option("--out")]);
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  const out = option("--out");
  if (!entry || !out) {
    console.error("Usage: node emit-dtcg.mjs <tokens entry> --out <directory> [--brand <brand entry>] [--modes light,dark]");
    process.exit(2);
  }
  const files = emitDtcg(await loadTokenSet(entry, option("--brand")), { modes: option("--modes")?.split(",") ?? MODES });
  mkdirSync(out, { recursive: true });
  for (const [name, content] of Object.entries(files)) writeFileSync(join(out, name), `${JSON.stringify(content, null, 2)}\n`);
  console.log(`Wrote ${Object.keys(files).join(", ")} to ${out}`);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
