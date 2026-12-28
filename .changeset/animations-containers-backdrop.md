---
"ds-skills": minor
---

feat: animations, container widths and dialog backdrops, with no CSS to write

- On the web, `Box`, `Flex`, `Row`, `Column` and `TextInput` take `animation`: an entrance (`fadeIn`, `slideUp`, `slideDown`, `scaleIn`), timed by your tokens, or a loop (`spin`, `pulse`). It respects reduced motion.
- `container` on a `Box`, `Flex`, `Row` or `Column` lets what is inside respond to its width: `direction={{ base: "column", containerMd: "row" }}`. The widths are a new optional token group, `primitive.container`, which `/ds-generate` writes for web.
- `backdrop="scrim"` colours the area behind a `dialog` or popover, from the `overlay` tokens.
- Run `/ds-generate` to add the container widths, then `/ds-components` to get the props and the `tokens.css` switches they need.
