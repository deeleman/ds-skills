# Design Audit

<!-- Written by /ds-research on 2026-12-10. Greenfield input for /ds-generate. -->

## Summary

| Topic | Choice | Values |
| --- | --- | --- |
| Platforms | web: phone, desktop; react-native: phone | touch target 44pt / 48dp (react-native phone), 44px (web phone), 24px (web desktop); dark mode undecided |
| Palette | cool neutral + 6 hues | see Palette |
| Density | comfortable | 4px grid, spacing 4, 8, 12, 16, 24, 32, 48; gap 12px, inset 16px / 32px, controls 40px |
| Shape | soft | controls 8px, cards 12px, dialogs 16px |
| Depth | subtle | 3 levels (cards, menus, dialogs), shadows |
| Motion | calm | 120 / 200 / 320ms, cubic-bezier(0.2, 0, 0, 1) |
| Typography | Fraunces + Inter | base 16px, ratio 1.25, 9 sizes |

## Platforms

- **Target Platforms:** both (web, react-native)
- **Form Factors:** web: phone, desktop; react-native: phone
- **Minimum touch target:** react-native phone: 44pt (iOS), 48dp (Android); web phone: 44px; web desktop: 24px
- **Dark mode:** undecided, for /ds-generate to confirm

## Palette

### Neutral

- **Temperature:** cool
- **Seed:** #1F2328

### Hues

| Hue | Seed | Hue angle | Roles | Anchor step | Accepted warnings |
| --- | --- | --- | --- | --- | --- |
| forest | #2F5D50 | 173 | brand primary | 70 | none |
| ember | #C8553D | 33 | brand accent | 50 | step 50 on step 100 is 3.88:1, below 4.5:1 |
| red | #D93025 | 29 | error | 50 | step 50 on step 100 is 3.65:1, below 4.5:1 |
| amber | #F9AB00 | 76 | warning | 40 | none |
| green | #1E8E3E | 148 | success | 50 | step 50 on step 100 is 3.82:1, below 4.5:1 |
| blue | #1A73E8 | 258 | info, links, focus | 50 | step 50 on step 100 is 3.67:1, below 4.5:1 |

### Families

The previewed steps, as /ds-generate will start from them. One light row and one dark row per family, neutral first.

| Family | Mode | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| neutral | light | #F6F7F8 | #EAEBED | #D7D9DC | #BABEC3 | #8A8E94 | #6A6F75 | #575B61 | #44484D | #303337 | #1D1F22 |
| neutral | dark | #1D1F22 | #303337 | #44484D | #575B61 | #6A6F75 | #8A8E94 | #BABEC3 | #D7D9DC | #EAEBED | #F6F7F8 |
| forest | light | #F2F8F6 | #E2EFEA | #C8DFD7 | #A4C7BB | #6B9789 | #497A6B | #2F5D50 | #295145 | #1A3A31 | #0D241E |
| forest | dark | #0D241E | #1A3A31 | #295145 | #2F5D50 | #497A6B | #6B9789 | #A4C7BB | #C8DFD7 | #E2EFEA | #F2F8F6 |
| ember | light | #FFF4F1 | #FFE4DE | #FFCBBF | #FFA28D | #C8553D | #BC3C22 | #A1290E | #841A02 | #610F00 | #400600 |
| ember | dark | #400600 | #610F00 | #841A02 | #A1290E | #BC3C22 | #C8553D | #FFA28D | #FFCBBF | #FFE4DE | #FFF4F1 |
| red | light | #FFF4F2 | #FFE4E0 | #FFCBC2 | #FFA193 | #D93025 | #D00002 | #AD0001 | #8B0001 | #660000 | #3E0000 |
| red | dark | #3E0000 | #660000 | #8B0001 | #AD0001 | #D00002 | #D93025 | #FFA193 | #FFCBC2 | #FFE4E0 | #FFF4F2 |
| amber | light | #FFF5E8 | #FFE7C6 | #FFD08C | #F9AB00 | #BF8200 | #946400 | #7A5200 | #614000 | #462D00 | #2D1B00 |
| amber | dark | #2D1B00 | #462D00 | #614000 | #7A5200 | #946400 | #BF8200 | #F9AB00 | #FFD08C | #FFE7C6 | #FFF5E8 |
| green | light | #EEFBEF | #D9F4DC | #B8E8BD | #87D392 | #1E8E3E | #008232 | #006E29 | #00581F | #003F14 | #002809 |
| green | dark | #002809 | #003F14 | #00581F | #006E29 | #008232 | #1E8E3E | #87D392 | #B8E8BD | #D9F4DC | #EEFBEF |
| blue | light | #F2F7FF | #E0ECFF | #C2DBFF | #95C0FF | #1A73E8 | #0066DB | #0055B9 | #004395 | #002F6D | #001D48 |
| blue | dark | #001D48 | #002F6D | #004395 | #0055B9 | #0066DB | #1A73E8 | #95C0FF | #C2DBFF | #E0ECFF | #F2F7FF |

### Brand colours without a family

- **Deep Forest #234740:** Forest's hover and pressed shade, and the footer background.
- **Cream #F6F1E7:** warm surface for marketing sections, and text on Forest.
- **Oat #E9DDD6:** secondary surface and tags.

## Density

Comfortable, on a **4px grid** with the spacing scale **4, 8, 12, 16, 24, 32, 48px**. Default gap 12px; screen insets 16px on phone and 32px on desktop; control height 40px (44px on react-native phone). Marketing pages may step up to 48px between sections.

## Shape

Soft: controls **8px**, cards **12px**, sheets and dialogs **16px**; pills and tags fully rounded (999px).

## Depth

Subtle, three levels separated by shadow; default border width 1px.

- **Level 1, cards:** 0 1px 3px rgba(0, 0, 0, 0.12)
- **Level 2, menus and toasts:** 0 8px 24px rgba(0, 0, 0, 0.16)
- **Level 3, dialogs:** 0 24px 48px rgba(0, 0, 0, 0.24)

## Motion

Calm: **fast 120ms**, **normal 200ms**, **slow 320ms**. Standard easing cubic-bezier(0.2, 0, 0, 1); entrance easing cubic-bezier(0, 0, 0, 1). With reduced motion, durations drop to 0ms and movement becomes a fade.

## Typography

| Role | Family | Fallback | Weights |
| --- | --- | --- | --- |
| Display and headings | Fraunces | Georgia, serif | 600, 700 |
| Body and UI | Inter | "Helvetica Neue", Arial, sans-serif | 400, 500, 600 |

- **Base size:** 16px on phone and desktop
- **Ratio:** 1.25, 9 sizes (10, 13, 16, 20, 25, 31, 39, 49, 61px)
- **Line height:** 1.5 for body sizes, 1.2 for headings
- **Letter spacing:** -2% (-0.02em) above 32px, 0 elsewhere

## References

| Product | What to take from it |
| --- | --- |
| Fernwood brand guide (v2, 2025) | palette, Fraunces and Inter, Ember under 10% of a layout |
| Fernwood campaign landing pages | full-bleed hero type at the top of the scale, set in Fraunces |

## Open questions

- Dark mode: wanted or not?
- Ember (h 33) and red (h 29) sit close in hue: keep Ember for promotions only so it never reads as an error.
