---
title: TextInput
order: 5
tagline: A text field on your tokens, placeholder included.
description: Build text fields and text areas from tokens, with placeholder colour, focus, error and disabled styles, and no CSS.
props: [textInput, surface, size, spacing, position]
---

## When to use it

Use `TextInput` wherever people type. It takes everything [`Box`](/components/box/) does, plus a font, a text colour and a placeholder colour.

```tsx
<TextInput
  type="email"
  name="email"
  aria-label="Email"
  placeholder="you@example.com"
  height="controlMd"
  paddingX="md"
  bg="raised"
  borderColor="neutralStrong"
  radius="sm"
  transition="fast"
  states={{
    focusVisible: { borderColor: "brand", ring: true },
    disabled: { bg: "disabled", borderColor: "disabled", color: "disabled" },
  }}
/>
```

It has no look of its own: the browser's border, padding and background are removed, and your props add yours. Style it once in a component of your design system, then use that one everywhere.

## Build your own field

This input shows an error, and works with a form library through its `ref`. It fits the `Field` from [Patterns](/components/patterns/#form-field):

```tsx
import { forwardRef } from "react";
import { TextInput, type TextInputProps } from "@acme/design-system/components";

interface InputProps extends Pick<TextInputProps, "id" | "name" | "type" | "value" | "defaultValue" | "onChange" | "onBlur" | "placeholder" | "disabled"> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ invalid = false, ...props }, ref) {
  return (
    <TextInput
      {...props}
      ref={ref}
      aria-invalid={invalid}
      height="controlMd"
      paddingX="md"
      width="full"
      bg="raised"
      radius="sm"
      borderColor={invalid ? "error" : "neutralStrong"}
      states={{ focusVisible: { ring: true }, disabled: { bg: "disabled", color: "disabled" } }}
    />
  );
});
```

## More than one line

On the web, `as="textarea"` brings the attributes of a text area:

```tsx
<TextInput as="textarea" rows={4} aria-label="Notes" padding="md" borderColor="neutralStrong" radius="sm" />
```

## Good to know

- **It needs [`states.css`](/components/#set-up)** for the placeholder colour, the states and `animation`.
- **A placeholder isn't a label.** It disappears as people type, so always give the field a label.
- **Set a border or a background.** Without either, nobody can see the field.
- **Check the placeholder's contrast** when you change `placeholderColor` or `bg`.
- **Its size, spacing and `variant` can change** with [the screen](/components/flex/#change-with-the-screen) or [a container](/components/flex/#change-with-the-container), on the web. It can't be a container itself.
- **`focusVisible` also applies after a click.** Browsers treat a text field that way.

## On React Native

`TextInput` renders React Native's own. It has no `as`, `states`, `transition`, `animation`, `hide` or responsive values: set `multiline` for more lines, and choose the border from your own state.

```tsx native
import { useState } from "react";
import { TextInput } from "@acme/design-system/components";

export function SearchInput({ value, onChangeText }: { value: string; onChangeText: (text: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      accessibilityLabel="Search"
      placeholder="Search"
      value={value}
      onChangeText={onChangeText}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      height="controlMd"
      paddingX="md"
      bg="raised"
      radius="sm"
      borderColor={focused ? "brand" : "neutralStrong"}
    />
  );
}
```
