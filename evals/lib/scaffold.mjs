// Seeds an eval run's empty workspace from the case's scaffold.json. Each
// case's scaffold.sh runs it as the operator, with the workspace as cwd, so it
// can read the repo's fixtures directly and they never drift.
//
// scaffold.json keys, applied in this order:
//   copy:         [[from, to], ...]  from is repo-relative, to is workspace-relative
//   designSystem: { into, components?, package?, language? }  a design system the way /ds-generate
//                 (and /ds-components when components is true) install it, around
//                 fixtures/design-system; package writes package.json and tsconfig.json.
//                 language "javascript" uses fixtures/design-system-js and the JS assets,
//                 and package writes jsconfig.json instead
//   link:         [[from, to], ...]  symlink a repo path into the workspace (node_modules, for tsc offline)
//   remove:       [path, ...]        workspace-relative
//   write:        { path: contents }
//   replace:      [[path, pattern, replacement], ...]  a regex (flags "gm") over a workspace file; fails when it matches nothing
//   agents:       { KEY: value }     AGENTS.md with a ds-skills context block, and CLAUDE.md importing it
//   run:          [[command, ...args]]  run in the workspace; "$REPO" in an argument is the repo root
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { assembleDesignSystem, generateAssets, LANGUAGES, repo } from "../../scripts/lib/design-system.mjs";

const caseDir = resolve(process.argv[2]);
const spec = JSON.parse(readFileSync(join(caseDir, "scaffold.json"), "utf8"));

function write(path, contents) {
  mkdirSync(dirname(resolve(path)), { recursive: true });
  writeFileSync(resolve(path), contents);
}

for (const [from, to] of spec.copy ?? []) {
  cpSync(join(repo, from), resolve(to), { recursive: true });
}

if (spec.designSystem) {
  const { into, components = false, package: withPackage = true, language = "typescript" } = spec.designSystem;
  const { generate, fixture, ext } = LANGUAGES[language];
  const src = assembleDesignSystem(resolve(into), { components, language });
  // React Native is not installed; its types come from the repo's stub, as in npm run typecheck.
  cpSync(join(repo, "shared", "test", "typecheck", "react-native.d.ts"), join(src, "react-native.d.ts"));
  cpSync(join(repo, "fixtures", fixture, "docs"), resolve(into, "docs"), { recursive: true });
  if (withPackage) {
    const brand = `--brand src/brands/fernwood/index.${ext}`;
    const pkg = readFileSync(join(generate, "templates", "package.json"), "utf8")
      .replace("{{PACKAGE_NAME}}", "@fernwood/design-system")
      .replace(
        "{{TOKENS_BUILD}}",
        `node scripts/tokens/emit-css.mjs src/tokens/index.${ext} ${brand} --out src/theme/tokens.css && node scripts/tokens/emit-dtcg.mjs src/tokens/index.${ext} ${brand} --out dtcg`,
      )
      .replace("{{TOKENS_CHECK}}", `node scripts/tokens/validate.mjs src/tokens/index.${ext} ${brand}`);
    write(join(into, "package.json"), pkg);
    const config = language === "javascript" ? "jsconfig.json" : "tsconfig.json";
    cpSync(join(generate, "templates", config), resolve(into, config));
    cpSync(join(generateAssets, "..", "scripts"), resolve(into, "scripts", "tokens"), { recursive: true });
    // tsc and @types/react without a network: the repo's own install.
    symlinkSync(join(repo, "node_modules"), resolve(into, "node_modules"), "dir");
  }
}

for (const [from, to] of spec.link ?? []) symlinkSync(join(repo, from), resolve(to));

for (const path of spec.remove ?? []) rmSync(resolve(path), { recursive: true, force: true });

for (const [path, contents] of Object.entries(spec.write ?? {})) write(path, contents);

for (const [path, pattern, replacement] of spec.replace ?? []) {
  const before = readFileSync(resolve(path), "utf8");
  const after = before.replace(new RegExp(pattern, "gm"), replacement);
  if (after === before) throw new Error(`replace: /${pattern}/ matched nothing in ${path}`);
  writeFileSync(resolve(path), after);
}

if (spec.agents) {
  const lines = Object.entries(spec.agents).map(([key, value]) => `- ${key}: ${value}`);
  write("AGENTS.md", ["## Design System", "", "<!-- ds-skills:context:start -->", ...lines, "<!-- ds-skills:context:end -->", ""].join("\n"));
  write("CLAUDE.md", "@AGENTS.md\n");
}

for (const [command, ...args] of spec.run ?? []) {
  execFileSync(command, args.map((arg) => arg.replaceAll("$REPO", repo)), { stdio: "inherit" });
}
