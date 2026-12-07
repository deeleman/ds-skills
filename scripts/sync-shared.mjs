#!/usr/bin/env node
// Copies shared/scripts into each skill's scripts/ folder, as listed in
// shared/skills.json. Skills install one by one (npx skills copies or links
// each folder separately), so every skill must carry its own copy.
//
// Relative imports are followed, so a skill listing palette.mjs also gets
// color.mjs and cli.mjs. Each copy starts with a header naming its source.
// Copies whose source is no longer listed are removed. Skills listed in
// shared/skills.json that do not exist yet are skipped.
//
// With --check it changes nothing and exits 1 if any copy is missing, stale
// or left over.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const sharedDir = join(repo, "shared", "scripts");
const skillsDir = join(repo, "plugins", "ds-skills", "skills");
const check = process.argv.includes("--check");
const HEADER_MARK = "// Copied from shared/scripts/";

const header = (file) =>
  `${HEADER_MARK}${file} by scripts/sync-shared.mjs. Do not edit this copy:\n// edit the source, then run \`npm run sync-shared\`.\n`;

function withHeader(file, source) {
  // Keep a shebang on the first line, where Node expects it.
  if (source.startsWith("#!")) {
    const newline = source.indexOf("\n") + 1;
    return source.slice(0, newline) + header(file) + source.slice(newline);
  }
  return header(file) + source;
}

function closure(entries) {
  const files = new Set();
  const visit = (file) => {
    if (files.has(file)) return;
    const path = join(sharedDir, file);
    if (!existsSync(path)) throw new Error(`shared/skills.json lists ${file}, which is not in shared/scripts`);
    files.add(file);
    for (const [, imported] of readFileSync(path, "utf8").matchAll(/from\s+["']\.\/([\w.-]+\.mjs)["']/g)) visit(imported);
  };
  entries.forEach(visit);
  return [...files].sort();
}

const { $comment, ...mapping } = JSON.parse(readFileSync(join(repo, "shared", "skills.json"), "utf8"));
const problems = [];
let written = 0;

for (const [skill, entries] of Object.entries(mapping)) {
  const skillDir = join(skillsDir, skill);
  if (!existsSync(skillDir)) {
    console.log(`${skill}: skipped (skill does not exist yet)`);
    continue;
  }
  const targetDir = join(skillDir, "scripts");
  const wanted = closure(entries);

  for (const file of wanted) {
    const expected = withHeader(file, readFileSync(join(sharedDir, file), "utf8"));
    const target = join(targetDir, file);
    const actual = existsSync(target) ? readFileSync(target, "utf8") : null;
    if (actual === expected) continue;
    if (check) {
      problems.push(`${skill}/scripts/${file}: ${actual === null ? "missing" : "differs from shared/scripts"}`);
      continue;
    }
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(target, expected);
    written++;
  }

  // Remove copies of shared scripts the skill no longer lists. Files the
  // skill owns itself (no header) are left alone.
  if (!existsSync(targetDir)) continue;
  for (const file of readdirSync(targetDir)) {
    if (wanted.includes(file)) continue;
    const source = readFileSync(join(targetDir, file), "utf8");
    if (!source.split("\n", 3).some((line) => line.startsWith(HEADER_MARK))) continue;
    if (check) problems.push(`${skill}/scripts/${file}: no longer listed in shared/skills.json`);
    else rmSync(join(targetDir, file));
  }
}

if (problems.length > 0) {
  console.error(`${problems.map((problem) => `- ${problem}`).join("\n")}\nRun \`npm run sync-shared\`.`);
  process.exit(1);
}
console.log(check ? "Shared script copies are in sync." : `Shared scripts synced (${written} file(s) written).`);
