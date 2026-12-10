# Code Audit template

Write `CODE_AUDIT.md` with exactly these sections, in this order. Tables over prose. Every kept value carries its use count (uses, not definitions; Tailwind classes resolved and included); every merged or dropped value carries its reason. Hex colours in uppercase `#RRGGBB` (`#RRGGBBAA` when translucent).

```markdown
# Code Audit

<!-- Written by /ds-audit on YYYY-MM-DD. Input for /ds-generate. -->

## Summary

- **Scanned:** <paths>, <n> files
- **Target Platforms:** <web | react-native | both> (<evidence: n React DOM files, n React Native files>)
- **Form Factors:** <phone, desktop | web: phone, desktop; react-native: phone, tablet>
- **Styling approaches:** <CSS, SCSS modules, Tailwind, inline styles, StyleSheet, CSS-in-JS, existing tokens>
- **Colours:** <n> found, <n> after consolidation
- **Grid:** <4px | 8px | none>, <n> off-grid values
- **Counting:** uses exclude definitions and include uses through variables; Tailwind utilities resolved against <the config | the config and Tailwind vN defaults>; React Native numbers read as px

## Colour

### Neutral

- **Seed:** <#RRGGBB, the extractor's `neutralSeed` | None found: the code uses no grey other than white, black and translucent colours>
- **Undertone:** <cool | warm | pure> (`neutralHue` <n>° | null)

### Families

One row per kept colour, grouped by family: neutral first, then hues by hue angle, each hue's tints after its other colours. Families follow the extractor's `family` hint unless a colour's role says otherwise. Shadow colours and scrims are not listed here.

| Family | Colour | OKLCH (L C H) | Uses | Merged from | Notes |
| --- | --- | --- | --- | --- | --- |
| neutral | #1F2328 | 0.25 0.01 260 | 6 | #1F2329 | darkest text |
| green | #E3F1EC | 0.95 0.02 173 | 2 | | tint: success background |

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

## Status colours

The colours the app uses for each feedback role, in the slots `/ds-generate` fills. The primary is the colour used most in that role's locations. `bg strong` is a solid fill (a button, a badge); `bg weak` is a pale background (an alert, a toast); `fg` and `text` are the colours on the page; `border` outlines the role; `onStatus` is the text on the solid fill. Write `None found` for a slot the code does not have.

| Status | Hue | bg strong | bg weak | fg | text | border | onStatus | Uses | Named as |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| error | red (h 29) | #D93025 | #FCE8E6 | None found | #B3261E | None found | #FFFFFF | 12 | danger, colors.danger |
| warning | | | | | | | | | |
| success | | | | | | | | | |
| info | | | | | | | | | |

### Other candidates

Colours used for a role that are not its primary. Each clash is also listed under Inconsistencies.

| Status | Colour | Uses | Named as | Where |
| --- | --- | --- | --- | --- |

### Notes

One line per gap or doubt: the nearest candidate for a role with no colour, a colour off every hue family, a name that matched but the usage says otherwise.

## Spacing

| Value | Uses | On grid | Used for |
| --- | --- | --- | --- |

## Radius

| Value | Uses | Used for |
| --- | --- | --- |

## Border width

Including outline widths and offsets (focus rings) and React Native hairlines.

| Value | Uses | Used for |
| --- | --- | --- |

## Sizing

Fixed widths, heights and minimum sizes: touch targets, control heights, icon and avatar sizes, dialog widths.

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

Smallest to largest. React Native shadow parts (`shadowOffset`, `shadowOpacity`, `shadowRadius`, `shadowColor`) and `elevation` beside the matching web shadow.

| Web shadow | RN shadow | RN elevation | Uses | Used for |
| --- | --- | --- | --- | --- |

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

CSS custom properties, Sass variables, theme objects and Tailwind theme keys already in the code, with what they hold and how often code references them. These names show the team's own vocabulary; dead ones (no references, no uses) are the definitions dropped from the inventory.

| Name | Value | References | Where |
| --- | --- | --- | --- |

## Inconsistencies

The places where the same intent is written several ways (three greys for one muted text, two radii for one card), most impactful first.

## Open questions

Anything the code could not answer, for /ds-generate to ask.
```
