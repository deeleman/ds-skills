# Code Audit template

Write `CODE_AUDIT.md` with exactly these sections, in this order. Tables over prose. Every kept value carries its usage count; every merged or dropped value carries its reason. Hex colours in uppercase `#RRGGBB` (`#RRGGBBAA` when translucent).

```markdown
# Code Audit

<!-- Written by /ds-audit on YYYY-MM-DD. Input for /ds-generate. -->

## Summary

- **Scanned:** <paths>, <n> files
- **Target Platforms:** <web | react-native | both> (<evidence: n React DOM files, n React Native files>)
- **Form Factors:** <phone, tablet, desktop>
- **Styling approaches:** <CSS, SCSS modules, Tailwind, inline styles, StyleSheet, CSS-in-JS, existing tokens>
- **Colours:** <n> found, <n> after consolidation
- **Grid:** <4px | 8px | none>, <n> off-grid values

## Colour

### Families

One row per surviving colour, grouped by family (neutral first, then hues by hue angle).

| Family | Colour | Uses | Merged from | Notes |
| --- | --- | --- | --- | --- |
| neutral | #1F2328 | 6 | #1F2329 | darkest text |

### By role

| Role | Colours (most used first) | Notes |
| --- | --- | --- |
| Page background | #FFFFFF | |
| Surface | | |
| Text primary / secondary / disabled | | |
| Text on brand or inverse | | |
| Border default / strong | | |
| Brand | | candidate only, confirmed by /ds-branding |
| Interaction (hover, pressed, focus, selection, links) | | |
| Status: error / warning / success / info | | bg, border and text per status |
| Categories (tags, avatars, charts) | | |
| Overlay (scrims, translucent layers) | | with alpha |

### Merged and dropped

| Colour | Decision | Into | Reason |
| --- | --- | --- | --- |

## Spacing

| Value | Uses | On grid | Used for |
| --- | --- | --- | --- |

## Radius

| Value | Uses | Used for |
| --- | --- | --- |

## Border width

| Value | Uses | Used for |
| --- | --- | --- |

## Typography

### Font families

| Stack | Uses | Used for |
| --- | --- | --- |

### Font weights

| Weight | Uses |
| --- | --- |

### Type scale

Font size and line height as pairs, smallest first.

| Font size | Line height | Uses | Used for |
| --- | --- | --- | --- |

### Letter spacing

| Value | Uses | Used for |
| --- | --- | --- |

## Elevation

Smallest to largest. React Native `elevation` beside the matching shadow.

| Shadow | RN elevation | Uses | Used for |
| --- | --- | --- | --- |

## Motion

| Duration | Easing | Uses | Used for |
| --- | --- | --- | --- |

## Layers

| z-index | Uses | Used for |
| --- | --- | --- |

## Opacity

| Value | Uses | Used for |
| --- | --- | --- |

## Existing tokens and variables

CSS custom properties, Sass variables, theme objects and Tailwind theme keys already in the code, with what they hold. These names show the team's own vocabulary.

| Name | Value | Where |
| --- | --- | --- |

## Inconsistencies

The places where the same intent is written several ways (three greys for one muted text, two radii for one card), most impactful first.

## Open questions

Anything the code could not answer, for /ds-generate to ask.
```
