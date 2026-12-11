import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { applyEdits, findExport, findPath, locate, sourceMap } from "../scripts/source-edit.mjs";
import { loadTokenSetFresh } from "../scripts/tokens.mjs";

const path = (relative) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const temp = mkdtempSync(join(tmpdir(), "source-edit-"));
after(() => rmSync(temp, { recursive: true, force: true }));

// A fresh copy of a fixture design system for each test.
let copies = 0;
function copy(fixture, ext) {
  const root = join(temp, `${copies++}`);
  cpSync(path(fixture), root, { recursive: true });
  return { root, entry: join(root, `src/tokens/index.${ext}`), brand: join(root, `src/brands/fernwood/index.${ext}`) };
}

describe("findExport and findPath", () => {
  it("reads TypeScript and JavaScript object literals, keeping spans of literals", () => {
    const source = `export const a = /** @type {const} */ ({ b: { 10: "#FFF", "2xl": 24 }, c: [1, 2], ...d });`;
    const object = findExport(source, "a");
    const { node } = findPath(object, ["b", "10"]);
    assert.equal(source.slice(node.start, node.end), `"#FFF"`);
    assert.equal(findPath(object, ["b", "2xl"]).node.value, 24);
    assert.equal(findPath(object, ["c"]).node.kind, "code");
    assert.match(findPath(object, ["e"]).reason, /spread/);
  });
});

for (const [fixture, ext] of [["fixtures/design-system", "ts"], ["fixtures/design-system-js", "js"]]) {
  describe(`applyEdits (${ext})`, () => {
    it("changes only the edited literals, and the set reloads with the new values", () => {
      const { root, entry, brand } = copy(fixture, ext);
      const colorFile = join(root, `src/tokens/primitive/color.${ext}`);
      const original = readFileSync(colorFile, "utf8");
      const changes = applyEdits(sourceMap(entry, brand), [
        { tier: "primitive", path: "color.teal.60", value: "#123abc" },
        { tier: "primitive", path: "space.2xl", value: "26" },
        { tier: "brand", path: "brand.color.forest.light", value: "rgb(0, 0, 0)" },
        { tier: "semantic", path: "bg.raised.default", value: "color.gray.10" },
        { tier: "component", path: "switch.radius", value: "radius.md" },
      ]);
      assert.deepEqual(changes.map(({ before, after }) => [before, after]), [
        ["#497A6B", "#123ABC"],
        [24, 26],
        ["#2F5D50", "#000000"],
        ["color.white", "color.gray.10"],
        [changes[4].before, "radius.md"],
      ]);
      assert.equal(readFileSync(colorFile, "utf8"), original.replace(`60: "#497A6B"`, `60: "#123ABC"`));

      const set = loadTokenSetFresh(entry, brand);
      assert.equal(set.primitive.color.teal[60], "#123ABC");
      assert.equal(set.primitive.space["2xl"], 26);
      assert.deepEqual(set.brand.color.forest, { light: "#000000", dark: "#A4C7BB" });
      assert.deepEqual(set.semantic.bg.raised.default, { ref: "color.gray.10", dark: "color.gray.90" });
      assert.equal(set.component.switch.radius, "radius.md");
    });

    it("reports values written as code as not editable, and writes nothing when any edit fails", () => {
      const { entry, brand } = copy(fixture, ext);
      const map = sourceMap(entry, brand);
      assert.match(locate(map, { tier: "primitive", path: "shadow.sm" }).reason, /not a single literal/);
      assert.match(locate(map, { tier: "primitive", path: "easing.standard" }).reason, /not a single literal/);
      const colorFile = entry.replace(`index.${ext}`, `primitive/color.${ext}`);
      const before = readFileSync(colorFile, "utf8");
      assert.throws(
        () => applyEdits(map, [{ tier: "primitive", path: "color.teal.60", value: "#000" }, { tier: "primitive", path: "color.teal.50", value: "nope" }]),
        /color\.teal\.50: "nope" is not a colour/,
      );
      assert.equal(readFileSync(colorFile, "utf8"), before);
    });
  });
}
