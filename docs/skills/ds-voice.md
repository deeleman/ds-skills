# /ds-voice

Captures how your brand writes: its voice, its tone in each moment of the product, and the copywriting rules that follow. It writes them to `IDENTITY_AUDIT.md`, next to the visual identity, so people and agents writing copy have one place to look.

## When to use it

Right after `/ds-branding`, which offers to run it with the same sources, or on its own at any time. It does not affect the tokens, so it can come before or after `/ds-generate`. Run it again when your copy or guides change: the rules you confirmed and the conflicts you settled last time carry over.

## What it does

1. Asks for your sources: brand and content style guides, marketing sites, the product's own copy (UI strings, translation files, screens), emails and help articles. With none, it interviews you and writes sample copy for you to react to until it sounds right.
2. Separates what your guides *state* from what your copy only *shows*, and marks the second kind as observed so you can confirm it.
3. Asks you to confirm the voice, settle conflicts between sources (a guide that bans exclamation marks, an email with three), and optionally fill the gaps.
4. Writes the Voice & tone section of `IDENTITY_AUDIT.md`. If the file already has a Visual identity section, that section is left untouched.
5. Offers to rebuild your token catalogue, when you have one, so it gains a Voice & tone section.

## What you get

The Voice & tone section of `IDENTITY_AUDIT.md`:

- **Voice:** three or four traits, each as "we are, we are not, in practice".
- **Tone by moment:** marketing, success, empty states, errors, destructive actions and reminders, each with a real example.
- **Grammar and mechanics:** person, capitalisation, contractions, punctuation, numbers and dates, spelling.
- **Word list:** words to use and avoid, and your product's own terms.
- **UI copy patterns:** buttons, errors, empty states, confirmations, form hints and alt text.
- **Examples:** quotes that show the voice at its best, and rewrites of copy that breaks the rules.

## Requirements

None beyond the agent. It runs no scripts.
