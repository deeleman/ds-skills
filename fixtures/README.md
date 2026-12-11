# Fixtures

Sample projects for trying the skills by hand. Copy one to a scratch directory before running a skill against it, so the fixture stays untouched.

- `legacy-react-app/` is an existing React and React Native codebase with years of inconsistent styling: near-duplicate colours written in hex, `rgb()` and named form, one-off spacing values, Tailwind config, CSS modules, inline styles and a React Native `StyleSheet`. Use it for `/ds-audit` and the existing-codebase flow.
- `no-neutral-app/` is a small, colourful React app with no grey at all: saturated colours, white, black and a translucent shadow. Use it with `/ds-audit` and `/ds-generate` to try the question about adding or declining a Neutral.
- `greenfield/` is an empty product with only a `package.json`. Use it for the greenfield flow.
- `brand/` is the brand guide and marketing copy of Fernwood, a fictional coffee subscription. Point `/ds-branding` and `/ds-voice` at it.
- `design-system/` is the token set and Brand Theme `/ds-generate` produced for the greenfield Fernwood product, following the token contract, with its decisions record. Use it to try `/ds-catalogue` (and its Edit Mode) and `/ds-components` without generating tokens first, and `/ds-sync` once the copy is a git repository with an edited token; the repo's tests build the theme runtime and components against it.
- `design-system-js/` is the same token set and Brand Theme in JavaScript, as `/ds-generate` writes them when the Code Language is JavaScript. Use it to try the JavaScript flow of `/ds-catalogue` and `/ds-components`. The repo's tests check that it equals `design-system/` token for token.
