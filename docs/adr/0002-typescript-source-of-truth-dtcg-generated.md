---
status: accepted
---

# TypeScript is the token source of truth; DTCG JSON is generated from it

Tokens are authored as TypeScript (`{{DESIGN_SYSTEM_FOLDER}}/src/tokens/{primitive,semantic,component}/*.ts`) so that Semantic and Component tokens reference lower tiers as real object references, prop types such as `BgToken = 'surfaceRaised' | …` can be derived with template-literal types and never drift, and consumers get autocompletion without a build step. W3C DTCG JSON (`{{DESIGN_SYSTEM_FOLDER}}/dtcg/*.tokens.json`) is still emitted for Figma, Tokens Studio and Style Dictionary, but by a shipped script and never edited by hand.

Generated TypeScript is restricted to erasable syntax (no `enum`, no `namespace`) so the kit's zero-dependency scripts can `import` the user's token files directly under Node ≥ 22.18 type stripping, without `tsx` or a compiler.

## Considered Options

- **DTCG JSON as the source, TypeScript generated.** The industry-standard direction, but it needs a build pipeline in every user project and loses typed cross-tier references while authoring.
- **Both formats maintained by hand.** Rejected: they drift.
