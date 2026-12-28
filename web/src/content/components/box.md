---
title: Box
order: 2
tagline: One element, styled only with tokens.
description: Use Box for surfaces, dividers and interactive elements, with token styles for hover, focus and other states.
props: [box, surface, size, spacing]
---

## When to use it

Use `Box` for a surface, a divider or a single element that needs token styles. When you're arranging several children, use [`Row` or `Column`](/components/flex/), which take the same props and add layout. For words, use [`Text`](/components/text/).

```tsx
<Box bg="raised" padding="lg" radius="md" elevation="raised">
  <Text>Free delivery on orders over €30.</Text>
</Box>
```

## Borders and dividers

Set `borderColor` or `borderWidth` and you get a border. The one you leave out falls back to `thin` or `neutralDefault`.

```tsx
<Box borderColor="neutralStrong" radius="sm" padding="md">
  <Text>Outlined</Text>
</Box>
```

`borderSide` picks the sides, so a divider is an empty `Box` with one border:

```tsx
<Box borderSide="bottom" borderWidth="hairline" />
```

## Sizes

`width` and `height` take size tokens, or `full` for 100% of the parent. Size tokens are for things with a set size, such as icons, avatars and controls. Let everything else grow with its content.

```tsx
<Row gap="md" align="center">
  <Box width="avatarLg" height="avatarLg" radius="full" bg="brandWeak" shrink={false} />
  <Text>Ada Lovelace</Text>
</Row>
```

## Choose the element

`as` sets the element, on the web only. The element's own attributes become props, and are type-checked: `href` works with `as="a"`.

```tsx
<Box as="section" aria-label="Offers" padding="xl">
  <Text as="h2" variant="titleMd">Offers</Text>
</Box>
```

This doesn't compile, because a `div` has no `href`:

```tsx error
<Box href="/shop" />
```

`as` also takes a component, such as your router's `Link`, as long as it accepts a `style` prop. That's how the token styles reach it.

## States

On the web, `states` restyles the element as people interact with it. It works without listeners or re-renders.

```tsx
<Box
  as="button"
  type="button"
  bg="brandStrong"
  borderColor="brand"
  radius="sm"
  paddingX="lg"
  paddingY="sm"
  states={{
    hover: { bg: "brandPressed" },
    focusVisible: { ring: true },
    disabled: { bg: "disabled", borderColor: "disabled" },
  }}
>
  <Text variant="labelLg" color="onBrand" states={{ disabled: { color: "disabled" } }}>Add to basket</Text>
</Box>
```

| State | Applies when |
|---|---|
| `hover` | The pointer is over it, on devices that can hover |
| `open` | It has `data-state="open"` or `aria-expanded="true"` |
| `selected` | It's the chosen one: `aria-selected`, `aria-checked` or `aria-pressed` is `true`, `aria-current` is set, or `data-state` is `active`, `checked` or `on` |
| `focusVisible` | It has keyboard focus |
| `pressed` | It's being pressed |
| `disabled` | It has `disabled` or `aria-disabled="true"` |

- **What a state can change:** `bg`, `borderColor` and `elevation`. Spacing and size are left out because they would shift the layout.
- **To change the text too,** give the `Text` inside its own [`states`](/components/text/#states), for `color` and `underline`. It follows this element's state, as the disabled label does here.
- **When several apply,** the one lower in the table wins. `hover` and `pressed` never apply to a disabled element.
- **Focus ring:** `focusVisible: { ring: true }` draws the ring from your tokens. Leave it out and the browser's own ring stays.
- **It needs `states.css`.** If nothing happens on hover, check that [it's loaded](/components/#set-up).

To turn this into a reusable button, see [Build your own component](/components/patterns/#build-your-own-component).

## Good to know

- **`gap` does nothing on a `Box`.** It isn't a flex container. Use `Row` or `Column`.
- **A state's `borderColor` recolours a border.** It doesn't add one, so give the element a border first.
- **Browser defaults stay.** `as="button"` keeps its built-in border and `as="ul"` its indent and margins, unless your app has a CSS reset. Set `borderColor`, or `padding="none"` and `margin="none"`, to replace them.
- **`width="full"` with padding can overflow** if your app doesn't set `box-sizing: border-box`. Most CSS resets do.
- **Don't pass another primitive to `as`.** `<Box as={Text}>` loses the `Box` styles. Nest them instead.

## On React Native

`Box` renders a `View`. It has no `as` or `states`. For something you can press, put a `Box` inside `Pressable` and choose the token from its `pressed` value:

```tsx native
import { Pressable } from "react-native";
import { Box, Text } from "@acme/design-system/components";

export function AddButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <Box bg={pressed ? "brandPressed" : "brandStrong"} radius="sm" paddingX="lg" paddingY="md">
          <Text variant="labelLg" color="onBrand" align="center">Add to basket</Text>
        </Box>
      )}
    </Pressable>
  );
}
```

For lists, inputs and other React Native elements, see [Styling with tokens](/components/styling/#on-react-native).
