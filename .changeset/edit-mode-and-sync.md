---
"ds-skills": minor
---

feat: edit tokens from the catalogue, and commit them with /ds-sync

`/ds-catalogue` can now serve the catalogue in Edit Mode, from a local zero-dependency Node server. An "Edit tokens" toggle in the header turns every token on the page into an editor: a colour picker for primitive and Brand colours, a number for scales, and the allowed targets for Semantic and Component Tokens. Before anything is applied, the overlay lists every Dependent Token and contrast pair the edit moves, per Theme Mode, and the page previews it live. Apply writes only the edited literals to the TypeScript or JavaScript token files, runs `tokens:build` and rebuilds the catalogue. An edit that breaks a contrast pair needs a second confirmation. The static page opened from disk is unchanged.

The new `/ds-sync` skill commits token changes on a branch of their own. When the repository has a remote, it also pushes them and opens a pull request. The pull request tables every changed token, Dependent Token and contrast pair, before and after, and flags pairs below the contract minimum.
