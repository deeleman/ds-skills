---
"ds-skills": major
---

feat!: the primitive components no longer accept `style` or `className`

`Box`, `Text`, `Flex`, `Row` and `Column` are now styled through token props only, on the web and React Native. `style` and `className` are type errors, and are dropped at runtime for untyped code. Run `/ds-components` again to get it: it lists the uses it finds in your project first. Replace a missing value with a new token (`/ds-generate`), and a property the props do not cover with a design system component that renders its own element.
