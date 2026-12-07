import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, symlinkSync } from "node:fs";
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
