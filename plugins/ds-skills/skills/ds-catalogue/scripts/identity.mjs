// Copied from shared/scripts/identity.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Reads the parts of the Visual identity section that the token catalogue
// shows: the Brand Palette, the App chrome (which Brand Palette colour each
// app surface uses) and the Logo usage guidance. Cells hold Brand Palette
// names; the reader keeps names, and the catalogue resolves them to values
// through the palette, so a name the palette does not hold is never drawn.

import { markedSection } from "./markdown.mjs";

export const NOT_PRESENT = "Not present";

const HEADING = /^(#{1,6})\s+(.*)$/;
const TABLE_ROW = /^\s*\|/;

/** The lines under the heading `title` at `level`, up to the next heading of the same or a higher level. */
function under(text, title, level) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => {
    const match = line.match(HEADING);
    return match?.[1].length === level && match[2].trim() === title;
  });
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const stop = rest.findIndex((line) => {
    const match = line.match(HEADING);
    return match && match[1].length <= level;
  });
  return (stop < 0 ? rest : rest.slice(0, stop)).join("\n");
}

/** A table cell's text, with "—" and empty cells read as null (a gap). */
function cell(text) {
  const value = text.replace(/`/g, "").trim();
  return value === "" || value === "—" || value === "-" ? null : value;
}

/** The body rows of the first table in `text`: the header and separator rows are skipped. */
function rows(text) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => TABLE_ROW.test(line));
  if (start < 0) return [];
  let end = start;
  while (end < lines.length && TABLE_ROW.test(lines[end])) end++;
  return lines
    .slice(start + 2, end)
    .map((line) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(cell));
}

const isAbsent = (value) => value?.toLowerCase() === NOT_PRESENT.toLowerCase();

/**
 * Reads the Visual identity section of an Identity Audit. Returns null when
 * the audit has none. Otherwise:
 * - palette: Map of lower-cased Brand Palette name to its #RRGGBB value;
 * - chrome: { light?, dark? }, each a map of surface (header, sidebar, body,
 *   footer) to { absent, background, text, border, accent } names, null for a gap;
 * - logo: { versions: [{ version, file, useOn }], usage: Map of lower-cased rule
 *   to { guidance, basis } }, or null when there is no Logo section.
 */
export function parseIdentity(markdown) {
  const section = markedSection(markdown, "ds-skills:visual-identity");
  if (!section) return null;

  const palette = new Map(
    rows(under(section, "Brand Palette", 3))
      .filter(([name, value]) => name && /^#[0-9a-f]{6}$/i.test(value ?? ""))
      .map(([name, value]) => [name.toLowerCase(), value.toUpperCase()]),
  );

  const chromeText = under(section, "App chrome", 3);
  const chrome = {};
  for (const mode of ["Light", "Dark"]) {
    const table = rows(under(chromeText, mode, 4));
    if (!table.length) continue;
    chrome[mode.toLowerCase()] = Object.fromEntries(
      table
        .filter(([surface]) => surface)
        .map(([surface, background, text, border, accent]) => {
          const absent = isAbsent(background);
          const names = { background, text, border, accent };
          return [surface.toLowerCase(), { absent, ...Object.fromEntries(Object.entries(names).map(([key, value]) => [key, absent ? null : value])) }];
        }),
    );
  }

  const logoText = under(section, "Logo", 3);
  const versions = rows(logoText).map(([version, file, useOn]) => ({ version, file, useOn }));
  const usage = new Map(
    rows(under(logoText, "Logo usage", 4))
      .filter(([rule]) => rule)
      .map(([rule, guidance, basis]) => [rule.toLowerCase(), { guidance, basis }]),
  );

  return { palette, chrome, logo: versions.length || usage.size ? { versions, usage } : null };
}

/** The pixel value in a guidance cell such as "16px", or null. */
export function pixels(guidance) {
  const match = guidance?.match(/(\d+(?:\.\d+)?)\s*px/i);
  return match ? Number(match[1]) : null;
}

/** The Logo version a usage rule names ("Header", "Footer", ...), or null when it names none. */
export function logoVersion(logo, rule) {
  const named = logo.usage.get(rule.toLowerCase())?.guidance?.toLowerCase();
  if (!named) return null;
  return logo.versions.find((version) => version.version?.toLowerCase() === named) ?? null;
}
