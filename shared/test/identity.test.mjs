import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { logoVersion, parseIdentity, pixels } from "../scripts/identity.mjs";

const audit = `# Identity Audit

<!-- ds-skills:visual-identity:start -->
## Visual identity

### Brand Palette

| Name | Value | Role | Usage rules | Source |
| --- | --- | --- | --- | --- |
| Forest | #2f5d50 | primary | headers | guide |
| Cream | #F6F1E7 | surface | body | guide |

### App chrome

#### Light

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Forest | Cream | — | Cream |
| Sidebar | Not present | — | — | — |

#### Dark

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | \`Cream\` | Forest | — | — |

### Logo

| Version | File | Use on |
| --- | --- | --- |
| Full colour | assets/logo.svg | Cream |

#### Logo usage

| Rule | Guidance | Basis |
| --- | --- | --- |
| Clear space | 16px | stated |
| Header | Full colour | inferred |
| Misuse | — | stated |

### Conflicts and open questions

Nothing here.
<!-- ds-skills:visual-identity:end -->
`;

describe("parseIdentity", () => {
  it("returns null when the audit has no visual identity section", () => {
    assert.equal(parseIdentity("# Identity Audit\n\n<!-- ds-skills:voice-and-tone:start -->\nx\n<!-- ds-skills:voice-and-tone:end -->"), null);
  });

  it("reads the Brand Palette, with upper-cased values keyed by lower-cased name", () => {
    const { palette } = parseIdentity(audit);
    assert.equal(palette.get("forest"), "#2F5D50");
    assert.equal(palette.get("cream"), "#F6F1E7");
  });

  it("reads each mode's surfaces, with gaps as null and absent surfaces flagged", () => {
    const { chrome } = parseIdentity(audit);
    assert.deepEqual(chrome.light.header, { absent: false, background: "Forest", text: "Cream", border: null, accent: "Cream" });
    assert.deepEqual(chrome.light.sidebar, { absent: true, background: null, text: null, border: null, accent: null });
    assert.deepEqual(Object.keys(chrome), ["light", "dark"]);
  });

  it("strips backticks from names", () => {
    assert.equal(parseIdentity(audit).chrome.dark.header.background, "Cream");
  });

  it("reads the logo versions and the usage rules, keeping each rule's basis", () => {
    const { logo } = parseIdentity(audit);
    assert.deepEqual(logo.versions, [{ version: "Full colour", file: "assets/logo.svg", useOn: "Cream" }]);
    assert.deepEqual(logo.usage.get("clear space"), { guidance: "16px", basis: "stated" });
    assert.equal(logo.usage.get("misuse").guidance, null);
  });

  it("reports no chrome and no logo for an audit that has neither", () => {
    const bare = "<!-- ds-skills:visual-identity:start -->\n## Visual identity\n\n### Brand Palette\n\n| Name | Value | Role |\n| --- | --- | --- |\n| Forest | #2F5D50 | primary |\n<!-- ds-skills:visual-identity:end -->";
    const identity = parseIdentity(bare);
    assert.deepEqual(identity.chrome, {});
    assert.equal(identity.logo, null);
  });

  it("reads 'None provided' as no logo versions", () => {
    const none = audit.replace(/### Logo[\s\S]*?(?=### Conflicts)/, "### Logo\n\nNone provided\n\n");
    assert.equal(parseIdentity(none).logo, null);
  });
});

describe("pixels", () => {
  it("reads the first pixel value in a guidance cell, or null", () => {
    assert.equal(pixels("16px around the mark"), 16);
    assert.equal(pixels("24 px"), 24);
    assert.equal(pixels("one third of the height"), null);
    assert.equal(pixels(null), null);
  });
});

describe("logoVersion", () => {
  it("finds the version a rule names, or null", () => {
    const { logo } = parseIdentity(audit);
    assert.equal(logoVersion(logo, "Header").file, "assets/logo.svg");
    assert.equal(logoVersion(logo, "Sidebar"), null);
    assert.equal(logoVersion(logo, "Misuse"), null);
  });
});
