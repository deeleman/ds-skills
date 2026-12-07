---
name: ds-voice
description: Capture a brand's voice, tone and copywriting rules (personality in words, tone per moment, grammar and mechanics, word list, UI copy patterns) from brand guides, marketing sites, product copy or an interview, and write them to IDENTITY_AUDIT.md. Use when defining how a product writes, documenting a content style guide, extracting voice and tone from existing copy, or adding Voice & tone to the token catalogue.
---

# Voice and tone

Write the **Voice & tone** section of the **Identity Audit**: the brand's **Voice** (the personality its words keep everywhere), its **Tone** in each moment of the product (how that voice flexes for a sale, an error, an empty screen), and the copywriting rules that follow (grammar and mechanics, a word list, UI copy patterns). Writers, designers and agents use it to write copy that sounds like the brand; `/ds-catalogue` shows it as a section of the catalogue. Visual identity belongs to `/ds-branding`.

The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Gather sources

1. Read the context block in `AGENTS.md`, and the Identity Audit (`IDENTITY_AUDIT` from the context block, else `IDENTITY_AUDIT.md` at the workspace root) if it exists: its Visual identity section lists the sources already read and the brand's personality words.
2. Confirm where the audit goes: that same path.
3. Settle the sources:
   - **Run from `/ds-branding`:** use the sources it was given, and ask only whether there are more about writing (a content style guide, a tone of voice document).
   - **Otherwise:** ask the user for every source in one question: brand and content style guides, marketing sites (URLs), the product's own copy (a folder of UI strings, translation files such as `en.json`, screens or a staging URL), and emails or help articles. Offer the sources listed in the Visual identity section as a starting point.
4. With no sources at all, run the interview in [references/voice-interview.md](references/voice-interview.md) instead of step 2, then continue at step 3.

Done when the output path is confirmed and you have the sources, or the user has said there are none and the interview is complete.

## 2. Extract

Read every source, and record for each what it contributed ("voice principles", "error and empty-state copy", "no writing guidance"). A guide *states* rules; copy only *shows* them. Write a rule a guide states as it stands, and mark a rule you inferred from copy as **observed**, naming where (`observed: homepage, checkout errors`), so the user can confirm it in step 3.

Take:

- **Audience:** who the product speaks to, and what they already know.
- **Voice:** three or four traits, each with what it is, what it is not ("warm, not gushing") and how it shows in a sentence. Start from the personality words in the Visual identity section when there is one; the traits should agree with them or say why not.
- **Tone by moment:** for each moment the sources cover, the tone and one real example, quoted: marketing and onboarding, success and confirmation, empty states, errors and failures, destructive actions, reminders and notifications. A moment no source covers is "Not covered", not a guess.
- **Grammar and mechanics:** person (we/you), capitalisation of headings and buttons, contractions, punctuation (exclamation marks, the serial comma, emoji), numbers, dates, times and currency, and the spelling locale (`en-GB`, `en-US`).
- **Word list:** words to use and to avoid, with the reason, and the product's own terms (plan, roast, basket…) spelled and cased exactly.
- **UI copy patterns:** how the sources write buttons and links, errors, empty states, confirmations, form labels and hints, and alt text.
- **Examples:** three to six quotes that show the voice at its best, each with why it works, and a before-and-after rewrite of any copy that breaks the rules.

When sources disagree (a guide says "no exclamation marks", an email has three), keep the more authoritative one, note the conflict, and ask about it in step 3; marketing may deliberately allow what the product does not.

Done when every source has been read and has a contribution, Voice has three or four traits, every moment has a tone and an example or "Not covered", every mechanics item has a rule or "Not stated", and each inferred rule is marked observed.

## 3. Confirm

Show the user the Voice traits, the tone per moment, the mechanics and the conflicts, in one message. Ask them to confirm or correct the observed rules, settle each conflict, and say whether to fill the "Not covered" and "Not stated" entries now: when they want to, propose a rule for each with a recommended answer, as round 3 of the interview does.

Done when the user has confirmed the Voice traits and settled every conflict.

## 4. Write

1. Write the section with [references/voice-and-tone-template.md](references/voice-and-tone-template.md). The file holds two sections, each between its own markers:
   - **File missing:** create it with the `# Identity Audit` title and your section.
   - **File exists:** replace only what sits between the `ds-skills:voice-and-tone` markers, or append your section at the end when they are absent. Leave the `ds-skills:visual-identity` section exactly as it is.
2. Write `IDENTITY_AUDIT` to the context block, as the project context reference describes.
3. Look for a catalogue: `CATALOGUE_PATH` from the context block, else `<DESIGN_SYSTEM_FOLDER>/tokens-catalogue`, holding an `index.html` with `<meta name="generator" content="ds-skills build-catalogue">`. When there is one, offer to add the Voice & tone section to it by rebuilding it: run the Design System Folder's `tokens:catalogue` script when its command passes `--identity` with this audit's path, otherwise `/ds-catalogue`, which adds it.
4. Tell the user where the section is, and suggest pointing writers and agents at it: a line in `AGENTS.md` outside the context block, such as "Write UI copy following the Voice & tone section of IDENTITY_AUDIT.md".

Done when the section is written, the context block is updated and the user has answered the catalogue offer (or there is no catalogue).
