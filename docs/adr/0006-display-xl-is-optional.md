---
status: accepted
---

# `display.xl` is optional, and the user is asked for it

The token contract fixes every name, so a project that needs a bigger heading than `display.lg` has nowhere to put it: the Text Variants stop at `display.lg` and the `fontSize` scale stops at `"4xl"`. Most products do not need more. Products with a marketing surface — a landing page, a campaign screen, a hero banner — do, and `/ds-generate` cannot tell the two apart from a token count. So at the typography dimension it asks, recommending `No`, and `display.xl` exists only when the user answers `Yes`. The answer adds one Text Variant and one size pair, `fontSize."5xl"` and `lineHeight."5xl"`; a `No` leaves no trace, so the default token set is byte-for-byte what it was before this question existed.

No audit records Text Variants. A Code Audit records a type scale of size and line-height pairs with a free-text "Used for" column, and a Design Audit a base size and a ratio. The audit therefore moves the recommendation rather than skipping the question: when two or more audited sizes map onto `fontSize."4xl"`, `display.lg` is being asked to carry both a page heading and a hero, and the recommendation flips to `Yes` with those two sizes named. Reading the mapping, which the skill performs anyway, keeps the rule out of the free-text column. The answer lives in the decisions record, like the Neutral's (ADR 0004), and a re-run that already has `display.xl` or a record of the choice does not ask again.

Nothing downstream needed changing. `validate.mjs`, `emit-css.mjs` and `emit-dtcg.mjs` walk `textVariant`, `build-catalogue.mjs` iterates it, and `ds-components` derives `TextVariantKey` from the token set, so an extra key flows through and `Text` accepts `display.xl` exactly where it exists.

## Considered Options

- **Always emit `display.xl`.** Rejected: most products would carry a variant they never use, and an unused token is the thing a design system is meant to prevent.
- **Skip the question when the audit proves the variant exists.** Rejected: no audit records Text Variants, so "proof" would have to be inferred from a free-text "Used for" column, which is the kind of guess that misfires silently.
- **Make the whole size ramp negotiable per family (`title.xl`, a second `caption`).** Rejected: the contract would stop fixing names, and every extra question is another branch for a skill to get wrong. `display` is the one tier where a fourth step earns itself.
- **Let the user add the variant by hand after generation.** Rejected: the contract is the source of truth for names, so a hand-added `display.xl` would be an off-contract token that the next re-run proposes removing.
