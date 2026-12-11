---
"ds-skills": minor
---

feat(ds-generate, ds-research): keep Brand Hues beyond six, up to nine

The palette still holds six Hues by default. When reaching six would merge away a Brand Hue, meaning a brand colour the product uses for text, tinted fills or interactive states, `/ds-generate` and `/ds-research` now ask. The recommended answer keeps the Brand Hues, at most nine in all. The other answer merges to six and names each pair. Legacy-only excess still merges without asking. `validate.mjs` now fails above nine hues and warns for seven to nine. Brand Hues never move to satisfy the 30° spacing rule.
