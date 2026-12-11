#!/usr/bin/env node
// Checks that every skill folder is shipped and documented consistently:
// - plugins/ds-skills/skills/<name>/SKILL.md exists, with `name` (equal to the folder) and `description` in its frontmatter
// - every skill folder is listed in the plugin.json `skills`, and every listed path exists
// - every skill is mentioned in README.md as `/<name>` and has a docs/skills/<name>.md page
// - eval cases (evals/cases/<skill>/<id>/): the skill exists; each skill with cases has a trigger, a
//   question and an e2e case; every case has graders, a scaffold.json and the shared scaffold.sh; every
//   ds-generate e2e case carries the same contract-* graders as G-E1 (on .js
//   token files in a JavaScript case)
// Exits 1 and lists every problem found.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = join(repo, "plugins", "ds-skills");
const skillsDir = join(pluginDir, "skills");
const problems = [];

const skillNames = readdirSync(skillsDir).filter((entry) =>
  statSync(join(skillsDir, entry)).isDirectory(),
);

function frontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([a-z-]+):\s*(.*)$/);
    if (field) fields[field[1]] = field[2].trim();
  }
  return fields;
}

for (const name of skillNames) {
  const skillPath = join(skillsDir, name, "SKILL.md");
  if (!existsSync(skillPath)) {
    problems.push(`skills/${name}: missing SKILL.md`);
    continue;
  }
  const fields = frontmatter(readFileSync(skillPath, "utf8"));
  if (!fields) {
    problems.push(`skills/${name}/SKILL.md: missing frontmatter`);
    continue;
  }
  if (fields.name !== name) {
    problems.push(`skills/${name}/SKILL.md: frontmatter name is "${fields.name}", expected "${name}"`);
  }
  if (!fields.description) {
    problems.push(`skills/${name}/SKILL.md: missing description`);
  }
}

const plugin = JSON.parse(readFileSync(join(pluginDir, ".claude-plugin", "plugin.json"), "utf8"));
const listed = new Set(plugin.skills ?? []);

for (const name of skillNames) {
  if (!listed.has(`./skills/${name}`)) {
    problems.push(`plugin.json: skills does not list ./skills/${name}`);
  }
}
for (const path of listed) {
  if (!existsSync(join(pluginDir, path, "SKILL.md"))) {
    problems.push(`plugin.json: ${path} has no SKILL.md`);
  }
}

const readme = readFileSync(join(repo, "README.md"), "utf8");
for (const name of skillNames) {
  if (!readme.includes(`/${name}`)) {
    problems.push(`README.md: does not mention /${name}`);
  }
  if (!existsSync(join(repo, "docs", "skills", `${name}.md`))) {
    problems.push(`docs/skills/${name}.md: missing`);
  }
}

const evalCases = join(repo, "evals", "cases");
if (existsSync(evalCases)) {
  const scaffoldSh = readFileSync(join(repo, "evals", "lib", "scaffold.sh"), "utf8");
  const contract = (dir) =>
    readdirSync(join(dir, "graders"))
      .filter((file) => file.startsWith("contract-"))
      .map((file) => file + readFileSync(join(dir, "graders", file), "utf8"))
      .join("\n")
      // A JavaScript case (ADR 0007) grades the same token files as .js.
      .replaceAll(/(path: '[^']+)\.js'/g, "$1.ts'");
  for (const skill of readdirSync(evalCases)) {
    if (!skillNames.includes(skill)) problems.push(`evals/cases/${skill}: no such skill`);
    const kinds = new Set();
    for (const id of readdirSync(join(evalCases, skill))) {
      const dir = join(evalCases, skill, id);
      const where = `evals/cases/${skill}/${id}`;
      const caseYaml = existsSync(join(dir, "case.yaml")) ? readFileSync(join(dir, "case.yaml"), "utf8") : "";
      const tags = caseYaml.match(/^tags: \[(.*)\]$/m)?.[1].split(",").map((tag) => tag.trim().replaceAll("'", "")) ?? [];
      for (const kind of ["trigger", "question", "e2e", "known-gap"]) if (tags.includes(kind)) kinds.add(kind);
      if (!tags.includes(skill)) problems.push(`${where}: tags do not include ${skill}`);
      if (!existsSync(join(dir, "graders")) || readdirSync(join(dir, "graders")).length === 0) problems.push(`${where}: no graders`);
      if (!existsSync(join(dir, "scaffold.json"))) problems.push(`${where}: no scaffold.json`);
      if (!existsSync(join(dir, "scaffold.sh")) || readFileSync(join(dir, "scaffold.sh"), "utf8") !== scaffoldSh) {
        problems.push(`${where}: scaffold.sh differs from evals/lib/scaffold.sh`);
      }
      if (skill === "ds-generate" && tags.includes("e2e") && contract(dir) !== contract(join(evalCases, skill, "G-E1"))) {
        problems.push(`${where}: contract-* graders differ from G-E1's`);
      }
    }
    for (const kind of ["trigger", "question", "e2e"]) if (!kinds.has(kind)) problems.push(`evals/cases/${skill}: no ${kind} case`);
  }
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}

console.log(`${skillNames.length} skill(s) checked, no problems.`);
