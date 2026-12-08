import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildCatalogue } from "../scripts/build-catalogue.mjs";
import { loadTokenSet } from "../scripts/tokens.mjs";

const fixture = (path) => fileURLToPath(new URL(`fixtures/${path}`, import.meta.url));
const set = await loadTokenSet(fixture("tokens/index.ts"), fixture("brands/fernwood/index.ts"));
const html = buildCatalogue(set);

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
    const branded = buildCatalogue(set, { logo: "data:image/svg+xml;base64,PHN2Zy8+", fonts: "https://fonts.googleapis.com/css2?family=Inter" });
    assert.match(branded, /<img src="data:image\/svg\+xml;base64,PHN2Zy8\+" alt="fernwood logo">/);
    assert.match(branded, /<link rel="stylesheet" href="https:\/\/fonts.googleapis.com\/css2\?family=Inter">/);
  });

  it("gives the same page for the same tokens", () => {
    assert.equal(buildCatalogue(set), html);
  });
});
