// Lays out a design system folder the way /ds-generate and /ds-components
// install one: the example token set from fixtures/design-system, the theme
// runtime with its templates filled, and optionally the components. Shared by
// typecheck.mjs and the eval scaffolds.

import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const skills = join(repo, "plugins", "ds-skills", "skills");
export const generateAssets = join(skills, "ds-generate", "assets");
const componentAssets = join(skills, "ds-components", "assets");

const fill = (text) =>
  text
    .replaceAll("{{TOKENS_IMPORT}}", "../../tokens/index.ts")
    .replaceAll("{{THEME_DIR}}", "../../theme")
    .replaceAll("{{MODES}}", '"light", "dark"');

function copyFilled(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const source = join(from, entry);
    if (statSync(source).isDirectory()) copyFilled(source, join(to, entry));
    else writeFileSync(join(to, entry), fill(readFileSync(source, "utf8")));
  }
}

/** Writes tokens, brands and the theme runtime into `<folder>/src`, plus the components when asked. */
export function assembleDesignSystem(folder, { components = false } = {}) {
  const src = join(folder, "src");
  mkdirSync(src, { recursive: true });
  cpSync(join(repo, "fixtures", "design-system", "src"), src, { recursive: true });
  cpSync(join(generateAssets, "theme"), join(src, "theme"), { recursive: true });
  for (const template of ["theme-index.ts", "theme-index.native.ts"]) {
    const filled = fill(
      readFileSync(join(generateAssets, "templates", template), "utf8")
        .replaceAll("{{TOKENS_IMPORT}}", "../tokens/index.ts")
        .replaceAll("{{BRAND_IMPORT}}", "../brands/fernwood/index.ts"),
    );
    writeFileSync(join(src, "theme", template.replace("theme-", "")), filled);
  }
  if (components) copyFilled(join(componentAssets, "components"), join(src, "components"));
  return src;
}
