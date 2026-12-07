#!/usr/bin/env node
// Type-checks what the skills install, the way they install it: copies the
// theme runtime (ds-generate) and the components (ds-components) into a
// scratch design system folder around the example design system in
// fixtures/design-system, fills their templates, adds usage files that must
// and must not compile, and runs tsc with the scaffolded tsconfig. React
// Native comes from a type stub, so it need not be installed.
//
// With --emit <directory>, also compiles everything to JavaScript there, so
// tests can render the components (TypeScript 7 has no transpile API).

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const skills = join(repo, "plugins", "ds-skills", "skills");
const generateAssets = join(skills, "ds-generate", "assets");
const componentAssets = join(skills, "ds-components", "assets");
const typecheck = join(repo, "shared", "test", "typecheck");
const folder = join(typecheck, ".generated");
const src = join(folder, "src");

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

rmSync(folder, { recursive: true, force: true });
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
copyFilled(join(componentAssets, "components"), join(src, "components"));
for (const file of ["react-native.d.ts", "usage-web.tsx", "usage-native.tsx"]) cpSync(join(typecheck, file), join(src, file));

const tsconfig = JSON.parse(readFileSync(join(generateAssets, "templates", "tsconfig.json"), "utf8"));
tsconfig.compilerOptions.types = ["react"];
tsconfig.compilerOptions.typeRoots = [join(repo, "node_modules", "@types")];
const emitIndex = process.argv.indexOf("--emit");
if (emitIndex !== -1) {
  Object.assign(tsconfig.compilerOptions, { noEmit: false, outDir: process.argv[emitIndex + 1], rootDir: "src", declaration: false, sourceMap: false });
}
writeFileSync(join(folder, "tsconfig.json"), JSON.stringify(tsconfig, null, 2));

try {
  execFileSync(join(repo, "node_modules", ".bin", "tsc"), ["-p", join(folder, "tsconfig.json")], { stdio: "inherit" });
  if (emitIndex === -1) console.log("Theme runtime and components type-check against the example design system.");
} finally {
  rmSync(folder, { recursive: true, force: true });
}
