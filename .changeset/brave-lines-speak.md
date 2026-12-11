---
"ds-skills": minor
---

feat: generate tokens, theme runtime and components in JavaScript

`/ds-generate` now asks for the Code Language in its setup round, TypeScript or JavaScript, so projects without TypeScript get code they can use with no build step. TypeScript is recommended. JavaScript is recommended for an existing codebase with no `tsconfig.json` and no `typescript` dependency, and on a re-run the existing tokens' language is recommended. The answer is recorded as `CODE_LANGUAGE`.

In JavaScript, token files and the Brand Theme are `.js` with `/** @type {const} */`. The theme runtime and components ship as `.js` and `.jsx` with `.d.ts` files beside them, so editors and `checkJs` still type-check token props. The scaffold writes `jsconfig.json` instead of `tsconfig.json`. `/ds-components` installs the JavaScript set and `/ds-catalogue` builds from `index.js`. When `CODE_LANGUAGE` is unset, both infer it from the token entry.
