# Design Audit template

Write `DESIGN_AUDIT.md` with exactly these sections, in this order. Record values, not adjectives: every section ends in numbers or colours `/ds-generate` can use directly. Colours in uppercase `#RRGGBB`.

```markdown
# Design Audit

<!-- Written by /ds-research on YYYY-MM-DD. Greenfield input for /ds-generate. -->

## Summary

| Topic | Choice | Values |
| --- | --- | --- |
| Platforms | web: phone, desktop; react-native: phone | touch target 44pt / 48dp / 44px / 24px; dark mode wanted |
| Palette | cool neutral + 5 hues | see Palette |
| Density | comfortable | gap 12px, inset 16px / 32px, controls 40px |
| Shape | soft | controls 8px, cards 12px, dialogs 16px |
| Depth | subtle | 3 levels (cards, menus, dialogs), shadows |
| Motion | snappy | 100 / 150 / 250ms, cubic-bezier(0.2, 0, 0, 1) |
| Typography | Inter + Fraunces | base 16px, ratio 1.2, 7 sizes |

## Platforms

- **Target Platforms:** <web | react-native | both>
- **Form Factors:** <phone, desktop | web: phone, desktop; react-native: phone, tablet>
- **Minimum touch target:** <per platform and Form Factor>
- **Dark mode:** <wanted | not wanted | undecided>, for /ds-generate to confirm

## Palette

### Neutral

- **Temperature:** <cool | warm | pure>
- **Seed:** <#RRGGBB>

### Hues

| Hue | Seed | Hue angle | Roles | Anchor step | Accepted warnings |
| --- | --- | --- | --- | --- | --- |
| forest | #2F5D50 | 173 | brand primary | 70 | none |

**Hue count:** <six or fewer | n, keeping the Brand Hues <names> (the user's answer to the Hue count question) | six, merging <pairs> (the user's answer)>

### Families

The previewed steps, as /ds-generate will start from them. One light row and one dark row per family, neutral first.

| Family | Mode | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| forest | light | #F2F8F6 | … | | | | | | | | |
| forest | dark | #0D241E | … | | | | | | | | |

### Brand colours without a family

Brand Palette colours used as single values (surfaces, a brand-defined hover shade), and what they are for.

## Density

<choice>, with the grid, default gap, screen insets per Form Factor and control heights. Notes for page layouts (a roomier marketing site) go here too.

## Shape

<choice>, with the radius for controls, cards, and sheets or dialogs.

## Depth

<choice>, with each elevation level and what sits on it, border or shadow separation, and default border width.

## Motion

<choice>, with the fast, normal and slow durations, the standard and entrance easings, and the reduced-motion rule.

## Typography

| Role | Family | Fallback | Weights |
| --- | --- | --- | --- |

- **Base size:** <px per Form Factor>
- **Ratio:** <ratio>, <n> sizes
- **Line height:** <rule>
- **Letter spacing:** <rule>

## References

| Product | What to take from it |
| --- | --- |

## Open questions

Anything left undecided, for /ds-generate to ask.
```
