# Code Audit

<!-- Written by /ds-audit on 2026-12-10. Input for /ds-generate. -->

## Summary

- **Scanned:** src/, 3 files
- **Target Platforms:** web (2 React DOM files, 0 React Native files)
- **Form Factors:** phone, desktop
- **Styling approaches:** CSS, inline styles
- **Colours:** 9 found, 8 after consolidation
- **Grid:** 4px, 1 off-grid value
- **Counting:** uses exclude definitions and include uses through variables; no Tailwind; React Native numbers read as px

## Colour

### Neutral

- **Seed:** None found: the code uses no grey other than white, black and translucent colours
- **Undertone:** pure (`neutralHue` null)

### Families

| Family | Colour | OKLCH (L C H) | Uses | Merged from | Notes |
| --- | --- | --- | --- | --- | --- |
| neutral | #000000 | 0.000 0.000 — | 1 | | play button border; cannot seed a Neutral |
| neutral | #FFFFFF | 1.000 0.000 — | 2 | | page background, text on coral; cannot seed a Neutral |
| coral | #F25F4C | 0.672 0.185 30 | 2 | | play button fill, links (`--coral`) |
| sun | #FFC93C | 0.861 0.159 86 | 1 | | badge background (`--sun` defined but written as a literal) |
| blue | #1E3A8A | 0.379 0.138 266 | 2 | | body text, badge text (`--ink`); brand candidate |
| blue | #3B5BB5 | 0.496 0.147 266 | 1 | | captions (`--ink-soft`) |
| blue | #93C5FD | 0.809 0.096 252 | 1 | | panel border |
| blue | #E0F2FE | 0.951 0.025 237 | 1 | | tint: panel background (`--sky`) |

### By role

| Role | Colours (most used first) | Notes |
| --- | --- | --- |
| Page background | #FFFFFF | |
| Surface | #E0F2FE | `.panel` |
| Text primary / secondary / disabled | #1E3A8A / #3B5BB5 / None found | text is blue, not grey |
| Text on brand or inverse | #FFFFFF | on the coral play button |
| Border default / strong | #93C5FD / #000000 | panel border; play button border |
| Brand | #1E3A8A, #F25F4C, #FFC93C | candidate only, confirmed by /ds-branding |
| Interaction (hover, pressed, focus, selection, links) | #F25F4C | links; no hover, pressed or focus styles |
| Status: error / warning / success / info | None found | no alerts, toasts, form errors or status badges |
| Categories (tags, avatars, charts) | #FFC93C | badge |
| Overlay (scrims, translucent layers) | None found | |

### Merged and dropped

| Colour | Decision | Into | Reason |
| --- | --- | --- | --- |
| #0000001F | moved | Elevation | shadow colour of `.panel` |

## Status colours

| Status | Hue | bg strong | bg weak | fg | text | border | onStatus | Uses | Named as |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| error | None found | None found | None found | None found | None found | None found | None found | 0 | None found |
| warning | None found | None found | None found | None found | None found | None found | None found | 0 | None found |
| success | None found | None found | None found | None found | None found | None found | None found | 0 | None found |
| info | None found | None found | None found | None found | None found | None found | None found | 0 | None found |

### Other candidates

| Status | Colour | Uses | Named as | Where |
| --- | --- | --- | --- | --- |
| — | None found | — | — | — |

### Notes

- The extractor found no `statusHints`, and no component shows feedback.
- error: nearest candidate is coral #F25F4C (h 30), but it is the play button and link colour, not an error.
- warning: nearest candidate is sun #FFC93C (h 86), used only for the badge.
- success: no green in the code.
- info: nearest candidates are the blues #93C5FD and #E0F2FE (panel), not feedback; the blue family is otherwise ink text.

## Spacing

| Value | Uses | On grid | Used for |
| --- | --- | --- | --- |
| 0 | 1 | yes | body margin reset |
| 2px | 1 | no | badge vertical padding |
| 8px | 1 | yes | badge horizontal padding |
| 12px | 1 | yes | play button vertical padding |
| 20px | 1 | yes | play button horizontal padding |

## Radius

| Value | Uses | Used for |
| --- | --- | --- |
| 12px | 1 | play button |
| 16px | 1 | panel |
| 999px | 1 | badge |

## Border width

| Value | Uses | Used for |
| --- | --- | --- |
| 1px | 1 | panel border |
| 2px | 1 | play button border |

## Sizing

None found. The code sets no fixed widths, heights or touch targets; /ds-generate falls back to its defaults.

| Value | Uses | Used for |
| --- | --- | --- |

## Typography

### Font families

| Stack | Uses | Used for |
| --- | --- | --- |
| Nunito, system-ui, sans-serif | 1 | body |

### Font weights

None found: the code sets no weights.

| Weight | Uses |
| --- | --- |

### Type scale

None found: the code sets no font sizes or line heights.

| Font size | Line height | Uses | Used for |
| --- | --- | --- | --- |

### Letter spacing

None found.

| Value | Uses | Used for |
| --- | --- | --- |

## Elevation

| Web shadow | RN shadow | RN elevation | Uses | Used for |
| --- | --- | --- | --- | --- |
| 0 4px 12px rgba(0, 0, 0, 0.12) | — | — | 1 | panel |

## Motion

None found: no transitions or animations. /ds-generate falls back to its defaults.

| Duration | Easing | Uses | Used for |
| --- | --- | --- | --- |

## Layers

None found.

| z-index | Uses | Used for |
| --- | --- | --- |

## Opacity

None found.

| Value | Uses | Used for |
| --- | --- | --- |

## Existing tokens and variables

| Name | Value | References | Where |
| --- | --- | --- | --- |
| `--ink` | #1E3A8A | 1 | src/styles/global.css:2 |
| `--ink-soft` | #3B5BB5 | 1 | src/styles/global.css:3 |
| `--sky` | #E0F2FE | 1 | src/styles/global.css:4 |
| `--coral` | #F25F4C | 1 | src/styles/global.css:5 |
| `--sun` | #FFC93C | 0 (dead) | src/styles/global.css:6 |

`--sun` is dead, but its value is used as a literal in Badge.tsx, so the colour stays in the inventory.

## Inconsistencies

1. Colours are written both through custom properties and as literals: #1E3A8A and #FFC93C appear as literals in Badge.tsx beside `--ink` and `--sun`.
2. Three radii for three components: 12px, 16px, 999px.
3. The badge's 2px vertical padding is off the 4px grid.

## Open questions

- The code has no grey: add a Neutral, or let a Hue (ink) play the neutral roles?
- No status colours: which hues should error, warning, success and info borrow from?
- No type scale, weights, motion or sizing: start from /ds-generate defaults?
- Dark mode: the code has none. Wanted?
