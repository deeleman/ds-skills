#!/usr/bin/env node
// Runs the eval suite in evals/ with `claude plugin eval`, against the plugin
// in plugins/ds-skills. The suite lives outside the plugin so it never ships
// (docs/adr/0005-evals-live-outside-the-plugin.md).
//
//   npm run eval                          trigger and question cases
//   npm run eval -- --skill ds-generate   one skill's cases
//   npm run eval -- --kind e2e            e2e cases (CI only, see below)
//   npm run eval -- --smoke               the smoke cases
//   npm run eval -- --lint                load and check every case without a model run
//   npm run eval -- --runs 1 -- --model claude-sonnet-5-5   arguments after a second -- go to claude plugin eval
//
// e2e and known-gap cases grant Bash. The Bash sandbox refuses to start where an
// AWS credential_process (or similar) is configured, so they run in CI
// (.github/workflows/evals.yml) unless CI or EVALS_E2E is set.

import { spawnSync } from "node:child_process";
import { chmodSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { repo } from "./lib/design-system.mjs";

const letters = { "ds-branding": "B", "ds-generate": "G", "ds-catalogue": "C", "ds-components": "K", "ds-component-spec": "P", "ds-sync": "S" };
const kinds = ["trigger", "question", "e2e", "known-gap"];
const bashKinds = ["e2e", "known-gap"];

const [own, passthrough = []] = (() => {
  const args = process.argv.slice(2);
  const split = args.indexOf("--");
  return split === -1 ? [args, []] : [args.slice(0, split), args.slice(split + 1)];
})();

const { values } = parseArgs({
  args: own,
  options: {
    skill: { type: "string" },
    kind: { type: "string", multiple: true },
    smoke: { type: "boolean" },
    runs: { type: "string" },
    threshold: { type: "string", default: "0.8" },
    lint: { type: "boolean" },
    json: { type: "string" },
  },
});

const fail = (message) => {
  console.error(message);
  process.exit(64);
};

if (values.skill && !letters[values.skill]) fail(`Unknown skill "${values.skill}". One of: ${Object.keys(letters).join(", ")}.`);
for (const kind of values.kind ?? []) if (!kinds.includes(kind)) fail(`Unknown kind "${kind}". One of: ${kinds.join(", ")}.`);

const bashAllowed = Boolean(process.env.CI || process.env.EVALS_E2E || values.lint);
const requested = values.kind ?? (values.lint ? kinds : bashAllowed ? ["trigger", "question", "e2e"] : ["trigger", "question"]);
if (!bashAllowed && requested.some((kind) => bashKinds.includes(kind))) {
  fail(
    "e2e and known-gap cases grant Bash, whose sandbox will not start on a machine with an AWS credential_process.\n" +
      "They run in CI (Actions → Evals). Set EVALS_E2E=1 to run them on a machine without one.",
  );
}

let tags = requested;
if (values.smoke) tags = bashAllowed && !values.kind ? ["smoke", "smoke-e2e"] : ["smoke"];

const plugin = join(repo, "plugins", "ds-skills");
const args = [
  "plugin", "eval", ".",
  "--eval-dir", "evals",
  "--ablation", "none",
  "--scaffold",
  "--trust-plugin",
  "--threshold", values.threshold,
  "--tag", ...tags,
  // Skills read their own references and run their own scripts.
  "--allow-tools", `Read(/${plugin}/**)`,
];
if (tags.some((tag) => bashKinds.includes(tag) || tag === "smoke-e2e")) args.push("Write", "Edit", "Bash");
if (values.skill) args.push("--case", `${letters[values.skill]}-*`);
if (values.runs) args.push("--runs", values.runs);
if (values.json) args.push("--json", values.json);
if (process.env.CI) args.push("--no-publish");
args.push(...passthrough);

// The scaffolds fail on purpose while this marker exists, so --lint loads and
// validates every case and grader at no cost.
const marker = join(repo, "evals", ".lint");
if (values.lint) {
  writeFileSync(marker, "");
  args.push("--runs", "1", "--no-publish", "--threshold", "0");
}

const cases = readdirSync(join(repo, "evals", "cases"), { recursive: true }).filter((path) => path.endsWith("scaffold.json")).length;
console.log(`${cases} cases in evals/cases; running tags: ${tags.join(", ")}${values.skill ? `, skill: ${values.skill}` : ""}${values.lint ? " (lint)" : ""}`);

if (!values.lint) {
  const result = spawnSync("claude", args, { cwd: repo, stdio: ["ignore", "inherit", "inherit"] });
  process.exit(result.status ?? 1);
}
const result = spawnSync("claude", args, { cwd: repo, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
rmSync(marker, { force: true });
// Every run "fails" at its scaffold, and the runner keeps a sealed, read-only temp dir for each failed run.
for (const [, dir] of `${result.stdout}\n${result.stderr}`.matchAll(/kept temp \(run failed\): (\/\S+)/g)) {
  for (const path of [dir, join(dir, "sealed")]) chmodSync(path, 0o700);
  rmSync(dir, { recursive: true, force: true });
}
const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
process.stdout.write(lintReport(output));
process.exit(lintStatus(output));

function lintReport(out) {
  return out
    .split("\n")
    .filter((line) => /^✗ \/|^⚠ case|failed to load|No eval cases/.test(line))
    .join("\n") + "\nLint done: every listed problem must be fixed; no output above means every case loads.\n";
}

function lintStatus(out) {
  return /failed to load|cannot pass|^✗ \//m.test(out) ? 1 : 0;
}
