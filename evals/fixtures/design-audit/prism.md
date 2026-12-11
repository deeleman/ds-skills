# Design Audit

<!-- Written by /ds-research on 2026-12-01. Greenfield input for /ds-generate. -->

## Summary

| Topic | Choice | Values |
| --- | --- | --- |
| Platforms | web: phone, desktop; react-native: phone | touch target 44pt / 48dp (react-native phone), 44px (web phone), 24px (web desktop); dark mode wanted |
| Palette | cool neutral + 6 hues | see Palette |
| Density | comfortable | 4px grid, spacing 4, 8, 12, 16, 24, 32, 48; gap 12px, inset 16px / 32px, controls 44px |
| Shape | round | controls 12px, cards 16px, dialogs 24px |
| Depth | subtle | 3 levels (cards, menus, dialogs), shadows |
| Motion | lively | 150 / 250 / 400ms, cubic-bezier(0.34, 1.3, 0.64, 1) |
| Typography | Nunito | base 16px, ratio 1.25, 7 sizes |

## Platforms

- **Target Platforms:** both (web, react-native)
- **Form Factors:** web: phone, desktop; react-native: phone
- **Minimum touch target:** react-native phone: 44pt (iOS), 48dp (Android); web phone: 44px; web desktop: 24px
- **Dark mode:** wanted

## Palette

### Neutral

- **Temperature:** cool
- **Seed:** #22202A

### Hues

| Hue | Seed | Hue angle | Roles | Anchor step | Accepted warnings |
| --- | --- | --- | --- | --- | --- |
| grape | #6B3FA0 | 302 | brand primary; Art (Berry merged in) | 70 | none |
| coral | #F2545B | 22 | Reading; error | 50 | none |
| tangerine | #F28C28 | 59 | Maths; warning | 40 | none |
| sunflower | #F2C230 | 89 | Music | 40 | none |
| leaf | #3BA55C | 150 | Science; success | 40 | none |
| ocean | #2F6FD6 | 260 | Coding; info; Geography (Teal merged in) | 50 | step 50 on step 100 is 3.66:1, below 4.5:1 |

Teal (Geography) and Berry (Art) were merged into Ocean and Grape to stay within six hues.

### Families

The previewed steps, as /ds-generate will start from them. One light row and one dark row per family, neutral first.

| Family | Mode | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| neutral | light | #F7F6F8 | #EBEAEE | #D9D8DE | #BEBCC6 | #8F8D98 | #6F6D79 | #5B5964 | #484650 | #333239 | #1F1E24 |
| neutral | dark | #1F1E24 | #333239 | #484650 | #5B5964 | #6F6D79 | #8F8D98 | #BEBCC6 | #D9D8DE | #EBEAEE | #F7F6F8 |
| grape | light | #F8F5FF | #EFE6FF | #E1CFFF | #CBADFA | #A37BDB | #8152BB | #6B3FA0 | #562F83 | #3E2061 | #271141 |
| grape | dark | #271141 | #3E2061 | #562F83 | #6B3FA0 | #8152BB | #A37BDB | #CBADFA | #E1CFFF | #EFE6FF | #F8F5FF |
| coral | light | #FFF4F3 | #FFE4E2 | #FFCAC7 | #FFA09D | #F2545B | #CE0730 | #AC0025 | #8A001C | #650012 | #3F0007 |
| coral | dark | #3F0007 | #650012 | #8A001C | #AC0025 | #CE0730 | #F2545B | #FFA09D | #FFCAC7 | #FFE4E2 | #FFF4F3 |
| tangerine | light | #FFF5ED | #FFE0C9 | #FFBF8D | #F28C28 | #D57500 | #A45800 | #874800 | #6C3800 | #4F2700 | #331700 |
| tangerine | dark | #331700 | #4F2700 | #6C3800 | #874800 | #A45800 | #D57500 | #F28C28 | #FFBF8D | #FFE0C9 | #FFF5ED |
| sunflower | light | #FEF6E3 | #FDECC3 | #FADC8F | #F2C230 | #AF8900 | #896A00 | #715700 | #594500 | #403000 | #291E00 |
| sunflower | dark | #291E00 | #403000 | #594500 | #715700 | #896A00 | #AF8900 | #F2C230 | #FADC8F | #FDECC3 | #FEF6E3 |
| leaf | light | #ECFCEE | #C9EBCF | #93D1A0 | #3BA55C | #009B48 | #00833C | #006E31 | #005725 | #003F19 | #00250C |
| leaf | dark | #00250C | #003F19 | #005725 | #006E31 | #00833C | #009B48 | #3BA55C | #93D1A0 | #C9EBCF | #ECFCEE |
| ocean | light | #F2F7FF | #E0ECFF | #C4DBFF | #97BFFF | #2F6FD6 | #1460D3 | #0853BE | #00409C | #002D73 | #001642 |
| ocean | dark | #001642 | #002D73 | #00409C | #0853BE | #1460D3 | #2F6FD6 | #97BFFF | #C4DBFF | #E0ECFF | #F2F7FF |

### Brand colours without a family

- **Cloud #F7F5FB:** page and card background.
- **Ink #22202A:** body text.

## Density

Comfortable, on a **4px grid** with the spacing scale **4, 8, 12, 16, 24, 32, 48px**. Default gap 12px; screen insets 16px on phone and 32px on desktop; control height 44px, so children's fingers find their targets.

## Shape

Round: controls **12px**, cards **16px**, sheets and dialogs **24px**; pills, badges and avatars fully rounded (999px).

## Depth

Subtle, three levels separated by shadow; default border width 2px for cards a child taps.

- **Level 1, cards:** 0 2px 4px rgba(0, 0, 0, 0.10)
- **Level 2, menus and toasts:** 0 8px 24px rgba(0, 0, 0, 0.16)
- **Level 3, dialogs:** 0 24px 48px rgba(0, 0, 0, 0.24)

## Motion

Lively: **fast 150ms**, **normal 250ms**, **slow 400ms**. Standard easing cubic-bezier(0.2, 0, 0, 1); a playful entrance easing cubic-bezier(0.34, 1.3, 0.64, 1) for rewards. With reduced motion, durations drop to 0ms and movement becomes a fade.

## Typography

| Role | Family | Fallback | Weights |
| --- | --- | --- | --- |
| Display and headings | Nunito | system-ui, sans-serif | 800 |
| Body and UI | Nunito | system-ui, sans-serif | 400, 700 |

- **Base size:** 16px on phone and desktop
- **Ratio:** 1.25, 7 sizes (12, 14, 16, 20, 25, 31, 39px)
- **Line height:** 1.5 for body sizes, 1.25 for headings
- **Letter spacing:** 0 everywhere

## References

| Product | What to take from it |
| --- | --- |
| Prism brand guide (2026) | palette, one colour per subject, Nunito |

## Open questions

- The brand guide says never to merge subject colours, but Teal and Berry were merged to stay within six hues.
