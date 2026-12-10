#!/usr/bin/env node
// Copied from shared/scripts/build-catalogue.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Builds the token catalogue: one self-contained index.html that shows every
// token of a set visually, in every Theme Mode. Deterministic: the same
// tokens always give the same page, so re-running after a token change is
// safe. The page styles itself with the set's own CSS variables and switches
// modes with data-theme, exactly like the theme runtime.
//
// Usage:
//   node build-catalogue.mjs <tokens entry> --brand <brand entry> --out <directory>
//     [--modes light,dark] [--title "Fernwood Design Tokens"] [--logo <svg|png|jpg|gif>]...
//     [--identity <IDENTITY_AUDIT.md>] [--decisions <tokens-decisions.md>] [--fonts <stylesheet URL>]
//
// --logo repeats: give every logo file the Logo table lists. Each is keyed by
// its file name without extension, which is how the Logo table names it.
// --identity adds the App shell (the app's header, sidebar, body and footer
// colours, with the logo placed as the Logo usage guidance says) and the Voice
// & tone section when the Identity Audit has them.
// --decisions adds the decisions record. --fonts loads web fonts from a public
// stylesheet (Google Fonts); without it, fonts fall back to their stacks.
// Writes <directory>/index.html, replacing a previous catalogue. The page
// records the options it was built with in <meta name="ds-skills:options">,
// as JSON, so a rebuild can reuse them.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { isMain } from "./cli.mjs";
import { contrastRatio, parseColor, toHex } from "./color.mjs";
import { cssVariableName, emitCss } from "./emit-css.mjs";
import { logoVersion, NOT_PRESENT, parseIdentity, pixels } from "./identity.mjs";
import { escapeHtml as esc, markedSection, renderMarkdown } from "./markdown.mjs";
import { darkPath, isPlatformComposite, isReference, loadTokenSet, MODES, resolveReference, walkLeaves } from "./tokens.mjs";
import { validate } from "./validate.mjs";

const COLOR_ROOTS = new Set(["bg", "fg", "text", "border", "interaction", "overlay", "category"]);
const LOGO_TYPES = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif" };

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const refOf = (reference) => (typeof reference === "string" ? reference : reference.ref);
const varOf = (path) => `var(${cssVariableName(path)})`;

// Black or white, whichever reads better on a colour.
function inkOn(hex) {
  const color = parseColor(hex);
  return contrastRatio("#000000", color) >= contrastRatio("#FFFFFF", color) ? "#000000" : "#FFFFFF";
}

function resolvedColor(set, reference, mode) {
  const resolved = resolveReference(set, reference, mode);
  if (resolved.error || resolved.composite) return null;
  const color = parseColor(resolved.value);
  if (!color) return null;
  return toHex(resolved.alpha === undefined ? color : { ...color, a: color.a * resolved.alpha });
}

function formatValue(value) {
  if (isPlatformComposite(value)) return value.web;
  if (Array.isArray(value)) return value.every((item) => typeof item === "number") ? `[${value.join(", ")}]` : value.join(", ");
  return String(value);
}

const section = (id, title, body, intro = "") =>
  `<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${esc(title)}</h2>${intro ? `<p class="intro">${intro}</p>` : ""}${body}</section>`;

const tokenName = (path) => `<code class="token" title="Copy" data-copy="${esc(path)}">${esc(path)}</code>`;

function swatch(hex, label = hex) {
  return `<span class="swatch" style="background:${hex};color:${inkOn(hex.slice(0, 7))}">${esc(label)}</span>`;
}

// --- Sections ---------------------------------------------------------------

function overview(set, result, modes) {
  const { neutral, hues } = { neutral: [], hues: [] };
  for (const [name, value] of Object.entries(set.primitive.color ?? {})) if (isObject(value)) (name === "gray" || name === "neutral" ? neutral : hues).push(name);
  const failing = result.pairs.filter((pair) => !pair.pass).length;
  // A declined Neutral: name the family the neutral roles use instead.
  const neutralRoles = set.semantic.bg?.neutral?.default;
  const neutralPath = neutralRoles ? refOf(neutralRoles) : "";
  const substitute = neutralPath.split(".").slice(0, neutralPath.startsWith("brand.") ? 3 : 2).join(".") || "no family";
  const stats = [
    ["Primitive tokens", result.counts.primitive],
    ["Semantic tokens", result.counts.semantic],
    ["Component tokens", result.counts.component],
    ["Colour families", neutral.length ? `${neutral.length} neutral + ${hues.length} hues` : `${hues.length} hues; Neutral declined, ${substitute} substitutes`],
    ["Theme Modes", modes.join(", ")],
    ["Contrast pairs", `${result.pairs.length - failing} of ${result.pairs.length} pass`],
    ["Overrides", result.overrides.length],
  ];
  const problems = result.errors.length
    ? `<div class="alert" role="alert"><strong>${result.errors.length} validation error(s).</strong> Run <code>tokens:check</code> and fix them.<ul>${result.errors.map((error) => `<li>${esc(error)}</li>`).join("")}</ul></div>`
    : "";
  return section(
    "overview",
    "Overview",
    `${problems}<dl class="stats">${stats.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
    <p>Tokens come in three tiers. <strong>Primitive</strong> tokens hold raw values under appearance names, such as <code>color.blue.60</code>. <strong>Semantic</strong> tokens are named for their job, such as <code>bg.brand.strong</code>, and point at primitives. <strong>Component</strong> tokens hold one component's settings. App code uses semantic and component tokens only. Click any token name to copy it.</p>`,
  );
}

function colourPrimitives(set, modes) {
  const families = Object.entries(set.primitive.color ?? {});
  const singles = families.filter(([, value]) => typeof value === "string");
  const rows = families
    .filter(([, value]) => isObject(value))
    .map(([name, steps]) => {
      const keys = Object.keys(steps);
      const row = (label, valueFor) =>
        `<div class="ramp-row"><span class="ramp-mode">${label}</span>${keys.map((step) => swatch(valueFor(step), step)).join("")}</div>`;
      const dark = modes.includes("dark") ? row("dark", (step) => steps[110 - Number(step)] ?? steps[step]) : "";
      return `<div class="ramp"><h3>${tokenName(`color.${name}`)}</h3>${row("light", (step) => steps[step])}${dark}
        <details><summary>Values</summary><table><thead><tr><th>Token</th><th>Light</th>${modes.includes("dark") ? "<th>Dark</th>" : ""}</tr></thead><tbody>${keys
          .map((step) => `<tr><td>${tokenName(`color.${name}.${step}`)}</td><td>${swatch(steps[step])}</td>${modes.includes("dark") ? `<td>${swatch(steps[110 - Number(step)] ?? steps[step])}</td>` : ""}</tr>`)
          .join("")}</tbody></table></details></div>`;
    })
    .join("");
  const singleRow = singles.length ? `<div class="ramp-row">${singles.map(([name, value]) => swatch(value, name)).join("")}</div>` : "";
  return section(
    "colour-primitives",
    "Colour primitives",
    `${singleRow}${rows}`,
    modes.includes("dark") ? "Each family runs from step 10 (lightest) to 100. Dark mode reverses it: the dark value of step N is the light value of step 110 − N." : "",
  );
}

function brandPalette(set) {
  if (!set.brand) return "";
  const cards = Object.entries(set.brand.color ?? {})
    .map(([name, value]) => {
      const light = typeof value === "string" ? value : value.light;
      const dark = typeof value === "string" ? value : value.dark;
      return `<figure class="brand-colour"><div class="brand-block" style="background:${light};color:${inkOn(light)}">${esc(name)}<br><small>${light}</small></div>${
        dark !== light ? `<div class="brand-block brand-dark" style="background:${dark};color:${inkOn(dark)}">dark<br><small>${dark}</small></div>` : ""
      }<figcaption>${tokenName(`brand.color.${name}`)}</figcaption></figure>`;
    })
    .join("");
  return section("brand", `Brand Theme: ${set.brand.name}`, `<div class="brand-grid">${cards}</div>`);
}

function semanticColour(set, modes) {
  const groups = new Map();
  walkLeaves(set.semantic, (path, reference) => {
    const root = path.split(".")[0];
    if (!COLOR_ROOTS.has(root) || !isReference(reference)) return;
    if (!resolvedColor(set, reference, modes[0])) return;
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push([path, reference]);
  }, { referencing: true });

  const tables = [...groups]
    .map(([root, tokens]) => {
      const rows = tokens
        .map(([path, reference]) => {
          const cells = modes
            .map((mode) => {
              const hex = resolvedColor(set, reference, mode);
              const via = mode === "dark" ? darkPath(reference, "dark") : refOf(reference);
              return `<td><span class="chip" style="background:${hex}"></span> <code>${hex}</code><br><small>${esc(via)}</small></td>`;
            })
            .join("");
          // An Override is a dark value the Reversed Palette would not give, as validate reports it.
          const isOverride = typeof reference === "object" && reference.dark !== undefined && reference.dark !== darkPath({ ...reference, dark: undefined }, "dark");
          const override = isOverride ? ' <span class="badge">Override</span>' : "";
          const alpha = typeof reference === "object" && reference.alpha !== undefined ? ` <span class="badge">alpha ${reference.alpha}</span>` : "";
          return `<tr><td>${tokenName(`${path}`)}${override}${alpha}</td>${cells}</tr>`;
        })
        .join("");
      return `<h3>${esc(root)}</h3><table class="colour-table"><thead><tr><th>Token</th>${modes.map((mode) => `<th>${mode}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
    })
    .join("");
  return section("semantic-colour", "Semantic colour", tables, "Each token shows the colour it resolves to in every mode, and the primitive it points at. Overrides depart from the Reversed Palette on purpose.");
}

function contrastPairs(result, modes) {
  if (!result.pairs.length) return "";
  const byPair = new Map();
  for (const pair of result.pairs) {
    const key = `${pair.fg}|${pair.bg}`;
    if (!byPair.has(key)) byPair.set(key, { fg: pair.fg, bg: pair.bg, min: pair.min, modes: {} });
    byPair.get(key).modes[pair.mode] = pair;
  }
  const cards = [...byPair.values()]
    .map(({ fg, bg, min, modes: results }) => {
      const samples = modes
        .map((mode) => {
          const pair = results[mode];
          if (!pair) return "";
          return `<div class="pair-sample" style="background:${pair.bgValue};color:${pair.fgValue};border-color:${pair.fgValue}"><span class="pair-text">Aa Sample</span><span class="pair-ratio ${pair.pass ? "pass" : "fail"}">${mode} ${pair.ratio.toFixed(2)}:1 ${pair.pass ? "✓" : "✗"}</span></div>`;
        })
        .join("");
      return `<div class="pair">${samples}<p>${tokenName(fg)} on ${tokenName(bg)} <small>needs ${min}:1</small></p></div>`;
    })
    .join("");
  return section("contrast", "Contrast pairs", `<div class="pairs">${cards}</div>`, "Every pair the token set promises, in every mode. Text needs 4.5:1; icons, control boundaries and focus rings need 3:1.");
}

function scale(set, group, render) {
  const values = set.primitive[group];
  if (!values) return "";
  const rows = [];
  walkLeaves(values, (key, value) => rows.push(render(`${group}.${key}`, value)));
  return rows.join("");
}

const px = (value) => (typeof value === "number" ? `${value}px` : String(value));

function spacingAndSizing(set) {
  const space = scale(set, "space", (path, value) => `<div class="bar-row">${tokenName(path)}<code>${px(value)}</code><span class="bar" style="width:${px(value)}"></span></div>`);
  const size = scale(set, "size", (path, value) =>
    `<div class="size-item"><span class="size-box" style="width:${px(Math.min(Number(value) || 0, 96))};height:${px(Math.min(Number(value) || 0, 96))}"></span>${tokenName(path)}<code>${px(value)}</code></div>`,
  );
  const breakpoints = scale(set, "breakpoint", (path, value) => `<li>${tokenName(path)} <code>min-width ${px(value)}</code></li>`);
  const layout = [];
  if (set.semantic.layout) {
    walkLeaves(set.semantic.layout, (path, reference) => {
      const resolved = resolveReference(set, reference, "light");
      layout.push(`<tr><td>${tokenName(`layout.${path}`)}</td><td><code>${esc(refOf(reference))}</code></td><td><code>${esc(px(resolved.value))}</code></td></tr>`);
    }, { referencing: true });
  }
  return [
    space && section("spacing", "Spacing", `<div class="bars">${space}</div>${layout.length ? `<h3>Layout</h3><table><thead><tr><th>Token</th><th>References</th><th>Value</th></tr></thead><tbody>${layout.join("")}</tbody></table>` : ""}`),
    size && section("sizing", "Sizing", `<div class="sizes">${size}</div>${breakpoints ? `<h3>Breakpoints</h3><ul>${breakpoints}</ul>` : ""}`),
  ].join("");
}

function shape(set) {
  const radius = scale(set, "radius", (path, value) => `<div class="shape-item"><span class="shape" style="border-radius:${px(value)}"></span>${tokenName(path)}<code>${px(value)}</code></div>`);
  const borders = scale(set, "borderWidth", (path, value) => `<div class="shape-item"><span class="shape outlined" style="border-width:${px(value)}"></span>${tokenName(path)}<code>${px(value)}</code></div>`);
  return [
    radius && section("radius", "Radius", `<div class="shapes">${radius}</div>`),
    borders && section("border-width", "Border width", `<div class="shapes">${borders}</div>`, "On React Native, <code>hairline</code> becomes <code>StyleSheet.hairlineWidth</code>."),
  ].join("");
}

function typography(set) {
  const families = set.brand?.fontFamily
    ? Object.entries(set.brand.fontFamily)
        .map(([name, stack]) => `<div class="family"><p class="family-sample" style="font-family:${esc([stack].flat().map((font) => (/\s/.test(font) ? `'${font}'` : font)).join(", "))}">Aa Bb Cc 0123</p>${tokenName(`brand.fontFamily.${name}`)} <small>${esc([stack].flat().join(", "))}</small></div>`)
        .join("")
    : "";
  const sizes = set.primitive.fontSize
    ? Object.entries(set.primitive.fontSize)
        .map(([key, value]) => `<tr><td>${tokenName(`fontSize.${key}`)}</td><td><code>${px(value)}</code></td><td><code>${px(set.primitive.lineHeight?.[key] ?? "")}</code></td><td><span style="font-size:${px(value)};line-height:${px(set.primitive.lineHeight?.[key] ?? 1.4)}">The quick brown fox</span></td></tr>`)
        .join("")
    : "";
  const weights = scale(set, "fontWeight", (path, value) => `<span class="weight" style="font-weight:${value}">${esc(path.split(".")[1])} ${value}</span>`);
  const spacing = scale(set, "letterSpacing", (path, value) => `<li>${tokenName(path)} <code>${esc(value)}</code> <span style="letter-spacing:${esc(value)}">LETTER SPACING</span></li>`);
  const variants = [];
  if (set.semantic.textVariant) {
    for (const [variant, sizesOf] of Object.entries(set.semantic.textVariant)) {
      for (const size of Object.keys(sizesOf)) {
        const base = `textVariant.${variant}.${size}`;
        const style = ["fontFamily", "fontWeight", "fontSize", "lineHeight", "letterSpacing"]
          .map((field) => `${field.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${varOf(`${base}.${field}`)}`)
          .join(";");
        const resolved = Object.fromEntries(
          ["fontSize", "lineHeight", "fontWeight"].map((field) => [field, resolveReference(set, sizesOf[size][field], "light").value]),
        );
        variants.push(`<div class="variant"><p style="${style}">${esc(`${variant} ${size}`)}: Fresh beans, roasted this week</p>${tokenName(base)} <small>${resolved.fontSize}/${resolved.lineHeight} · ${resolved.fontWeight}</small></div>`);
      }
    }
  }
  return section(
    "typography",
    "Typography",
    `${families ? `<h3>Families</h3><div class="families">${families}</div>` : ""}
     ${weights ? `<h3>Weights</h3><div class="weights">${weights}</div>` : ""}
     ${sizes ? `<h3>Type scale</h3><table><thead><tr><th>Token</th><th>Size</th><th>Line height</th><th>Sample</th></tr></thead><tbody>${sizes}</tbody></table>` : ""}
     ${spacing ? `<h3>Letter spacing</h3><ul>${spacing}</ul>` : ""}
     ${variants.length ? `<h3>Text Variants</h3><div class="variants">${variants.join("")}</div>` : ""}`,
  );
}

function elevation(set) {
  const levels = [];
  if (set.semantic.elevation) {
    walkLeaves(set.semantic.elevation, (path, reference) => {
      const resolved = resolveReference(set, reference, "light");
      const native = resolved.value?.native;
      levels.push(`<div class="elevation-card" style="box-shadow:${varOf(`elevation.${path}`)}, inset 0 0 0 1px var(--border-neutral-subtle, transparent)">${tokenName(`elevation.${path}`)}<small>${esc(refOf(reference))}</small>${
        native ? `<small>RN: offset ${native.shadowOffset?.width}/${native.shadowOffset?.height}, opacity ${native.shadowOpacity}, radius ${native.shadowRadius}, elevation ${native.elevation}</small>` : ""
      }</div>`);
    }, { referencing: true });
  }
  const shadows = scale(set, "shadow", (path, value) => `<tr><td>${tokenName(path)}</td><td><code>${esc(isPlatformComposite(value) ? value.web : value)}</code></td></tr>`);
  if (!levels.length && !shadows) return "";
  return section(
    "elevation",
    "Elevation",
    `<div class="elevations">${levels.join("")}</div>${shadows ? `<details><summary>Shadow primitives</summary><table><tbody>${shadows}</tbody></table></details>` : ""}`,
    "Cards sit on the raised surface colour, so dark mode shows how surfaces get lighter as they rise.",
  );
}

function layersAndMotion(set) {
  const layers = set.primitive.zIndex
    ? Object.entries(set.primitive.zIndex)
        .sort(([, a], [, b]) => a - b)
        .map(([key, value]) => `<li>${tokenName(`zIndex.${key}`)} <code>${value}</code></li>`)
        .join("")
    : "";
  const easings = set.primitive.easing ? Object.entries(set.primitive.easing) : [["standard", "ease"]];
  const durations = set.primitive.duration ? Object.entries(set.primitive.duration) : [];
  const demos = durations
    .flatMap(([durationKey, duration]) =>
      easings.map(([easingKey, easing]) => {
        const curve = Array.isArray(easing) ? `cubic-bezier(${easing.join(", ")})` : easing;
        return `<div class="motion"><button type="button" class="motion-track" aria-label="Play duration.${esc(durationKey)} with easing.${esc(easingKey)}" style="--motion-duration:${px(duration).replace("px", "ms")};--motion-easing:${curve}"><span class="motion-dot"></span></button><span>${tokenName(`duration.${durationKey}`)} + ${tokenName(`easing.${easingKey}`)}</span></div>`;
      }),
    )
    .join("");
  const opacity = scale(set, "opacity", (path, value) => `<div class="shape-item"><span class="shape filled" style="opacity:${value}"></span>${tokenName(path)}<code>${value}</code></div>`);
  return [
    layers && section("layers", "Layers", `<ol class="layers">${layers}</ol>`),
    demos && section("motion", "Motion", `<div class="motions">${demos}</div>`, "Select a track to play it. With reduced motion turned on, the demos jump instead of moving."),
    opacity && section("opacity", "Opacity", `<div class="shapes">${opacity}</div>`),
  ].join("");
}

function componentTokens(set) {
  const blocks = Object.entries(set.component)
    .map(([name, tree]) => {
      const rows = [];
      walkLeaves(tree, (path, reference) => {
        const resolved = resolveReference(set, reference, "light");
        const value = resolved.error ? `⚠ ${resolved.error}` : resolved.composite ? "Text Variant" : formatValue(resolved.value);
        rows.push(`<tr><td>${tokenName(`${name}.${path}`)}</td><td><code>${esc(refOf(reference))}</code></td><td><code>${esc(value)}</code></td></tr>`);
      }, { referencing: true });
      return `<details><summary>${esc(name)} <small>${rows.length} tokens</small></summary><table><thead><tr><th>Token</th><th>References</th><th>Value</th></tr></thead><tbody>${rows.join("")}</tbody></table></details>`;
    })
    .join("");
  return blocks ? section("components", "Component tokens", blocks, "Component tokens point at scales and Text Variants; colours stay semantic.") : "";
}

// --- App shell ---------------------------------------------------------------

const CHROME_SURFACES = [
  ["header", "Header"],
  ["sidebar", "Sidebar"],
  ["body", "Body"],
  ["footer", "Footer"],
];
const CHROME_FIELDS = [
  ["background", "Background"],
  ["text", "Text"],
  ["border", "Border"],
  ["accent", "Active or link"],
];

/** A captured Brand Palette name as its hex value; null for a gap, or a name the palette does not hold. */
const paletteHex = (identity, name) => (name ? (identity.palette.get(name.toLowerCase()) ?? null) : null);

/**
 * The logo for a Logo usage rule ("Header", "Footer"...), as an image source.
 * With no Logo guidance in the audit, the header takes the first logo given,
 * as it did before the guidance existed; nothing else is filled in.
 */
function placedLogo(identity, rule, logos) {
  if (!identity?.logo) return rule === "Header" ? (Object.values(logos)[0] ?? null) : null;
  const file = logoVersion(identity.logo, rule)?.file;
  return file ? (logos[basename(file, extname(file))] ?? null) : null;
}

function logoRules(identity) {
  const usage = identity?.logo?.usage;
  return {
    clearSpace: pixels(usage?.get("clear space")?.guidance),
    minHeight: pixels(usage?.get("minimum height")?.guidance),
  };
}

function logoMark(src, rules, name) {
  if (!src) return "";
  return `<img src="${src}" alt="${esc(name)} logo" style="height:${rules.minHeight ?? 32}px;padding:${rules.clearSpace ?? 0}px">`;
}

function chromeCell(identity, name) {
  if (!name) return "<small>Not captured</small>";
  const hex = paletteHex(identity, name);
  return hex ? swatch(hex, name) : `<small>Not in Brand Palette: ${esc(name)}</small>`;
}

function chromeTable(identity, mode) {
  const chrome = identity.chrome[mode];
  const rows = CHROME_SURFACES.map(([key, label]) => {
    const entry = chrome[key];
    if (!entry) return `<tr><td>${label}</td><td colspan="4"><small>Not captured</small></td></tr>`;
    if (entry.absent) return `<tr><td>${label}</td><td colspan="4"><small>${NOT_PRESENT}</small></td></tr>`;
    return `<tr><td>${label}</td>${CHROME_FIELDS.map(([field]) => `<td>${chromeCell(identity, entry[field])}</td>`).join("")}</tr>`;
  }).join("");
  return `<table><thead><tr><th>Surface</th>${CHROME_FIELDS.map(([, label]) => `<th>${label}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
}

function shellPreview(set, identity, mode, logos) {
  const chrome = identity.chrome[mode];
  const rules = logoRules(identity);
  const name = set.brand?.name ?? "Design system";
  const css = (entry) => {
    const background = paletteHex(identity, entry.background) ?? "transparent";
    const text = paletteHex(identity, entry.text) ?? "inherit";
    const border = paletteHex(identity, entry.border) ?? "transparent";
    return `background:${background};color:${text};border-color:${border}`;
  };
  const accent = (entry) => paletteHex(identity, entry.accent) ?? "inherit";
  const mark = (rule) => logoMark(placedLogo(identity, rule, logos), rules, name) || (identity.logo ? '<small class="gap">Logo not captured</small>' : "");
  const items = (entry) => `<span class="shell-item">Item</span><span class="shell-item" style="color:${accent(entry)}">Active item</span>`;

  const header = chrome.header && !chrome.header.absent ? `<header class="shell-header" style="${css(chrome.header)}">${mark("Header")}${items(chrome.header)}</header>` : "";
  const sidebar = chrome.sidebar && !chrome.sidebar.absent ? `<aside class="shell-sidebar" style="${css(chrome.sidebar)}">${items(chrome.sidebar)}</aside>` : "";
  const body = chrome.body && !chrome.body.absent ? `<div class="shell-body" style="${css(chrome.body)}"><p>Body text</p><a href="#" style="color:${accent(chrome.body)}">Link</a></div>` : "";
  const footer = chrome.footer && !chrome.footer.absent ? `<footer class="shell-footer" style="${css(chrome.footer)}">${mark("Footer")}<small>Footer text</small></footer>` : "";
  const absent = CHROME_SURFACES.filter(([key]) => chrome[key]?.absent).map(([, label]) => label);
  return `${absent.length ? `<p class="intro">${NOT_PRESENT} in the app: ${absent.join(", ")}.</p>` : ""}<figure class="shell" aria-label="${mode} app shell"><div class="shell-frame">${header}<div class="shell-middle">${sidebar}${body}</div>${footer}</div></figure>`;
}

function appShell(set, identity, logos, modes) {
  if (!identity || (!Object.keys(identity.chrome).length && !identity.logo)) return "";
  const previews = ["light", "dark"]
    .filter((mode) => identity.chrome[mode] && modes.includes(mode))
    .map((mode) => `<h3>${mode === "light" ? "Light" : "Dark"}</h3>${shellPreview(set, identity, mode, logos)}${chromeTable(identity, mode)}`)
    .join("");
  const logoRows = identity.logo
    ? [...identity.logo.usage]
        .map(([rule, { guidance, basis }]) => `<tr><td>${esc(rule[0].toUpperCase() + rule.slice(1))}</td><td>${esc(guidance ?? "Not captured")}</td><td>${esc(basis ?? "")}</td></tr>`)
        .join("")
    : "";
  const logoUsage = logoRows ? `<h3>Logo usage</h3><table><thead><tr><th>Rule</th><th>Guidance</th><th>Basis</th></tr></thead><tbody>${logoRows}</tbody></table>` : "";
  return section(
    "app-shell",
    "App shell",
    `${previews}${logoUsage}`,
    "The audited app's chrome, as the Identity Audit records it, with its logo placed as the Logo usage guidance says. Colours are Brand Palette values; a gap is labelled, never filled in.",
  );
}

// A document's own top heading would repeat the section title, so it is dropped.
function documentSection(id, title, markdown) {
  if (!markdown) return "";
  const body = markdown.replace(/<!--[\s\S]*?-->/g, "").trimStart().replace(/^#{1,2} [^\n]*\n/, "");
  return section(id, title, `<div class="prose">${renderMarkdown(body, { headingOffset: 1 })}</div>`);
}

// --- Page ---------------------------------------------------------------------

const STYLES = `
*,*::before,*::after{box-sizing:border-box}
html{color-scheme:light dark}
body{margin:0;font-family:var(--text-variant-body-md-font-family,system-ui,sans-serif);font-size:15px;line-height:1.5;background:var(--bg-neutral-default,#fff);color:var(--text-primary,#1b1b1f)}
a{color:var(--interaction-link-default,inherit)}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.85em}
header.top{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:16px;padding:12px 24px;background:var(--bg-raised-default,var(--bg-neutral-default,#fff));border-bottom:1px solid var(--border-neutral-default,#ddd)}
header.top img{height:32px;width:auto}
header.top h1{font-size:18px;margin:0;flex:1}
.modes{display:flex;gap:4px;border:1px solid var(--border-neutral-default,#ccc);border-radius:999px;padding:2px}
.modes button{border:0;background:transparent;color:inherit;font:inherit;font-size:13px;padding:4px 12px;border-radius:999px;cursor:pointer}
.modes button[aria-pressed=true]{background:var(--bg-neutral-strong,#e5e5e5)}
.layout{display:grid;grid-template-columns:200px 1fr;max-width:1280px;margin:0 auto}
nav.toc{position:sticky;top:57px;align-self:start;max-height:calc(100vh - 57px);overflow:auto;padding:24px 16px;font-size:14px}
nav.toc a{display:block;padding:4px 8px;border-radius:6px;text-decoration:none;color:var(--text-secondary,#555)}
nav.toc a:hover{background:var(--bg-neutral-subtle,#f3f3f3)}
main{padding:24px 32px 96px;min-width:0}
section{margin:0 0 56px}
section h2{font-size:24px;margin:0 0 8px}
section h3{font-size:16px;margin:24px 0 8px}
.intro{color:var(--text-secondary,#555);max-width:70ch}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:14px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-neutral-subtle,var(--border-neutral-default,#e5e5e5));vertical-align:top}
th{font-weight:600;color:var(--text-secondary,#555)}
.token{cursor:copy;padding:1px 4px;border-radius:4px;background:var(--bg-neutral-subtle,#f3f3f3)}
.token.copied{outline:2px solid var(--interaction-focus-ring,#0a66ff)}
.stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin:0 0 16px}
.stats div{padding:12px;border:1px solid var(--border-neutral-default,#ddd);border-radius:8px}
.stats dt{font-size:13px;color:var(--text-secondary,#555)}.stats dd{margin:0;font-size:18px;font-weight:600}
.alert{padding:12px 16px;border-radius:8px;background:var(--bg-error-weak,#fde8e8);color:var(--text-error,#9b1c1c);margin-bottom:16px}
.ramp{margin:16px 0}.ramp h3{margin:8px 0}
.ramp-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0}
.ramp-mode{width:40px;font-size:12px;color:var(--text-secondary,#555)}
.swatch{display:inline-flex;align-items:center;justify-content:center;min-width:64px;height:40px;padding:0 6px;border-radius:6px;font-size:12px;font-family:ui-monospace,Menlo,monospace;box-shadow:inset 0 0 0 1px #80808059}
.colour-table{table-layout:fixed}.colour-table th:first-child{width:40%}
.chip{display:inline-block;width:20px;height:20px;border-radius:4px;vertical-align:middle;box-shadow:inset 0 0 0 1px #80808073}
.badge{display:inline-block;font-size:11px;padding:0 6px;border-radius:999px;background:var(--bg-warning-weak,#fff4d6);color:var(--text-warning,#7a4b00)}
.brand-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}
.brand-colour{margin:0}.brand-block{min-height:96px;border-radius:8px;padding:12px;font-weight:600;box-shadow:inset 0 0 0 1px #80808059}
.brand-dark{min-height:56px;margin-top:4px;font-weight:500}
.brand-colour figcaption{margin-top:6px}
.pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.pair p{margin:6px 0 0;font-size:13px}
.pair-sample{display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:8px;margin-bottom:4px;border:1px solid}
.pair-text{font-size:18px;font-weight:600}.pair-ratio{font-size:12px}
.pair-ratio.fail{font-weight:700;text-decoration:underline}
.bars{display:grid;gap:6px}.bar-row{display:grid;grid-template-columns:140px 56px 1fr;align-items:center;gap:12px}
.bar{display:block;height:12px;background:var(--bg-brand-strong,#444);border-radius:2px}
.sizes,.shapes{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-end}
.size-item,.shape-item{display:grid;justify-items:start;gap:6px}
.size-box{display:block;background:var(--bg-neutral-strong,#ccc);border-radius:4px;box-shadow:inset 0 0 0 1px var(--border-neutral-strong,#999)}
.shape{display:block;width:80px;height:80px;background:var(--bg-neutral-strong,#e5e5e5);box-shadow:inset 0 0 0 1px var(--border-neutral-strong,#999)}
.shape.outlined{background:transparent;box-shadow:none;border-style:solid;border-color:var(--border-neutral-strong,#555)}
.shape.filled{background:var(--bg-brand-strong,#444)}
.families,.variants{display:grid;gap:16px}
.family-sample{font-size:32px;margin:0}
.weights{display:flex;flex-wrap:wrap;gap:16px;font-size:18px}
.variant p{margin:0 0 4px}
.elevations{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:24px;padding:24px;background:var(--bg-neutral-default,#fff);border:1px solid var(--border-neutral-default,#ddd);border-radius:12px}
.elevation-card{display:grid;gap:4px;padding:16px;border-radius:12px;background:var(--bg-raised-default,#fff);min-height:96px;box-shadow:inset 0 0 0 1px var(--border-neutral-subtle,transparent)}
.layers{padding-left:20px}
.motions{display:grid;gap:12px}
.motion{display:grid;grid-template-columns:240px 1fr;align-items:center;gap:12px}
.motion-track{position:relative;height:24px;border:1px solid var(--border-neutral-default,#ccc);border-radius:999px;background:transparent;cursor:pointer;padding:0}
.motion-dot{position:absolute;left:2px;top:2px;width:18px;height:18px;border-radius:50%;background:var(--bg-brand-strong,#444);transition:left var(--motion-duration) var(--motion-easing)}
.motion-track.played .motion-dot{left:calc(100% - 20px)}
.shell{margin:8px 0 16px;padding:0;border:1px solid var(--border-neutral-default,#ddd);border-radius:12px;overflow:hidden;background:transparent}
.shell-frame{display:flex;flex-direction:column;min-height:240px}
.shell-header,.shell-footer{display:flex;align-items:center;gap:16px;padding:12px 20px;border-style:solid;border-width:0}
.shell-header{border-bottom-width:1px}.shell-footer{border-top-width:1px}
.shell-middle{display:flex;flex:1}
.shell-sidebar{width:160px;display:flex;flex-direction:column;gap:8px;padding:16px;border-style:solid;border-width:0 1px 0 0}
.shell-body{flex:1;padding:20px}
.shell-item{font-size:14px}
.gap{font-size:12px;color:var(--text-secondary,#555)}
@media (prefers-reduced-motion:reduce){.motion-dot{transition:none}}
details{margin:8px 0}summary{cursor:pointer;font-weight:600}
.prose{max-width:75ch}.prose table{font-size:13px}
blockquote{margin:8px 0;padding:4px 16px;border-left:4px solid var(--border-neutral-strong,#999);color:var(--text-secondary,#555)}
:focus-visible{outline:2px solid var(--interaction-focus-ring,#0a66ff);outline-offset:2px}
@media (max-width:800px){.layout{grid-template-columns:1fr}nav.toc{display:none}main{padding:16px}header.top{padding:12px 16px}.motion{grid-template-columns:1fr}}
`;

const SCRIPT = `
(function(){
  var root=document.documentElement,key="ds-catalogue-mode";
  function set(mode){
    if(mode==="system")root.removeAttribute("data-theme");else root.setAttribute("data-theme",mode);
    document.querySelectorAll(".modes button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.mode===mode))});
    try{localStorage.setItem(key,mode)}catch(e){}
  }
  var stored="system";try{stored=localStorage.getItem(key)||"system"}catch(e){}
  document.querySelectorAll(".modes button").forEach(function(b){b.addEventListener("click",function(){set(b.dataset.mode)})});
  set(stored);
  document.addEventListener("click",function(e){
    var t=e.target.closest("[data-copy]");
    if(t&&navigator.clipboard){navigator.clipboard.writeText(t.dataset.copy).then(function(){t.classList.add("copied");setTimeout(function(){t.classList.remove("copied")},800)})}
    var m=e.target.closest(".motion-track");if(m)m.classList.toggle("played");
  });
})();
`;

/** Builds the catalogue page for a loaded token set. */
export function buildCatalogue(set, { modes = MODES, title, logos = {}, identity, decisions, fonts, build } = {}) {
  const result = validate(set, { modes });
  const name = set.brand?.name ?? "Design system";
  const pageTitle = title ?? `${name.replace(/(^|-)(\w)/g, (_, dash, letter) => (dash ? " " : "") + letter.toUpperCase())} Design Tokens`;
  const voice = identity ? markedSection(identity, "ds-skills:voice-and-tone") : null;
  const identityInfo = identity ? parseIdentity(identity) : null;
  const rules = logoRules(identityInfo);
  const headerLogo = logoMark(placedLogo(identityInfo, "Header", logos), rules, name);
  const footerLogo = logoMark(placedLogo(identityInfo, "Footer", logos), rules, name);
  const sections = [
    ["overview", "Overview", overview(set, result, modes)],
    ["colour-primitives", "Colour primitives", colourPrimitives(set, modes)],
    ["brand", "Brand Theme", brandPalette(set)],
    ["app-shell", "App shell", appShell(set, identityInfo, logos, modes)],
    ["semantic-colour", "Semantic colour", semanticColour(set, modes)],
    ["contrast", "Contrast pairs", contrastPairs(result, modes)],
    ["spacing", "Spacing", ""],
    ["sizing", "Sizing", ""],
    ["radius", "Radius", ""],
    ["border-width", "Border width", ""],
    ["typography", "Typography", typography(set)],
    ["elevation", "Elevation", elevation(set)],
    ["layers", "Layers", ""],
    ["motion", "Motion", ""],
    ["opacity", "Opacity", ""],
    ["components", "Component tokens", componentTokens(set)],
    ["voice", "Voice & tone", documentSection("voice", "Voice & tone", voice)],
    ["decisions", "Decisions", documentSection("decisions", "Decisions", decisions)],
  ];
  // Sections built together are placed after their first entry.
  const grouped = { spacing: spacingAndSizing(set), radius: shape(set), layers: layersAndMotion(set) };
  const body = sections
    .map(([id, , html]) => html || grouped[id] || "")
    .join("\n");
  const toc = sections
    .filter(([id]) => body.includes(`<section id="${id}"`))
    .map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`)
    .join("");
  const modeButtons = modes.length > 1
    ? `<div class="modes" role="group" aria-label="Theme mode">${["system", ...modes].map((mode) => `<button type="button" data-mode="${mode}" aria-pressed="false">${mode[0].toUpperCase()}${mode.slice(1)}</button>`).join("")}</div>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="ds-skills build-catalogue">
${build ? `<meta name="ds-skills:options" content="${esc(JSON.stringify(build))}">
` : ""}<title>${esc(pageTitle)}</title>
${fonts ? `<link rel="stylesheet" href="${esc(fonts)}">` : ""}
<style>
${emitCss(set, { modes, source: "the token set" })}
${STYLES}
</style>
</head>
<body>
<header class="top">${headerLogo}<h1>${esc(pageTitle)}</h1>${modeButtons}</header>
<div class="layout">
<nav class="toc" aria-label="Sections">${toc}</nav>
<main>
${body}
<footer>${footerLogo}<small>Generated by ds-skills /ds-catalogue. Run it again after changing tokens.</small></footer>
</main>
</div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}

async function main(argv) {
  // Every value given for a name, so --logo can repeat.
  const optionAll = (name) => argv.flatMap((arg, index) => (arg === name && argv[index + 1] !== undefined ? [argv[index + 1]] : []));
  const option = (name) => optionAll(name)[0];
  const names = ["--brand", "--modes", "--out", "--title", "--logo", "--identity", "--decisions", "--fonts"];
  const optionValues = new Set(argv.flatMap((arg, index) => (names.includes(arg) ? [argv[index + 1]] : [])));
  const entry = argv.find((arg) => !arg.startsWith("--") && !optionValues.has(arg));
  const out = option("--out");
  if (!entry || !out) {
    console.error("Usage: node build-catalogue.mjs <tokens entry> --brand <brand entry> --out <directory> [--modes light,dark] [--title …] [--logo <file>]... [--identity <IDENTITY_AUDIT.md>] [--decisions <md>] [--fonts <URL>]");
    process.exit(2);
  }
  const logos = {};
  for (const logoPath of optionAll("--logo")) {
    const type = LOGO_TYPES[extname(logoPath).toLowerCase()];
    if (!type) {
      console.error(`The logo must be SVG, PNG, JPG or GIF: ${logoPath}`);
      process.exit(2);
    }
    logos[basename(logoPath, extname(logoPath))] = `data:${type};base64,${readFileSync(logoPath).toString("base64")}`;
  }
  const readOptional = (name) => (option(name) ? readFileSync(option(name), "utf8") : undefined);
  const set = await loadTokenSet(entry, option("--brand"));
  const html = buildCatalogue(set, {
    modes: option("--modes")?.split(",") ?? MODES,
    title: option("--title"),
    logos,
    identity: readOptional("--identity"),
    decisions: readOptional("--decisions"),
    fonts: option("--fonts"),
    // Recorded in the page so a later rebuild can reuse the same options.
    build: Object.fromEntries(
      ["--modes", "--title", "--logo", "--identity", "--decisions", "--fonts"]
        .filter((name) => optionAll(name).length)
        .map((name) => [name.slice(2), name === "--logo" ? optionAll(name) : option(name)]),
    ),
  });
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "index.html"), html);
  console.log(`Wrote ${join(out, "index.html")}`);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
