---
stage: build
order: 6
tagline: See every token on one page, and edit them live.
description: Build a self-contained HTML catalogue of every token in light and dark mode, with an Edit Mode to change tokens from the page.
produces: A token catalogue page
reads:
  - Your token set from `/ds-generate`
  - "`IDENTITY_AUDIT.md`, for logos, App Chrome and Voice & tone"
writes:
  - A single HTML page, by default in `<design system>/tokens-catalogue`
  - In Edit Mode, the token values you apply
examples:
  - prompt: /ds-catalogue
    note: Builds the page and remembers the options for next time.
  - prompt: Open the token catalogue in Edit Mode
    note: Serves it locally with an Edit tokens toggle.
can:
  - Show colour primitives, the Brand Theme, semantic colours, contrast pairs, scales drawn to size, every Text Variant, elevation, motion demos and component tokens.
  - Preview your App Chrome (header, sidebar, body, footer) with your logo placed as its usage rules say.
  - Switch between system, light and dark using your own tokens, exactly as your product will.
  - In Edit Mode, show every Dependent Token and contrast pair an edit moves, before you apply it.
  - Write applied edits straight into your token files and rebuild the page.
cannot:
  - Commit your edits. `/ds-sync` does that.
  - Edit values written as code (shadows, easing curves) or dark Overrides from the page. Those are shown, and edited in the token files.
  - Fill gaps in your App Chrome. Missing pieces are labelled, never invented.
faq:
  - q: Can I share the catalogue?
    a: Yes. It's one self-contained HTML file. Open it from disk, send it, or host it anywhere.
  - q: Is rebuilding safe?
    a: Yes. A script builds it, so the same tokens always give the same page.
  - q: What does Edit Mode need?
    a: Node, and your token files in a git repository. It serves the page on `127.0.0.1` only.
  - q: What happens if an edit breaks contrast?
    a: The impact overlay flags every pair that falls below the contract minimum, and applying it needs a second confirmation.
next:
  - skill: ds-sync
    why: Commit the edits you applied and open a pull request.
  - skill: ds-components
    why: Start building on your tokens.
---

## What it does

`/ds-catalogue` builds a single HTML page that shows your whole design system at a glance: every colour, contrast pair, scale, type style, shadow and motion, in light and dark. Click any token name to copy it.

### Edit Mode

Ask for it and the catalogue is served from a small local server with an **Edit tokens** toggle. Turn it on and every token becomes editable:

- **Change a value or a reference.** Colours get a picker, scales a number, and Semantic and Component Tokens a list of what they may point at.
- **See the impact first.** Every Dependent Token and every contrast pair the edit moves, before and after, in each Theme Mode.
- **Stage, then apply.** Apply writes the new values into your token files and rebuilds the catalogue.

## When to use it

After `/ds-generate`, and again whenever tokens change. Reach for Edit Mode when you'd rather tune a colour by eye than by hand-editing files.
