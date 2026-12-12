---
"ds-skills": minor
---

feat: primitive components live in `foundations/` and `layout/` folders

`/ds-components` now installs `Box` and `Text` in `components/<web|native>/foundations/` and `Flex`, `Row` and `Column` in `components/<web|native>/layout/`, one folder per component, with `Row` and `Column` split out of `Flex` into their own files. Imports from the `./components` entry are unchanged. `/ds-component-spec` finds the primitives in their new place, and never lists them or writes a spec for them.
