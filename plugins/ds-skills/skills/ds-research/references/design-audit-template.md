# Design Audit template

Write `DESIGN_AUDIT.md` with exactly these sections, in this order. Record values, not adjectives: every section ends in numbers or colours `/ds-generate` can use directly. Colours in uppercase `#RRGGBB`.

```markdown
# Design Audit

<!-- Written by /ds-research on YYYY-MM-DD. Greenfield input for /ds-generate. -->

## Summary

| Topic | Choice | Values |
| --- | --- | --- |
| Platforms | web + react-native; phone, desktop | touch target 44pt / 48dp / 24px |
| Palette | cool neutral + 5 hues | see Palette |
| Density | comfortable | gap 12px, inset 16px / 32px, controls 40px |
| Shape | soft | controls 8px, cards 12px, dialogs 16px |
| Depth | subtle | 3 levels, shadows on raised surfaces |
| Motion | snappy | 100–250ms, standard easing cubic-bezier(0.2, 0, 0, 1) |
| Typography | Inter + Fraunces | base 16px, ratio 1.2 |

## Platforms

- **Target Platforms:** <web | react-native | both>
- **Form Factors:** <phone, tablet, desktop>
- **Minimum touch target:** <values>

## Palette

### Neutral

- **Temperature:** <cool | warm | pure>
- **Seed:** <#RRGGBB>

### Hues

| Hue | Seed | Roles | Anchor step | Preview warnings |
| --- | --- | --- | --- | --- |
| green | #2F5D50 | brand primary, success | 70 | none |

## Density

<choice>, with the grid, gaps, insets and control heights.

## Shape

<choice>, with the radius for controls, cards, and sheets or dialogs.

## Depth

<choice>, with the number of levels, border or shadow separation, and default border width.

## Motion

<choice>, with the duration range, standard easing and reduced-motion rule.

## Typography

| Role | Family | Fallback | Weights |
| --- | --- | --- | --- |

- **Base size:** <px per Form Factor>
- **Ratio:** <ratio>
- **Letter spacing:** <rule>

## References

| Product | What to take from it |
| --- | --- |

## Open questions

Anything left undecided, for /ds-generate to ask.
```
