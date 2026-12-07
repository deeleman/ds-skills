#!/usr/bin/env node
// Copied from shared/scripts/extract.mjs by scripts/sync-shared.mjs. Do not edit this copy: edit the source, then run `npm run sync-shared`.
// Extracts the raw design values a codebase uses today, for /ds-audit to
// consolidate into CODE_AUDIT.md. It counts; it does not judge.
//
// Usage:
//   node extract.mjs <directory> [--max-locations 8]
//
// Scans CSS, SCSS, Sass, Less, JS/TS (inline styles, CSS-in-JS, React Native
// StyleSheet, Tailwind config) and token-like JSON files, and prints JSON:
//   {
//     root, filesScanned, platform,
//     colors:        [{ hex, count, written, properties, locations }],
//     colorClusters: [{ hexes, spread }]     near-duplicates worth merging,
//     variables:     [{ name, value, location }]  CSS custom properties and Sass variables,
//     values:        { spacing, radius, borderWidth, fontSize, lineHeight, letterSpacing,
//                      fontWeight, fontFamily, shadow, elevation, duration, easing,
//                      zIndex, opacity, sizing }: [{ value, count, properties, locations }],
//     tailwind:      [{ className, count }]   utility classes found in className attributes
//   }
// Every list is sorted by count, most used first.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { isMain } from "./cli.mjs";
import { deltaEOK, NAMED_COLOR_NAMES, normalizeColor, parseColor } from "./color.mjs";

const SKIPPED_DIRECTORIES = new Set([
  "node_modules", ".git", "dist", "build", "out", "coverage", ".next", ".expo", ".turbo",
  ".cache", "storybook-static", "vendor", "ios", "android", "Pods",
]);
const STYLE_EXTENSIONS = new Set([".css", ".scss", ".sass", ".less"]);
const SCRIPT_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]);
const MAX_FILE_BYTES = 1_000_000;

// Colours closer than this in OKLab are reported as one cluster. Kept tight,
// because pale tints of different hues all sit close to white.
const CLUSTER_DISTANCE = 0.015;

// Properties whose values legitimately contain top-level commas (font stacks,
// layered shadows, multiple transitions), read up to the end of the declaration.
const COMMA_PROPERTIES = new Set(["font-family", "box-shadow", "text-shadow", "transition", "animation"]);

const HEX = /(?<![\w&$-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|oklch)\([^)]*\)/g;
// `name: value` in CSS, Sass and JS objects. Values may contain parenthesised
// groups with commas, such as cubic-bezier(0.2, 0, 0, 1).
const DECLARATION = /(?<![\w-])((?:--|\$)?[a-zA-Z][\w-]*)\s*:\s*((?:[^;{}\n,()]|\([^)]*\))+)/g;
const LENGTH = /-?\d*\.?\d+(?:px|rem|em|%|vh|vw|pt|dp)?(?![\w.])/g;
const NAMED_COLOR = new RegExp(`(?<![\\w-])(${NAMED_COLOR_NAMES.join("|")})(?![\\w-])`, "gi");

const toKebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const unquote = (value) => value.trim().replace(/^['"`]|['"`]$/g, "").trim();

// Which value bucket a (kebab-case) property feeds, or null to ignore it.
function categoryOf(property) {
  if (/radius/.test(property)) return "radius";
  if (/^(margin|padding)|^(gap|row-gap|column-gap|inset|top|right|bottom|left)$/.test(property)) return "spacing";
  if (/^(border|outline)(-(top|right|bottom|left|start|end))?-width$/.test(property)) return "borderWidth";
  if (property === "font-size") return "fontSize";
  if (property === "line-height") return "lineHeight";
  if (property === "letter-spacing") return "letterSpacing";
  if (property === "font-weight") return "fontWeight";
  if (property === "font-family") return "fontFamily";
  if (/^(box-shadow|text-shadow|shadow-(offset|opacity|radius))$/.test(property)) return "shadow";
  if (property === "elevation") return "elevation";
  if (property === "z-index") return "zIndex";
  if (property === "opacity") return "opacity";
  if (/^(min-|max-)?(width|height)$/.test(property)) return "sizing";
  if (/^(transition|animation)(-duration|-delay)?$/.test(property)) return "duration";
  if (/timing-function$/.test(property)) return "easing";
  return null;
}

const isColorProperty = (property) =>
  /(^|-)(color|background|fill|stroke)$|^(border|outline)(-(top|right|bottom|left))?$|^background-color$/.test(property);

function walk(directory, files = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".storybook") continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) walk(path, files);
      continue;
    }
    const extension = extname(entry.name);
    const scannable =
      STYLE_EXTENSIONS.has(extension) ||
      (SCRIPT_EXTENSIONS.has(extension) && !/\.(d|test|spec|stories)\.[cm]?[jt]sx?$|\.min\.js$/.test(entry.name)) ||
      (extension === ".json" && /token|theme/i.test(entry.name));
    if (scannable && statSync(path).size <= MAX_FILE_BYTES) files.push(path);
  }
  return files;
}

function createTally(maxLocations) {
  const entries = new Map();
  return {
    add(key, location, property, extra) {
      const entry = entries.get(key) ?? { value: key, count: 0, properties: {}, locations: [], ...extra };
      entry.count++;
      if (property) entry.properties[property] = (entry.properties[property] ?? 0) + 1;
      if (entry.locations.length < maxLocations && !entry.locations.includes(location)) entry.locations.push(location);
      entries.set(key, entry);
      return entry;
    },
    list: () => [...entries.values()].sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value))),
  };
}

// Splits a declaration value into the individual values worth counting.
function valuesFor(category, rawValue, isScript) {
  const value = unquote(rawValue);
  if (!value) return [];
  switch (category) {
    case "fontFamily":
      return [value.replace(/\s*,\s*/g, ", ").replace(/['"]/g, "")];
    case "shadow":
      return [value.replace(/\s+/g, " ")];
    case "fontWeight":
    case "zIndex":
    case "elevation":
    case "opacity":
      return [value];
    case "easing":
      return value.match(/cubic-bezier\([^)]*\)|steps\([^)]*\)|ease-in-out|ease-in|ease-out|ease|linear/g) ?? [];
    case "duration": {
      const durations = value.match(/(?<![\w.])\d*\.?\d+m?s(?![\w])/g) ?? [];
      return durations.map((duration) => (duration.endsWith("ms") ? duration : `${parseFloat(duration) * 1000}ms`));
    }
    case "lineHeight":
      // Unitless line heights are ratios in CSS but pixels in React Native.
      return (value.match(LENGTH) ?? []).map((length) =>
        /\d$/.test(length) && isScript ? `${length}px` : length,
      );
    default:
      return (value.match(LENGTH) ?? []).map((length) => (/\d$/.test(length) && isScript ? `${length}px` : length));
  }
}

/** Scans `root` and returns the extraction described at the top of this file. */
export function extract(root, { maxLocations = 8 } = {}) {
  const files = walk(root);
  const colors = createTally(maxLocations);
  const values = Object.fromEntries(
    ["spacing", "radius", "borderWidth", "fontSize", "lineHeight", "letterSpacing", "fontWeight", "fontFamily",
      "shadow", "elevation", "duration", "easing", "zIndex", "opacity", "sizing"].map((category) => [category, createTally(maxLocations)]),
  );
  const tailwind = new Map();
  const variables = [];
  const platform = { reactDom: 0, reactNative: 0, expo: 0, next: 0, tailwindConfig: false };

  const recordColor = (raw, location, property) => {
    const hex = normalizeColor(raw);
    if (!hex) return;
    const entry = colors.add(hex, location, property, { written: [] });
    if (!entry.written.includes(raw)) entry.written.push(raw);
  };

  for (const file of files) {
    const path = relative(root, file);
    const isScript = SCRIPT_EXTENSIONS.has(extname(file));
    const source = readFileSync(file, "utf8");
    if (/^tailwind\.config\./.test(path.split("/").pop())) platform.tailwindConfig = true;
    if (/from\s+['"]react-native['"]/.test(source)) platform.reactNative++;
    if (/from\s+['"]react-dom(\/client)?['"]/.test(source) || /\bclassName=/.test(source)) platform.reactDom++;
    if (/from\s+['"]expo[\w/-]*['"]/.test(source)) platform.expo++;
    if (/from\s+['"]next(\/[\w-]+)?['"]/.test(source)) platform.next++;

    source.split("\n").forEach((line, index) => {
      const trimmed = line.trim();
      if (/^(\/\/|\/\*|\*)/.test(trimmed)) return;
      const location = `${path}:${index + 1}`;

      // Colour literals anywhere on the line, tagged with the property or
      // Tailwind prefix they sit under when there is one.
      for (const match of [...line.matchAll(HEX), ...line.matchAll(COLOR_FUNCTION)]) {
        const before = line.slice(0, match.index);
        const property =
          before.match(/((?:--|\$)?[\w-]+)['"]?\s*:\s*[^:]*$/)?.[1] ?? before.match(/([\w-]+)-\[$/)?.[1] ?? null;
        recordColor(match[0], location, property && toKebab(property));
      }

      for (const match of line.matchAll(DECLARATION)) {
        const [, rawName, rawValue] = match;
        const property = toKebab(rawName);
        const fullValue = COMMA_PROPERTIES.has(property) || rawName.startsWith("$") || rawName.startsWith("--")
          ? line.slice(match.index + match[0].length - rawValue.length).match(/^[^;{}]*/)[0].replace(/,\s*$/, "")
          : rawValue;
        const value = unquote(fullValue);
        if (!value) continue;
        if (rawName.startsWith("--") || rawName.startsWith("$")) {
          variables.push({ name: rawName, value, location });
          continue;
        }
        if (isColorProperty(property)) {
          for (const [named] of value.matchAll(NAMED_COLOR)) {
            if (parseColor(named)) recordColor(named.toLowerCase(), location, property);
          }
        }
        if (property === "border" || /^border-(top|right|bottom|left)$/.test(property)) {
          const width = value.match(/^-?\d*\.?\d+(px)?/)?.[0];
          if (width) values.borderWidth.add(/\d$/.test(width) && isScript ? `${width}px` : width, location, property);
        }
        if (property === "transition" || property === "animation") {
          for (const easing of valuesFor("easing", value, isScript)) values.easing.add(easing, location, property);
        }
        if (/StyleSheet\.hairlineWidth/.test(value) && /width$/.test(property)) {
          values.borderWidth.add("hairline", location, property);
          continue;
        }
        const category = categoryOf(property);
        if (!category) continue;
        for (const item of valuesFor(category, value, isScript)) values[category].add(item, location, property);
      }

      for (const [, classes] of line.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
        for (const className of (classes ?? "").split(/\s+/).filter(Boolean)) {
          tailwind.set(className, (tailwind.get(className) ?? 0) + 1);
        }
      }
    });
  }

  const colorList = colors.list().map(({ value, ...rest }) => ({ hex: value, ...rest }));
  return {
    root,
    filesScanned: files.length,
    platform,
    colors: colorList,
    colorClusters: clusterColors(colorList),
    variables,
    values: Object.fromEntries(Object.entries(values).map(([category, tally]) => [category, tally.list()])),
    tailwind: [...tailwind.entries()]
      .map(([className, count]) => ({ className, count }))
      .sort((a, b) => b.count - a.count || a.className.localeCompare(b.className)),
  };
}

// Groups opaque colours that are perceptually near-identical. Each cluster
// starts from its most-used colour, so `hexes[0]` is the likely keeper.
function clusterColors(colorList) {
  const opaque = colorList.filter(({ hex }) => hex.length === 7);
  const assigned = new Set();
  const clusters = [];
  for (const { hex } of opaque) {
    if (assigned.has(hex)) continue;
    const members = opaque.filter((other) => !assigned.has(other.hex) && deltaEOK(hex, other.hex) < CLUSTER_DISTANCE);
    members.forEach((member) => assigned.add(member.hex));
    if (members.length > 1) {
      const spread = Math.max(...members.map((member) => deltaEOK(hex, member.hex)));
      clusters.push({ hexes: members.map((member) => member.hex), spread: Math.round(spread * 1000) / 1000 });
    }
  }
  return clusters;
}

function main(argv) {
  const root = argv.find((arg) => !arg.startsWith("--") && argv[argv.indexOf(arg) - 1] !== "--max-locations");
  if (!root) {
    console.error("Usage: node extract.mjs <directory> [--max-locations 8]");
    process.exit(2);
  }
  const maxIndex = argv.indexOf("--max-locations");
  const maxLocations = maxIndex === -1 ? 8 : Number(argv[maxIndex + 1]);
  console.log(JSON.stringify(extract(root, { maxLocations }), null, 2));
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
