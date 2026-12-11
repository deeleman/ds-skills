import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { diffAgainstRevision, diffMarkdown } from "../scripts/diff-tokens.mjs";
import { applyEdits, sourceMap } from "../scripts/source-edit.mjs";

const fixture = fileURLToPath(new URL("../../fixtures/design-system", import.meta.url));
const repo = mkdtempSync(join(tmpdir(), "diff-tokens-"));
after(() => rmSync(repo, { recursive: true, force: true }));

const git = (...args) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: repo });
cpSync(fixture, join(repo, "design-system"), { recursive: true });
writeFileSync(join(repo, "package.json"), '{ "type": "module" }\n');
git("init", "-q");
git("add", "-A");
git("commit", "-qm", "tokens");

const entry = join(repo, "design-system/src/tokens/index.ts");
const brand = join(repo, "design-system/src/brands/fernwood/index.ts");

describe("diffAgainstRevision", () => {
  it("finds nothing when the working tree matches the revision", () => {
    const diff = diffAgainstRevision(entry, brand);
    assert.deepEqual(diff, { changed: [], dependent: [], contrast: [] });
    assert.equal(diffMarkdown(diff), "No token changes.");
  });

  it("lists changed tokens, their Dependent Tokens per mode, and contrast pairs that moved", () => {
    applyEdits(sourceMap(entry, brand), [
      { tier: "brand", path: "brand.color.forest.light", value: "#8FB5A8" },
      { tier: "primitive", path: "space.md", value: 14 },
    ]);
    const diff = diffAgainstRevision(entry, brand);
    assert.deepEqual(diff.changed, [
      { tier: "primitive", path: "space.md", before: 12, after: 14 },
      { tier: "brand", path: "brand.color.forest.light", before: "#2F5D50", after: "#8FB5A8" },
    ]);
    assert.ok(diff.dependent.some(({ path, mode }) => path === "bg.brand.strong" && mode === "light"));
    assert.ok(!diff.dependent.some(({ path, mode }) => path === "bg.brand.strong" && mode === "dark"));
    assert.ok(diff.dependent.some(({ tier, path }) => tier === "component" && path === "card.gap"));
    const onBrand = diff.contrast.find(({ fg, bg }) => fg === "text.onBrand" && bg === "bg.brand.strong");
    assert.equal(onBrand.passedBefore, true);
    assert.equal(onBrand.pass, false);

    const markdown = diffMarkdown(diff);
    assert.match(markdown, /\| `brand\.color\.forest\.light` \| brand \| `#2F5D50` \| `#8FB5A8` \|/);
    assert.match(markdown, /\| `card\.gap` \| light, dark \| `12` \| `14` \|/);
    assert.match(markdown, /⚠️ \d+ pairs? below the contract minimum/);
  });
});
