# `Button`

| Field | Value |
| --- | --- |
| **Spec version** | 0.1.0 |
| **Status** | Draft |
| **Author** | <TBD> |
| **Reviewers** | <TBD> |
| **Last updated** | 2026-12-12 |
| **Target Platform** | web |
| **Category** | Actions |
| **Code Language** | typescript |

## 1. Abstract

The button people press to do something right now: save, send, add to basket. It gives every action in the product the same size, shape and states, so a screen's main action is always easy to spot.

- **Goal:** one predictable, accessible way to trigger an action.
- **Where it sits:** Actions; built on the `Box` and `Text` primitives.
- **Use it for:** submitting forms, confirming dialogs, starting a task.
- **Not for:** going to another page (use `Link`), icon-only actions (use `IconButton`), on/off settings (use `Switch`).

## 2. Anatomy

```jsx
<Button variant="primary" iconStart={<PlusIcon />}>
  Add to basket
</Button>
```

| Part | Element | What it does |
| --- | --- | --- |
| Root | `button` (`Box as="button"`) | Takes the press, holds the surface, border and focus ring. Its pressed, disabled and focus styles go in the `states` prop. |
| Icon start | slot | Optional icon before the label. Decorative: hidden from screen readers. |
| Label | `Text` | The action, in a verb. Always present. |
| Spinner | slot | Replaces the start icon while `isLoading`. |

## 3. API

### Props

| Prop | Type | Kind | Required | Default | Notes |
| --- | --- | --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost"` | open | no | `"primary"` | A fixed set, not token keys: each variant picks its colours in §6. |
| `size` | `"sm" \| "md" \| "lg"` | token: `button.height` | no | `"md"` | Also picks `button.paddingX` and `button.text` at the same key. |
| `children` | `string` | open | yes | — | The label. Text only, so it always has an accessible name. |
| `iconStart` | `ReactElement` | open | no | — | Sized to `size.icon.sm`. |
| `isDisabled` | `boolean` | open | no | `false` | Sets `aria-disabled`, keeps focus. |
| `isLoading` | `boolean` | open | no | `false` | Shows the spinner, blocks presses, keeps the width. |
| `type` | `"button" \| "submit" \| "reset"` | open | no | `"button"` | Never defaults to `submit`. |
| `onClick` | `(event: MouseEvent) => void` | open | no | — | Not called while disabled or loading. |

### Variants

| Variant | When to use |
| --- | --- |
| `primary` | The one main action on a screen or dialog. |
| `secondary` | Actions beside the primary one: Cancel, Back. |
| `ghost` | Low-emphasis actions in toolbars and dense lists. |

### Slots and sub-components

N/A: icons go in through `iconStart`; there are no sub-components.

### Controlled and uncontrolled

N/A: a button holds no value.

### Refs and other props

- Forwards `ref` to: the root `button`.
- Passes other props to: the root `button`.
- Owns, so callers cannot override: `aria-disabled`, `aria-busy`.

## 4. Accessibility

- **Pattern:** [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- **Role:** native `<button>`; no `role` attribute needed.
- **Name:** the label text.
- **States:** `aria-disabled="true"` from `isDisabled`; `aria-busy="true"` from `isLoading`.

| Key | Does |
| --- | --- |
| `Tab` / `Shift+Tab` | Moves focus to and from the button, even when disabled. |
| `Enter` / `Space` | Presses it. |

- **Focus:** a visible ring on `:focus-visible` only, never on mouse press.
- **Screen readers announce:** "Add to basket, button", plus "dimmed" or "busy" when set.
- **Reduced motion:** the spinner pulses instead of spinning; the pressed colour change stays.
- **Touch target:** at least `size.touchTarget`, even at `sm`: pad the hit area, not the visible surface.

## 5. More examples

### A dialog's actions

```jsx
<Row gap="sm" justify="end">
  <Button variant="secondary" onClick={close}>Cancel</Button>
  <Button type="submit">Save changes</Button>
</Row>
```

### Loading

```jsx
<Button isLoading onClick={pay}>Pay £12.40</Button>
```

The label stays, so the width does not jump and screen readers still know what is busy.

### Long labels

```jsx
<Button size="sm">Add everything from this week's order</Button>
```

The label wraps to two lines at most, then truncates. Better: shorten it to "Reorder".

## 6. Design tokens

| Part / state | Property | Token | Tier |
| --- | --- | --- | --- |
| Root | height | `button.height.<size>` | component |
| Root | padding inline | `button.paddingX.<size>` | component |
| Root | gap | `button.gap` | component |
| Root | radius | `button.radius` | component |
| Root | border width | `button.borderWidth` | component |
| Root | transition | `button.duration`, `button.easing` | component |
| Label | text | `button.text.<size>` | component |
| Primary | background, pressed | `bg.brand.strong`, `bg.brand.pressed` | semantic |
| Primary | text | `text.onBrand` | semantic |
| Secondary | background, pressed | `bg.neutral.subtle`, `bg.neutral.pressed` | semantic |
| Secondary | border, text | `border.neutral.default`, `text.primary` | semantic |
| Ghost | pressed background, text | `bg.neutral.pressed`, `text.primary` | semantic |
| Disabled | background, border, text | `bg.disabled`, `border.disabled`, `text.disabled` | semantic |
| Focus | ring | `interaction.focusRing`, width `borderWidth.thick` | semantic, primitive |
| Icon | size | `size.icon.sm` | primitive |
| Hit area | minimum | `size.touchTarget` | primitive |

### New token candidates

| Proposed token | For | Nearest existing token | Why it is not enough |
| --- | --- | --- | --- |
| `button.focusRingWidth` | Focus ring width | `borderWidth.thick` | Lets the ring change without changing every thick border. |

## 7. Quick FAQ

**Why is a disabled button still focusable?**
So keyboard and screen reader users can find it and learn it is unavailable. `aria-disabled` keeps it in the tab order; `disabled` would hide it.

**Can I put a link inside, or make it navigate?**
No. Navigation is `Link`'s job, styled the same way if needed. Buttons act; links go.

**Where does the hover colour come from?**
There is none on purpose: the pressed tokens cover touch and mouse alike.

**Two primary buttons on one screen?**
Avoid it. If both matter equally, one is probably `secondary`.

## 8. Do's and Don'ts

| Do | Don't |
| --- | --- |
| Start labels with a verb: "Save changes". | Use vague labels: "OK", "Submit", "Click here". |
| Keep one `primary` per screen or dialog. | Stack several primaries to make everything look important. |
| Use `isLoading` while the action runs. | Disable the button and leave people guessing. |
| Use `IconButton` for icon-only actions. | Pass an empty label with only an icon. |
| Keep the label on one line at `md`. | Add a `fullWidth` prop here; wrap it in a `Column` instead. |

## 9. Changelog

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 0.1.0 | 2026-12-12 | <TBD> | First draft. |
