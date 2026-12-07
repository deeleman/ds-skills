import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const scripts = fileURLToPath(new URL("../scripts", import.meta.url));
const run = (script, args) => execFileSync(process.execPath, [join(scripts, script), ...args], { encoding: "utf8" });

describe("command-line entry points", () => {
  it("palette prints a light and a dark family", () => {
    const output = JSON.parse(run("palette.mjs", ["ramp", "#2F5D50"]));
    assert.equal(output.light[70], "#2F5D50");
    assert.equal(output.dark[40], "#2F5D50");
  });

  it("still runs when reached through a symlink, as npx skills installs it", () => {
    const linked = join(mkdtempSync(join(tmpdir(), "ds-skills-")), "scripts");
    symlinkSync(scripts, linked);
    const output = execFileSync(process.execPath, [join(linked, "palette.mjs"), "ramp", "#2F5D50"], { encoding: "utf8" });
    assert.equal(JSON.parse(output).anchorStep, 70);
  });

  it("contrast works without --min", () => {
    assert.match(run("contrast.mjs", ["#2F5D50", "#FFFFFF"]), /7\.49:1/);
  });

  it("contrast and palette reject input that is not a colour with a message, not a stack trace", () => {
    for (const args of [["contrast.mjs", "2F5D50", "#fff"], ["palette.mjs", "ramp", "nope"]]) {
      const result = spawnSync(process.execPath, [join(scripts, args[0]), ...args.slice(1)], { encoding: "utf8" });
      assert.equal(result.status, 2);
      assert.match(result.stderr, /is not a colour/);
      assert.doesNotMatch(result.stderr, /at .*\.mjs:\d+/);
    }
  });

  it("contrast exits 1 when a pair is below its minimum", () => {
    const result = spawnSync(process.execPath, [join(scripts, "contrast.mjs"), "#9CA3AF", "#fff", "--min", "4.5"], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /FAIL/);
  });

  it("prints nothing when imported as a module", async () => {
    const { ramp } = await import("../scripts/palette.mjs");
    assert.equal(typeof ramp, "function");
  });
});

describe("validate and emit-dtcg entry points", () => {
  const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));

  it("validate exits 0 for a valid set and reports its pairs", () => {
    const output = run("validate.mjs", [fixture("tokens/index.ts"), "--brand", fixture("brands/fernwood/index.ts")]);
    assert.match(output, /Contrast pairs: 10 of 10 pass/);
  });

  it("validate exits 1 when a Brand Theme reference has no Brand Theme", () => {
    const result = spawnSync(process.execPath, [join(scripts, "validate.mjs"), fixture("tokens/index.ts")], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /needs a Brand Theme/);
  });

  it("emit-dtcg writes its files to --out", () => {
    const out = mkdtempSync(join(tmpdir(), "ds-dtcg-"));
    run("emit-dtcg.mjs", [fixture("tokens/index.ts"), "--brand", fixture("brands/fernwood/index.ts"), "--out", out]);
    assert.ok(existsSync(join(out, "semantic.dark.tokens.json")));
  });
});
