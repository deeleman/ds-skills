---
status: accepted
---

# Six Hues by default, up to nine to keep Brand Hues

The primitive palette held at most six Hues, and `validate.mjs` failed a seventh. Six covers most products: the four feedback roles, a brand primary and one accent or category hue, with feedback roles sharing a family where needed. A brand with more colours lost the extras to the merge rule, which joins the pair of families whose roles overlap most and whose hues sit closest. A kids' learning app that colours each subject, or a media brand with a colour per channel, would see its own colours folded into neighbours it never chose.

Six stays the default. A **Brand Hue** is a family seeded by a Brand Palette colour the product uses for text, for fills that need tints, or for interactive states. When reaching six would merge a Brand Hue, `/ds-generate` (at the colour primitives dimension) and `/ds-research` (at the palette) ask instead. The recommended answer keeps the Brand Hues: the smallest count that keeps them all, after merging every non-brand family that can merge. The other answer merges to six and names each merged pair. Nine is a hard ceiling. When the Brand Hues alone need more, the closest brand pairs merge until nine remain, and no answer ever offers more. Excess that comes only from legacy code (near-duplicate families in a Code Audit) still merges without asking, because cleaning that up is what a design system is for.

Spacing keeps its 30° rule, but Brand Hues never move to make room. Non-brand seeds move away from them. Two Brand Hues closer than 30° are both kept and recorded as a decision, because the brand chose them.

`validate.mjs` fails above nine hues and warns for seven to nine, like the no-Neutral warning (ADR 0004). The decisions record (or the Design Audit's Hue count) holds the reason, and a re-run that already has seven to nine hues, or a record of the answer, does not ask again. Nothing downstream needed changing: the CSS and DTCG emitters, the catalogue and the components iterate over whatever families exist.

## Considered Options

- **Raise the limit to nine for everyone.** Rejected: most products would grow families they do not need, and a small palette is easier to keep consistent.
- **Keep six and put the extra brand colours in the Brand Palette only.** Rejected: a Brand Palette colour has one value per mode and no tints, so a brand colour that needs tinted fills or a dark-mode family could not have them.
- **A `--max-hues` flag on `validate.mjs`.** Rejected: every caller (`tokens:check`, `/ds-catalogue`, `/ds-components`) would have to carry it. A warning band with a hard ceiling needs nothing threaded through.
- **No ceiling.** Rejected: past nine families, hues sit closer than 40° apart on average and stop reading as different colours.
