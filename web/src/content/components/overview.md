---
title: Overview
order: 1
tagline: Six components that only speak your design tokens.
description: Set up Box, Text, TextInput, Flex, Row and Column, learn how token props work, and pick the right one.
---

`/ds-components` installs six Primitive Components in your design system. You build screens and your own components out of them, and every colour, space and size comes from your tokens.

```tsx
<Column as="main" padding="lg" gap="md" bg="neutral">
  <Row align="center" justify="between">
    <Text as="h1" variant="titleLg">Fresh beans</Text>
    <Text color="secondary">Roasted this week</Text>
  </Row>
</Column>
```

## Which one do I need?

| You have | Use |
|---|---|
| Any text | [`Text`](/components/text/) |
| A field to type in | [`TextInput`](/components/text-input/) |
| Things side by side | [`Row`](/components/flex/) |
| Things stacked | [`Column`](/components/flex/) |
| A direction that changes | [`Flex`](/components/flex/) |
| A surface, a divider or a single element | [`Box`](/components/box/) |

`Flex`, `Row` and `Column` take every prop `Box` does. A card with stacked content is one `Column`, not a `Box` around a `Column`.

## Set up

Replace `@acme/design-system` with the name of your design system package.

**On the web,** load two generated stylesheets once, where your app starts. They're the only CSS you need:

```tsx
import "@acme/design-system/theme/tokens.css";
import "@acme/design-system/components/states.css";
```

- `tokens.css` holds the token values, for light and dark, and what makes values per breakpoint and container width work. Without it, no token styles show.
- `states.css` makes `states`, `animation`, `backdrop` and `placeholderColor` work. Without it, they do nothing, and you get no error.

**On React Native,** wrap your app in the `ThemeProvider`:

```tsx native
import type { ReactNode } from "react";
import { createNativeThemeController, ThemeProvider } from "@acme/design-system/theme";

const controller = createNativeThemeController();

export function App({ children }: { children: ReactNode }) {
  return <ThemeProvider controller={controller}>{children}</ThemeProvider>;
}
```

Then import the components the same way on both platforms:

```tsx
import { Box, Column, Flex, Row, Text, TextInput } from "@acme/design-system/components";
```

## How token props work

A prop takes the token's name without its group, in camelCase. The prop already says which group it reads:

| Token | Prop |
|---|---|
| `space.lg` | `padding="lg"` |
| `bg.brand.strong` | `bg="brandStrong"` |
| `textVariant.title.md` | `variant="titleMd"` |
| `bg.neutral.default` | `bg="neutralDefault"`, or `bg="neutral"` |

When a name ends in `default`, you can leave that part out.

| Props | Tokens they read | Examples |
|---|---|---|
| `padding`, `margin`, `gap` and their sides | `space` | `sm`, `md`, `2xl` |
| `width`, `height` and their `min` and `max` | `size` | `iconMd`, `controlLg`, or `full` |
| `bg` | `bg` | `neutral`, `raised`, `brandStrong` |
| `borderColor` | `border` | `neutral`, `neutralStrong`, `error` |
| `borderWidth` | `borderWidth` | `hairline`, `thin`, `thick` |
| `radius` | `radius` | `sm`, `md`, `full` |
| `elevation` | `elevation` | `raised`, `overlay`, `modal` |
| `top`, `right`, `bottom`, `left`, `inset` | `space` | `none`, `-xs`, or `full` |
| `zIndex` | `zIndex` | `sticky`, `overlay`, `modal` |
| `transition` | `duration` and `easing` | `fast`, `slow` |
| `animation` | `duration` and `easing`, for entrances | `fadeIn`, `slideUp`, `spin` |
| `backdrop` | `overlay` | `scrim` |
| `variant` on `Text` and `TextInput` | `textVariant` | `displayLg`, `titleMd`, `labelSm` |
| `color` on `Text` and `TextInput` | `text`, and `interaction.link` | `primary`, `secondary`, `onBrand`, `link` |

On the web, spacing, sizes, position and layout props also take [one value per breakpoint](/components/flex/#change-with-the-screen) or [per container width](/components/flex/#change-with-the-container), named after your `breakpoint` and `container` tokens.

These names come from a sample token set. Yours may have more, fewer or different ones.

## Find the values you can use

- **In your editor:** autocomplete lists every token a prop accepts, and a wrong name is a type error.
- **In the catalogue:** `/ds-catalogue` builds a page showing every token in light and dark.
- **In code:** `tokenKeys("bg")`, from `src/components/shared/keys` in your design system, returns the list. It's handy for Storybook controls.

None of these compile:

```tsx error
<Box bg="neutralDefualt" />
<Box padding="16px" />
<Text color="#333" />
```

## No CSS to write

The components accept no `style` or `className`. Both are type errors, and both are ignored if untyped code passes them. That way nothing can drift from your tokens unnoticed.

When the props don't cover what you need:

- **You need a value that isn't there.** That's a missing token. Add it with `/ds-generate` and the props accept it.
- **You need a CSS property that isn't there,** such as a grid. Write a component in your design system that renders its own element with an inline style from your tokens, and put the primitives inside it. Don't add a stylesheet. [Patterns](/components/patterns/#when-the-props-fall-short) has a short example, and [Styling with tokens](/components/styling/) the full guide.

## Web and React Native

Token props are the same on both. These are the differences:

| | Web | React Native |
|---|---|---|
| Renders | DOM elements | `View`, `Text` and `TextInput` |
| Choose the element with `as` | Yes | No |
| `states` prop, for hover, focus and more | Yes | No, use [`Pressable`](/components/box/#on-react-native) |
| `inline` on layout components | Yes | No |
| `transition`, `animation` and `hide` | Yes | No |
| `container` and `backdrop` on `Box` and layout components | Yes | No |
| Values per [breakpoint](/components/flex/#change-with-the-screen) and [container width](/components/flex/#change-with-the-container) | Yes | No |
| `ref` | The DOM element | The native view |
| Light and dark | CSS variables, no re-render | `useTheme()`, re-renders |
| Other props | The element's attributes | `View`, `Text` or `TextInput` props |
