---
title: Styling with tokens
order: 7
tagline: Your own elements, still on your tokens.
description: Style what the primitives can't with cssVar and useTheme, on the web and React Native, without writing CSS.
---

You don't write CSS for your product: no stylesheets, no class names. The primitives' props cover position, transitions, animations, states, breakpoints, containers and text inputs. This page is for the few things left, such as a grid or a chart, and shows how to keep those on your tokens too.

## Pick the right tool

| You're styling | Use |
|---|---|
| A surface, layout or text, with its [states](/components/box/#states), [position](/components/box/#position), [breakpoints](/components/flex/#change-with-the-screen) and [container widths](/components/flex/#change-with-the-container) | [The primitives](/components/) |
| An entrance, a spinner or a loading placeholder | [`animation`](/components/box/#animate) on a primitive |
| The page behind a dialog | [`backdrop`](/components/box/#dialogs) on a `Box` |
| A text field | [`TextInput`](/components/text-input/) |
| A CSS property with no prop, on the web | An inline style with `cssVar()`, on your own element |
| Something drawn by JavaScript on the web, such as a chart | `useTheme()` |
| React Native's own elements, such as a list | `useTheme()` |

`tokens.css` and `states.css` are the only stylesheets. The skills generate both, and you only [load them](/components/#set-up).

## Find the token you need

Every token has a path. The same path works in both places:

| | Example |
|---|---|
| Path | `bg.neutral.default` |
| `cssVar` | `cssVar("bg.neutral.default")` |
| `useTheme()` | `semantic.bg.neutral.default` |

The theme has three parts:

- **`semantic`** is named by job: `bg`, `text`, `border`, `elevation`, `textVariant`. Use it for every colour, shadow and text style.
- **`component`** is named by component: `card`, `button`, `textField`. Use it when you're building that component.
- **`primitive`** holds the scales: `space`, `size`, `radius`, `duration`, `zIndex`. Use it for everything else.

`primitive` also has the raw colours. Leave those alone: they don't change in dark mode.

## On the web

### A sticky header

This needs no styling of your own. Position, layer and transition are props:

```tsx
import { Row, Text } from "@acme/design-system/components";

export function AppHeader({ scrolled }: { scrolled: boolean }) {
  return (
    <Row
      as="header"
      position="sticky"
      top="none"
      zIndex="sticky"
      justify="between"
      align="center"
      paddingX="lg"
      paddingY="md"
      bg="neutral"
      borderSide="bottom"
      borderWidth="hairline"
      elevation={scrolled ? "raised" : undefined}
      transition="fast"
    >
      <Text variant="titleMd">Orders</Text>
      <Text color="secondary">12 open</Text>
    </Row>
  );
}
```

### A component with its own tokens

The [card in Patterns](/components/patterns/#card) is a `Column`, which is all most cards need. But props take only primitive and semantic tokens, not component ones like `card.radius`. When you want a component to follow its own tokens, give your own element an inline style. Change `card.radius` later and every card follows:

```tsx
import type { ReactNode } from "react";
import { cssVar } from "@acme/design-system/theme";

export function Card({ children }: { children: ReactNode }) {
  return (
    <article
      style={{
        display: "grid",
        gap: cssVar("card.gap"),
        padding: `${cssVar("card.paddingY")} ${cssVar("card.paddingX")}`,
        borderRadius: cssVar("card.radius"),
        boxShadow: cssVar("card.elevation"),
        background: cssVar("bg.raised.default"),
      }}
    >
      {children}
    </article>
  );
}
```

### A grid

A grid has no props. `cssVar` turns a token's path into a value for an inline style:

```tsx
import type { ReactNode } from "react";
import { cssVar } from "@acme/design-system/theme";

export function Columns({ count, children }: { count: number; children: ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${count}, 1fr)`, gap: cssVar("space.lg") }}>
      {children}
    </div>
  );
}
```

### A chart or a canvas

A canvas can't read `var()`. `useTheme()` gives you the value itself, and renders again when the mode changes:

```tsx
import { useEffect, useRef } from "react";
import { useTheme } from "@acme/design-system/theme";

export function Meter({ value }: { value: number }) {
  const { semantic } = useTheme();
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = semantic.bg.neutral.strong;
  const fill = semantic.bg.brand.strong;

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.fillStyle = track;
    context.fillRect(0, 0, 200, 8);
    context.fillStyle = fill;
    context.fillRect(0, 0, 200 * value, 8);
  }, [value, track, fill]);

  return <canvas ref={canvas} width={200} height={8} role="img" aria-label={`${Math.round(value * 100)}% full`} />;
}
```

## On React Native

There's no CSS, so `useTheme()` is the way to every token. Values come typed for the job: colours are strings and spacing is numbers, so they go straight into a style.

### Scroll views and lists

Padding belongs on the content, not the scroll view, so items scroll to the edge of the screen:

```tsx native
import { FlatList } from "react-native";
import { Text } from "@acme/design-system/components";
import { useTheme } from "@acme/design-system/theme";

export function Beans({ names }: { names: string[] }) {
  const { primitive, semantic } = useTheme();
  return (
    <FlatList
      data={names}
      keyExtractor={(name) => name}
      renderItem={({ item }) => <Text>{item}</Text>}
      style={{ backgroundColor: semantic.bg.neutral.default }}
      contentContainerStyle={{ padding: primitive.space.lg, gap: primitive.space.md }}
    />
  );
}
```

### A badge in the corner

`position` and its offsets take space tokens. Put a `-` in front to go past the edge:

```tsx native
import type { ReactNode } from "react";
import { Box, Text } from "@acme/design-system/components";

export function WithBadge({ count, children }: { count: number; children: ReactNode }) {
  return (
    <Box>
      {children}
      <Box position="absolute" top="-xs" right="-xs" bg="errorStrong" radius="full" paddingX="xs">
        <Text variant="labelSm" color="onStatus">{count}</Text>
      </Box>
    </Box>
  );
}
```

### Shadows

An elevation token holds a version for each platform. Spread the native one, which covers iOS and Android:

```tsx native
import type { ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "@acme/design-system/theme";

export function Sheet({ children }: { children: ReactNode }) {
  const { semantic } = useTheme();
  return (
    <View style={{ backgroundColor: semantic.bg.raised.default, ...semantic.elevation.modal.native }}>
      {children}
    </View>
  );
}
```

## Light, dark and system

The theme follows the system until someone chooses. `useThemeMode()` gives you their choice, the mode in use, and a way to change it:

```tsx
import { Box, Row, Text } from "@acme/design-system/components";
import { useThemeMode } from "@acme/design-system/theme";

const OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export function ThemeSwitcher() {
  const { preference, setPreference } = useThemeMode();
  return (
    <Row role="group" aria-label="Theme" gap="xs">
      {OPTIONS.map(({ value, label }) => (
        <Box
          key={value}
          as="button"
          type="button"
          aria-pressed={preference === value}
          onClick={() => setPreference(value)}
          paddingX="md"
          paddingY="xs"
          radius="sm"
          bg="neutral"
          borderColor="neutral"
          states={{ selected: { bg: "brandWeak", borderColor: "brand" }, focusVisible: { ring: true } }}
        >
          <Text variant="labelMd">{label}</Text>
        </Box>
      ))}
    </Row>
  );
}
```

`aria-pressed` tells screen readers which one is chosen, and turns on the `selected` state.

`preference` can be `system`. `mode` is always `light` or `dark`, whichever is showing.

The hooks need a `ThemeProvider` around your app. [Overview](/components/#set-up) shows it for React Native. On the web, it looks like this:

```tsx
import type { ReactNode } from "react";
import { createWebThemeController, ThemeProvider } from "@acme/design-system/theme";

const controller = createWebThemeController();

export function App({ children }: { children: ReactNode }) {
  return <ThemeProvider controller={controller}>{children}</ThemeProvider>;
}
```

- **On the web,** the choice is remembered. Put the script `themeScript()` returns in an inline `<script>` in the `<head>`, before your stylesheets, or people who chose a mode may see a flash of the other one.
- **On React Native,** the choice is forgotten when the app closes, unless you pass `storage` to `createNativeThemeController`.

## Good to know

- **Don't write media or container queries.** Give a prop [a value per breakpoint](/components/flex/#change-with-the-screen) or [per container width](/components/flex/#change-with-the-container) instead. When a different component should render, pass `primitive.breakpoint` to `matchMedia`.
- **Entrances and spinners are [a prop](/components/box/#animate).** For exits, springs and gestures, use an animation library on your own element, and take its timing from `primitive.duration` and `primitive.easing`.
- **Raw colours have no CSS variable.** That's on purpose: use `bg`, `text`, `border` and the other semantic groups.
- **A wrong name fails silently in `cssVar()`.** It doesn't check that the token exists. `useTheme()` does, in TypeScript.
- **On the web, `elevation` from `useTheme()` has two versions.** Use `.web`, or `cssVar("elevation.raised")`.
- **One mode covers the whole page on the web.** A second `ThemeProvider` further down doesn't change the CSS variables inside it.
- **When rendering on a server, prefer the primitives and `cssVar()`.** The server can't know the visitor's mode, so `useTheme()` may start with the wrong colours.
