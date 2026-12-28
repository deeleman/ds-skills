import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { emitCss } from "../scripts/emit-css.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const set = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
const css = emitCss(set);
const blockOf = (selector) => css.slice(css.indexOf(`${selector} {`)).split("}")[0];

describe("emitCss", () => {
  it("writes scales, semantic and component tokens under :root with light values", () => {
    const root = blockOf(":root");
    assert.match(root, /--space-5: 16px;/);
    assert.match(root, /--easing-standard: cubic-bezier\(0\.2, 0, 0, 1\);/);
    assert.match(root, /--duration-fast: 150ms;/);
    assert.match(root, /--text-secondary: #696F7B;/);
    assert.match(root, /--overlay-scrim: #00000080;/);
    assert.match(root, /--shadow-lg: 0 8px 24px #0000002E, 0 2px 6px #00000014;/);
  });

  it("leaves colour primitives out", () => {
    assert.doesNotMatch(css, /--color-gray-10/);
  });

  it("expands composites a component points at into one property per field", () => {
    assert.match(blockOf(":root"), /--button-text-font-size: 15px;/);
    assert.match(blockOf(":root"), /--button-text-font-family: Inter, system-ui, sans-serif;/);
  });

  it("puts only the values that change into the dark blocks, for both explicit and system dark", () => {
    const dark = blockOf(':root[data-theme="dark"]');
    assert.match(dark, /--text-secondary: #898E9A;/);
    assert.match(dark, /--bg-surface-raised: #2F333A;/);
    assert.doesNotMatch(dark, /--space-5/);
    assert.match(css, /@media \(prefers-color-scheme: dark\) \{\n {2}:root:not\(\[data-theme="light"\]\) \{/);
  });

  it("adds a switch per breakpoint, narrowest first, off until its min-width", () => {
    const wide = emitCss({ ...set, primitive: { ...set.primitive, breakpoint: { desktop: 1024, tablet: 768 } } });
    for (const sheet of [wide, emitCss({ ...set, primitive: { ...set.primitive, breakpoint: { desktop: 1024, tablet: 768 } } }, { modes: ["light"] })]) {
      assert.match(sheet, /:root \{\n {2}--ds-from-tablet: initial;\n {2}--ds-below-tablet: ;\n {2}--ds-from-desktop: initial;\n {2}--ds-below-desktop: ;\n\}/);
      assert.match(sheet, /@media \(min-width: 768px\) \{\n {2}:root \{\n {4}--ds-from-tablet: ;\n {4}--ds-below-tablet: initial;\n {2}\}\n\}\n@media \(min-width: 1024px\) \{\n {2}:root \{\n {4}--ds-from-desktop: ;/);
    }
    const { breakpoint, ...primitive } = set.primitive;
    assert.doesNotMatch(emitCss({ ...set, primitive }), /--ds-from/);
  });

  it("adds a switch per container width on a container's children, off everywhere else", () => {
    const sheet = emitCss({ ...set, primitive: { ...set.primitive, container: { md: 480, sm: 320 } } });
    assert.match(sheet, /:root, \[data-ds-container\] > \* \{\n {2}--ds-from-container-sm: initial;\n {2}--ds-below-container-sm: ;\n {2}--ds-from-container-md: initial;/);
    assert.match(sheet, /@container \(min-width: 320px\) \{\n {2}\[data-ds-container\] > \* \{\n {4}--ds-from-container-sm: ;\n {4}--ds-below-container-sm: initial;\n {2}\}\n\}\n@container \(min-width: 480px\)/);
    assert.match(sheet, /--container-sm: 320px;/);
    assert.doesNotMatch(emitCss(set), /@container|data-ds-container/);
  });

  it("writes a single :root for a single-mode product", () => {
    const darkOnly = emitCss(set, { modes: ["dark"] });
    assert.doesNotMatch(darkOnly, /data-theme/);
    assert.match(darkOnly, /--text-secondary: #898E9A;/);
  });
});
