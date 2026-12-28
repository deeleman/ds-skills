---
status: accepted
---

# The primitives take no `style` or `className`

`Box`, `Text`, `Flex`, `Row` and `Column` accepted `style`, and `className` on the web, for the rare value no token covers. Nothing kept that use rare: `<Box style={{ padding: 13 }}>` compiled, overrode the token props and left no trace in the token set. Components built that way drift from the tokens, which is what the primitives exist to prevent.

The primitives now take neither prop, on both platforms:

- **Types reject them.** Both are declared `?: never`, rather than only omitted, so spreading an object that holds one is an error too.
- **The runtime drops them.** JavaScript projects without a type check, and values typed `any`, would otherwise still get them through. The drop is silent, as it already is for a value that is not a token.
- **`className` goes on React Native too.** React Native's own types have none, but NativeWind adds it to `View`.

A value no token covers is a missing token: `/ds-generate` adds it. A CSS property the props do not cover belongs to a component in the design system that renders its own element, styled from `tokens.css` or `useTheme()`. [ADR 0017](0017-no-hand-written-css.md) narrows this: inline styles only, never a stylesheet.

## Consequences

- This breaks projects that pass either prop. `/ds-components` lists the uses it finds before refreshing, and does not edit them.
- Libraries that position or animate an element by injecting `style` or `className` (Floating UI, Radix `asChild`, Framer Motion) cannot target a primitive. They need an element of their own around it.
- `as` with another primitive (`<Box as={Text}>`) loses the outer one's token styles, which travel in `style`.
- `Flex` no longer renders a `Box`, since it passed its layout through `style`. Both build their element from the same helper.
- Drift is harder, not impossible: a stylesheet can still select an `id` or a `data-` attribute.
- [ADR 0014](0014-box-states-use-a-static-stylesheet.md) notes that an active state beats a caller's `style`. There is no longer one to beat.

## Considered Options

- **Keep both and document them as a last resort.** Rejected: that was the previous rule, and nothing enforced it.
- **Remove them from the types only.** Rejected: JavaScript is a supported Code Language, and its type check is optional.
- **Rename them to something alarming (`unsafeStyle`).** Rejected: it makes misuse easy to find, but does not stop it.
- **Add props for `position`, `overflow` and the like now.** Deferred: they hold no design values, so they would not cause drift, but which ones are needed should come from real use. Added in [ADR 0017](0017-no-hand-written-css.md).
