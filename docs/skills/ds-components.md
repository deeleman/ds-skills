# /ds-components

Installs token-driven primitive components into your design system: `Box`, `Text`, `TextInput`, `Flex`, `Row` and `Column`, for React DOM, React Native or both. They are the base you build your own UI kit on.

## When to use it

After `/ds-generate`. Run it again to refresh the components: it replaces only the files it generated, and asks before touching any you edited.

## What you get

Each platform gets its own folder, with one folder per component:

```
src/components/
  shared/keys.ts
  web/                      (and native/, with the same layout)
    foundations/Box/Box.tsx
    foundations/Text/Text.tsx
    foundations/TextInput/TextInput.tsx
    layout/Flex/Flex.tsx
    layout/Row/Row.tsx
    layout/Column/Column.tsx
    style.ts
    index.ts
    states.css              (web only)
```

`layout/` is the same folder `/ds-component-spec` uses for the Layout category, so your own layout components end up next to `Flex`, `Row` and `Column`. You import everything from the package's `./components` entry, so these paths never reach your imports.

```tsx
<Column as="main" padding="lg" gap="md" bg="neutralDefault">
  <Row align="center" justify="between">
    <Text as="h1" variant="titleLg">Fresh beans</Text>
    <Text color="secondary" truncate>Roasted this week</Text>
  </Row>
</Column>
```

- **Props take design tokens only:** spacing (`padding`, `paddingX`, `margin`, `gap`), sizes (`width`, `height` and their `min`/`max` forms, or `"full"`), `bg`, `borderColor`, `borderWidth`, `borderSide`, `radius`, `elevation`, `grow`, `shrink`, `position` and its offsets, `zIndex` and `overflow`, plus `variant` and `color` on `Text` and `TextInput`. The values are your token names in camelCase. A group's default token also answers to the group's name, so `bg="raised"` works as well as `bg="raisedDefault"`.
- **Typos are caught at compile time.** The prop types come from your token files, so a misspelt or retired token is a type error. In a JavaScript project, the components come as `.js` and `.jsx` files with `.d.ts` types, so your editor and `checkJs` catch the same mistakes.
- **One API, two platforms.**
  - On the web, the components render DOM elements (choose one with `as`) and read the CSS variables in `tokens.css`, so switching between light and dark needs no re-render.
  - On React Native, they render `View`, `Text` and `TextInput` with values from `useTheme()`, including native shadows and font handling.
- **`Flex` covers layout:** `direction` (a row by default on both platforms), `align`, `justify` and `wrap`. `Row` and `Column` fix the direction.
- **States on the web:** `Box`, `Flex`, `Row` and `Column` take a `states` prop with token styles for `hover`, `open`, `selected`, `focusVisible`, `pressed` and `disabled`. Import `components/states.css` once for it to work. See [ADR 0014](../adr/0014-box-states-use-a-static-stylesheet.md).

  ```tsx
  <Box
    as="button"
    bg="brandStrong"
    states={{ hover: { bg: "brandPressed" }, focusVisible: { ring: true }, disabled: { bg: "disabled" } }}
  />
  ```

  Each state takes `bg`, `borderColor` and `elevation`, and `focusVisible` can draw the token focus ring. `Text` takes `states` too, with `color` and `underline`, and follows the nearest `a`, `button`, `summary` or `Box` with `states`, or itself when it is a link: `<Text states={{ hover: { color: "onBrand" } }}>`. See [ADR 0016](../adr/0016-text-states-follow-the-nearest-state-scope.md). React Native has no `states` prop: use `Pressable` with `useTheme()`.
- **Transitions and breakpoints on the web:** `transition="fast"` fades state changes, and spacing, sizes, position, layout, `variant` and `hide` take a value per breakpoint, such as `padding={{ base: "md", desktop: "xl" }}`. See [ADR 0017](../adr/0017-no-hand-written-css.md).
- **Animations, containers and backdrops on the web:** `animation="fadeIn"` plays an entrance and `animation="spin"` a loop, `container` lets what is inside respond to a box's width (`direction={{ base: "column", containerMd: "row" }}`), and `backdrop="scrim"` colours the area behind a `dialog`. See [ADR 0020](../adr/0020-animations-containers-and-backdrops-are-props.md).
- **`TextInput`** is an `input` or a `textarea` (React Native's `TextInput` on native) with a Text Variant, a text colour and a `placeholderColor`. See [ADR 0018](../adr/0018-textinput-is-a-primitive.md).
- **Refs reach the element** on every component and both platforms, with React 18 and 19. See [ADR 0019](../adr/0019-primitives-forward-refs.md).
- **No escape hatches:** the components take no `style` or `className`. Both are type errors, and are dropped at runtime for untyped code, so nothing built on them can drift from your tokens. See [ADR 0015](../adr/0015-primitives-take-no-style-or-classname.md). When the props are not enough:
  - **A value is missing:** add the token with `/ds-generate`, and the props accept it.
  - **A CSS property is missing** (a grid, for example): write a component in your design system that renders its own element, with an inline style from `cssVar()` or `useTheme()`, and put the primitives inside it. Never a stylesheet.

Upgrading from a version that accepted `style` and `className`? Run `/ds-components` again: it lists every use it finds before replacing the components, and leaves those edits to you.

For examples and every prop, see the [component guides](https://ds-skills.uiux.es/components/).

## Requirements

A design system generated by `/ds-generate`, with its theme runtime. Node 22.18 or later.
