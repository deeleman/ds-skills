import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { propTables } from "../../web/src/data/component-props.ts";
import { cssVariableName, emitCss } from "../scripts/emit-css.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

// The prop tables on the site's Components pages, against the components' own types.
const components = new URL("../../plugins/ds-skills/skills/ds-components/assets/components/", import.meta.url);
const source = (path) => readFileSync(new URL(path, components), "utf8");

/** The prop names declared between `start` and the next closing brace at the start of a line. */
function propsIn(path, start) {
  const text = source(path);
  const from = text.indexOf(start);
  assert.notEqual(from, -1, `${path} has no "${start}"`);
  const body = text.slice(from, text.indexOf("\n}", from));
  return [...body.matchAll(/^ {2}(\w+)\?:/gm)].map((match) => match[1]);
}

const names = (...tables) => tables.flatMap((table) => propTables[table].props.map((prop) => prop.name)).sort();
const onNative = (...tables) => tables.flatMap((table) => propTables[table].props.filter((prop) => !prop.webOnly).map((prop) => prop.name)).sort();

describe("documented props match the components", () => {
  for (const [platform, documented] of [["web", names], ["native", onNative]]) {
    const style = `${platform}/style.ts`;
    it(`${platform}: spacing, surface and size`, () => {
      assert.deepEqual(documented("spacing"), propsIn(style, "export interface SpacingProps").sort());
      // `gap` is typed on every component, but documented where it works: on Flex, Row and Column.
      assert.deepEqual([...documented("surface", "size", "position", "container"), "gap"].sort(), propsIn(style, "export interface BoxStyleProps").sort());
    });
    it(`${platform}: Box`, () => {
      const declared = platform === "web" ? propsIn("web/foundations/Box/Box.tsx", "export type BoxProps") : [];
      assert.deepEqual(documented("box"), declared.sort());
    });
    it(`${platform}: Text`, () => {
      assert.deepEqual(documented("text"), propsIn(`${platform}/foundations/Text/Text.tsx`, platform === "web" ? "interface TextOwnProps" : "export type TextProps").concat(platform === "web" ? ["as"] : []).sort());
    });
    it(`${platform}: TextInput`, () => {
      const declared = propsIn(`${platform}/foundations/TextInput/TextInput.tsx`, platform === "web" ? "interface TextInputOwnProps" : "export type TextInputProps");
      assert.deepEqual(documented("textInput"), [...declared, ...(platform === "web" ? ["as"] : [])].sort());
    });
    it(`${platform}: Flex`, () => {
      const declared = propsIn(`${platform}/layout/Flex/Flex.tsx`, "export interface FlexLayoutProps");
      assert.deepEqual(documented("flex"), [...declared, "gap"].sort());
    });
    it(`${platform}: Row and Column`, () => {
      assert.match(source(`${platform}/layout/Row/Row.tsx`), /reverse\?: boolean/);
      assert.deepEqual(documented("rowColumn"), ["reverse"]);
    });
  }
});

// Nothing else catches a misspelt variable: CSS ignores it, and cssVar takes any string.
describe("documented CSS variables exist in tokens.css", async () => {
  const system = (path) => fileURLToPath(new URL(`../../fixtures/design-system/src/${path}`, import.meta.url));
  const css = emitCss(await loadTokenSet(system("tokens/index.ts"), system("brands/fernwood/index.ts")));
  const known = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((match) => match[1]));
  const pages = new URL("../../web/src/content/components/", import.meta.url);

  for (const page of readdirSync(pages)) {
    it(page, () => {
      const text = readFileSync(new URL(page, pages), "utf8");
      const used = [
        ...[...text.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]),
        ...[...text.matchAll(/cssVar\("([^"]+)"\)/g)].map((match) => cssVariableName(match[1])),
      ];
      assert.deepEqual(used.filter((name) => !known.has(name)), []);
    });
  }
});
