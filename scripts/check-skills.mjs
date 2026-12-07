#!/usr/bin/env node
// Checks that every skill folder is shipped and documented consistently:
// - plugins/ds-skills/skills/<name>/SKILL.md exists, with `name` (equal to the folder) and `description` in its frontmatter
// - every skill folder is listed in the plugin.json `skills`, and every listed path exists
// - every skill is mentioned in README.md as `/<name>` and has a docs/skills/<name>.md page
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

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}

console.log(`${skillNames.length} skill(s) checked, no problems.`);
