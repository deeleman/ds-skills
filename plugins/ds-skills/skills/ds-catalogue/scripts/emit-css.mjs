#!/usr/bin/env node
// Copied from shared/scripts/emit-css.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Emits a token set as CSS custom properties, for the web adapter. The
// TypeScript files stay the source of truth; the stylesheet is regenerated,
// never edited.
//
// Usage:
//   node emit-css.mjs <tokens entry> --out <file.css> [--brand <brand entry>] [--modes light,dark]
//
// Emits non-colour primitive scales, every semantic token and every component
// token, resolved per Theme Mode. Colour primitives are left out on purpose:
// web code reaches colours through semantic tokens only. Names are the token
// path in kebab-case: textVariant.body.md.fontSize -> --text-variant-body-md-font-size.
//
//   :root { …every value, light where modes differ… }
//   :root[data-theme="dark"] { …values that differ in dark… }
//   @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { …same… } }
//
// With no data-theme attribute the page follows the system, falling back to
// light; the theme controller sets data-theme when the user picks a mode.
// With a single mode, only :root is written, holding that mode's values.
//
// Media queries cannot read custom properties, so each breakpoint also gets a
// pair of switches: --ds-from-<breakpoint> is empty (on) from its min-width up
// and invalid (off) below, and --ds-below-<breakpoint> is the reverse. The web
// components' per-breakpoint props read them (ADR 0017). Each container width
// gets the same pair, set on the children of a [data-ds-container] element, and
// everything deeper inherits it (ADR 0020).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isMain } from "./cli.mjs";
import { parseColor, toHex } from "./color.mjs";
import { isPlatformComposite, loadTokenSet, MODES, resolveReference, walkLeaves } from "./tokens.mjs";

const PIXEL_GROUPS = new Set(["space", "size", "radius", "borderWidth", "fontSize", "lineHeight", "letterSpacing", "breakpoint", "container"]);

/** The CSS custom property name for a token path. */
export function cssVariableName(path) {
  return `--${path
    .split(".")
    .map((segment) => segment.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`))
    .join("-")}`;
}

// Formats a resolved value for CSS, using the group of the primitive or
// Brand Theme token it came from.
function cssValue(value, sourcePath, alpha) {
  const group = sourcePath.startsWith("brand.") ? sourcePath.split(".")[1] : sourcePath.split(".")[0];
  if (group === "color") {
    const color = parseColor(value);
    return toHex(alpha === undefined ? color : { ...color, a: color.a * alpha });
  }
  if (isPlatformComposite(value)) return value.web;
  if (group === "fontFamily") {
    return [value].flat().map((family) => (/[\s\d]/.test(family) && !/^[\w-]+$/.test(family) ? `"${family}"` : family)).join(", ");
  }
  if (group === "duration" && typeof value === "number") return `${value}ms`;
  if (group === "easing" && Array.isArray(value)) return `cubic-bezier(${value.join(", ")})`;
  if (PIXEL_GROUPS.has(group) && typeof value === "number") return value === 0 ? "0" : `${value}px`;
  return String(value);
}

// Every custom property for one Theme Mode, as a Map of name -> value.
function variablesFor(set, mode) {
  const variables = new Map();
  walkLeaves(set.primitive, (path, value) => {
    if (path.startsWith("color.")) return;
    variables.set(cssVariableName(path), cssValue(value, path));
  });
  for (const tier of ["semantic", "component"]) {
    walkLeaves(set[tier], (path, reference) => {
      const resolved = resolveReference(set, reference, mode);
      if (resolved.error) throw new Error(`${tier}.${path} (${mode}): ${resolved.error}`);
      if (resolved.composite) {
        // A component pointing at a Text Variant gets one property per field.
        walkLeaves(resolved.value, (field, leaf) => {
          const fieldResolved = resolveReference(set, leaf, mode);
          if (fieldResolved.error) throw new Error(`${tier}.${path}.${field} (${mode}): ${fieldResolved.error}`);
          variables.set(cssVariableName(`${path}.${field}`), cssValue(fieldResolved.value, fieldResolved.path));
        }, { referencing: true });
        return;
      }
      variables.set(cssVariableName(path), cssValue(resolved.value, resolved.path, resolved.alpha));
    }, { referencing: true });
  }
  return variables;
}

const block = (selector, variables, indent = "") =>
  `${indent}${selector} {\n${[...variables].map(([name, value]) => `${indent}  ${name}: ${value};`).join("\n")}\n${indent}}`;

// A pair of switches per width, narrowest first, or nothing without widths:
// off for `start`, then on for `target` from each min-width up.
function switches(group, { name, query, start, target }) {
  const widths = Object.entries(group ?? {}).sort(([, a], [, b]) => a - b);
  if (widths.length === 0) return [];
  const from = (key) => cssVariableName(`ds.from.${name(key)}`);
  const below = (key) => cssVariableName(`ds.below.${name(key)}`);
  return [
    "",
    block(start, widths.flatMap(([key]) => [[from(key), "initial"], [below(key), ""]])),
    ...widths.map(([key, width]) => `${query} (min-width: ${width}px) {\n  ${target} {\n    ${from(key)}: ;\n    ${below(key)}: initial;\n  }\n}`),
  ];
}

const breakpointSwitches = (set) =>
  switches(set.primitive.breakpoint, { name: (key) => key, query: "@media", start: ":root", target: ":root" });

// A container's children start with all of them off, so a nested container
// never inherits the outer one's.
const containerSwitches = (set) =>
  switches(set.primitive.container, { name: (key) => `container.${key}`, query: "@container", start: ":root, [data-ds-container] > *", target: "[data-ds-container] > *" });

/** Builds the stylesheet for a loaded token set. */
export function emitCss(set, { modes = MODES, source = "the token files" } = {}) {
  const header = `/* Generated by emit-css.mjs from ${source}. Do not edit: change the tokens and run it again. */`;
  const base = variablesFor(set, modes[0]);
  if (modes.length === 1) return [header, "", block(":root", base), ...breakpointSwitches(set), ...containerSwitches(set), ""].join("\n");

  const dark = variablesFor(set, "dark");
  const differing = new Map([...dark].filter(([name, value]) => base.get(name) !== value));
  return [
    header,
    "",
    block(":root", base),
    "",
    block(':root[data-theme="dark"]', differing),
    "",
    "@media (prefers-color-scheme: dark) {",
    block(':root:not([data-theme="light"])', differing, "  "),
    "}",
    ...breakpointSwitches(set),
    ...containerSwitches(set),
    "",
  ].join("\n");
}

async function main(argv) {
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const optionValues = new Set([option("--brand"), option("--modes"), option("--out")]);
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  const out = option("--out");
  if (!entry || !out) {
    console.error("Usage: node emit-css.mjs <tokens entry> --out <file.css> [--brand <brand entry>] [--modes light,dark]");
    process.exit(2);
  }
  const modes = option("--modes")?.split(",") ?? MODES;
  const css = emitCss(await loadTokenSet(entry, option("--brand")), { modes, source: entry });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, css);
  console.log(`Wrote ${out}`);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
