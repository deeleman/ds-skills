---
status: accepted
---

# A framework-agnostic token Core with Web and React Native adapters, React-only deliverables

The generated Foundations must serve both web products and React Native apps, so the token Core (primitives, scales, the Semantic contract, `createTheme(brand)` and a `themeController` with `getMode` / `setMode('system' | 'light' | 'dark')` / `subscribe`) is plain TypeScript with no framework or platform assumptions. Platform differences live in thin adapters: on the web, CSS custom properties under `:root[data-theme]` so switching modes never re-renders; on React Native, `Appearance` plus elevation emitted as both an iOS shadow and an Android `elevation`. Everything above the Core (`ThemeProvider`, `useTheme`, the primitive and layout components) targets React and React Native only, generated as two separate sets rather than one set through `react-native-web`.

## Considered Options

- **Web only.** Simpler output, but the kit grew out of a React Native design system (EKIBEN) and React Native teams are a primary audience.
- **React, Vue and Svelte components.** Dropped: three component flavours triple the templates to maintain for little demand; the Core stays framework-agnostic so other bindings remain possible later.
- **One React Native component set rendered on the web via `react-native-web`.** Rejected: it adds a heavy dependency to web projects and loses real DOM semantics (`as="section"`) and CSS-variable theming.

## Consequences

Every token dimension whose output differs by platform (elevation, hairline borders, touch targets) must define both shapes, and `/ds-components` generates only the sets for the Target Platforms recorded in `AGENTS.md`.
