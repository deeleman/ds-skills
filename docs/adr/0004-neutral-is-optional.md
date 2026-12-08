---
status: accepted
---

# The Neutral is optional; a declined Neutral is replaced by a Hue

`/ds-generate` used to assume every product has a Neutral seed. A Design Audit always records one, but a Code Audit and an Identity Audit may not: some apps and brands use no grey at all, only saturated colours with white and black. Since `palette.mjs ramp --neutral` turns any seed into a gray by keeping only its hue, the skill could silently invent one. Instead, when neither the Code Audit (its Neutral seed is "None found") nor the Identity Audit has a grey, and only then, `/ds-generate` asks: add a Neutral derived from a brand colour (recommended), a pure gray, or no Neutral. On "no Neutral", the user picks the Hue that takes its place. No `gray` primitive is emitted; `bg.neutral.*`, `fg.neutral.*`, `border.neutral.*` and `text.*` reference the substitute Hue's steps, chosen by contrast, with text tokens falling back to `color.black` or `color.white` where a Hue step fails its pair. The validator already treats a missing Neutral as a warning, so it stays one. The answer lives in the decisions record, not the context block, which holds no colour (ADR 0003).

`/ds-audit` detects the case with the extractor's `neutralSeed`: the most used neutral-family colour other than white, black and translucent colours. Any other colour may seed a Neutral, whatever its lightness, which also legitimises the existing practice of seeding a warm gray from a brand's cream surface.

## Considered Options

- **Always generate a Neutral, tinted from the primary.** Rejected: it adds a family the product never had without the user deciding it.
- **Emit the substitute Hue under the name `gray`.** Rejected: `gray` would stop meaning the Neutral, and the same ramp would exist twice.
- **Re-ramp the substitute Hue with `--neutral`.** Rejected: that is a Neutral derived from a brand colour, which is already the recommended answer.
