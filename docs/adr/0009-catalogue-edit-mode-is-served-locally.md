---
status: accepted
---

# The catalogue's Edit Mode is a local Node server over the static page, and writes the token files

People want to change tokens from the catalogue, not only look at them. That needs three things a page opened from disk cannot do:
- see an edit's impact first: its Dependent Tokens and the contrast pairs it moves, in every Theme Mode;
- write the edit back to the token files;
- have the edit committed afterwards.

The catalogue stays the page `build-catalogue.mjs` writes, with no framework. Edit Mode adds a vanilla script and an "Edit tokens" toggle to it. Both stay inert until `serve-catalogue.mjs` serves the page. That server is a zero-dependency `node:http` script, so it ships like every other shared script. The page opened from disk behaves exactly as before.

**The server does the token maths.** It reuses `tokens.mjs`, `validate.mjs` and `emit-css.mjs`, and adds a reverse reference graph, `graph.mjs`. For each preview it returns:
- the Dependent Tokens, before and after;
- the contrast pairs that move;
- the CSS `emitCss` writes for the edited set.

The page shows the edit live by swapping in that CSS, so the preview resolves exactly as `tokens:build` will. No resolution logic is duplicated in the browser.

**Applying an edit writes the token files.** `source-edit.mjs` finds the edited value's literal in the TypeScript or JavaScript source and replaces only that literal; comments and formatting are kept. A value written as code (a spread, a call, a shadow composite) cannot be found. It is shown as not editable, with the reason. Then:
- the server runs `tokens:build` when the project has it;
- it rewrites the static catalogue;
- it reloads the set in a child process, because Node caches imported modules.

Committing is left to `/ds-sync` (ADR 0010).

**Scope.** Edits cover raw values (primitive and Brand colours, scales) and re-pointing Semantic and Component Tokens to targets the tier rules allow. Dark Overrides stay hand-edited, because each needs a justification in the decisions record.

**Contrast warns but does not block.** An edit that breaks a contrast pair it used to pass needs a second, explicit "Apply anyway", and `/ds-sync` flags the failure in the pull request. A designer may be exploring.

**The server is local.** It listens on `127.0.0.1` only, checks the `Host` header, and requires the session key printed in the page's address on every API call. Other pages open in the browser cannot drive it.

## Considered Options

- **Rewrite the catalogue as a React app.** Rejected:
  - it needs a bundler or a prebuilt bundle inside the plugin, which breaks the zero-dependency rule for shipped scripts;
  - it gives up a deterministic, single-file page;
  - it buys nothing the page needs, since previews are CSS custom properties.
- **Save edits to a pending file and let `/ds-sync` apply them.** Rejected: the token files and the catalogue would disagree until the sync, and applying edits by hand-editing source is less exact than replacing one literal.
- **An editor that works from disk, with the maths in the browser.** Rejected: it cannot write files, and it would duplicate resolution, contrast and CSS emission in a second implementation.
