---
"ds-skills": minor
---

feat: port legacy components into Component Specs with /ds-component-spec port

`/ds-component-spec port <path>` reads a component from a legacy design system, in this codebase or another one, and specs it for this design system. It suggests the name, goal, category and Target Platform from the code. Legacy values map to tokens by role, or become New Token Candidates. Props follow this design system's conventions, and accessibility follows the WAI-ARIA pattern. A migration table records every change for the component's callers. The legacy code is only read.
