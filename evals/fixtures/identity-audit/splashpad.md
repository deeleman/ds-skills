# Identity Audit

<!-- Written by /ds-branding and /ds-voice. Input for /ds-generate and /ds-catalogue. -->

<!-- ds-skills:visual-identity:start -->
## Visual identity

<!-- Written by /ds-branding on 2026-12-10. -->

- **Source:** assets
- **Sources read:** splashpad style notes, 2026: palette and typography; fixtures/no-neutral-app (src/styles/global.css, src/components/Badge.tsx, src/components/PlayButton.tsx): app chrome
- **Personality:** Not stated

### Brand Palette

Role is one of: primary, secondary, accent, surface, ink, support.

| Name | Value | Role | Usage rules | Source |
| --- | --- | --- | --- | --- |
| Ink | #1E3A8A | primary | body text, badge text | splashpad style notes, 2026 |
| Ink Soft | #3B5BB5 | secondary | captions, secondary text | splashpad style notes, 2026 |
| Sky | #E0F2FE | surface | panels | splashpad style notes, 2026 |
| Coral | #F25F4C | accent | the play button, links | splashpad style notes, 2026 |
| Sun | #FFC93C | support | badges | splashpad style notes, 2026 |

**Proportions and pairings:** Not stated. The app sets Ink on Sky and Ink on Sun, and white text on Coral.

**Dark mode:** Not specified

### Typography

| Family | Weights | Used for | Rules | Licence |
| --- | --- | --- | --- | --- |
| Nunito | 400, 700 | everything: headings, body, UI | none stated | SIL OFL (Google Fonts): web and apps |

**Fallbacks:** Nunito: system-ui, sans-serif (as the app's stack writes it).

### Logo

None provided

### App chrome

How the app paints its own surfaces. Each cell is a Brand Palette name, `Not present` when the app has no such surface, or `—` for a gap. A value that matches no Brand Palette colour is discarded and recorded as `—`; the palette is never extended to fit the app.

#### Light

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Not present | — | — | — |
| Sidebar | Not present | — | — | — |
| Body | — | Ink | — | Coral |
| Footer | Not present | — | — | — |

**Source:** Body: src/styles/global.css (`body` background #FFFFFF, not in the Brand Palette, so discarded; text `--ink`; `a` `--coral`). Header, Sidebar and Footer: the app has none.

### Contrast of brand pairings

Use is text (needs 4.5:1), large text (3:1: 24px and up, or 18.7px bold and up) or graphics (3:1). Logos and decoration are exempt.

| Foreground | Background | Use | Ratio | Passes |
| --- | --- | --- | --- | --- |
| Ink #1E3A8A | Sky #E0F2FE | text | 9.03:1 | yes |
| Ink Soft #3B5BB5 | Sky #E0F2FE | text | 5.46:1 | yes |
| Ink #1E3A8A | Sun #FFC93C | text | 6.74:1 | yes |
| Sky #E0F2FE | Ink #1E3A8A | text | 9.03:1 | yes |
| Coral #F25F4C | Sky #E0F2FE | text | 2.81:1 | no |
| Ink #1E3A8A | Coral #F25F4C | text | 3.21:1 | no |
| Ink #1E3A8A | Coral #F25F4C | large text | 3.21:1 | yes |

### Brand and product

Compared with the Code Audit of the splashpad app:

- **Used:** all five Brand Palette colours, exactly: Ink #1E3A8A (`--ink`, 2 uses: body and badge text), Ink Soft #3B5BB5 (`--ink-soft`, captions), Sky #E0F2FE (`--sky`, panel background), Coral #F25F4C (`--coral`, 2 uses: play button and links), Sun #FFC93C (badge background; `--sun` is defined but dead).
- **Near matches:** the panel border #93C5FD is a light blue the brand does not name.
- **Off-brand in the product:** white page background #FFFFFF, black play button border #000000, white text on Coral.
- **Never used:** none.

### Not defined by the brand

- Ink (text) colour: no colour is given the ink role; the app uses Ink for body text.
- Neutrals: the palette has no grey at all, and neither does the app; a Hue may have to play the neutral roles.
- Feedback colours: no error, warning, success or info colours; Coral is an accent, not an error colour.
- Dark mode: not specified.

### Conflicts and open questions

- One source only; no conflicts.
- No logo provided: ask for one before /ds-catalogue shows Logo usage.
- White text on Coral (the play button) is 3.22:1, below 4.5:1 for text; white is not a Brand Palette colour, so it is not in the contrast table.
- Coral links on Sky panels fail text contrast (2.81:1).
- Nunito weights are not stated in the notes; 400 and 700 assumed.
<!-- ds-skills:visual-identity:end -->
