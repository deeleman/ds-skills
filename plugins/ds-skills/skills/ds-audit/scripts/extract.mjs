#!/usr/bin/env node
// Copied from shared/scripts/extract.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Extracts the raw design values a codebase uses today, for /ds-audit to
// consolidate into CODE_AUDIT.md. It counts, and hints at colour families;
// the judgement stays with the skill.
//
// Usage:
//   node extract.mjs <path> [<path> …] [--max-locations 8]
//
// Each path is a directory (scanned recursively) or a single file. Scans CSS,
// SCSS, Sass, Less, JS/TS (inline styles, CSS-in-JS, React Native StyleSheet,
// Tailwind config) and token-like JSON files, and prints JSON:
//   {
//     paths, filesScanned, platform, neutralHue, neutralSeed,
//     colors:        [{ hex, oklch, family, uses, count, definitions, written, properties, locations }],
//     colorClusters: [{ hexes, spread }]   near-duplicates worth reviewing,
//     statusHints:   [{ status, hex, oklch, family, uses, names, locations }]
//                    colours sitting under a name that mentions info, error,
//                    warning or success (candidates, one per colour and status),
//     variables:     [{ name, kind, value, location, references, implicit? }]
//                    CSS custom properties, Sass variables and Tailwind theme keys,
//     values:        { spacing, radius, borderWidth, fontSize, lineHeight, letterSpacing,
//                      fontWeight, fontFamily, shadow, elevation, duration, easing,
//                      zIndex, opacity, sizing }: [{ value, count, properties, locations }],
//     classNames:    [{ className, count }]   every class in className attributes
//   }
// Conventions: locations are relative to the current directory. `count`
// counts every occurrence, including definitions (a colour in a :root
// variable or the Tailwind theme); `definitions` says how many. `uses` is
// the number to report: occurrences outside definitions plus the references
// to every variable or theme key holding the colour. `references` counts
// var(--x), $x and Tailwind classes using a key; 0 means defined but never
// used, unless `implicit` is set (keys Tailwind applies by itself, such as
// fontFamily.sans through its base styles). Unitless numbers in scripts are React Native or inline-style
// pixels and are written with `px`. React Native shadow parts are listed
// under shadow as "shadowOpacity: 0.15" and similar. Every list is sorted by
// count, most used first.
// `family` is a hint for grouping: "neutral", "tint" (a pale colour that is
// not grey, such as a cream surface or a status background) or "hue".
// `neutralHue` is the undertone the greys share, or null (see classifyFamilies).
// `neutralSeed` is the grey that can seed the Neutral, or null when the code
// has none: only white, black and translucent colours (see neutralSeedOf).

import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { isMain } from "./cli.mjs";
import { deltaEOK, NAMED_COLOR_NAMES, normalizeColor, parseColor, rgbToOklch } from "./color.mjs";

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

// Tailwind theme groups, and the utility prefixes that use their keys.
const TAILWIND_PREFIXES = {
  colors: ["bg", "text", "border", "ring", "outline", "fill", "stroke", "from", "via", "to", "divide", "placeholder", "accent", "caret", "decoration", "shadow"],
  spacing: ["p", "px", "py", "pt", "pr", "pb", "pl", "m", "mx", "my", "mt", "mr", "mb", "ml", "gap", "gap-x", "gap-y", "space-x", "space-y", "w", "h", "min-w", "min-h", "max-w", "max-h", "inset", "top", "right", "bottom", "left"],
  borderRadius: ["rounded", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-tl", "rounded-tr", "rounded-bl", "rounded-br"],
  borderWidth: ["border", "border-t", "border-r", "border-b", "border-l"],
  fontFamily: ["font"],
  fontSize: ["text"],
  fontWeight: ["font"],
  letterSpacing: ["tracking"],
  lineHeight: ["leading"],
  boxShadow: ["shadow"],
  transitionDuration: ["duration"],
  transitionTimingFunction: ["ease"],
  zIndex: ["z"],
  opacity: ["opacity"],
};

// Theme keys Tailwind applies without any class: base styles use the sans
// family and the DEFAULT border colour.
const IMPLICIT_TAILWIND_KEYS = /^(fontFamily\.sans|borderColor\.DEFAULT|colors\.border)$/;

// The feedback roles and the names codebases use for them. A name mentions a
// role when one of its words is one of these.
const STATUS_NAMES = {
  error: ["error", "danger", "critical", "destructive"],
  warning: ["warning", "caution", "attention"],
  success: ["success", "positive", "valid", "ok"],
  info: ["info", "information", "notice"],
};
const STATUS_BY_WORD = new Map(Object.entries(STATUS_NAMES).flatMap(([status, words]) => words.map((word) => [word, status])));

const HEX = /(?<![\w&$-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|oklch)\([^)]*\)/g;
// `name: value` in CSS, Sass and JS objects, with optionally quoted names.
// Values may contain parenthesised groups with commas, such as cubic-bezier().
const DECLARATION = /(?<![\w-])["']?((?:--|\$)?[a-zA-Z][\w-]*)["']?\s*:\s*((?:[^;{}\n,()]|\([^)]*\))+)/g;
const LENGTH = /-?\d*\.?\d+(?:px|rem|em|%|vh|vw|pt|dp)?(?![\w.])/g;
const NAMED_COLOR = new RegExp(`(?<![\\w-])(${NAMED_COLOR_NAMES.join("|")})(?![\\w-])`, "gi");
// A lowercase JSX tag: a React DOM element rather than a component.
const DOM_JSX = /<(div|span|p|a|button|input|label|form|header|footer|main|nav|section|article|aside|ul|ol|li|h[1-6]|img|svg|table)[\s>/]/;

const toKebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const unquote = (value) => value.trim().replace(/^['"`]|['"`]$/g, "").trim();
const isTailwindConfig = (file) => /^tailwind\.config\.[cm]?[jt]s$/.test(basename(file));

// Which value bucket a (kebab-case) property feeds, or null to ignore it.
function categoryOf(property) {
  if (/^shadow-(offset|opacity|radius)$|^(box-shadow|text-shadow)$/.test(property)) return "shadow";
  if (/radius/.test(property)) return "radius";
  if (/^(margin|padding)|^(gap|row-gap|column-gap|inset|top|right|bottom|left)$/.test(property)) return "spacing";
  if (/^(border|outline)(-(top|right|bottom|left|start|end))?-width$|^outline-offset$/.test(property)) return "borderWidth";
  if (property === "font-size") return "fontSize";
  if (property === "line-height") return "lineHeight";
  if (property === "letter-spacing") return "letterSpacing";
  if (property === "font-weight") return "fontWeight";
  if (property === "font-family") return "fontFamily";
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

function isScannable(file) {
  const extension = extname(file);
  return (
    STYLE_EXTENSIONS.has(extension) ||
    (SCRIPT_EXTENSIONS.has(extension) && !/\.(d|test|spec|stories)\.[cm]?[jt]sx?$|\.min\.js$/.test(file)) ||
    (extension === ".json" && /token|theme/i.test(basename(file)))
  );
}

function collectFiles(path, files = []) {
  if (!statSync(path).isDirectory()) {
    if (isScannable(path)) files.push(path);
    return files;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".storybook") continue;
    const child = join(path, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) collectFiles(child, files);
    } else if (isScannable(child) && statSync(child).size <= MAX_FILE_BYTES) {
      files.push(child);
    }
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
function valuesFor(category, value, isScript, rawName) {
  if (!value) return [];
  const px = (length) => (/\d$/.test(length) && isScript ? `${length}px` : length);
  switch (category) {
    case "fontFamily":
      return [value.replace(/\s*,\s*/g, ", ").replace(/['"]/g, "")];
    case "shadow":
      // React Native splits a shadow into parts; keep each part's name.
      return [rawName.startsWith("shadow") ? `${rawName}: ${value}` : value.replace(/\s+/g, " ")];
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
    default:
      // Unitless CSS line heights stay ratios; in scripts they are pixels.
      return (value.match(LENGTH) ?? []).map(px);
  }
}

// Reads a Tailwind config's theme keys as dotted names (colors.brand-dark,
// spacing.gutter), following nesting by braces. Approximate by design: it
// reads object literals line by line, which is how configs are written.
function tailwindVariables(source, path) {
  const found = [];
  const stack = [];
  source.split("\n").forEach((line, index) => {
    const opening = line.match(/^\s*["']?([\w-]+)["']?\s*:\s*\{\s*$/);
    if (opening) {
      stack.push(opening[1]);
      return;
    }
    const leaf = line.match(/^\s*["']?([\w-]+)["']?\s*:\s*(.+?),?\s*$/);
    if (leaf && !/^\{/.test(leaf[2])) {
      const group = stack.filter((key) => !["module", "exports", "theme", "extend"].includes(key));
      if (group.length > 0) {
        found.push({ name: [...group, leaf[1]].join("."), kind: "tailwind", value: unquote(leaf[2].replace(/,$/, "")), location: `${path}:${index + 1}` });
      }
    }
    for (const _ of line.matchAll(/\}/g)) stack.pop();
  });
  return found;
}

function countReferences(variable, sources, classNames) {
  if (variable.kind === "css") {
    const pattern = new RegExp(`var\\(\\s*${variable.name.replace(/[$-]/g, "\\$&")}\\s*[,)]`, "g");
    return sources.reduce((total, source) => total + (source.match(pattern)?.length ?? 0), 0);
  }
  if (variable.kind === "sass") {
    const pattern = new RegExp(`\\${variable.name}(?![\\w-])(?!\\s*:)`, "g");
    return sources.reduce((total, source) => total + (source.match(pattern)?.length ?? 0), 0);
  }
  const [group, ...rest] = variable.name.split(".");
  const key = rest.join("-");
  const prefixes = TAILWIND_PREFIXES[group] ?? [];
  let total = 0;
  for (const [className, count] of classNames) {
    const utility = className.split(":").pop().replace(/^-/, "");
    if (prefixes.some((prefix) => utility === `${prefix}-${key}` || (key === "DEFAULT" && utility === prefix))) total += count;
  }
  return total;
}

/**
 * Scans one or more paths (directories or files) and returns the extraction
 * described at the top of this file.
 */
export function extract(paths, { maxLocations = 8 } = {}) {
  const roots = [paths].flat();
  const files = [...new Set(roots.flatMap((root) => collectFiles(root)))];
  const colors = createTally(maxLocations);
  const values = Object.fromEntries(
    ["spacing", "radius", "borderWidth", "fontSize", "lineHeight", "letterSpacing", "fontWeight", "fontFamily",
      "shadow", "elevation", "duration", "easing", "zIndex", "opacity", "sizing"].map((category) => [category, createTally(maxLocations)]),
  );
  const classNames = new Map();
  const variables = [];
  const sources = [];
  const platform = { reactDom: 0, reactNative: 0, expo: 0, next: 0, tailwindConfig: false };

  const recordColor = (raw, location, property, isDefinition) => {
    const hex = normalizeColor(raw);
    if (!hex) return;
    const entry = colors.add(hex, location, property, { definitions: 0, written: [] });
    if (isDefinition) entry.definitions++;
    if (!entry.written.includes(raw)) entry.written.push(raw);
  };

  for (const file of files) {
    const path = relative(process.cwd(), file);
    const isScript = SCRIPT_EXTENSIONS.has(extname(file));
    const tailwind = isTailwindConfig(file);
    const definesEverything = tailwind || extname(file) === ".json";
    const source = readFileSync(file, "utf8");
    sources.push(source);
    if (tailwind) {
      platform.tailwindConfig = true;
      variables.push(...tailwindVariables(source, path));
    }
    const isNative = /from\s+['"]react-native['"]/.test(source);
    if (isNative) platform.reactNative++;
    if (!isNative && (/from\s+['"]react-dom(\/client)?['"]/.test(source) || DOM_JSX.test(source))) platform.reactDom++;
    if (/from\s+['"]expo[\w/-]*['"]/.test(source)) platform.expo++;
    if (/from\s+['"]next(\/[\w-]+)?['"]/.test(source)) platform.next++;

    source.split("\n").forEach((line, index) => {
      const trimmed = line.trim();
      if (/^(\/\/|\/\*|\*)/.test(trimmed)) return;
      const location = `${path}:${index + 1}`;
      const definesVariable = /^\s*(--|\$)[\w-]+\s*:/.test(line);

      // Colour literals anywhere on the line, tagged with the property or
      // Tailwind prefix they sit under when there is one.
      for (const match of [...line.matchAll(HEX), ...line.matchAll(COLOR_FUNCTION)]) {
        const before = line.slice(0, match.index);
        const property =
          before.match(/((?:--|\$)?[\w-]+)['"]?\s*:\s*[^:]*$/)?.[1] ?? before.match(/([\w-]+)-\[$/)?.[1] ?? null;
        recordColor(match[0], location, property && toKebab(property), definesEverything || definesVariable);
      }

      // React Native shadowOffset objects: one shadow part, and their inner
      // width and height are not sizes.
      const skipped = [];
      for (const offset of line.matchAll(/shadowOffset\s*:\s*\{[^}]*\}/g)) {
        values.shadow.add(`shadowOffset: ${offset[0].slice(offset[0].indexOf("{")).replace(/\s+/g, " ")}`, location, "shadow-offset");
        skipped.push([offset.index, offset.index + offset[0].length]);
      }

      for (const match of line.matchAll(DECLARATION)) {
        if (skipped.some(([start, end]) => match.index >= start && match.index < end)) continue;
        const [, rawName, rawValue] = match;
        const property = toKebab(rawName);
        const fullValue = COMMA_PROPERTIES.has(property) || rawName.startsWith("$") || rawName.startsWith("--")
          ? line.slice(match.index + match[0].length - rawValue.length).match(/^[^;{}]*/)[0].replace(/,\s*$/, "")
          : rawValue;
        const value = unquote(fullValue);
        if (!value) continue;
        if (rawName.startsWith("--") || rawName.startsWith("$")) {
          variables.push({ name: rawName, kind: rawName.startsWith("--") ? "css" : "sass", value, location });
          continue;
        }
        if (tailwind) continue;
        if (isColorProperty(property)) {
          for (const [named] of value.matchAll(NAMED_COLOR)) {
            if (parseColor(named)) recordColor(named.toLowerCase(), location, property, false);
          }
        }
        if (/^(border|outline)(-(top|right|bottom|left))?$/.test(property)) {
          const width = value.match(/^-?\d*\.?\d+(px)?/)?.[0];
          if (width) values.borderWidth.add(/\d$/.test(width) && isScript ? `${width}px` : width, location, property);
        }
        if (property === "transition" || property === "animation") {
          for (const easing of valuesFor("easing", value, isScript, rawName)) values.easing.add(easing, location, property);
        }
        if (/StyleSheet\.hairlineWidth/.test(value) && /width$/.test(property)) {
          values.borderWidth.add("hairline", location, property);
          continue;
        }
        const category = categoryOf(property);
        if (!category) continue;
        for (const item of valuesFor(category, value, isScript, rawName)) values[category].add(item, location, property);
      }

      for (const [, double, single, template] of line.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
        for (const className of (double ?? single ?? template ?? "").split(/\s+/).filter(Boolean)) {
          classNames.set(className, (classNames.get(className) ?? 0) + 1);
        }
      }
    });
  }

  for (const variable of variables) {
    variable.references = countReferences(variable, sources, classNames);
    if (variable.kind === "tailwind" && IMPLICIT_TAILWIND_KEYS.test(variable.name)) variable.implicit = true;
  }

  const colorList = colors.list().map(({ value, ...rest }) => {
    const { l, c, h } = rgbToOklch(parseColor(value));
    const throughVariables = variables
      .filter((variable) => holdsColor(variable, value))
      .reduce((total, variable) => total + variable.references + (variable.implicit ? 1 : 0), 0);
    return {
      hex: value,
      oklch: { l: Math.round(l * 1000) / 1000, c: Math.round(c * 1000) / 1000, h: Math.round(h) },
      uses: rest.count - rest.definitions + throughVariables,
      ...rest,
    };
  });
  const { families, neutralHue } = classifyFamilies(colorList);
  const coloredList = colorList.map(({ hex, oklch, ...rest }) => ({ hex, oklch, family: families.get(hex), ...rest }));
  return {
    paths: roots,
    filesScanned: files.length,
    platform,
    neutralHue,
    neutralSeed: neutralSeedOf(colorList, families),
    colors: coloredList,
    colorClusters: clusterColors(colorList),
    statusHints: statusHints(coloredList, variables),
    variables,
    values: Object.fromEntries(Object.entries(values).map(([category, tally]) => [category, tally.list()])),
    classNames: [...classNames.entries()]
      .map(([className, count]) => ({ className, count }))
      .sort((a, b) => b.count - a.count || a.className.localeCompare(b.className)),
  };
}

const holdsColor = (variable, hex) =>
  [...variable.value.matchAll(HEX), ...variable.value.matchAll(COLOR_FUNCTION)].some(([raw]) => normalizeColor(raw) === hex);

// Which feedback role a name mentions, or null. Splits camelCase and
// separators, so `--toast-success`, `errorBg` and `colors.danger` all match.
export function statusOf(name) {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/);
  const word = words.find((candidate) => STATUS_BY_WORD.has(candidate));
  return word ? STATUS_BY_WORD.get(word) : null;
}

// One hint per colour and role: the property and variable names under which
// the colour sits that mention the role. These are candidates only; the
// agent confirms each role from the colour's locations.
function statusHints(colorList, variables) {
  const hints = [];
  for (const color of colorList) {
    const named = new Map();
    const addName = (name) => {
      const status = statusOf(name);
      if (status) named.set(status, [...(named.get(status) ?? []), name]);
    };
    Object.keys(color.properties).forEach(addName);
    variables.filter((variable) => holdsColor(variable, color.hex)).forEach((variable) => addName(variable.name));
    for (const [status, names] of named) {
      const { hex, oklch, family, uses, locations } = color;
      hints.push({ status, hex, oklch, family, uses, names: [...new Set(names)], locations });
    }
  }
  return hints.sort((a, b) => a.status.localeCompare(b.status) || b.uses - a.uses);
}

// Chroma alone cannot tell a pale grey from a pale tint: near white every
// colour has little chroma (slate-200 has more than red-50). What separates
// them is that a product's greys share one undertone, and get more chromatic
// as they darken. So:
// - the undertone is the usage-weighted mean hue of the mid-lightness greys
//   (text and border colours, which are never tints);
// - a colour with almost no chroma is neutral, whatever its hue;
// - a low-chroma colour near the undertone is neutral when it is no more
//   chromatic than the next darker grey; a pale one that is, is a tint;
// - a pale low-chroma colour off the undertone is a tint, a darker one is a
//   second grey when its chroma is very low, and a hue otherwise.
const ACHROMATIC = 0.008;
const LOW_CHROMA = 0.05;
const GREY_CHROMA = 0.02;
const PALE = 0.85;
const UNDERTONE_RANGE = 30;

export function classifyFamilies(colorList) {
  const measured = colorList.map(({ hex, uses = 0 }) => ({ hex, uses, ...rgbToOklch(parseColor(hex)) }));
  const mid = measured.filter(({ l, c }) => c < LOW_CHROMA && c >= ACHROMATIC && l >= 0.2 && l <= 0.8);
  let neutralHue = null;
  if (mid.length > 0) {
    const sum = mid.reduce((total, { h, uses }) => {
      const radians = (h * Math.PI) / 180;
      return { x: total.x + (uses + 1) * Math.cos(radians), y: total.y + (uses + 1) * Math.sin(radians) };
    }, { x: 0, y: 0 });
    neutralHue = Math.round(((Math.atan2(sum.y, sum.x) * 180) / Math.PI + 360) % 360);
  }
  const nearUndertone = ({ h }) => neutralHue !== null && Math.abs(((h - neutralHue + 540) % 360) - 180) <= UNDERTONE_RANGE;

  const families = new Map();
  // Darkest first, so each pale colour meets the greys darker than it.
  let darkerGreyChroma = Infinity;
  for (const colour of [...measured].sort((a, b) => a.l - b.l)) {
    const { hex, l, c } = colour;
    let family;
    if (c < ACHROMATIC) family = "neutral";
    else if (c >= LOW_CHROMA) family = "hue";
    else if (nearUndertone(colour)) family = l < PALE || c <= darkerGreyChroma ? "neutral" : "tint";
    else if (l >= PALE) family = "tint";
    else family = c < GREY_CHROMA ? "neutral" : "hue";
    if (family === "neutral" && c >= ACHROMATIC && nearUndertone(colour)) darkerGreyChroma = c;
    families.set(hex, family);
  }
  return { families, neutralHue };
}

// The most used opaque neutral other than white and black, which cannot seed
// a family; mid-lightness greys first, as they carry the undertone best.
export function neutralSeedOf(colorList, families) {
  const greys = colorList.filter(({ hex, uses }) => uses > 0 && hex.length === 7 && families.get(hex) === "neutral" && hex !== "#FFFFFF" && hex !== "#000000");
  const mostUsed = (list) => list.reduce((best, colour) => (best === null || colour.uses > best.uses ? colour : best), null)?.hex ?? null;
  return mostUsed(greys.filter(({ oklch }) => oklch.l >= 0.2 && oklch.l <= 0.8)) ?? mostUsed(greys);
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
  const maxIndex = argv.indexOf("--max-locations");
  const paths = argv.filter((arg, index) => !arg.startsWith("--") && !(maxIndex !== -1 && index === maxIndex + 1));
  if (paths.length === 0) {
    console.error("Usage: node extract.mjs <path> [<path> …] [--max-locations 8]");
    process.exit(2);
  }
  for (const path of paths) {
    try {
      statSync(path);
    } catch {
      console.error(`${path} does not exist.`);
      process.exit(2);
    }
  }
  const maxLocations = maxIndex === -1 ? 8 : Number(argv[maxIndex + 1]);
  console.log(JSON.stringify(extract(paths, { maxLocations }), null, 2));
}

if (isMain(import.meta.url)) main(process.argv.slice(2));
