// Lays out a design system folder the way /ds-generate and /ds-components
// install one: the example token set from fixtures/design-system (or
// fixtures/design-system-js for JavaScript), the theme runtime with its
// templates filled, and optionally the components. Shared by typecheck.mjs,
// build-js-assets.mjs and the eval scaffolds.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const skills = join(repo, "plugins", "ds-skills", "skills");
export const generateAssets = join(skills, "ds-generate", "assets");
export const componentAssets = join(skills, "ds-components", "assets");

/** Where each Code Language keeps its assets, tokens fixture and file extension. */
export const LANGUAGES = {
  typescript: { generate: generateAssets, components: componentAssets, fixture: "design-system", ext: "ts" },
  javascript: { generate: join(generateAssets, "js"), components: join(componentAssets, "js"), fixture: "design-system-js", ext: "js" },
};

const filler = (ext) => (text) =>
  text
    .replaceAll("{{TOKENS_IMPORT}}", `../../tokens/index.${ext}`)
    .replaceAll("{{THEME_DIR}}", "../../theme")
    .replaceAll("{{MODES}}", '"light", "dark"');

function copyFilled(from, to, fill) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const source = join(from, entry);
    if (statSync(source).isDirectory()) copyFilled(source, join(to, entry), fill);
    else writeFileSync(join(to, entry), fill(readFileSync(source, "utf8")));
  }
}

/** Writes tokens, brands and the theme runtime into `<folder>/src`, plus the components when asked. */
export function assembleDesignSystem(folder, { components = false, language = "typescript" } = {}) {
  const { generate, components: componentsFrom, fixture, ext } = LANGUAGES[language];
  const fill = filler(ext);
  const src = join(folder, "src");
  mkdirSync(src, { recursive: true });
  cpSync(join(repo, "fixtures", fixture, "src"), src, { recursive: true });
  cpSync(join(generate, "theme"), join(src, "theme"), { recursive: true });
  for (const template of readdirSync(join(generate, "templates")).filter((file) => file.startsWith("theme-index"))) {
    const filled = fill(
      readFileSync(join(generate, "templates", template), "utf8")
        .replaceAll("{{TOKENS_IMPORT}}", `../tokens/index.${ext}`)
        .replaceAll("{{BRAND_IMPORT}}", `../brands/fernwood/index.${ext}`),
    );
    writeFileSync(join(src, "theme", template.replace("theme-", "")), filled);
  }
  if (components && existsSync(join(componentsFrom, "components"))) copyFilled(join(componentsFrom, "components"), join(src, "components"), fill);
  return src;
}
