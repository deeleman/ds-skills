---
title: Patterns
order: 5
tagline: From five primitives to your own components.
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

The card is the `Column` itself. There's no extra `Box` for the background:

```tsx
<Column as="article" bg="raised" radius="md" elevation="raised" padding="lg" gap="sm">
  <Text as="h3" variant="titleSm">Ethiopia Guji</Text>
  <Text as="p" color="secondary">Peach, jasmine and a honey finish.</Text>
  <Text variant="labelLg">€14</Text>
</Column>
```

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

A small gap ties the label, control and message together. The control comes in as `children`, so the field works with any input:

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
  primary: { bg: "brandStrong", border: "brand", text: "onBrand", hover: "brandPressed" },
  quiet: { bg: "neutral", border: "neutralStrong", text: "primary", hover: "neutralSubtle" },
} as const;

interface ButtonProps extends Omit<ComponentProps<"button">, "children" | "color" | "style" | "className"> {
  label: string;
  tone?: keyof typeof TONES;
}

export function Button({ label, tone = "primary", type = "button", disabled, ...props }: ButtonProps) {
  const { bg, border, text, hover } = TONES[tone];
  return (
    <Row
      as="button"
      {...props}
      type={type}
      disabled={disabled}
      align="center"
      justify="center"
      height="controlMd"
      paddingX="lg"
      radius="sm"
      bg={bg}
      borderColor={border}
      states={{
        hover: { bg: hover },
        focusVisible: { ring: true },
        disabled: { bg: "disabled", borderColor: "disabled" },
      }}
    >
      <Text variant="labelLg" color={disabled ? "disabled" : text}>{label}</Text>
    </Row>
  );
}
```

- **Expose choices, not tokens.** Callers pick `tone="quiet"`, never a `bg`. You can restyle every button from one file.
- **Leave out `style` and `className`,** as the primitives do.
- **Let the element do its job.** A real `button` brings keyboard support, `disabled` and form behaviour with it.

To agree on the API before writing code, plan the component with `/ds-component-spec`.

## When the props fall short

Some CSS has no prop: `position`, a grid, a transition, an input's font. Write a component that renders its own element, take every value from your tokens with `cssVar`, and use the primitives inside or around it.

A responsive grid:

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

`cssVar` takes the token's full path, such as `space.lg`, and doesn't check it. In a stylesheet, use the variable itself: `var(--space-lg)`.

Libraries that place or animate an element, such as Floating UI, Framer Motion or Radix with `asChild`, often do it through `style` or `className`. The primitives drop both, so give the library its own element and put the primitives inside:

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

For inputs, sticky headers, lists and React Native, see [Styling with tokens](/components/styling/).

## Do and don't

| Do | Don't |
|---|---|
| Space children with the parent's `gap` | Put a margin on each child |
| Make the `Column` the card | Wrap a `Column` in a `Box` only for a background |
| Pick the heading level with `as` and the look with `variant` | Choose `h3` because it's the right size |
| Add a missing value as a token | Copy the value into a component |
| Wrap repeated combinations in a component | Repeat the same six props across screens |
