---
title: Text
order: 3
tagline: Every word, in one of your Text Variants.
description: Set type with variants and text colours from your tokens, while keeping headings and labels semantic.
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

`color` takes text colour tokens. Match it to the background: the `on` colours are made to sit on strong fills, and `inverse` ones on inverse backgrounds.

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

## Truncate and align

`truncate` cuts the text to one line with an ellipsis. `align` takes `start`, `center` or `end`.

```tsx
<Text as="p" truncate>A very long product name that will not fit on a phone</Text>
```

On the web, both need the text to be a block. Use `as="p"` or another block element, or put it directly inside a `Row` or `Column`. A `span` in running text is only as wide as its words.

## Good to know

- **Margins start at zero.** Headings and paragraphs lose the browser's margins. Put them in a `Column` and use `gap`.
- **Spacing is the only box styling it takes.** For a background, border or size, put the `Text` in a `Box`.
- **There is no `states` prop.** A label usually follows its parent's state. Style the parent instead.
- **Truncating inside a nested `Column`:** in `Row` > `Column` > `Text`, the `Column` won't get narrower than the full text. Give it `minWidth` with your smallest size token to let it shrink.

## On React Native

`Text` renders React Native's own `Text`. It has no `as`, so mark headings with `accessibilityRole="header"`. `truncate` sets `numberOfLines={1}`.

```tsx native
<Text variant="titleMd" accessibilityRole="header">Ethiopia Guji</Text>
```
