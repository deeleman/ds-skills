---
title: Text
order: 3
tagline: Every word, in one of your Text Variants.
description: Set type with variants and text colours from your tokens, restyle it on hover and other states, and keep headings, labels and links semantic.
props: [text, spacing]
---

## When to use it

Use `Text` for every piece of text. `variant` sets the font family, size, weight, line height and letter spacing together, so you never set them one by one.

```tsx
<Column gap="xs">
  <Text as="h2" variant="titleMd">Ethiopia Guji</Text>
  <Text as="p" color="secondary">Peach, jasmine and a honey finish.</Text>
</Column>
```

With no props, you get a `span` in `bodyMd` and the `primary` colour.

## Looks and meaning are separate

`variant` decides how text looks. `as` decides what it is. Choose the heading level from the page's outline, then the variant from the design:

```tsx
<Text as="h2" variant="labelSm" color="secondary">Filters</Text>
```

Screen readers announce a level 2 heading, and it still looks like a small label.

## Colour

`color` takes text colour tokens. Match it to the background: the `on` colours are made to sit on strong fills, and `inverse` ones on inverse backgrounds. `link` and `linkPressed` are for [links](#links).

```tsx
<Box bg="brandStrong" padding="lg">
  <Text color="onBrand">New season, new roasts.</Text>
</Box>
```

## Labels

`as` brings the element's attributes with it, so a form label takes `htmlFor`:

```tsx
<Text as="label" htmlFor="email" variant="labelMd">Email</Text>
```

## States

On the web, `states` changes a `Text`'s `color` and `underline`. It follows the control the text sits in, so hovering anywhere on this button changes its label:

```tsx
<Box
  as="button"
  type="button"
  bg="neutral"
  borderColor="brand"
  radius="sm"
  paddingX="lg"
  paddingY="sm"
  states={{ hover: { bg: "brandStrong" }, disabled: { borderColor: "disabled" } }}
>
  <Text variant="labelLg" color="brand" states={{ hover: { color: "onBrand" }, disabled: { color: "disabled" } }}>
    Add to basket
  </Text>
</Box>
```

- **Whose state counts:** the nearest `a`, `button`, `summary` or `Box` with `states` (`Row`, `Column` and `Flex` count too). Outside all of them, nothing happens.
- **To make any `Box` count** without styling it, give it `states={{}}`.
- **The states and their order** are [the same as on `Box`](/components/box/#states).
- **Check the contrast of each state.** The `pairs` in your tokens don't cover every text and background you can combine here.

It needs [`states.css`](/components/#set-up), like `Box`.

## Links

A `Text` that is a link follows its own state, so it needs no `Box` around it. This one is underlined on hover only:

```tsx
<Text
  as="a"
  href="/shop"
  color="link"
  underline={false}
  states={{ hover: { underline: true }, pressed: { color: "linkPressed" } }}
>
  Shop all coffee
</Text>
```

Leave `underline` out and the link keeps whatever underline your app's CSS gives it. Inside a paragraph, keep links underlined, so they don't rely on colour alone.

## Truncate and align

`truncate` cuts the text to one line with an ellipsis. `align` takes `start`, `center` or `end`.

```tsx
<Text as="p" truncate>A very long product name that will not fit on a phone</Text>
```

On the web, both need the text to be a block. Use `as="p"` or another block element, or put it directly inside a `Row` or `Column`. A `span` in running text is only as wide as its words.

## Good to know

- **Margins start at zero.** Headings and paragraphs lose the browser's margins. Put them in a `Column` and use `gap`.
- **`variant` and `align` can change with the space they have,** on the web: with [the screen](/components/flex/#change-with-the-screen), as in `variant={{ base: "titleMd", desktop: "displaySm" }}`, or with [a container](/components/flex/#change-with-the-container), as in `variant={{ base: "titleSm", containerMd: "titleLg" }}`.
- **It has no `animation`.** Put the `Text` in a `Box` and [animate that](/components/box/#animate).
- **Spacing is the only box styling it takes.** For a background, border or size, put the `Text` in a `Box`.
- **Truncating inside a nested `Column`:** in `Row` > `Column` > `Text`, the `Column` won't get narrower than the full text. Give it `minWidth` with your smallest size token to let it shrink.

## On React Native

`Text` renders React Native's own `Text`. It has no `as`, `states`, `transition` or `hide`, so mark headings with `accessibilityRole="header"`. `truncate` sets `numberOfLines={1}`, and `underline` works as on the web. For pressed text, choose the colour from `Pressable`'s `pressed` value, as in the [`Box` example](/components/box/#on-react-native).

```tsx native
<Text variant="titleMd" accessibilityRole="header">Ethiopia Guji</Text>
```
