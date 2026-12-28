---
status: accepted
---

# `Box` styles its states through a static stylesheet

On the web, token props become inline styles that read the variables in `tokens.css`. Inline styles cannot express `:hover`, `:focus-visible` or `[data-state="open"]`, and they beat ordinary stylesheet rules, so `<Box bg="brandStrong" className="btn">` silently ignores `.btn:hover { background: … }`. Every interactive component built on the primitives runs into this.

The web `Box` now takes a `states` prop, which `Flex`, `Row` and `Column` pass through:

```tsx
<Box as="button" bg="brandStrong" states={{ hover: { bg: "brandPressed" }, focusVisible: { ring: true } }} />
```

- **`Box` writes data, `states.css` writes rules.** Each state's values go in inline custom properties (`--ds-hover-bg`), and a `data-ds-<state>` attribute names the properties set. `states.css` is a fixed file installed beside the web components, which apps import once. There are no listeners and no re-renders, and it works with server rendering.
- **The rules use `!important`.** Nothing else in a stylesheet beats an inline style. While a state is active, it therefore also beats a caller's `style` for the same property.
- **The attributes stop inheritance leaking.** Custom properties inherit, so a child would otherwise pick up its parent's state values. A rule applies only where the element's own attribute names the property.
- **Order decides between states:** hover, open, selected (added by [ADR 0016](0016-text-states-follow-the-nearest-state-scope.md)), focus-visible, pressed, disabled. All rules have the same specificity. Hover and pressed never apply to a disabled element, and hover applies only on devices that can hover.
- **States change `bg`, `borderColor` and `elevation` only.** Spacing, sizes and border widths would shift the layout.
- **The focus ring is opt-in** (`focusVisible: { ring: true }`), drawn from `interaction.focusRing`. Without it the browser's own ring stays, so refreshing the components does not change how an app looks.
- **No hover tokens.** `bg.neutral` already has the four tones the token contract allows, so a hover style reuses an existing tone.

## Consequences

- An app that uses `states` without importing `states.css` gets no state styles and no error. `/ds-components` says so when it hands over.
- The web and React Native APIs differ by this one prop. A native `Box` is a `View`, which has no hover, focus or press state; interactive native components use `Pressable` with `useTheme()`.

## Considered Options

- **State in React, with pointer and focus listeners.** Rejected: it re-renders on every hover, copies browser behaviour such as `:focus-visible`, and cannot see `data-state` set by another library.
- **Move every token prop from inline styles to a stylesheet.** Rejected for now: it removes the need for `!important`, but rewrites how all the primitives work to solve a problem only states have.
- **React 19's `<style href precedence>` instead of a file to import.** Rejected: the scaffolded package supports React 18.
- **Render a `Pressable` on React Native when `states` is set.** Rejected: a styling prop would change the element, its props and its touch behaviour.
- **`states` on `Text`.** Rejected: a label usually follows its parent's state, which its own `:hover` cannot see. Links are the exception, but `interaction.link` is not among `Text`'s colours. Worth revisiting with a link component. Revisited in [ADR 0016](0016-text-states-follow-the-nearest-state-scope.md), which adds them.
- **An automatic focus ring on every focusable `Box`.** Rejected: it would restyle existing apps on a refresh.
