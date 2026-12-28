import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { cssVariableName, emitCss } from "../scripts/emit-css.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

// Compiles the installed components (and the theme runtime they use) against
// fixtures/design-system, inside the repo so React resolves from node_modules.
const emitted = fileURLToPath(new URL(".emitted", import.meta.url));
const repo = fileURLToPath(new URL("../..", import.meta.url));
let web, native, keys, themes, render, createElement;

before(async () => {
  execFileSync(process.execPath, [`${repo}/scripts/typecheck.mjs`, "--emit", emitted], { stdio: "pipe" });
  web = await import(`${emitted}/components/web/index.js`);
  native = await import(`${emitted}/components/native/style.js`);
  keys = await import(`${emitted}/components/shared/keys.js`);
  const tokens = await import(`${emitted}/tokens/index.js`);
  const { brand } = await import(`${emitted}/brands/fernwood/index.js`);
  const { createTheme } = await import(`${emitted}/theme/create-theme.js`);
  themes = createTheme(tokens, brand);
  ({ renderToStaticMarkup: render } = await import("react-dom/server"));
  ({ createElement } = await import("react"));
});
after(() => rmSync(emitted, { recursive: true, force: true }));

const html = (component, props, ...children) => render(createElement(web[component], props, ...children));

describe("web components", () => {
  it("Box turns token props into CSS variables", () => {
    const markup = html("Box", { bg: "neutralDefault", padding: "lg", radius: "md", elevation: "raised" });
    assert.match(markup, /^<div style="/);
    assert.match(markup, /background-color:var\(--bg-neutral-default\)/);
    assert.match(markup, /padding:var\(--space-lg\)/);
    assert.match(markup, /border-radius:var\(--radius-md\)/);
    assert.match(markup, /box-shadow:var\(--elevation-raised\)/);
  });

  it("Box expands axis spacing and defaults the other half of a border", () => {
    const markup = html("Box", { paddingX: "md", borderColor: "neutralStrong" });
    assert.match(markup, /padding-left:var\(--space-md\);padding-right:var\(--space-md\)/);
    assert.match(markup, /border-style:solid;border-width:var\(--border-width-thin\);border-color:var\(--border-neutral-strong\)/);
  });

  it("Box renders the element asked for, and passes other props through", () => {
    const markup = html("Box", { as: "section", id: "main", "aria-label": "Shop", padding: "lg" });
    assert.match(markup, /^<section id="main" aria-label="Shop" style="padding:var\(--space-lg\)"/);
  });

  it("drop style and className from untyped callers", () => {
    for (const name of ["Box", "Text", "TextInput", "Flex", "Row", "Column"]) {
      const props = { id: "x", padding: "lg" };
      assert.equal(html(name, { ...props, style: { padding: 13, color: "red" }, className: "card" }), html(name, props), name);
    }
  });

  it("Box ignores a value that is not a token", () => {
    assert.equal(html("Box", { bg: "nope" }), "<div></div>");
  });

  it("Row and Column lay out with flexbox", () => {
    assert.match(html("Row", { align: "center", justify: "between", gap: "sm" }), /display:flex;flex-direction:row;align-items:center;justify-content:space-between/);
    assert.match(html("Column", { reverse: true }), /flex-direction:column-reverse/);
    assert.match(html("Flex", { inline: true, wrap: true, grow: true }), /display:inline-flex;flex-direction:row;flex-wrap:wrap/);
    assert.match(html("Flex", { inline: true, wrap: true, grow: true }), /flex-grow:1/);
  });

  it("Box draws borders on chosen sides, fills its parent, and grows or holds its size", () => {
    const markup = html("Box", { as: "hr", borderSide: "bottom", borderWidth: "hairline", width: "full", shrink: false });
    assert.match(markup, /width:100%/);
    assert.match(markup, /border-bottom-style:solid;border-bottom-width:var\(--border-width-hairline\);border-bottom-color:var\(--border-neutral-default\)/);
    assert.doesNotMatch(markup, /border-top/);
    assert.match(markup, /flex-shrink:0/);
  });

  it("accepts a group's default token by the group's name", () => {
    assert.equal(html("Box", { bg: "raised" }), html("Box", { bg: "raisedDefault" }));
  });

  it("Text applies a Text Variant and a text colour, with bodyMd and primary by default", () => {
    const markup = html("Text", { as: "h1", variant: "titleLg", color: "secondary" }, "Fresh");
    assert.match(markup, /^<h1 style="margin:0;font-family:var\(--text-variant-title-lg-font-family\)/);
    assert.match(markup, /font-size:var\(--text-variant-title-lg-font-size\)/);
    assert.match(markup, /color:var\(--text-secondary\)/);
    assert.match(html("Text", {}, "x"), /^<span style="margin:0;font-family:var\(--text-variant-body-md-font-family\).*color:var\(--text-primary\)/);
    assert.match(html("Text", { as: "p", paddingY: "sm", marginBottom: "md" }, "x"), /margin:0;.*padding-top:var\(--space-sm\).*margin-bottom:var\(--space-md\)/);
  });

  it("Text truncates to one line", () => {
    assert.match(html("Text", { truncate: true }, "x"), /overflow:hidden;text-overflow:ellipsis;white-space:nowrap/);
  });

  it("Box turns states into variables, named in an attribute per state", () => {
    const markup = html("Box", { as: "button", bg: "brandStrong", states: { hover: { bg: "brandPressed", elevation: "raised" }, focusVisible: { ring: true }, disabled: { borderColor: "disabled" } } });
    assert.match(markup, /background-color:var\(--bg-brand-strong\)/);
    assert.match(markup, /data-ds-hover="bg elevation"/);
    assert.match(markup, /--ds-hover-bg:var\(--bg-brand-pressed\);--ds-hover-elevation:var\(--elevation-raised\)/);
    assert.match(markup, /data-ds-focus-visible="ring"/);
    assert.match(markup, /data-ds-disabled="border-color"/);
    assert.match(markup, /--ds-disabled-border-color:var\(--border-disabled\)/);
    assert.doesNotMatch(markup, /data-ds-(open|pressed)|\sstates=/);
  });

  it("Box ignores a state value that is not a token, and Row passes states on", () => {
    assert.equal(html("Box", { states: { hover: { bg: "nope" }, open: {} } }), '<div data-ds-states=""></div>');
    assert.match(html("Row", { states: { open: { bg: "neutralSubtle" } } }), /data-ds-open="bg"/);
  });

  it("states.css has a rule for everything Box can emit, and reads only variables that exist", async () => {
    const css = readFileSync(`${repo}/plugins/ds-skills/skills/ds-components/assets/components/web/states.css`, "utf8");
    const every = { bg: "neutralDefault", borderColor: "neutralDefault", elevation: "raised" };
    const markup = html("Box", { states: { hover: every, open: every, selected: every, focusVisible: { ...every, ring: true }, pressed: every, disabled: every } });
    const emittedVariables = new Set([...markup.matchAll(/(--ds-[\w-]+):/g)].map(([, name]) => name));
    assert.equal(emittedVariables.size, 18);
    assert.match(html("TextInput", {}), /--ds-placeholder-color:var\(--text-tertiary\)/);
    emittedVariables.add("--ds-placeholder-color");
    assert.match(html("Box", { as: "dialog", backdrop: "scrim" }), /^<dialog data-ds-backdrop="" style="--ds-backdrop-color:var\(--overlay-scrim\)">/);
    emittedVariables.add("--ds-backdrop-color");
    for (const [, state, names] of markup.matchAll(/data-ds-([\w-]+)="([^"]+)"/g)) {
      for (const name of names.split(" ")) assert.ok(css.includes(`[data-ds-${state}~="${name}"]`), `${state} ${name}`);
    }
    const set = await loadTokenSet(`${repo}/fixtures/design-system/src/tokens/index.ts`, `${repo}/fixtures/design-system/src/brands/fernwood/index.ts`);
    const tokensCss = emitCss(set);
    const read = new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map(([, name]) => name));
    for (const name of emittedVariables) assert.ok(read.has(name), name);
    for (const name of read) assert.ok(emittedVariables.has(name) || tokensCss.includes(`${name}:`), name);
  });

  it("Text layers its states over the resting style, the strongest outermost", () => {
    const markup = html("Text", { color: "secondary", underline: false, states: { disabled: { color: "disabled" }, hover: { color: "brand", underline: true } } }, "x");
    assert.match(markup, /--ds-text-hover-color:var\(--ds-on-hover\) var\(--text-brand\)/);
    assert.match(markup, /--ds-text-disabled-color:var\(--ds-on-disabled\) var\(--text-disabled\)/);
    assert.match(markup, /;color:var\(--ds-text-disabled-color, var\(--ds-text-hover-color, var\(--text-secondary\)\)\)/);
    assert.match(markup, /--ds-text-hover-underline:var\(--ds-on-hover\) underline/);
    assert.match(markup, /text-decoration-line:var\(--ds-text-hover-underline, none\)/);
    assert.doesNotMatch(markup, /\sstates=|data-ds/);
  });

  it("Text leaves the app's own underline alone until told otherwise", () => {
    assert.doesNotMatch(html("Text", { as: "a", states: { hover: { color: "brand" } } }, "x"), /text-decoration/);
    assert.match(html("Text", { as: "a", states: { hover: { underline: true } } }, "x"), /text-decoration-line:var\(--ds-text-hover-underline, revert-layer\)/);
    assert.match(html("Text", { underline: true }, "x"), /text-decoration-line:underline/);
  });

  it("Text ignores a state value that is not a token", () => {
    assert.equal(html("Text", { states: { hover: { color: "nope" }, open: {} } }, "x"), html("Text", {}, "x"));
  });

  it("Text takes the link colours", () => {
    assert.match(html("Text", { color: "link" }, "x"), /color:var\(--interaction-link-default\)/);
    assert.match(html("Text", { color: "linkPressed" }, "x"), /color:var\(--interaction-link-pressed\)/);
  });

  it("states.css switches every state Text can read, and resets it in each State Scope", () => {
    const css = readFileSync(`${repo}/plugins/ds-skills/skills/ds-components/assets/components/web/states.css`, "utf8");
    const brand = { color: "brand" };
    const markup = html("Text", { states: { hover: brand, open: brand, selected: brand, focusVisible: brand, pressed: brand, disabled: brand } }, "x");
    const read = new Set([...markup.matchAll(/var\((--ds-on-[\w-]+)\)/g)].map(([, name]) => name));
    assert.equal(read.size, 6);
    for (const name of read) {
      assert.ok(css.includes(`${name}: initial;`), `${name} off`);
      assert.ok(css.includes(`${name}: ;`), `${name} on`);
    }
  });

  it("Box positions, layers, clips and fades with tokens", () => {
    assert.equal(
      html("Box", { position: "sticky", top: "none", right: "-xs", bottom: "full", zIndex: "sticky", overflow: "hidden" }),
      '<div style="position:sticky;top:var(--space-none);right:calc(-1 * var(--space-xs));bottom:100%;z-index:var(--z-index-sticky);overflow:hidden"></div>',
    );
    assert.match(html("Box", { transition: "fast" }), /transition-property:background-color, border-color, box-shadow, color;transition-duration:var\(--duration-fast\);transition-timing-function:var\(--easing-standard\)/);
    assert.match(html("Box", { transition: { duration: "slow", easing: "exit" } }), /var\(--duration-slow\);transition-timing-function:var\(--easing-exit\)/);
    assert.equal(html("Box", { position: "nowhere", top: "4px", left: "-nope", overflow: 1, zIndex: 999, transition: "200ms" }), "<div></div>");
  });

  it("layers a value per breakpoint over the base, through the switches in tokens.css", async () => {
    const markup = html("Flex", { direction: { base: "column", desktop: "row" }, paddingX: { base: "md", desktop: "xl" } });
    assert.match(markup, /--ds-desktop-direction:var\(--ds-from-desktop\) row/);
    assert.match(markup, /flex-direction:var\(--ds-desktop-direction, column\)/);
    assert.match(markup, /--ds-desktop-padding-x:var\(--ds-from-desktop\) var\(--space-xl\)/);
    assert.match(markup, /padding-left:var\(--ds-desktop-padding-x, var\(--space-md\)\);padding-right:var\(--ds-desktop-padding-x, /);
    assert.match(html("Text", { variant: { base: "titleMd", desktop: "titleLg" } }, "x"), /font-size:var\(--ds-desktop-font-size, var\(--text-variant-title-md-font-size\)\)/);
    const css = emitCss(await loadTokenSet(`${repo}/fixtures/design-system/src/tokens/index.ts`, `${repo}/fixtures/design-system/src/brands/fernwood/index.ts`));
    for (const breakpoint of keys.breakpoints) assert.ok(css.includes(`--ds-from-${breakpoint}: ;`) && css.includes(`--ds-below-${breakpoint}: ;`), breakpoint);
  });

  it("ignores a breakpoint value that is not a token, and a value with no base", () => {
    assert.equal(html("Box", { padding: { base: "md", desktop: "nope", watch: "lg" } }), html("Box", { padding: "md" }));
    assert.equal(html("Box", { padding: { desktop: "md" } }), "<div></div>");
  });

  it("hides, and shows again with the display the element had", () => {
    assert.match(html("Box", { hide: true }), /display:none/);
    assert.equal(html("Box", { hide: false }), "<div></div>");
    // A custom property holding only revert-layer would revert itself, so the variables hold nothing but "none".
    assert.equal(html("Box", { hide: { base: true, desktop: false } }), '<div style="--ds-base-hide:var(--ds-below-desktop) none;display:var(--ds-base-hide, revert-layer)"></div>');
    const row = html("Row", { hide: { base: false, desktop: true } });
    assert.match(row, /--ds-desktop-hide:var\(--ds-from-desktop\) none/);
    assert.match(row, /[";]display:var\(--ds-desktop-hide, flex\)/);
  });

  it("animates with a preset from states.css, timed by tokens", () => {
    const css = readFileSync(`${repo}/plugins/ds-skills/skills/ds-components/assets/components/web/states.css`, "utf8");
    for (const animation of ["fadeIn", "slideUp", "slideDown", "scaleIn", "spin", "pulse"]) {
      const markup = html("Box", { animation });
      assert.ok(markup.includes(`data-ds-animation="${animation}"`), animation);
      const [, name] = markup.match(/animation-name:([\w-]+)/);
      assert.ok(css.includes(`@keyframes ${name} {`), name);
    }
    assert.match(html("Row", { animation: "fadeIn" }), /animation-duration:var\(--duration-normal\);animation-timing-function:var\(--easing-enter\)/);
    assert.match(html("Box", { animation: { name: "scaleIn", duration: "slow", easing: "standard" } }), /animation-duration:var\(--duration-slow\);animation-timing-function:var\(--easing-standard\)/);
    assert.match(html("Box", { animation: "spin" }), /animation-iteration-count:infinite/);
    for (const animation of ["wobble", "toString", null, { duration: "fast" }]) assert.equal(html("Box", { animation }), "<div></div>");
    assert.equal(html("Box", { backdrop: "nope", container: false }), "<div></div>");
  });

  it("responds to a container's width, which wins over the breakpoints", async () => {
    assert.equal(html("Box", { container: true }), '<div data-ds-container="" style="container-type:inline-size"></div>');
    const markup = html("Box", { padding: { containerMd: "xl", base: "md", desktop: "lg" } });
    assert.match(markup, /--ds-container-md-padding:var\(--ds-from-container-md\) var\(--space-xl\)/);
    assert.match(markup, /[";]padding:var\(--ds-container-md-padding, var\(--ds-desktop-padding, var\(--space-md\)\)\)/);
    assert.deepEqual(keys.containers, ["containerSm", "containerMd", "containerLg"]);
    const css = emitCss(await loadTokenSet(`${repo}/fixtures/design-system/src/tokens/index.ts`, `${repo}/fixtures/design-system/src/brands/fernwood/index.ts`));
    for (const name of keys.containers) {
      const variable = cssVariableName(`ds.from.${name}`);
      assert.ok(css.includes(`${variable}: ;`) && css.includes(`${variable}: initial;`), variable);
    }
  });

  it("hides by breakpoint only below the first container width given", () => {
    const markup = html("Box", { hide: { base: true, desktop: false, containerSm: false, containerLg: true } });
    assert.match(markup, /--ds-base-hide:var\(--ds-below-desktop\) var\(--ds-below-container-sm\) none/);
    assert.match(markup, /--ds-container-lg-hide:var\(--ds-from-container-lg\) none/);
    assert.match(markup, /;display:var\(--ds-container-lg-hide, var\(--ds-base-hide, revert-layer\)\)/);
  });

  it("TextInput clears the browser's field styles and takes a font, colours and states", () => {
    const markup = html("TextInput", { type: "email", placeholder: "Email", paddingX: "md", borderColor: "neutralStrong", states: { disabled: { bg: "disabled", color: "disabled" } } });
    assert.match(markup, /^<input type="email" placeholder="Email" data-ds-states="" data-ds-disabled="bg" data-ds-placeholder=""/);
    assert.match(markup, /box-sizing:border-box/);
    assert.match(markup, /border-style:solid/);
    assert.match(markup, /font-family:var\(--text-variant-body-md-font-family\)/);
    assert.match(markup, /[^-]color:var\(--ds-text-disabled-color, var\(--text-primary\)\)/);
    assert.match(html("TextInput", {}), /border-style:none/);
    assert.match(html("TextInput", { as: "textarea", rows: 3 }), /^<textarea rows="3"/);
    const underlined = html("TextInput", { borderSide: "bottom", borderColor: "neutral" });
    assert.match(underlined, /border-top-style:none/);
    assert.match(underlined, /border-bottom-style:solid/);
  });

  // React 18 hands a ref to forwardRef components only, and the tests run on 19, so check for forwardRef itself.
  it("every component forwards its ref to the element", () => {
    for (const [name, component] of Object.entries(web)) {
      assert.equal(component.$$typeof, Symbol.for("react.forward_ref"), name);
      const ref = { current: null };
      let element = component.render({}, ref);
      while (typeof element.type !== "string") element = element.type.render(element.props, element.props.ref);
      assert.equal(element.props.ref, ref, name);
    }
  });

  it("only ever references variables tokens.css defines", async () => {
    const set = await loadTokenSet(`${repo}/fixtures/design-system/src/tokens/index.ts`, `${repo}/fixtures/design-system/src/brands/fernwood/index.ts`);
    const css = emitCss(set);
    for (const group of ["space", "size", "radius", "borderWidth", "bg", "borderColor", "textColor", "elevation", "zIndex", "duration", "easing"]) {
      const groupKeys = keys.tokenKeys(group);
      assert.ok(groupKeys.length > 0, group);
      for (const key of groupKeys) {
        const name = cssVariableName(keys.tokenPath(group, key));
        assert.ok(css.includes(`${name}:`), `${group} ${key} -> ${name}`);
      }
    }
    for (const key of keys.tokenKeys("textVariant")) {
      assert.ok(css.includes(`${cssVariableName(keys.tokenPath("textVariant", key))}-font-size:`), key);
    }
  });

  it("accept camelCased keys for nested tokens", () => {
    assert.ok(keys.tokenKeys("bg").includes("neutralDefault"));
    assert.ok(keys.tokenKeys("textColor").includes("inversePrimary"));
    assert.ok(keys.tokenKeys("size").includes("controlMd"));
    assert.ok(keys.tokenKeys("textVariant").includes("bodyMd"));
    assert.ok(keys.tokenKeys("space").includes("2xl"));
  });
});

describe("native styles", () => {
  it("resolve token props to the current theme's values", () => {
    const [style, rest] = native.boxStyle(themes.light, { bg: "neutralDefault", paddingX: "md", radius: "lg", testID: "card" });
    assert.equal(style.backgroundColor, themes.light.semantic.bg.neutral.default);
    assert.equal(style.paddingHorizontal, themes.light.primitive.space.md);
    assert.equal(style.borderRadius, themes.light.primitive.radius.lg);
    assert.deepEqual(rest, { testID: "card" });
  });

  it("drop style and className from untyped callers", () => {
    const [style, rest] = native.boxStyle(themes.light, { padding: "md", style: { padding: 13 }, className: "p-4", testID: "card" });
    assert.deepEqual(style, { padding: themes.light.primitive.space.md });
    assert.deepEqual(rest, { testID: "card" });
  });

  it("resolve the link colours", () => {
    assert.equal(native.tokenValue(themes.light, "textColor", "link"), themes.light.semantic.interaction.link.default);
    assert.equal(native.tokenValue(themes.light, "textColor", "linkPressed"), themes.light.semantic.interaction.link.pressed);
  });

  it("position with space tokens, their negatives and full", () => {
    const [style] = native.boxStyle(themes.light, { position: "absolute", top: "-xs", left: "full", zIndex: "modal", overflow: "hidden" });
    assert.deepEqual(style, { position: "absolute", top: -themes.light.primitive.space.xs, left: "100%", zIndex: themes.light.primitive.zIndex.modal, overflow: "hidden" });
    assert.deepEqual(native.boxStyle(themes.light, { position: "sticky", top: "-nope", overflow: "clip" })[0], {});
  });

  it("follow the Theme Mode", () => {
    const [light] = native.boxStyle(themes.light, { bg: "raisedDefault" });
    const [dark] = native.boxStyle(themes.dark, { bg: "raisedDefault" });
    assert.notEqual(light.backgroundColor, dark.backgroundColor);
  });

  it("spread the native half of an elevation shadow", () => {
    const [style] = native.boxStyle(themes.light, { elevation: "raised" });
    assert.equal(typeof style.shadowOpacity, "number");
    assert.equal(typeof style.elevation, "number");
    assert.equal(style.boxShadow, undefined);
  });

  it("draw borders on chosen sides and fill the parent", () => {
    const [style] = native.boxStyle(themes.light, { borderSide: "x", borderColor: "neutralStrong", width: "full" });
    assert.equal(style.borderLeftColor, themes.light.semantic.border.neutral.strong);
    assert.equal(style.borderRightWidth, themes.light.primitive.borderWidth.thin);
    assert.equal(style.borderTopWidth, undefined);
    assert.equal(style.width, "100%");
  });

  it("default the other half of a border", () => {
    const [style] = native.boxStyle(themes.light, { borderWidth: "thick" });
    assert.equal(style.borderWidth, themes.light.primitive.borderWidth.thick);
    assert.equal(style.borderColor, themes.light.semantic.border.neutral.default);
  });
});
