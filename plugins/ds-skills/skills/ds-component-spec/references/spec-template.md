# Component Spec template

Every Component Spec has this shape: the title, the frontmatter table, then the nine sections below, numbered and in this order. Each section's guidance is in a `>` note. Drop the notes from the spec you write. A section that truly does not apply says `N/A: <reason>` in one line; it is never left out.

## Writing it

- **Two readers:** an agent that will build the component from this file alone, and a person who wants to know what it is for. Write so both get there without asking.
- **Short.** Fragments are fine ("Defaults to `md`."). One idea per bullet. Tables over prose wherever things line up.
- **Friendly and instructive:** say why, not just what ("Keep labels to two words, so they fit at `sm`."). Address the reader as "you". No marketing, no filler.
- **Concrete:** real prop names, real token paths, real keys. A placeholder is a bug, except `<TBD>` for Author and Reviewers.
- **Under 700 lines.** Most specs land between 150 and 350.

## Port mode

A spec ported from a legacy component has four more parts, marked _port mode only_ below: a `Ported from` row, a line in the Abstract, a migration table in the API, and a Legacy value column in the Design tokens table. Its first changelog row reads `Ported from <source path>.` A spec written without port mode leaves all of them out.

---

~~~markdown
# `<Name>`

| Field | Value |
| --- | --- |
| **Spec version** | 0.1.0 |
| **Status** | Draft |
| **Author** | <TBD> |
| **Reviewers** | <TBD> |
| **Last updated** | <YYYY-MM-DD, from the system clock> |
| **Target Platform** | web | react-native |
| **Category** | <Category> |
| **Code Language** | typescript | javascript |
| **Ported from** | <source path> (port mode only) |

## 1. Abstract

> Two or three sentences: what it is, the problem it solves, and when to reach for it. Then the bullets.

- **Goal:** <the user's goal, sharpened>
- **Where it sits:** <Category>; <primitive it builds on, or the components it composes>
- **Use it for:** <the main jobs>
- **Not for:** <non-goals, each naming the component to use instead when there is one>
- **Ported from:** <source path>. Keeps <its purpose and layout>; changes <the headline differences>. (port mode only)

## 2. Anatomy

> The smallest JSX that shows every part, then a table naming each part exactly as it appears in code. Parts are sub-components, slots or elements.

```jsx
<Name>
  <NamePart />
</Name>
```

| Part | Element | What it does |
| --- | --- | --- |
| Root | `button` / `Pressable` | … |

## 3. API

> The contract the builder implements. Prop names follow the project's existing components and the primitives (`variant`, `size`, `isDisabled`, `onPress`/`onClick`). Prefer one `variant` over several booleans.
> **Kind** is `token` for a prop whose values are token keys (name the token group: `token: button.height`), or `open` for any other input (text, callbacks, children, numbers). A token prop's type is the union of the group's keys.

### Props

| Prop | Type | Kind | Required | Default | Notes |
| --- | --- | --- | --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | token: `button.height` | no | `"md"` | |
| `children` | `ReactNode` | open | yes | — | |

### Variants

| Variant | When to use |
| --- | --- |

### Slots and sub-components

> Each exported on its own (`<CardHeader />`), never as a property of the root (`<Card.Header />`). Give each a one-line prop list. `N/A` when there are none.

### Controlled and uncontrolled

> Which is supported. When both are: `value` wins over `defaultValue`, and switching between them at runtime is not supported.

### Refs and other props

- Forwards `ref` to: <root element>.
- Passes other props to: <root element>.
- Owns, so callers cannot override: <role and `aria-*` it sets>.

### Migrating from the legacy component

> Port mode only. One row per legacy prop, variant or behaviour that changes, plus every accessibility fix. Callers are moved over from this table, so leave nothing out.

| Legacy | New | Change |
| --- | --- | --- |
| `disabled` | `isDisabled` | Renamed. Keeps focus, sets `aria-disabled`. |
| `variant="danger"` | — | Removed: see New token candidates. |

## 4. Accessibility

> Every role, state and pattern comes from references/aria-patterns.md. Link the APG page.

- **Pattern:** [<Pattern>](<APG URL>)
- **Role:** <web role or native element>; **React Native:** <`role`, or "No React Native role: …">
- **Name:** <where the accessible name comes from; which prop is required when there is no visible text>
- **States:** <aria-* or RN states, and the prop driving each>

| Key | Does |
| --- | --- |
| `Tab` | … |

- **Focus:** <where it enters, any trap, where it returns>
- **Screen readers announce:** <name, role, state>
- **Reduced motion:** <what changes>
- **Touch target:** <the minimum for the Form Factors, and the token that provides it>

## 5. More examples

> Each example compiles against the API above. Cover: the common case, composition with other components, and the edge cases (empty, long content and overflow, loading, disabled, error, right-to-left).

### <Example name>

```jsx
```

## 6. Design tokens

> Every token is copied from the `list-tokens.mjs` output. In port mode, tokens are chosen by the role the legacy value played, and a Legacy value column comes after Tier. Component tokens first, then semantic tokens; primitives only for non-colour scales (space, size, radius, borderWidth, duration, easing, zIndex), never for colour.

| Part / state | Property | Token | Tier |
| --- | --- | --- | --- |
| Root | background | `bg.brand.strong` | semantic |

### New token candidates

> Each one a need no existing token meets. `None.` when there are none.

| Proposed token | For | Nearest existing token | Why it is not enough |
| --- | --- | --- | --- |

## 7. Quick FAQ

> Three to six questions a builder or a product designer will actually ask, each answered in one or two lines. Lead with the one that settles the most likely mistake.

**<Question>?**
<Answer.>

## 8. Do's and Don'ts

> Paired where possible. Don'ts include the temptations: features callers might assume are built in, and variants deliberately left out.

| Do | Don't |
| --- | --- |
| … | … |

## 9. Changelog

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 0.1.0 | <YYYY-MM-DD> | <TBD> | First draft. |
~~~
