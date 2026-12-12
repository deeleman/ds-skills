---
"ds-skills": minor
---

feat: spec components before building them, with /ds-component-spec

The new `/ds-component-spec` skill writes a Component Spec: one Markdown contract per component, at `src/components/<web|native>/<category>/<Name>/<Name>.spec.md`. It asks for one of nine fixed Component Categories, the Target Platform, and whether to create or edit a spec. A spec has a frontmatter table and nine sections: abstract, anatomy, API, accessibility, more examples, design tokens, quick FAQ, do's and don'ts, and changelog.

Every token a spec names comes from the project's token set, through the new `list-tokens.mjs` script. A need no token meets is listed as a New Token Candidate. Roles come from the WAI-ARIA Authoring Practices, mapped to React Native's `role` values where they exist. Editing a spec bumps its version by the size of the change and adds a changelog row. A spec over 700 lines is flagged as too broad. The skill never writes component code.
