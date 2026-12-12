---
stage: capture
order: 3
tagline: Decide the look and feel of a product that doesn't exist yet.
description: A guided interview about palette, density, shape, depth, motion and type for a greenfield product, written to DESIGN_AUDIT.md.
produces: DESIGN_AUDIT.md
reads:
  - "`IDENTITY_AUDIT.md`, to recommend answers that fit your brand"
writes:
  - "`DESIGN_AUDIT.md`"
  - Its location, Target Platforms and Form Factors, in the `AGENTS.md` Design System block
examples:
  - prompt: /ds-research
    note: Starts the interview, one topic at a time.
  - prompt: Help me choose a visual direction for our new app
    note: The same interview, asked in your own words.
can:
  - Walk you through eight topics, platforms, palette, density, shape, depth, motion, typography and references, one at a time.
  - Recommend an answer to every question based on your brand, so you can often just say yes.
  - Preview each hue as a ten-step family for light and dark mode, and flag contrast problems.
  - Keep up to nine hues when your brand needs them, instead of merging colours away.
  - Turn every answer into concrete values (pixels, colours, milliseconds).
cannot:
  - Read a codebase. For an existing app, `/ds-audit` plays this role.
  - Generate tokens. `/ds-generate` uses the audit's values directly.
faq:
  - q: Do I need design experience to answer?
    a: No. Every question has a recommended answer and plain-language options like "compact, comfortable or spacious".
  - q: Can I change my mind later?
    a: Yes. Run it again and choose to start over or revise topic by topic, keeping the answers you still like.
  - q: What are references for?
    a: Products you'd like to be near. It uses them to cross-check your earlier answers.
next:
  - skill: ds-generate
    why: Turn the Design Audit and Identity Audit into your token set.
---

## What it does

For a product with no codebase, there's nothing to audit, so `/ds-research` asks instead. It works through eight topics, one question at a time, each with a recommended answer based on your brand:

1. **Platforms:** web, React Native or both; phone, tablet or desktop.
2. **Palette:** a Neutral and six hues with roles, each previewed in light and dark.
3. **Density:** compact, comfortable or spacious.
4. **Shape:** sharp, soft or round.
5. **Depth:** flat, subtle or layered.
6. **Motion:** calm, snappy or expressive, plus the reduced-motion rule.
7. **Typography:** families, base size, scale ratio and letter spacing.
8. **References:** products to be near.

Every answer becomes a concrete value in `DESIGN_AUDIT.md`, the greenfield twin of a Code Audit.

## When to use it

For a product with no codebase yet, after `/ds-branding` and before `/ds-generate`.
