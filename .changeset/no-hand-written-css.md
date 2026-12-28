---
"ds-skills": minor
---

feat: no CSS to write, a TextInput primitive, and refs on React 18

- `/ds-components` installs a sixth component, `TextInput`, for web and React Native: a text field with a Text Variant, a text colour and a `placeholderColor`.
- The components take `position`, `inset`, `top`, `right`, `bottom`, `left`, `zIndex` and `overflow`. On the web they also take `transition` and `hide`, and a value per breakpoint: `padding={{ base: "md", desktop: "xl" }}`.
- `ref` reaches the element on every component. On React 18 it was dropped, and on React Native the types rejected it.
- `tokens.css` gains a pair of switches per breakpoint. Run `/ds-components` again to get all of this: it offers to update the script that writes them.
