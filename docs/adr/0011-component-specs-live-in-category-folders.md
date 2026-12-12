---
status: accepted
---

# Component Specs live in per-category folders beside the primitives

After the Foundations, teams build their own components on the `/ds-components` primitives and the component tokens. Each component needs an agreed contract before anyone builds it. That contract is a **Component Spec**: Markdown, written by `/ds-component-spec`, for an agent to build from and a person to review. The skill writes specs only. Implementation is a separate step, so a spec can be reviewed on its own first.

A spec lives at `<DESIGN_SYSTEM_FOLDER>/src/components/<web|native>/<category>/<Name>/<Name>.spec.md`:

- **Split by platform first.** This matches `/ds-components`, which installs its primitives into `components/web/` and `components/native/`. A web and a React Native component of the same name have different APIs and different accessibility semantics, so each gets its own spec.
- **Then by a fixed Component Category:** `actions`, `forms`, `navigation`, `feedback`, `overlays`, `content-display`, `media`, `layout` or `data-visualization`. The list ships with the skill and is not a context key, so every project files components the same way and no category grows by accident. A component that fits none goes in the closest category.
- **One folder per component.** The spec waits there for the code that implements it.

Category folders sit beside the primitives' flat files (`Box.tsx`, `index.ts`). (Superseded by ADR 0013: the primitives now live in `foundations/` and `layout/`, one folder each, and are never specced.) `/ds-components` touches only the files it generated, and `/ds-component-spec` touches only `.spec.md` files, so the two never write the same path.

Specs cite only tokens that `list-tokens.mjs` finds in the project's token set. A need no token meets is recorded as a New Token Candidate rather than given a made-up name. Roles come from the WAI-ARIA Authoring Practices as listed in the skill's references, mapped to React Native's `role` values where those exist.

## Considered Options

- **Specs in a docs folder outside `src/`.** Rejected: the spec would drift from the code it describes, and a builder would have to look in two places.
- **Categories as a context key a project can extend.** Rejected: categories would mean something different in every project, and the skill's category checks could not rely on them.
- **One spec for both platforms.** Rejected: roles, props (`onPress` and `onClick`) and examples differ, and a shared spec would fill up with exceptions.
