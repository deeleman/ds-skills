import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildCatalogue, chromeColor } from "../scripts/build-catalogue.mjs";
import { deltaEOK, parseColor, rgbToOklch } from "../scripts/color.mjs";
import { loadTokenSet, resolveReference } from "../scripts/tokens.mjs";

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const set = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
const html = buildCatalogue(set);
// The generated design system, whose names follow the token contract.
const app = await loadTokenSet(
  fileURLToPath(new URL("../../fixtures/design-system/src/tokens/index.ts", import.meta.url)),
  fileURLToPath(new URL("../../fixtures/design-system/src/brands/fernwood/index.ts", import.meta.url)),
);

describe("buildCatalogue", () => {
  it("is one self-contained page that styles itself with the set's variables", () => {
    assert.match(html, /^<!doctype html>/);
    assert.match(html, /<title>Fernwood Design Tokens<\/title>/);
    assert.match(html, /--bg-surface-raised: #FFFFFF;/);
    assert.match(html, /:root\[data-theme="dark"\]/);
    assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"/);
  });

  it("has a section for every token group in the set", () => {
    for (const id of ["overview", "colour-primitives", "brand", "semantic-colour", "contrast", "spacing", "radius", "border-width", "typography", "elevation", "layers", "motion", "components"]) {
      assert.match(html, new RegExp(`<section id="${id}"`), id);
    }
  });

  it("lists container widths beside the sizes", () => {
    const sized = { ...set, primitive: { ...set.primitive, size: { icon: { sm: 16 } }, container: { sm: 320 } } };
    assert.match(buildCatalogue(sized), /<h3>Container widths<\/h3><ul><li>.*min-width 320px/);
  });

  it("shows each colour family in both modes, and contrast results per mode", () => {
    assert.match(html, /color\.gray/);
    assert.match(html, /<span class="ramp-mode">dark<\/span>/);
    assert.match(html, /light \d+\.\d\d:1 ✓/);
    assert.match(html, /dark \d+\.\d\d:1 ✓/);
  });

  it("names the family that substitutes a declined Neutral", () => {
    const declined = structuredClone(set);
    delete declined.primitive.color.gray;
    declined.semantic = JSON.parse(JSON.stringify(declined.semantic).replaceAll('"color.gray.', '"color.blue.'));
    declined.semantic.bg.neutral = { default: "color.blue.10" };
    assert.match(buildCatalogue(declined), /\d+ hues; Neutral declined, color\.blue substitutes/);
    assert.match(html, /1 neutral \+ \d+ hues/);
  });

  it("marks Overrides as validate does", () => {
    const semantic = html.slice(html.indexOf('<section id="semantic-colour"'), html.indexOf('<section id="contrast"'));
    assert.equal(semantic.match(/>Override</g)?.length, 1);
  });

  it("adds Voice & tone and the decisions record only when given", () => {
    assert.doesNotMatch(html, /<section id="voice"/);
    const identity = "<!-- ds-skills:voice-and-tone:start -->\n## Voice & tone\n\nWarm and direct.\n<!-- ds-skills:voice-and-tone:end -->";
    const full = buildCatalogue(set, { identity, decisions: "# Design tokens: decisions\n\n## Context\n\nWhy." });
    assert.match(full, /<section id="voice"[\s\S]*Warm and direct\./);
    assert.match(full, /<section id="decisions"[\s\S]*<h3>Context<\/h3>/);
    assert.doesNotMatch(full, /Design tokens: decisions/);
  });

  it("renders the section /ds-voice writes, and only that section", () => {
    const template = readFileSync(new URL("../../plugins/ds-skills/skills/ds-voice/references/voice-and-tone-template.md", import.meta.url), "utf8");
    const voice = template.match(/```markdown\n(<!-- ds-skills:voice-and-tone:start -->[\s\S]*?)```/)[1];
    const identity = `# Identity Audit\n\n<!-- ds-skills:visual-identity:start -->\n## Visual identity\n\nForest and Cream.\n<!-- ds-skills:visual-identity:end -->\n\n${voice}`;
    const full = buildCatalogue(set, { identity });
    const section = full.slice(full.indexOf('<section id="voice"'), full.indexOf("</section>", full.indexOf('<section id="voice"')));
    for (const heading of ["Voice", "Tone by moment", "Grammar and mechanics", "Word list", "UI copy patterns", "Examples", "Conflicts and open questions"]) {
      assert.match(section, new RegExp(`<h4>${heading}</h4>`), heading);
    }
    assert.match(section, /<table>[\s\S]*<th>We are<\/th>/);
    assert.match(section, /<blockquote>/);
    assert.doesNotMatch(section, /Forest and Cream|ds-skills:|Written by|\| ---/);
  });

  it("records the options it was built with, for rebuilds", () => {
    assert.doesNotMatch(html, /ds-skills:options/);
    const page = buildCatalogue(set, { build: { logo: "assets/logo.svg", fonts: "https://fonts.googleapis.com/css2?family=Inter&display=swap" } });
    const content = page.match(/<meta name="ds-skills:options" content="([^"]*)">/)[1];
    const decoded = content.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    assert.deepEqual(JSON.parse(decoded), { logo: "assets/logo.svg", fonts: "https://fonts.googleapis.com/css2?family=Inter&display=swap" });
  });

  it("drops the mode switch for a single-mode set", () => {
    assert.doesNotMatch(buildCatalogue(set, { modes: ["light"] }), /class="modes"/);
  });

  it("embeds the logo and loads fonts only when given", () => {
    const branded = buildCatalogue(set, { logos: { logo: "data:image/svg+xml;base64,PHN2Zy8+" }, fonts: "https://fonts.googleapis.com/css2?family=Inter" });
    assert.match(branded, /<div class="masthead"><h1><img src="data:image\/svg\+xml;base64,PHN2Zy8\+" alt="fernwood logo"[^>]*><\/h1><p class="tagline">Design Tokens Catalogue<\/p>/);
    assert.match(branded, /<link rel="stylesheet" href="https:\/\/fonts.googleapis.com\/css2\?family=Inter">/);
    assert.doesNotMatch(html, /<img /);
  });

  it("puts the brand and tagline atop the sidebar, and only the controls in the header", () => {
    assert.match(html, /<aside class="sidebar">\n<div class="masthead"><h1>Fernwood<\/h1><p class="tagline">Design Tokens Catalogue<\/p><\/div>\n<nav class="toc"/);
    assert.match(html, /<header class="top"><div class="modes"[^]*?<\/div><button type="button" class="edit-toggle"[^]*?<\/span><\/header>/);
  });

  describe("chrome colour", () => {
    const flat = (bg) => {
      const copy = structuredClone(app);
      copy.semantic.bg.neutral.subtle = copy.semantic.bg.neutral.default;
      copy.semantic.bg.brand.weak = bg ?? copy.semantic.bg.neutral.default;
      return copy;
    };

    it("takes the app's secondary surface when it stands out from the page", () => {
      assert.equal(chromeColor(app, "light"), "#E9DDD6");
      assert.match(buildCatalogue(app), /:root \{ --catalogue-chrome: #E9DDD6; \}\n:root\[data-theme="dark"\] \{ --catalogue-chrome: #35322D; \}/);
    });

    it("falls back to a brand-hued tint when the app's surfaces blend into the page", () => {
      for (const mode of ["light", "dark"]) {
        const page = resolveReference(app, app.semantic.bg.neutral.default, mode).value;
        const tint = chromeColor(flat(), mode);
        assert.ok(deltaEOK(tint, page) >= 0.04, mode);
        assert.ok(Math.abs(rgbToOklch(parseColor(tint)).h - rgbToOklch(parseColor(resolveReference(app, app.semantic.bg.brand.strong, mode).value)).h) < 10, mode);
      }
    });

    it("keeps the page colour when nothing qualifies", () => {
      assert.equal(chromeColor(set, "light"), null);
      assert.match(html, /--catalogue-chrome: var\(--bg-neutral-default\);/);
    });
  });

  describe("App shell", () => {
    const identity = `# Identity Audit

<!-- ds-skills:visual-identity:start -->
## Visual identity

### Brand Palette

| Name | Value | Role | Usage rules | Source |
| --- | --- | --- | --- | --- |
| Forest | #2F5D50 | primary | headers | guide |
| Cream | #F6F1E7 | surface | body | guide |
| Ember | #C2410C | accent | links | guide |

### App chrome

#### Light

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Forest | Cream | — | Cream |
| Sidebar | Not present | — | — | — |
| Body | Cream | Forest | — | Ember |
| Footer | Oatmeal | Forest | — | — |

### Logo

| Version | File | Use on |
| --- | --- | --- |
| Full colour | assets/logo.svg | Cream |
| Mono | assets/logo-mono.svg | Forest |

#### Logo usage

| Rule | Guidance | Basis |
| --- | --- | --- |
| Clear space | 16px | stated |
| Minimum height | 24px | inferred |
| Header | Full colour | inferred |
| Footer | Mono | inferred |
<!-- ds-skills:visual-identity:end -->`;
    const logos = { logo: "data:image/svg+xml;base64,PAo=", "logo-mono": "data:image/svg+xml;base64,PUo=" };
    const page = buildCatalogue(set, { identity, logos });
    const shell = page.slice(page.indexOf('<section id="app-shell"'), page.indexOf("</section>", page.indexOf('<section id="app-shell"')));

    it("is left out when the Identity Audit has no App chrome or Logo guidance", () => {
      assert.doesNotMatch(html, /<section id="app-shell"/);
    });

    it("draws the header and body with the captured Brand Palette values", () => {
      assert.match(shell, /<header class="shell-header" style="background:#2F5D50;color:#F6F1E7;border-color:transparent">/);
      assert.match(shell, /<div class="shell-body" style="background:#F6F1E7;color:#2F5D50;border-color:transparent">[\s\S]*color:#C2410C/);
    });

    it("omits an absent surface and says so", () => {
      assert.doesNotMatch(shell, /class="shell-sidebar"/);
      assert.match(shell, /Not present in the app: Sidebar\./);
    });

    it("labels a gap and a name the palette does not hold, and never draws them", () => {
      assert.match(shell, /<small>Not captured<\/small>/);
      assert.match(shell, /<small>Not in Brand Palette: Oatmeal<\/small>/);
      assert.doesNotMatch(shell, /<footer class="shell-footer" style="background:(?!transparent)/);
    });

    it("places each logo the Logo usage guidance names, with its clear space and minimum height", () => {
      assert.match(shell, /<header class="shell-header"[^>]*><img src="data:image\/svg\+xml;base64,PAo=" alt="fernwood logo" style="height:24px;padding:16px">/);
      assert.match(shell, /<footer class="shell-footer"[^>]*><img src="data:image\/svg\+xml;base64,PUo=" alt="fernwood logo" style="height:24px;padding:16px">/);
      assert.match(page, /<footer><img src="data:image\/svg\+xml;base64,PUo="/);
    });

    it("shows the logo usage guidance and its basis", () => {
      assert.match(shell, /<td>Clear space<\/td><td>16px<\/td><td>stated<\/td>/);
    });

    it("leaves a logo out when the guidance names a version that was not given", () => {
      const missing = buildCatalogue(set, { identity, logos: { logo: "data:image/svg+xml;base64,PAo=" } });
      assert.match(missing, /<footer class="shell-footer"[^>]*><small class="gap">Logo not captured<\/small>/);
    });
  });

  it("gives the same page for the same tokens", () => {
    assert.equal(buildCatalogue(set), html);
  });
});
