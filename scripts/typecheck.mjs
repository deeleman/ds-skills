#!/usr/bin/env node
// Type-checks the theme runtime the way /ds-generate installs it: copies
// assets/theme into a scratch design system folder, fills the index
// templates against the example token set, and runs tsc with the scaffolded
// tsconfig. React Native comes from a type stub, so it need not be installed.

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const assets = join(repo, "plugins", "ds-skills", "skills", "ds-generate", "assets");
const fixtures = join(repo, "shared", "test", "fixtures");
const folder = join(repo, "shared", "test", "typecheck", ".generated");

rmSync(folder, { recursive: true, force: true });
mkdirSync(join(folder, "src"), { recursive: true });
cpSync(join(fixtures, "tokens"), join(folder, "src", "tokens"), { recursive: true });
cpSync(join(fixtures, "brands"), join(folder, "src", "brands"), { recursive: true });
cpSync(join(assets, "theme"), join(folder, "src", "theme"), { recursive: true });
cpSync(join(repo, "shared", "test", "typecheck", "react-native.d.ts"), join(folder, "src", "react-native.d.ts"));

for (const template of ["theme-index.ts", "theme-index.native.ts"]) {
  const filled = readFileSync(join(assets, "templates", template), "utf8")
    .replaceAll("{{TOKENS_IMPORT}}", "../tokens/index.ts")
    .replaceAll("{{BRAND_IMPORT}}", "../brands/fernwood/index.ts")
    .replaceAll("{{MODES}}", '"light", "dark"');
  writeFileSync(join(folder, "src", "theme", template.replace("theme-", "")), filled);
}

const tsconfig = JSON.parse(readFileSync(join(assets, "templates", "tsconfig.json"), "utf8"));
tsconfig.compilerOptions.types = ["react"];
tsconfig.compilerOptions.typeRoots = [join(repo, "node_modules", "@types")];
writeFileSync(join(folder, "tsconfig.json"), JSON.stringify(tsconfig, null, 2));

try {
  execFileSync(join(repo, "node_modules", ".bin", "tsc"), ["-p", join(folder, "tsconfig.json")], { stdio: "inherit" });
  console.log("Theme runtime type-checks against the example token set.");
} finally {
  rmSync(folder, { recursive: true, force: true });
}
