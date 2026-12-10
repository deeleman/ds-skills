# Visual identity template

The section `/ds-branding` owns in `IDENTITY_AUDIT.md`. Keep the markers exactly as written: `/ds-voice` owns the `ds-skills:voice-and-tone` section of the same file, and each skill rewrites only what sits between its own markers. Colours in uppercase `#RRGGBB`.

A new file starts with:

```markdown
# Identity Audit

<!-- Written by /ds-branding and /ds-voice. Input for /ds-generate and /ds-catalogue. -->
```

The section:

```markdown
<!-- ds-skills:visual-identity:start -->
## Visual identity

<!-- Written by /ds-branding on YYYY-MM-DD. -->

- **Source:** <assets | interview>
- **Sources read:** <each guide, file, URL and Figma link, with its date or version when known, and what it contributed>
- **Personality:** <three to five words, quoted from the sources where possible | Not stated>

### Brand Palette

Role is one of: primary, secondary, accent, surface, ink, support.

| Name | Value | Role | Usage rules | Source |
| --- | --- | --- | --- | --- |
| Forest | #2F5D50 | primary | headers, primary buttons, wordmark | brand guide v2 |

**Proportions and pairings:** <e.g. Forest and Cream dominate; Ember under 10% of a layout; never Ember text on Forest>

**Dark mode:** <how the brand behaves on dark backgrounds: light/dark pairs, inverted logo | Not specified>

### Typography

| Family | Weights | Used for | Rules | Licence |
| --- | --- | --- | --- | --- |
| Fraunces | 600, 700 | headlines | -2% tracking above 32px | SIL OFL (Google Fonts): web and apps |

**Fallbacks:** <system fonts to fall back on per family>

### Logo

| Version | File | Use on |
| --- | --- | --- |
| Full colour | assets/logo.svg | Cream, Forest |

<or: None provided>

#### Logo usage

Each Header, Sidebar and Footer row names a version from the table above. Basis is `stated` (from a guide) or `inferred` (from the app's use). `—` is a rule neither source supports.

| Rule | Guidance | Basis |
| --- | --- | --- |
| Clear space | 16px around the mark | stated |
| Minimum height | 24px | inferred |
| Header | Full colour | inferred |
| Sidebar | Mono | inferred |
| Footer | Full colour | inferred |
| Misuse | Do not stretch, recolour or add effects | stated |

### App chrome

How the app paints its own surfaces. Each cell is a Brand Palette name, `Not present` when the app has no such surface, or `—` for a gap. A value that matches no Brand Palette colour is discarded and recorded as `—`; the palette is never extended to fit the app.

#### Light

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Forest | Cream | — | Cream |
| Sidebar | Not present | — | — | — |
| Body | Cream | Forest | — | Ember |
| Footer | Cream | Forest | Stone | Forest |

#### Dark

<Only when the app has a dark theme; otherwise remove this heading.>

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Forest | Cream | — | Ember |

**Source:** <each surface's file or URL, e.g. "Header: src/components/Header.tsx, src/styles/global.css">

### Contrast of brand pairings

Use is text (needs 4.5:1), large text (3:1: 24px and up, or 18.7px bold and up) or graphics (3:1). Logos and decoration are exempt.

| Foreground | Background | Use | Ratio | Passes |
| --- | --- | --- | --- | --- |

### Brand and product

How the Brand Palette relates to `CODE_AUDIT.md`: brand colours the product already uses (and where), product colours that nearly match a brand colour, brand colours the product never uses. "No Code Audit" for greenfield products.

### Not defined by the brand

What a design system needs that the brand leaves open, for /ds-research or /ds-generate to settle: ink (text) colour, neutrals, feedback colours, dark mode.

### Conflicts and open questions

Disagreements between sources and how they were settled; unknown licences; anything to ask in /ds-generate.
<!-- ds-skills:visual-identity:end -->
```
