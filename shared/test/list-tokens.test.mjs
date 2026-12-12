import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { listTokens } from "../scripts/list-tokens.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const path = (relative) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const entry = path("fixtures/design-system/src/tokens/index.ts");
const set = await loadTokenSet(entry);
const paths = (tokens) => tokens.map(({ path }) => path);

describe("listTokens", () => {
  it("lists semantic and component tokens by default, never primitives", () => {
    const tokens = listTokens(set);
    assert.ok(tokens.some(({ tier, path }) => tier === "semantic" && path === "bg.brand.strong"));
    assert.ok(tokens.some(({ tier, path }) => tier === "component" && path === "button.radius"));
    assert.ok(tokens.every(({ tier }) => tier !== "primitive"));
  });

  it("gives the path each referencing token points at, including Overrides", () => {
    const tokens = listTokens(set);
    assert.equal(tokens.find(({ path }) => path === "button.radius").ref, "radius.sm");
    assert.equal(tokens.find(({ path }) => path === "bg.raised.default").ref, "color.white");
  });

  it("lists a Text Variant as one token, not its leaves", () => {
    const found = paths(listTokens(set, { tiers: ["semantic"], prefix: "textVariant.body" }));
    assert.deepEqual(found, ["textVariant.body.lg", "textVariant.body.md", "textVariant.body.sm"]);
  });

  it("keeps only paths at or below the prefix", () => {
    const found = paths(listTokens(set, { prefix: "button.height" }));
    assert.deepEqual(found, ["button.height.sm", "button.height.md", "button.height.lg"]);
    assert.deepEqual(listTokens(set, { prefix: "butt" }), []);
  });

  it("lists primitives without a reference, keeping platform composites whole", () => {
    const tokens = listTokens(set, { tiers: ["primitive"] });
    assert.ok(tokens.some(({ path, ref }) => path === "space.md" && ref === undefined));
    assert.ok(paths(tokens).includes("shadow.sm"));
    assert.ok(!paths(tokens).some((found) => found.startsWith("shadow.sm.")));
  });
});

describe("list-tokens.mjs", () => {
  const run = (...args) => execFileSync(process.execPath, [path("shared/scripts/list-tokens.mjs"), entry, ...args], { encoding: "utf8" });

  it("prints one token per line with its reference", () => {
    assert.match(run("--prefix", "button"), /^component button\.radius -> radius\.sm$/m);
  });

  it("exits 1 when nothing matches", () => {
    assert.throws(() => run("--prefix", "nothing"), (error) => error.status === 1);
  });
});
