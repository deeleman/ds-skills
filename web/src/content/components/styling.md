---
title: Styling with tokens
order: 6
tagline: Your own elements, still on your tokens.
description: Use CSS variables, cssVar and useTheme to style what the primitives can't, on the web and React Native.
---

The primitives cover most layouts. For the rest, such as a sticky header, a text input or a list, you style your own element. This page shows how to do that with values from your tokens, so it still follows your theme and dark mode.

## Pick the right tool

| You're styling | Use |
|---|---|
| Anything the primitives' props cover, including [hover and other states](/components/box/#states) | [The primitives](/components/) |
| Your own element on the web | CSS variables from `tokens.css` |
| An inline style on the web | `cssVar()` |
| Your own element on React Native | `useTheme()` |
| Something drawn by JavaScript on the web, such as a chart | `useTheme()` |

For your own elements on the web, reach for CSS variables first. They switch between light and dark without a re-render, and work without a provider.

## Find the token you need

Every token has a path. The same path works in all three places:

| | Example |
|---|---|
| Path | `bg.neutral.default` |
| CSS variable | `var(--bg-neutral-default)` |
| `cssVar` | `cssVar("bg.neutral.default")` |
| `useTheme()` | `semantic.bg.neutral.default` |

In CSS, dots become dashes, and so do capitals: `zIndex.sticky` is `var(--z-index-sticky)`.

The theme has three parts:

- **`semantic`** is named by job: `bg`, `text`, `border`, `elevation`, `textVariant`. Use it for every colour, shadow and text style.
- **`component`** is named by component: `card`, `button`, `textField`. Use it when you're building that component.
- **`primitive`** holds the scales: `space`, `size`, `radius`, `duration`, `zIndex`. Use it for everything else.

`primitive` also has the raw colours. Leave those alone: they don't change in dark mode.

## On the web

### A sticky header

Position, layering and motion have no props, but they do have tokens:

```css
.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-index-sticky);
  padding: var(--space-md) var(--space-lg);
  background: var(--bg-neutral-default);
  border-bottom: var(--border-width-hairline) solid var(--border-neutral-default);
  transition: box-shadow var(--duration-fast) var(--easing-standard);
}

.app-header[data-scrolled] {
  box-shadow: var(--elevation-raised);
}
```

Use the primitives inside it as usual:

```tsx
<header className="app-header">
  <Row justify="between" align="center">
    <Text variant="titleMd">Orders</Text>
    <Text color="secondary">12 open</Text>
  </Row>
</header>
```

### A text input

An input doesn't inherit the page's font, and `Box` has no font props. Each Text Variant comes with a variable for every part:

```css
.text-input {
  height: var(--size-control-md);
  padding: 0 var(--space-md);
  color: var(--text-primary);
  background: var(--bg-raised-default);
  border: var(--border-width-thin) solid var(--border-neutral-strong);
  border-radius: var(--radius-sm);
  font-family: var(--text-variant-body-md-font-family);
  font-size: var(--text-variant-body-md-font-size);
  font-weight: var(--text-variant-body-md-font-weight);
  line-height: var(--text-variant-body-md-line-height);
}

.text-input::placeholder {
  color: var(--text-tertiary);
}

.text-input:focus-visible {
  outline: var(--border-width-thick) solid var(--interaction-focus-ring);
  outline-offset: 2px;
}
```

It fits the `Field` from [Patterns](/components/patterns/#form-field).

### A component with its own tokens

The [card in Patterns](/components/patterns/#card) is a `Column`, which is all most cards need. But props take only primitive and semantic tokens, not component ones like `card.radius`. When you want a component to follow its own tokens, style your own element with them. Change `card.radius` later and every card follows:

```css
.card {
  display: grid;
  gap: var(--card-gap);
  padding: var(--card-padding-y) var(--card-padding-x);
  border-radius: var(--card-radius);
  box-shadow: var(--card-elevation);
  background: var(--bg-raised-default);
}
```

### An inline style

`cssVar` turns a path into a `var()`. Use it when part of the style comes from React, such as the number of columns here:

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

Keep the layout that never changes in `StyleSheet.create`, and add theme values beside it:

```tsx native
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@acme/design-system/components";
import { useTheme } from "@acme/design-system/theme";

export function WithBadge({ count, children }: { count: number; children: ReactNode }) {
  const { primitive, semantic } = useTheme();
  return (
    <View>
      {children}
      <View
        style={[
          styles.badge,
          {
            backgroundColor: semantic.bg.error.strong,
            borderRadius: primitive.radius.full,
            paddingHorizontal: primitive.space.xs,
          },
        ]}
      >
        <Text variant="labelSm" color="onStatus">{count}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { position: "absolute", top: -4, right: -4 },
});
```

### A text input

React Native takes a single font name, while a token can hold a list. Use the first:

```tsx native
import { TextInput } from "react-native";
import { useTheme } from "@acme/design-system/theme";

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchInput({ value, onChangeText }: SearchInputProps) {
  const { primitive, semantic } = useTheme();
  const { fontFamily, fontSize } = semantic.textVariant.body.md;
  return (
    <TextInput
      accessibilityLabel="Search"
      placeholder="Search"
      placeholderTextColor={semantic.text.tertiary}
      value={value}
      onChangeText={onChangeText}
      style={{
        height: primitive.size.control.md,
        paddingHorizontal: primitive.space.md,
        color: semantic.text.primary,
        backgroundColor: semantic.bg.raised.default,
        borderColor: semantic.border.neutral.strong,
        borderWidth: primitive.borderWidth.thin,
        borderRadius: primitive.radius.sm,
        fontFamily: [fontFamily].flat()[0],
        fontSize,
      }}
    />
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

- **CSS variables don't work in media queries.** `@media (min-width: var(--breakpoint-desktop))` never matches. Write the number from your `breakpoint` tokens there. In JavaScript, pass `primitive.breakpoint` to `matchMedia`.
- **Raw colours have no CSS variable.** That's on purpose: use `bg`, `text`, `border` and the other semantic groups.
- **A wrong name fails silently in CSS.** Neither `var()` nor `cssVar()` checks that the token exists. `useTheme()` does, in TypeScript.
- **On the web, `elevation` from `useTheme()` has two versions.** Use `.web`, or `var(--elevation-raised)`.
- **One mode covers the whole page on the web.** A second `ThemeProvider` further down doesn't change the CSS variables inside it.
- **When rendering on a server, prefer CSS variables.** The server can't know the visitor's mode, so `useTheme()` may start with the wrong colours.
