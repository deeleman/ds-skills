# /ds-research

Interviews you about a new product's intended look and feel and writes `DESIGN_AUDIT.md`. For a greenfield product, this audit plays the role a Code Audit plays for an existing codebase.

## When to use it

For a product with no codebase yet, after `/ds-branding` and before `/ds-generate`.

## What it does

It works through eight topics, one at a time. Each question comes with a recommended answer based on your brand, so you can often just say yes.

1. **Platforms:** web, React Native or both; phone, tablet or desktop.
2. **Palette:** a neutral, and six hues with roles (brand, error, warning, success, info, categories). When your brand defines more colours that need their own families, it asks whether to keep them, up to nine hues, rather than merging them away. Each hue is previewed as a ten-step family for light and dark mode, and any contrast problem is flagged.
3. **Density:** compact, comfortable or spacious.
4. **Shape:** sharp, soft or round.
5. **Depth:** flat, subtle or layered.
6. **Motion:** calm, snappy or expressive, plus the reduced-motion rule.
7. **Typography:** families, base size, scale ratio and letter spacing.
8. **References:** products to be near, which it uses to cross-check your earlier answers.

Every answer becomes concrete values (pixels, colours, milliseconds) that `/ds-generate` uses directly.

## What you get

`DESIGN_AUDIT.md`, with a summary table and one section per topic, all recorded as values. Its location, the Target Platforms and the Form Factors are recorded in `AGENTS.md`.

## Requirements

Node 22.18 or later.
