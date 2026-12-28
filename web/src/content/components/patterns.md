---
title: Patterns
order: 6
tagline: From six primitives to your own components.
description: Copy common layouts, build a component on top of the primitives, and handle what their props don't cover.
---

The examples here are for the web. The token props work the same on React Native, without `as` and `states`.

## Page

One `Column` sets the spacing between sections, so no section needs its own margins:

```tsx
<Column as="main" bg="neutral" padding="xl" gap="3xl">
  <Column as="header" gap="xs">
    <Text as="h1" variant="displaySm">Coffee</Text>
    <Text as="p" color="secondary">Roasted every Tuesday.</Text>
  </Column>
  <Column as="section" gap="md">
    <Text as="h2" variant="titleMd">New in</Text>
  </Column>
</Column>
```

## Card

The card is the `Column` itself. There's no extra `Box` for the background. If your token set has `card` tokens you want it to follow, see [A component with its own tokens](/components/styling/#a-component-with-its-own-tokens).

```tsx
<Column as="article" bg="raised" radius="md" elevation="raised" padding="lg" gap="sm">
  <Text as="h3" variant="titleSm">Ethiopia Guji</Text>
  <Text as="p" color="secondary">Peach, jasmine and a honey finish.</Text>
  <Text variant="labelLg">€14</Text>
</Column>
```

## Card that fits its space

The same card can sit in a wide column or a narrow sidebar. `container` on the outside lets the layout inside follow the card's own width, whatever the screen:

```tsx
<Box as="article" container bg="raised" radius="md" elevation="raised">
  <Flex direction={{ base: "column", containerMd: "row" }} align={{ base: "stretch", containerMd: "center" }} gap="md" padding={{ base: "md", containerMd: "xl" }}>
    <Column grow gap="xs">
      <Text as="h3" variant={{ base: "titleSm", containerMd: "titleLg" }}>Ethiopia Guji</Text>
      <Text as="p" color="secondary">Peach, jasmine and a honey finish.</Text>
    </Column>
    <Text variant="labelLg">€14</Text>
  </Flex>
</Box>
```

The outer `Box` holds the surface, and the `Flex` inside does the changing, because a container can't respond to its own width. [Change with the container](/components/flex/#change-with-the-container) has the rules.

## List row

The middle column grows and the outer items keep their size, so prices line up whatever the name:

```tsx
<Row as="li" align="center" gap="md" paddingY="md" borderSide="bottom" borderWidth="hairline">
  <Box width="avatarMd" height="avatarMd" radius="full" bg="brandWeak" shrink={false} />
  <Column grow>
    <Text variant="labelLg">Ethiopia Guji</Text>
    <Text variant="bodySm" color="secondary">250 g, whole bean</Text>
  </Column>
  <Text>€14</Text>
</Row>
```

## Form field

A small gap ties the label, control and message together. The control comes in as `children`, so the field works with any input, such as [this one](/components/text-input/#build-your-own-field):

```tsx
import type { ReactNode } from "react";
import { Column, Text } from "@acme/design-system/components";

interface FieldProps {
  label: string;
  /** The id of the input inside. */
  inputId: string;
  error?: string;
  children: ReactNode;
}

export function Field({ label, inputId, error, children }: FieldProps) {
  return (
    <Column gap="xs">
      <Text as="label" htmlFor={inputId} variant="labelMd">{label}</Text>
      {children}
      {error && <Text id={`${inputId}-error`} variant="bodySm" color="error">{error}</Text>}
    </Column>
  );
}
```

Point the input's `aria-describedby` at the message's `id`, so screen readers announce the error.

## Loading placeholder

Shapes the size of the content pulse until it arrives. Screen readers hear one message instead of the shapes:

```tsx
<Row role="status" aria-label="Loading orders" align="center" gap="md" paddingY="md">
  <Box animation="pulse" width="avatarMd" height="avatarMd" radius="full" bg="neutralStrong" shrink={false} />
  <Box animation="pulse" grow height="iconSm" radius="sm" bg="neutralStrong" />
</Row>
```

For a spinner, see [Animate](/components/box/#animate).

## Empty state

`align` centres the items, and `align` on `Text` centres the lines inside a paragraph. You need both:

```tsx
<Column align="center" gap="sm" padding="4xl">
  <Text as="h2" variant="titleMd">No orders yet</Text>
  <Text as="p" color="secondary" align="center">Orders show up here as soon as a customer checks out.</Text>
</Column>
```

## Build your own component

Your UI kit goes in the design system, next to the primitives. Take a button:

```tsx
import type { ComponentProps } from "react";
import { Row, Text } from "@acme/design-system/components";

const TONES = {
  primary: { bg: "brandStrong", border: "brand", text: "onBrand", hover: { bg: "brandPressed", text: "onBrand" } },
  quiet: { bg: "neutral", border: "neutralStrong", text: "primary", hover: { bg: "neutralSubtle", text: "brand" } },
} as const;

interface ButtonProps extends Omit<ComponentProps<"button">, "children" | "color" | "style" | "className"> {
  label: string;
  tone?: keyof typeof TONES;
}

export function Button({ label, tone = "primary", type = "button", ...props }: ButtonProps) {
  const { bg, border, text, hover } = TONES[tone];
  return (
    <Row
      as="button"
      {...props}
      type={type}
      align="center"
      justify="center"
      height="controlMd"
      paddingX="lg"
      radius="sm"
      bg={bg}
      borderColor={border}
      states={{
        hover: { bg: hover.bg },
        focusVisible: { ring: true },
        disabled: { bg: "disabled", borderColor: "disabled" },
      }}
    >
      <Text variant="labelLg" color={text} states={{ hover: { color: hover.text }, disabled: { color: "disabled" } }}>
        {label}
      </Text>
    </Row>
  );
}
```

- **Expose choices, not tokens.** Callers pick `tone="quiet"`, never a `bg`. You can restyle every button from one file.
- **The label has its own `states`.** Its colour follows the button's hover and disabled states.
- **Match your `button` tokens.** Props don't take component tokens, so use the values yours point to, such as `radius="sm"` for `radius.sm`. To follow them automatically, [style your own element](/components/styling/#a-component-with-its-own-tokens).
- **Leave out `style` and `className`,** as the primitives do.
- **To take a `ref`,** wrap the component in `forwardRef` and pass it on, as the [input](/components/text-input/#build-your-own-field) does. With React 19 only, `ref` is a normal prop and `{...props}` passes it.
- **Let the element do its job.** A real `button` brings keyboard support, `disabled` and form behaviour with it.

To agree on the API before writing code, plan the component with `/ds-component-spec`.

## When the props fall short

Little CSS is left without a prop. A grid is the main one. Write a component that renders its own element with an inline style, take its design values from your tokens with `cssVar`, and use the primitives inside or around it.

This grid fits as many columns as the screen allows, with no media query:

```tsx
import type { ReactNode } from "react";
import { cssVar } from "@acme/design-system/theme";

export function CardGrid({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
        gap: cssVar("space.lg"),
      }}
    >
      {children}
    </div>
  );
}
```

`cssVar` takes the token's full path, such as `space.lg`, and doesn't check it. Don't reach for a stylesheet: states, transitions, animations, breakpoints and container widths are props on the primitives, so put a primitive inside your element when you need one.

Entrances and spinners are [a prop](/components/box/#animate), and need no library. Libraries that place or animate an element, such as Floating UI, Framer Motion or Radix with `asChild`, often do it through `style` or `className`. The primitives drop both, so give the library its own element and put the primitives inside:

```tsx
import type { CSSProperties, ReactNode, Ref } from "react";
import { Column } from "@acme/design-system/components";

interface PopoverPanelProps {
  /** From the positioning library. */
  floatingRef: Ref<HTMLDivElement>;
  floatingStyles: CSSProperties;
  children: ReactNode;
}

export function PopoverPanel({ floatingRef, floatingStyles, children }: PopoverPanelProps) {
  return (
    <div ref={floatingRef} style={floatingStyles}>
      <Column bg="raised" radius="md" elevation="overlay" padding="lg" gap="sm">{children}</Column>
    </div>
  );
}
```

For sticky headers, charts, lists and React Native, see [Styling with tokens](/components/styling/).

## Do and don't

| Do | Don't |
|---|---|
| Space children with the parent's `gap` | Put a margin on each child |
| Make the `Column` the card | Wrap a `Column` in a `Box` only for a background |
| Pick the heading level with `as` and the look with `variant` | Choose `h3` because it's the right size |
| Add a missing value as a token | Copy the value into a component |
| Change a label's colour with `states` on the `Text` | Track hover in React state |
| Give a prop a value per breakpoint or container width | Write a media or container query |
| Use props, or `cssVar` in an inline style | Add a stylesheet or a class name |
| Wrap repeated combinations in a component | Repeat the same six props across screens |
