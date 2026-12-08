# /ds-catalogue

Builds a visual catalogue of your design tokens: a single HTML page you can open from disk, share or host anywhere.

## When to use it

After `/ds-generate`, and again whenever tokens change. The page is built by a script, so the same tokens always give the same page, and rebuilding is safe.

## What it shows

- **Overview:** token counts per tier, colour families (and, when you declined a Neutral, the family that takes its place), Theme Modes, contrast results and Overrides.
- **Colour primitives:** every family, light and dark, with each step's value.
- **Brand Theme:** the brand's colours, with their dark-mode pairs.
- **Semantic colour:** every token in every mode, with the primitive it points at. Overrides are marked.
- **Contrast pairs:** each pair rendered as real text on its background, with its ratio and pass or fail per mode.
- **Spacing, layout, sizing, breakpoints, radius and border widths:** drawn to scale.
- **Typography:** families, weights, the type scale and every Text Variant as a specimen.
- **Elevation:** cards raised at each level, with the React Native shadow values.
- **Layers and motion:** each duration and easing pair as a demo you can play.
- **Component tokens:** each token with the value it resolves to.
- **Voice & tone:** included when your Identity Audit has that section.
- **Decisions:** your decisions record.

The page switches between system, light and dark using your own tokens, exactly as your product will. Click any token name to copy it.

## What it asks

Where to put the catalogue (default `<design system>/tokens-catalogue`), and your logo. The page records the options it was built with, so later runs reuse them without asking again. It loads Google Fonts for brand fonts that come from there.

## Requirements

Node 22.18 or later.
