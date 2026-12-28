#!/usr/bin/env node
// Type-checks what the skills install, the way they install it, in both Code
// Languages: copies the theme runtime (ds-generate) and the components
// (ds-components) into a scratch design system folder around the example
// design system in fixtures/design-system (fixtures/design-system-js for
// JavaScript), fills their templates, adds usage files that must and must not
// compile, and runs tsc with the scaffolded tsconfig (jsconfig for
// JavaScript, which checks the .js files against their .d.ts). React Native
// comes from a type stub, so it need not be installed.
//
// With --emit <directory>, only the TypeScript set is checked, and it is also
// compiled to JavaScript there, so tests can render the components
// (TypeScript 7 has no transpile API).
//
// The TypeScript set also checks the values createTheme returns for the example
// tokens against the theme's types, and covers the examples on the site's Components pages
// (lib/doc-examples.mjs).

import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { assembleDesignSystem, LANGUAGES, repo } from "./lib/design-system.mjs";
import { docExamples } from "./lib/doc-examples.mjs";

const typecheck = join(repo, "shared", "test", "typecheck");
const emitIndex = process.argv.indexOf("--emit");
// The tests run this with --emit, so the two can run at the same time.
const folder = join(typecheck, ".generated", emitIndex === -1 ? "check" : "emit");

const CONFIGS = {
  typescript: { config: "tsconfig.json", usage: ["usage-web.tsx", "usage-native.tsx"] },
  javascript: { config: "jsconfig.json", usage: ["usage-web.jsx", "usage-native.jsx"] },
};

/** A file assigning each mode's real values to the theme's types, so the types cannot claim what the runtime does not return. */
async function themeValues(src) {
  const load = (file) => import(pathToFileURL(join(src, file)).href);
  const [tokens, { brand }, { createTheme }] = await Promise.all([load("tokens/index.ts"), load("brands/fernwood/index.ts"), load("theme/create-theme.ts")]);
  const tiers = Object.values(createTheme(tokens, brand)).flatMap(({ mode, semantic, component }) => [[mode, "semantic", semantic], [mode, "component", component]]);
  return [
    'import type { themes } from "./theme/index.ts";',
    'type Values = (typeof themes)["light"];',
    ...tiers.map(([mode, tier, values]) => `export const ${mode}_${tier}: Values["${tier}"] = ${JSON.stringify(values, null, 2)};`),
  ].join("\n");
}

for (const language of emitIndex === -1 ? ["typescript", "javascript"] : ["typescript"]) {
  const { config, usage } = CONFIGS[language];
  rmSync(folder, { recursive: true, force: true });
  const src = assembleDesignSystem(folder, { components: true, language });
  for (const file of ["react-native.d.ts", ...usage]) cpSync(join(typecheck, file), join(src, file));
  const examples = language === "typescript" && emitIndex === -1 ? docExamples() : [];
  if (language === "typescript" && emitIndex === -1) writeFileSync(join(src, "theme-values.ts"), await themeValues(src));
  for (const { file, code } of examples) writeFileSync(join(src, file), code);

  const tsconfig = JSON.parse(readFileSync(join(LANGUAGES[language].generate, "templates", config), "utf8"));
  tsconfig.compilerOptions.types = ["react"];
  tsconfig.compilerOptions.typeRoots = [join(repo, "node_modules", "@types")];
  if (emitIndex !== -1) {
    Object.assign(tsconfig.compilerOptions, { noEmit: false, outDir: process.argv[emitIndex + 1], rootDir: "src", declaration: false, sourceMap: false });
  }
  writeFileSync(join(folder, config), JSON.stringify(tsconfig, null, 2));

  try {
    execFileSync(join(repo, "node_modules", ".bin", "tsc"), ["-p", join(folder, config)], { stdio: "inherit" });
    if (emitIndex === -1) console.log(`Theme runtime and components type-check against the example design system (${language}).`);
    if (examples.length > 0) console.log(`${examples.length} examples from the Components pages type-check too.`);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
