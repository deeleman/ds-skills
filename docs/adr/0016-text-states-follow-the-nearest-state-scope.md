---
status: accepted
---

# `Text` states follow the nearest State Scope

`Text` always sets its own colour inline, so nothing on a parent `Box` can recolour it, and [ADR 0014](0014-box-states-use-a-static-stylesheet.md) left `states` off `Text` because a label has to react to its button's state, not its own. That made a hover that changes text colour impossible without leaving the primitives.

The web `Text` now takes `states`, with `color` and `underline` per state:

```tsx
<Box as="button" bg="neutralSubtle" states={{ hover: { bg: "brandStrong" } }}>
  <Text states={{ hover: { color: "onBrand" } }}>Add to basket</Text>
</Box>
```

- **The state is the State Scope's:** the nearest `a`, `button`, `summary` or `Box` with `states` (which `Box` marks with `data-ds-states`), the `Text` itself included. So a text link needs no wrapper.
- **Inherited switches carry it.** `states.css` sets `--ds-on-hover` to empty (on) or `initial` (off, which makes any value reading it invalid). `Text` writes `--ds-text-hover-color: var(--ds-on-hover) var(--text-on-brand)` and reads it as `color: var(--ds-text-hover-color, var(--text-primary))`. There are no listeners and no `!important`.
- **Every scope resets the switches,** so hovering a card does not change the label of a button inside it.
- **States change `color` and `underline` only.** Weight and size would shift the layout, and a background belongs on a `Box`.
- **`underline` is also a resting prop,** on both platforms. Left out, it falls back to `revert-layer`, so the app's own link CSS stands.
- **`color` takes `link` and `linkPressed`,** from `interaction.link`.
- **`selected` joins the states,** on `Box` too, between open and focus-visible. It matches `aria-selected`, `aria-checked`, `aria-pressed`, `aria-current` and the `data-state` values `active`, `checked` and `on`.

## Consequences

- `Text` with `states` outside any State Scope never changes, with no error. `states={{}}` turns any `Box` into a scope.
- Without `states.css`, text keeps its resting style.
- The token set's `pairs` do not cover every text and background a state can combine, so those need checking by hand.
- React Native still has no `states`.

## Considered Options

- **`color` in `Box` states.** Rejected: it recolours every `Text` inside alike, title and caption both, and a text link would need a `Box` around it.
- **Descendant selectors (`[data-ds-states]:hover [data-ds-text-hover]`).** Rejected: they match every ancestor, not the nearest, so a hovered card would recolour the buttons inside it.
- **Every `Text` with `states` as its own scope.** Rejected: hovering a button's padding would not reach its label.
