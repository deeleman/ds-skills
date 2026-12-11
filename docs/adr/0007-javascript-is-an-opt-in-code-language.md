---
status: accepted
---

# TypeScript is the default Code Language; JavaScript is opt-in

ADR 0002 writes every file the kit generates in TypeScript. A project without TypeScript can still run that code with Node type stripping or a bundler, but its editor, its linter and its test runner often cannot, so it needs a build step it did not have before. `/ds-generate` now asks for the **Code Language** in its setup round. TypeScript is recommended, unless the workspace has no `tsconfig.json` and no `typescript` dependency, in which case JavaScript is. The answer is stored as `CODE_LANGUAGE` in the context block. `/ds-components` and `/ds-catalogue` read it, or infer it from the token entry (`index.ts` or `index.js`). One answer covers tokens, Brand Theme, theme runtime and components, because a mix would leave a JavaScript project with TypeScript files it cannot run.

The JavaScript output keeps what ADR 0002 chose TypeScript for:

- **Tokens and the Brand Theme** are written per project, as `.js` files whose objects carry `/** @type {const} */` instead of `as const`. Editors and `checkJs` infer the same literal types, so the `/ds-components` prop types (`BgKey` and the rest) still come from the token files, and a misspelt token is still an error.
- **The theme runtime and components** are static assets. They are not maintained twice: `npm run build:js-assets` compiles the TypeScript assets with `tsc` (declarations on, JSX preserved) into `ds-generate/assets/js/` and `ds-components/assets/js/`, and points the `.d.ts` imports at the `.js` files they describe. `npm run check` fails when the two drift. Each `.js` file starts with `// @ts-nocheck` after its header comment, because the `.d.ts` beside it holds its types, and a project's `checkJs` would otherwise report the untyped bodies.
- **The scaffold** writes a `jsconfig.json` (`checkJs`, `strict`) instead of `tsconfig.json`, and adds no TypeScript dependencies. The type check runs only when `typescript` is already installed.

Both languages need `"type": "module"`, so the shipped scripts can `import` the token entry. A JavaScript token set needs no type stripping, but the scripts still need Node 22.18 or later.

## Considered Options

- **Plain JavaScript with no types.** Rejected: token props would accept any string, which is the drift ADR 0002 exists to prevent.
- **Hand-written JavaScript assets with JSDoc.** Rejected: there would be two copies of the runtime to keep in step by hand.
- **JSDoc generated from the TypeScript annotations.** Rejected: `tsc` does not write JSDoc, and rewriting it with the compiler API is a lot of tooling for the same editor experience the `.d.ts` files give.
- **Converting at install time in the user's project.** Rejected: stripping types from `.tsx` needs a dependency, and the skills' scripts have none.
