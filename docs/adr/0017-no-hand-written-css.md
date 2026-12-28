---
status: accepted
---

# Products write no CSS: position, transitions and breakpoints are props

[ADR 0015](0015-primitives-take-no-style-or-classname.md) took `style` and `className` off the primitives and sent everything they could not express to "a component that renders its own element, styled from `tokens.css`". In practice that meant hand-written stylesheets: the guides used one for a sticky header and one for a text input. A stylesheet accepts any value, so drift came back one step further out.

The rule is now that products write no stylesheets and no class names. `tokens.css` and `states.css` are generated and only loaded. To make that possible, the primitives take the props ADR 0015 deferred:

- **`position`, `inset`, `top`, `right`, `bottom`, `left`, `zIndex` and `overflow`,** on both platforms. Offsets take space tokens, their negatives (`-xs`) and `full`. `fixed`, `sticky`, `clip` and `auto` are web only.
- **`transition`,** on the web: a duration token, or `{ duration, easing }`. It covers background, border colour, shadow and text colour, the properties a state can change.
- **A value per breakpoint,** on the web: `padding={{ base: "md", desktop: "xl" }}`, for spacing, sizes, position, `direction`, `align`, `justify`, `variant` and `hide`. `base` is required, since falling back from an inline style would also skip the element's other props.

**Breakpoints work through switches in `tokens.css`.** Media queries cannot read variables, and inline styles cannot hold media queries. So `emit-css` writes `--ds-from-<breakpoint>`, empty (on) from its min-width and `initial` (off) below, plus the reverse, `--ds-below-<breakpoint>`. A component writes `--ds-desktop-padding: var(--ds-from-desktop) var(--space-xl)` and reads it as `padding: var(--ds-desktop-padding, var(--space-md))`. This is the technique of [ADR 0016](0016-text-states-follow-the-nearest-state-scope.md), and the reason the switches belong to the tokens: the widths are the project's own.

What is left, such as a grid or a position computed by a library, is an inline style on the component's own element, with design values from `cssVar()` or `useTheme()`.

## Consequences

- A `tokens.css` from an older release has no switches, and only `base` values show, with no error. `/ds-components` checks for them and offers to update the script that writes them.
- Changing Theme Mode also fades elements that have a `transition`.
- `hide` keeps `revert-layer` out of its variables: a custom property set to only a CSS-wide keyword applies it to itself.
- Keyframe animations, container queries and pseudo-elements other than the placeholder had no route. [ADR 0020](0020-animations-containers-and-backdrops-are-props.md) adds them.
- `cssVar()` still takes any string, so a misspelt path in an inline style fails silently.

## Considered Options

- **Keep stylesheets for the rare case.** Rejected: nothing kept it rare, as with `style` before ADR 0015.
- **`matchMedia` in React.** Rejected: it re-renders, and a server cannot know the width, so pages would flash.
- **Generate the media queries into `states.css`, per property and breakpoint.** Rejected: that file is fixed, and would need `!important` rules for every property.
- **A `Grid` primitive.** Deferred: `Flex` with `wrap` covers most cases, and the rest need free-form templates.
