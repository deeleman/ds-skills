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
// The TypeScript set also covers the examples on the site's Components pages
// (lib/doc-examples.mjs).

import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assembleDesignSystem, LANGUAGES, repo } from "./lib/design-system.mjs";
import { docExamples } from "./lib/doc-examples.mjs";

const typecheck = join(repo, "shared", "test", "typecheck");
const folder = join(typecheck, ".generated");
const emitIndex = process.argv.indexOf("--emit");

const CONFIGS = {
  typescript: { config: "tsconfig.json", usage: ["usage-web.tsx", "usage-native.tsx"] },
  javascript: { config: "jsconfig.json", usage: ["usage-web.jsx", "usage-native.jsx"] },
};

for (const language of emitIndex === -1 ? ["typescript", "javascript"] : ["typescript"]) {
  const { config, usage } = CONFIGS[language];
  rmSync(folder, { recursive: true, force: true });
  const src = assembleDesignSystem(folder, { components: true, language });
  for (const file of ["react-native.d.ts", ...usage]) cpSync(join(typecheck, file), join(src, file));
  const examples = language === "typescript" && emitIndex === -1 ? docExamples() : [];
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
