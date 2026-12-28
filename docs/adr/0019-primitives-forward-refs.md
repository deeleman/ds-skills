---
status: accepted
---

# The primitives forward refs with `forwardRef`

The primitives never mentioned `ref`. On React 19 it arrived with the other props and worked. On React 18, which the scaffolded package supports, React keeps `ref` out of the props of a function component: the types accepted it on the web, and it stayed `null`, with only a console warning. On React Native the types rejected it.

Every primitive is now wrapped in `forwardRef`, which works on both versions. On the web, `ref` has the type of the element `as` names; on React Native, that of `View`, `Text` or `TextInput`.

## Consequences

- `forwardRef` drops a component's generics, so each web component is cast back to its generic signature. The type tests cover refs with and without `as`.
- React 19 deprecates `forwardRef`. When the package stops supporting React 18, the wrappers and casts can go, with no change for callers.

## Considered Options

- **Require React 19 and take `ref` as a prop.** Rejected for now: simpler code, but it drops React 18 and React Native 0.76 and 0.77.
