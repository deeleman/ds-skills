# Decisions record template

`docs/tokens-decisions.md` in the Design System Folder: why the tokens are what they are, for readers who did not take part. Educational, clear and friendly, but concise; full sentences rather than clipped notes. Names are what the record commits to; values may still change in design review.

```markdown
# Design tokens: decisions

<!-- Written by /ds-generate on YYYY-MM-DD. Updated on every run. -->

## Context

What a design token is, the three tiers (primitive, semantic, component) and how to read each section below, in a short paragraph and a table:

| Tier | Holds | Example | Used by |
| --- | --- | --- | --- |
| Primitive | raw values, named by appearance | `color.blue.60` | semantic and component tokens only |
| Semantic | a job, pointing at a primitive | `bg.brand.strong` | app code |
| Component | one component's settings | `button.radius` | components |

## Requirements

- R-1: App code uses semantic and component tokens only.
- R-2: The core is brand-agnostic; the brand lives in the Brand Theme `<brand>`.
- R-3: Theme Modes: <light and dark, dark derived by the Reversed Palette | light only | dark only>.
- R-4: Every text pair meets 4.5:1 and every icon, control boundary and focus indicator 3:1, in every mode.
- R-5: Names describe purpose.
- R-6: Target Platforms <…> and Form Factors <…>.

## Decision

One section per dimension, in the order they were decided. Each has:

### <Dimension>

<A short explanation of what this dimension covers.>

<The token table; for colour, light and dark columns and, for semantic colours, the primitive each references.>

**Light and dark:** <how the dimension behaves in dark mode, and every Override with its reason>.

**Decisions that shaped it:**
- <What was chosen>, because <why>. Rejected: <the alternative and why not>.

## Consequences

What changes for people building the product: what they must use, what they must stop using, what migration the codebase needs.

## Deferred

| Item | Why deferred | When it will be picked up |
| --- | --- | --- |
```
