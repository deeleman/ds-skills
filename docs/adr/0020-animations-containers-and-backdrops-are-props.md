---
status: accepted
---

# Animations, container queries and backdrops are props

[ADR 0017](0017-no-hand-written-css.md) ended hand-written CSS in products and left three things with no route: keyframe animations, container queries, and pseudo-elements other than the placeholder. Inline styles can express none of them.

All three now follow the pattern `states` and breakpoints set. A typed prop writes token values and a `data-ds-*` attribute, and a generated stylesheet holds the rule: `states.css` when the rule is the same in every project, `tokens.css` when it depends on the project's own widths. They are web only.

- **`animation` takes fixed presets.** Entrances (`fadeIn`, `slideUp`, `slideDown`, `scaleIn`) are timed by duration and easing tokens. Loops (`spin`, `pulse`) have a fixed period, since the duration tokens are too short for one. The `@keyframes` are in `states.css`. With reduced motion on, entrances are off and `spin` pulses.
- **`container` turns a `Box` into a query container,** and the values that vary per breakpoint also take container widths: `direction={{ base: "column", containerMd: "row" }}`. The widths are an optional token group, `primitive.container`. `emit-css` writes `--ds-from-container-<name>` and its reverse on the container's direct children, and everything deeper inherits them. A nested container resets them for its own children, so the nearest one counts. Container widths win over breakpoints.
- **`backdrop` colours `::backdrop`** from the `overlay` tokens.
- **`::before` and `::after` get no prop.** A real element with `aria-hidden` does the same job with the props that exist.

**Adding a pseudo-element later:** use a real element when one can do the job. Otherwise add one token prop, one attribute and one fixed rule, as `placeholderColor` and `backdrop` do.

## Consequences

- A new animation preset needs a ds-skills release.
- Exit animations, springs and gestures still need a library, on the component's own element.
- A container cannot respond to its own width, only its contents can, and its width no longer follows its contents. In a `Row` it needs `grow` or a `width`.
- A `dialog` has to be a `Box`. `Flex` sets `display`, which would show it while closed.
- `::backdrop` inherits variables from its element only in browsers from 2024 on. Older ones show no backdrop colour.
- A `tokens.css` from an older release has no container switches. `/ds-components` checks for them, as it does for breakpoints.

## Considered Options

- **Animations as tokens,** with `emit-css` writing the `@keyframes`. Rejected for now: projects could define their own, but the contract, validation, DTCG, the catalogue and `/ds-generate` would all need to understand keyframes. The presets can move there later without changing the prop.
- **An animation library only.** Rejected: a spinner should not need a dependency.
- **Breakpoint names that measure the container inside one.** Rejected: 768 and 1024 are too wide for most components, and the same prop would mean two things.
- **A generic `pseudo` prop.** Rejected: it brings free-form styles back under another name.
