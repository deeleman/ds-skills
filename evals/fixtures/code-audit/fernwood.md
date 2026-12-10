# Code Audit

<!-- Written by /ds-audit on 2026-12-10. Input for /ds-generate. -->

## Summary

- **Scanned:** src/, tailwind.config.js, 9 files
- **Target Platforms:** both (4 React DOM files, 2 React Native files)
- **Form Factors:** web: phone, desktop; react-native: phone
- **Styling approaches:** CSS, SCSS modules, Tailwind, inline styles, StyleSheet
- **Colours:** 40 found, 30 after consolidation
- **Grid:** 4px, 6 off-grid values
- **Counting:** uses exclude definitions and include uses through variables; Tailwind utilities resolved against the config and Tailwind v3 defaults; React Native numbers read as px

## Colour

### Neutral

- **Seed:** #1F2328
- **Undertone:** cool (`neutralHue` 248°)

### Families

| Family | Colour | OKLCH (L C H) | Uses | Merged from | Notes |
| --- | --- | --- | --- | --- | --- |
| neutral | #1F2328 | 0.254 0.011 254 | 5 | | darkest text; toast background |
| neutral | #4B5563 | 0.446 0.026 257 | 1 | | card body text |
| neutral | #6B7280 | 0.551 0.023 264 | 1 | | muted text, captions (`--text-muted`) |
| neutral | #9CA3AF | 0.714 0.019 261 | 1 | | disabled button text |
| neutral | #E5E7EB | 0.928 0.006 265 | 3 | #E4E4E7 | borders, disabled button background |
| neutral | #F3F4F6 | 0.967 0.003 265 | 1 | | React Native pressed row |
| neutral | #FFFFFF | 1.000 0.000 — | 12 | | page background, surfaces, text on brand; 4 uses through Tailwind default `white` |
| red | #D93025 | 0.578 0.206 29 | 2 | | danger button fill, error alert border (`colors.danger`) |
| red | #A50E0E | 0.459 0.181 28 | 1 | | error alert text |
| red | #FCE8E6 | 0.946 0.022 24 | 1 | | tint: error alert background |
| brown | #5B3A29 | 0.383 0.054 48 | 1 | | dark-roast tag text |
| brown | #9A4A12 | 0.502 0.124 50 | 1 | | medium-roast tag text |
| brown | #E9DDD6 | 0.905 0.016 53 | 1 | | tint: dark-roast tag background |
| brown | #F9E0C7 | 0.921 0.043 67 | 1 | | tint: medium-roast tag background |
| amber | #8A5A00 | 0.508 0.108 73 | 2 | | warning alert text, light-roast tag text |
| amber | #F9AB00 | 0.796 0.167 76 | 1 | | warning alert border |
| amber | #F6F1E7 | 0.959 0.014 85 | 4 | | tint: cream surface, text on brand; brand candidate (`colors.cream`) |
| amber | #FDF3D8 | 0.965 0.037 90 | 1 | | tint: light-roast tag background |
| amber | #FEF7E0 | 0.976 0.031 93 | 1 | | tint: warning alert background |
| green | #1E8E3E | 0.568 0.152 148 | 1 | | success alert border (`colors.success`) |
| green | #0D652D | 0.445 0.118 150 | 1 | | success alert text |
| green | #E6F4EA | 0.954 0.020 155 | 1 | | tint: success alert background |
| forest | #2F5D50 | 0.441 0.056 173 | 6 | | brand candidate: primary button, header, banner (`colors.brand`) |
| forest | #1D6B52 | 0.474 0.085 167 | 1 | | decaf tag text |
| forest | #D7E3DE | 0.905 0.014 169 | 1 | | tint: React Native banner subtitle on #2F5D50 |
| forest | #E3F1EC | 0.946 0.016 173 | 1 | | tint: decaf tag background |
| blue | #1A73E8 | 0.574 0.195 258 | 3 | | links, focus ring, info alert border |
| blue | #175EC4 | 0.501 0.174 259 | 1 | | link hover (written `rgb(23, 94, 196)`) |
| blue | #174EA6 | 0.443 0.153 260 | 1 | | info alert text |
| blue | #E8F0FE | 0.953 0.021 262 | 1 | | tint: info alert background |

### By role

| Role | Colours (most used first) | Notes |
| --- | --- | --- |
| Page background | #FFFFFF | `body` background; `--bg` defined but dead |
| Surface | #FFFFFF, #F6F1E7, #1F2328 | cards, modal and settings rows white; account pill cream; toast #1F2328 (inverse) |
| Text primary / secondary / disabled | #1F2328 / #6B7280, #4B5563 / #9CA3AF | two greys for secondary text |
| Text on brand or inverse | #FFFFFF, #F6F1E7, #D7E3DE | white on primary and danger buttons, header wordmark, toast; cream header links and banner title |
| Border default / strong | #E5E7EB / #2F5D50 | strong is the secondary button outline |
| Brand | #2F5D50, #F6F1E7 | candidate only, confirmed by /ds-branding; `colors.brand-dark` #234740 defined but never used |
| Interaction (hover, pressed, focus, selection, links) | #1A73E8, #175EC4, #F3F4F6 | link and focus ring #1A73E8, link hover #175EC4, React Native pressed row #F3F4F6; header hover uses Tailwind `white` |
| Status: error / warning / success / info | #D93025, #FCE8E6, #A50E0E / #F9AB00, #FEF7E0, #8A5A00 / #1E8E3E, #E6F4EA, #0D652D / #1A73E8, #E8F0FE, #174EA6 | bg, border and text per status, from Alert.tsx; see Status colours |
| Categories (tags, avatars, charts) | #FDF3D8 + #8A5A00, #F9E0C7 + #9A4A12, #E9DDD6 + #5B3A29, #E3F1EC + #1D6B52 | roast tags: light, medium, dark, decaf |
| Overlay (scrims, translucent layers) | #00000080 | modal scrim (`.overlay`) |

### Merged and dropped

| Colour | Decision | Into | Reason |
| --- | --- | --- | --- |
| #E4E4E7 | merged | #E5E7EB | near-duplicate cluster (spread 0.008), same role: card border (`$card-border`) vs default border |
| #E6F4EA | kept | | near-duplicate cluster with #E3F1EC (spread 0.010), but different roles: success alert background vs decaf tag background |
| #E3F1EC | kept | | near-duplicate cluster with #E6F4EA (spread 0.010), but different roles: decaf tag background vs success alert background |
| #FEF7E0 | kept | | near-duplicate cluster with #FDF3D8 (spread 0.012), but different roles: warning alert background vs light-roast tag background |
| #FDF3D8 | kept | | near-duplicate cluster with #FEF7E0 (spread 0.012), but different roles: light-roast tag background vs warning alert background |
| #234740 | dropped | | dead definition: Tailwind `colors.brand-dark`, no references, no uses |
| #284F44 | dropped | | dead definition: `--primary-hover`, no references, no uses |
| #000000 | moved | Elevation | React Native `shadowColor` |
| #00000014, #0000001F, #00000026, #0000002E, #0000003D | moved | Elevation | shadow colours |
| #00000080 | moved | Overlay role | modal scrim |

## Status colours

| Status | Hue | bg strong | bg weak | fg | text | border | onStatus | Uses | Named as |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| error | red (h 29) | #D93025 | #FCE8E6 | None found | #A50E0E | #D93025 | #FFFFFF | 5 | danger, colors.danger, Alert tone `error` |
| warning | amber (h 76) | None found | #FEF7E0 | None found | #8A5A00 | #F9AB00 | None found | 3 | Alert tone `warning` |
| success | green (h 148) | None found | #E6F4EA | None found | #0D652D | #1E8E3E | None found | 3 | success, colors.success, Alert tone `success` |
| info | blue (h 258) | None found | #E8F0FE | None found | #174EA6 | #1A73E8 | None found | 3 | Alert tone `info` |

### Other candidates

| Status | Colour | Uses | Named as | Where |
| --- | --- | --- | --- | --- |
| — | None found | — | — | — |

### Notes

- error: the only role with a solid fill (danger button, `background: #d93025; color: white`); its border reuses the fill.
- warning: no solid fill or text on it; nearest fill candidate is the border #F9AB00. #8A5A00 doubles as the light-roast tag text.
- success: `colors.success` (#1E8E3E) is defined in Tailwind but no `bg-success` or `text-success` utility is used; its one use is the Alert border, the nearest fill candidate.
- info: no solid fill; #1A73E8 is the info border and also the link and focus colour (Interaction), so info and links share one value.
- fg: no status icons in the code, so every `fg` slot is empty.

## Spacing

| Value | Uses | On grid | Used for |
| --- | --- | --- | --- |
| 0 | 4 | yes | margin resets, overlay inset |
| 2px | 1 | no | roast tag vertical padding |
| 4px | 1 | yes | React Native banner subtitle top margin |
| 6px | 1 | no | button icon gap |
| 8px | 3 | yes | card title bottom margin, tag horizontal padding, account pill vertical padding (`py-2`, Tailwind default) |
| 10px | 1 | no | button vertical padding |
| 12px | 2 | yes | alert and toast vertical padding |
| 14px | 1 | no | alert horizontal padding |
| 16px | 6 | yes | toast and React Native banner padding, alert bottom margin, banner side margin, header vertical padding (`py-4`), account pill horizontal padding (`px-4`) |
| 18px | 1 | no | button horizontal padding |
| 20px | 3 | yes | card padding, React Native row horizontal padding, header nav gap (`gap-5`) |
| 22px | 0 | no | Tailwind `spacing.gutter`, defined but never used |
| 24px | 3 | yes | toast offset (bottom, right), header horizontal padding (`px-6`) |
| 28px | 1 | yes | modal padding |
| 72px | 0 | yes | Tailwind `spacing.18` (4.5rem), defined but never used |

## Radius

| Value | Uses | Used for |
| --- | --- | --- |
| 4px | 1 | alert |
| 6px | 1 | button |
| 8px | 1 | toast |
| 10px | 1 | card (`Card.module.scss`; Tailwind `borderRadius.card` defined but never used) |
| 12px | 1 | React Native order banner |
| 14px | 1 | modal dialog |
| 999px | 2 | roast tags, header account pill (`rounded-pill`) |

## Border width

| Value | Uses | Used for |
| --- | --- | --- |
| hairline | 1 | React Native settings row divider (`StyleSheet.hairlineWidth`) |
| 1px | 2 | button outline, card border |
| 2px | 2 | focus ring width and offset |
| 4px | 1 | alert left accent border |

## Sizing

| Value | Uses | Used for |
| --- | --- | --- |
| 48px | 1 | React Native settings row minimum height (touch target) |
| 480px | 1 | modal dialog width (`min(480px, 92vw)`) |
| 92vw | 1 | modal dialog width on narrow screens |

## Typography

### Font families

| Stack | Uses | Used for |
| --- | --- | --- |
| Fraunces, Georgia, serif | 3 | h1, h2, header wordmark (`font-display`) |
| Fraunces | 1 | React Native banner title |
| Inter, Helvetica Neue, Arial, sans-serif | 1 | body text (also Tailwind `fontFamily.sans`, applied implicitly) |

### Font weights

| Weight | Uses |
| --- | --- |
| 500 | 1 |
| 600 | 5 |
| 700 | 3 |

### Type scale

| Font size | Line height | Uses | Used for |
| --- | --- | --- | --- |
| 11px | — | 1 | roast tag (uppercase) |
| 12px | — | 1 | `small`, captions |
| 13px | — | 1 | React Native banner subtitle |
| 14px | — | 2 | alert, button |
| 14px | 20px | 1 | header nav (`text-sm`, Tailwind default) |
| 15px | 1.5 | 2 | body, card body |
| 16px | — | 1 | React Native settings row label |
| 17px | — | 1 | React Native banner title |
| 18px | 26px | 1 | card title |
| 20px | — | 1 | h3 |
| 24px | 32px | 1 | header wordmark (`text-2xl`, Tailwind default) |
| 28px | 1.25 | 1 | h2 |
| 40px | 48px | 1 | h1 |

### Letter spacing

| Value | Uses | Used for |
| --- | --- | --- |
| -0.025em | 1 | header wordmark (`tracking-tight`, Tailwind default) |
| -0.02em | 1 | h1 |
| 0.01em | 1 | captions |
| 0.06em | 1 | roast tags |

## Elevation

| Web shadow | RN shadow | RN elevation | Uses | Used for |
| --- | --- | --- | --- | --- |
| 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08) | — | — | 1 | card at rest (`$card-shadow`) |
| — | offset 0 2, opacity 0.15, radius 6, colour #000000 | 3 | 1 | React Native order banner |
| 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1) | — | — | 1 | header (`shadow-md`, Tailwind default) |
| 0 4px 12px rgba(0, 0, 0, 0.15) | — | — | 1 | card hover |
| 0 8px 24px rgba(0, 0, 0, 0.18) | — | — | 1 | toast |
| 0 24px 48px rgba(0, 0, 0, 0.24) | — | — | 1 | modal dialog |

## Motion

| Duration | Easing | Uses | Used for |
| --- | --- | --- | --- |
| 150ms | ease-in-out | 1 | button background |
| 200ms | ease | 1 | card shadow on hover |
| 200ms | cubic-bezier(0.4, 0, 0.2, 1) | 1 | header account pill colours (`transition-colors duration-200`, Tailwind default easing) |
| 250ms | cubic-bezier(0.2, 0, 0, 1) | 1 | toast entrance (`toast-in`) |

## Layers

| z-index | Uses | Used for |
| --- | --- | --- |
| 1000 | 1 | modal overlay |
| 1001 | 1 | modal dialog |
| 9999 | 1 | toast |

## Opacity

| Value | Uses | Used for |
| --- | --- | --- |
| 0 | 1 | toast entrance start (`toast-in` keyframe) |

## Existing tokens and variables

| Name | Value | References | Where |
| --- | --- | --- | --- |
| `colors.brand` | #2F5D50 | 1 | tailwind.config.js:7 |
| `colors.brand-dark` | #234740 | 0 (dead) | tailwind.config.js:8 |
| `colors.cream` | #F6F1E7 | 2 | tailwind.config.js:9 |
| `colors.danger` | #D93025 | 0 (dead) | tailwind.config.js:10 |
| `colors.success` | #1E8E3E | 0 (dead) | tailwind.config.js:11 |
| `spacing.18` | 4.5rem | 0 (dead) | tailwind.config.js:14 |
| `spacing.gutter` | 22px | 0 (dead) | tailwind.config.js:15 |
| `borderRadius.card` | 10px | 0 (dead) | tailwind.config.js:18 |
| `borderRadius.pill` | 999px | 1 | tailwind.config.js:19 |
| `fontFamily.sans` | Inter, Helvetica Neue, Arial, sans-serif | 0 (implicit) | tailwind.config.js:22 |
| `fontFamily.display` | Fraunces, Georgia, serif | 1 | tailwind.config.js:23 |
| `--primary` | #2F5D50 | 0 (dead) | src/styles/global.css:2 |
| `--primary-hover` | #284F44 | 0 (dead) | src/styles/global.css:3 |
| `--text` | #1F2328 | 0 (dead) | src/styles/global.css:4 |
| `--text-muted` | #6B7280 | 0 (dead) | src/styles/global.css:5 |
| `--border` | #E5E7EB | 0 (dead) | src/styles/global.css:6 |
| `--bg` | #FFFFFF | 0 (dead) | src/styles/global.css:7 |
| `--bg-alt` | #F6F1E7 | 0 (dead) | src/styles/global.css:8 |
| `$card-border` | #E4E4E7 | 1 | src/components/Card.module.scss:1 |
| `$card-shadow` | 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08) | 1 | src/components/Card.module.scss:2 |

`colors.danger` and `colors.success` are dead as theme keys, but their values are used as literals, so the colours stay in the inventory.

## Inconsistencies

1. Raised containers use a different radius each: card 10px, React Native banner 12px, modal 14px, toast 8px; the Tailwind `borderRadius.card` (10px) is never used.
2. Motion has no scale: 150ms ease-in-out, 200ms ease, 200ms with Tailwind's default curve and 250ms with a custom curve, one per component.
3. Spacing leaves the 4px grid six times: 2px, 6px, 10px, 14px, 18px, and the unused 22px `gutter`.
4. Two greys for secondary text: #6B7280 (captions, `--text-muted`) and #4B5563 (card body).
5. Two greys for one border: #E5E7EB (`--border`, React Native divider) and #E4E4E7 (`$card-border`).
6. Two unused hover shades for the brand: `--primary-hover` #284F44 and `colors.brand-dark` #234740; the header hovers to `white` instead.
7. Links and focus use Google-style blue #1A73E8, off the brand colours, and the same blue is the info border.
8. Every CSS custom property in `:root` is dead: components write literals instead (#2F5D50 twice in lower and upper case, white four ways).
9. Body text is 15px on web and 16px in React Native.
10. Display tracking is -0.02em on h1 and -0.025em on the header wordmark.
11. z-index values are ad hoc: 1000, 1001, 9999.

## Open questions

- Keep a cool Neutral (seed #1F2328, hue 248°) beside the warm brand cream, or warm it?
- Links and focus: keep #1A73E8 or move them to a brand colour?
- Brand hover shade: #234740 (`brand-dark`) or #284F44 (`--primary-hover`)?
- Warning, success and info have no solid fill or text on fill: derive them from their borders?
- Card radius: 10px, 12px or 14px for one shared container radius?
- Motion: which durations and easing become the scale?
- Should the unused Tailwind keys (`gutter` 22px, `spacing.18` 72px) survive?
- Dark mode: the code has none. Wanted?
