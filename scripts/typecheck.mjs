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
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assembleDesignSystem, generateAssets, repo } from "./lib/design-system.mjs";

const typecheck = join(repo, "shared", "test", "typecheck");
const folder = join(typecheck, ".generated");

rmSync(folder, { recursive: true, force: true });
const src = assembleDesignSystem(folder, { components: true });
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
