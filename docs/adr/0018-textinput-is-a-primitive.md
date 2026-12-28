---
status: accepted
---

# `TextInput` is a Primitive Component

A text input could not be built from the primitives. `Box as="input"` has no font or text colour, an input does not inherit the page's font, and its placeholder is a pseudo-element, which inline styles cannot reach. On React Native, `Box` is a `View`, so there was no route at all.

`TextInput` joins `Box` and `Text` in `foundations/`, on both platforms. It takes `Box`'s props, plus `variant`, `color` and `placeholderColor`.

- **It has no look.** The browser's border, padding and background are removed, and the props add the project's own. A labelled field with errors stays a component the project builds and specs.
- **On the web it renders an `input`, or a `textarea` with `as`.** No other element: a `select` has no placeholder and styles differently.
- **The placeholder rule lives in `states.css`,** which reads `--ds-placeholder-color` from the element.
- **Its `states` also take `color`,** and follow the field itself, not the nearest State Scope.
- **On React Native it leaves out the variant's line height on a single line,** which iOS draws off centre.

This extends [ADR 0013](0013-primitives-live-in-foundations-and-layout-folders.md), whose `foundations/` folder held two components.

## Considered Options

- **`variant`, `color` and `placeholderColor` on `Box`.** Rejected: they mean nothing on other elements, and do not help React Native.
