---
"ds-skills": minor
---

feat: text that changes colour and underline by state

The web `Text` now takes `states`, so a label can change colour or underline when its button or link is hovered, open, selected, focused, pressed or disabled: `<Text states={{ hover: { color: "onBrand" } }}>`. `Box`, `Flex`, `Row` and `Column` gain a `selected` state. On both platforms, `Text` gains an `underline` prop and the `link` and `linkPressed` colours. Run `/ds-components` again to get them, `states.css` included.
