import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { parseColor, toHex } from "../scripts/color.mjs";
import { cssVariableName as scriptVariableName } from "../scripts/emit-css.mjs";
import { loadTokenSet, resolveReference, walkLeaves } from "../scripts/tokens.mjs";

const runtime = (file) => `../../plugins/ds-skills/skills/ds-generate/assets/theme/${file}`;
const { createTheme } = await import(runtime("create-theme.ts"));
const { createThemeController } = await import(runtime("theme-controller.ts"));
const { cssVariableName, cssVar } = await import(runtime("css.ts"));

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const set = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
const themes = createTheme(set, set.brand);
const get = (tree, path) => path.split(".").reduce((node, key) => node?.[key], tree);

describe("createTheme", () => {
  it("resolves every semantic and component token exactly as the validate script does, in both modes", () => {
    for (const mode of ["light", "dark"]) {
      for (const tier of ["semantic", "component"]) {
        walkLeaves(set[tier], (path, reference) => {
          const expected = resolveReference(set, reference, mode);
          const actual = get(themes[mode][tier], path);
          if (expected.composite) return;
          const value = expected.alpha === undefined ? expected.value : toHex({ ...parseColor(expected.value), a: expected.alpha });
          assert.deepEqual(actual, value, `${mode} ${tier}.${path}`);
        }, { referencing: true });
      }
    }
  });

  it("expands composites a component points at", () => {
    assert.deepEqual(themes.light.component.button.text, {
      fontFamily: ["Inter", "system-ui", "sans-serif"], fontWeight: 400, fontSize: 15, lineHeight: 22, letterSpacing: "0em",
    });
  });

  it("resolves platform-composite shadows to both platform values", () => {
    assert.equal(themes.light.semantic.elevation.raised.web, "0 1px 2px #0000001F");
    assert.equal(themes.light.semantic.elevation.raised.native.elevation, 1);
  });

  it("applies primitive overrides, as the native adapter does", () => {
    const overridden = createTheme(set, set.brand, { overrides: { "radius.md": 6 } });
    assert.equal(overridden.light.component.button.radius, 6);
    assert.equal(overridden.light.primitive.radius.md, 6);
    assert.equal(set.primitive.radius.md, 8);
  });

  it("serves one theme for both modes in a single-mode product", () => {
    const darkOnly = createTheme(set, set.brand, { modes: ["dark"] });
    assert.equal(darkOnly.light.mode, "dark");
    assert.equal(darkOnly.light, darkOnly.dark);
  });

  it("throws on a reference that does not resolve", () => {
    const broken = { ...set, semantic: { ...set.semantic, text: { primary: "color.gray.15" } } };
    assert.throws(() => createTheme(broken, set.brand), /color\.gray\.15 is not a token/);
  });
});

describe("createThemeController", () => {
  const fakeSource = (initial) => {
    let mode = initial;
    const listeners = new Set();
    return {
      source: { get: () => mode, subscribe: (listener) => (listeners.add(listener), () => listeners.delete(listener)) },
      change(next) {
        mode = next;
        listeners.forEach((listener) => listener());
      },
    };
  };
  const memoryStorage = (initial = null) => {
    let value = initial;
    return { get: () => value, set: (next) => (value = next) };
  };

  it("follows the system by default and falls back to light without one", () => {
    assert.deepEqual(createThemeController({ source: fakeSource("dark").source }).getState(), { preference: "system", mode: "dark" });
    assert.equal(createThemeController({ source: fakeSource(null).source }).getState().mode, "light");
    assert.equal(createThemeController().getState().mode, "light");
  });

  it("tracks system changes while the preference is system, and notifies listeners", () => {
    const system = fakeSource("light");
    const controller = createThemeController({ source: system.source });
    const seen = [];
    controller.subscribe((state) => seen.push(state.mode));
    system.change("dark");
    assert.deepEqual(seen, ["dark"]);
  });

  it("stores an explicit preference, applies it and ignores the system after that", () => {
    const system = fakeSource("light");
    const storage = memoryStorage();
    const applied = [];
    const controller = createThemeController({ source: system.source, storage, apply: (state) => applied.push(state.preference) });
    controller.setPreference("dark");
    system.change("light");
    assert.equal(controller.getState().mode, "dark");
    assert.equal(storage.get(), "dark");
    assert.deepEqual(applied, ["system", "dark"]);
  });

  it("starts from a stored preference and ignores invalid stored values", () => {
    assert.equal(createThemeController({ storage: memoryStorage("dark") }).getState().mode, "dark");
    assert.equal(createThemeController({ storage: memoryStorage("sepia") }).getState().preference, "system");
  });

  it("always resolves to the only mode of a single-mode product", () => {
    const controller = createThemeController({ modes: ["dark"], source: fakeSource("light").source });
    controller.setPreference("light");
    assert.equal(controller.getState().mode, "dark");
  });
});

describe("web adapter", () => {
  it("sets data-theme for explicit preferences and removes it for system", async () => {
    const attributes = new Map();
    const store = new Map();
    globalThis.window = {
      matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
      localStorage: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
    };
    const root = { setAttribute: (name, value) => attributes.set(name, value), removeAttribute: (name) => attributes.delete(name) };
    try {
      const { createWebThemeController } = await import(runtime("web.ts"));
      const controller = createWebThemeController({ root });
      assert.equal(controller.getState().mode, "dark");
      assert.equal(attributes.has("data-theme"), false);
      controller.setPreference("light");
      assert.equal(attributes.get("data-theme"), "light");
      assert.equal(store.get("theme"), "light");
      controller.setPreference("system");
      assert.equal(attributes.has("data-theme"), false);
    } finally {
      delete globalThis.window;
    }
  });
});

describe("css helpers", () => {
  it("name custom properties exactly as emit-css does", () => {
    for (const path of ["bg.surface.default", "textVariant.body.md.fontSize", "borderWidth.thin", "space.5"]) {
      assert.equal(cssVariableName(path), scriptVariableName(path));
    }
    assert.equal(cssVar("bg.surface.default"), "var(--bg-surface-default)");
  });
});
