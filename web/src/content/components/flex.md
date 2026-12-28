---
title: Flex, Row & Column
order: 4
tagline: Layout with token spacing, and no CSS to write.
description: Arrange children in rows and columns with token gaps, alignment and wrapping.
props: [flex, rowColumn, surface, size, spacing, box]
---

## Which one to use

- **`Row`** puts children side by side.
- **`Column`** stacks them.
- **`Flex`** takes the direction as a prop, for when it changes.

Start with `Row` or `Column`: the name tells the next reader what the layout does. All three also take everything [`Box`](/components/box/) does, including `bg`, `as` and [`states`](/components/box/#states).

```tsx
<Column gap="lg" padding="xl">
  <Text as="h1" variant="titleLg">Your basket</Text>
  <Text>Two bags of coffee</Text>
</Column>
```

## Space children with gap

Set `gap` on the parent instead of margins on each child. There's no extra space after the last one, and moving a child never breaks the spacing.

## Push things apart

`justify` works along the direction and `align` across it. A toolbar is a `Row` with both:

```tsx
<Row as="header" justify="between" align="center" paddingX="lg" paddingY="md">
  <Text variant="titleMd">Orders</Text>
  <Text color="secondary">12 open</Text>
</Row>
```

## Wrap onto new lines

`wrap` moves children to the next line when they run out of space. `gap` also applies between the lines.

```tsx
<Row wrap gap="sm">
  <Box bg="neutralSubtle" radius="full" paddingX="md" paddingY="xs"><Text variant="labelMd">Fruity</Text></Box>
  <Box bg="neutralSubtle" radius="full" paddingX="md" paddingY="xs"><Text variant="labelMd">Floral</Text></Box>
  <Box bg="neutralSubtle" radius="full" paddingX="md" paddingY="xs"><Text variant="labelMd">Washed</Text></Box>
</Row>
```

## Fill the space that's left

`grow` makes a child take the free space. `shrink={false}` stops one from being squeezed:

```tsx
<Row gap="md" align="center">
  <Box width="iconLg" height="iconLg" bg="brandWeak" shrink={false} />
  <Column grow>
    <Text variant="labelLg">Delivery</Text>
    <Text color="secondary">Arrives tomorrow</Text>
  </Column>
  <Text>€3.50</Text>
</Row>
```

## Change direction

Use `Flex` when the direction depends on something:

```tsx
import type { ReactNode } from "react";
import { Flex } from "@acme/design-system/components";

export function Actions({ stacked, children }: { stacked: boolean; children: ReactNode }) {
  return <Flex direction={stacked ? "column" : "row"} gap="sm">{children}</Flex>;
}
```

## Keep lists as lists

On the web, `as` keeps the markup meaningful:

```tsx
<Column as="ul" gap="sm" padding="none" margin="none">
  <Row as="li" gap="sm"><Text>Whole beans</Text></Row>
  <Row as="li" gap="sm"><Text>Ground for filter</Text></Row>
</Column>
```

`padding="none"` and `margin="none"` remove the browser's list indent and margins. A `Row` as the `li` shows no bullet.

## Good to know

- **`Flex` is a row by default,** on both platforms. Plain React Native views default to a column.
- **`Row` and `Column` have no `direction`.** Use `reverse` to flip them.
- **Reversing only changes what you see.** Keyboard and screen reader order still follow the code, so don't use it to reorder content.
- **`Column` stretches its children** to its full width. Set `align="start"` to keep them at their own width.

## On React Native

The props are the same, minus `as`, `states` and `inline`. Children don't shrink by default on React Native, so long text in a `Row` can run off the screen. Unlike on the web, there's no prop to turn shrinking on.
