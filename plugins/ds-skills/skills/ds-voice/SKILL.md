---
name: ds-voice
description: Capture a brand's voice, tone and copywriting rules (personality in words, tone per moment, grammar and mechanics, word list, UI copy patterns) from brand guides, marketing sites, product copy or an interview, and write them to IDENTITY_AUDIT.md. Use when defining how a product writes, documenting a content style guide, extracting voice and tone from existing copy, or adding Voice & tone to the token catalogue.
---

# Voice and tone

Write the **Voice & tone** section of the **Identity Audit**: the brand's **Voice** (the personality its words keep everywhere), its **Tone** in each moment of the product (how that voice flexes for a sale, an error, an empty screen), and the copywriting rules that follow (grammar and mechanics, a word list, UI copy patterns). Writers, designers and agents use it to write copy that sounds like the brand; `/ds-catalogue` shows it as a section of the catalogue. Visual identity belongs to `/ds-branding`.

The project context format is in [references/project-context.md](references/project-context.md), and the section's shape is in [references/voice-and-tone-template.md](references/voice-and-tone-template.md); read both before step 1.

## 1. Gather sources

1. Read the context block in `AGENTS.md`, and the Identity Audit (`IDENTITY_AUDIT` from the context block, else `IDENTITY_AUDIT.md` at the workspace root) if it exists:
   - its Visual identity section lists the sources already read and the brand's personality words;
   - an existing Voice & tone section makes this a **re-run**: it is a source too, and the rules the user confirmed and the conflicts they settled there carry forward unless the user changes them. Rules in it without an `(observed: …)` marker count as confirmed. List it under Sources read as "previous run".
2. When `/ds-branding` started this skill, take the sources it just read and ask only whether there are more about writing (a content style guide, product copy). Otherwise, ask in one message:
   - **Where the audit goes**, only when `IDENTITY_AUDIT` is not set or points at a missing file; default `IDENTITY_AUDIT.md`.
   - **Every source about writing:** brand and content style guides, marketing sites (URLs), the product's own copy (a folder of UI strings, translation files such as `en.json`, screens or a staging URL), and emails or help articles. Offer the sources the Visual identity section and any earlier Voice & tone section list as the starting point.
3. With no sources at all, run the interview in [references/voice-interview.md](references/voice-interview.md) instead of steps 2 and 3, then continue at step 4.

Done when the output path is known and you have the sources, or the user has said there are none and the interview is complete.

## 2. Extract

Read every source, and record for each what it contributed ("voice principles", "error and empty-state copy", "no writing guidance"). A guide *states* rules; copy only *shows* them. Write a rule a guide states as it stands. Mark a rule you inferred from copy as **observed**, naming where, anywhere in the section (Voice, mechanics, word list, UI copy patterns), so the user can confirm it in step 3. Tone, Audience and Channel exceptions rest on quotes and need no marker. What no source shows is "Not covered", never a guess.

Take:

- **Audience:** who the product speaks to, and what they already know.
- **Voice:** three or four traits, each with what it is, what it is not ("warm, not gushing") and how it shows in a sentence. Start from the personality words in the Visual identity section when there is one; the traits should agree with them or say why not.
- **Tone by moment:** for each moment in the template, the tone and one real example, quoted. When the only example breaks a rule the user keeps in step 3, quote it and give its rewrite under Examples. Copy that fits two moments goes under the more specific one (a pause confirmation is a confirmation, not a reminder). A channel with its own rules (marketing email allowed more exclamation marks than the product) goes under **Channel exceptions**.
- **Grammar and mechanics:** each item in the template. A compound item (punctuation) states what the sources show and names the parts that are "Not covered".
- **Word list:** words the sources use or avoid on purpose, with the reason, and the product's own terms (plan, roast, basket…) spelled and cased exactly. Two words for the same thing, in one source or across sources, are a conflict.
- **UI copy patterns:** how the sources write each pattern in the template.
- **Examples:** three to six quotes that show the voice at its best, each with why it works.

When sources disagree (a guide says "no exclamation marks", an email has three), note the conflict for step 3; marketing may deliberately allow what the product does not.

Done when every source has been read and has a contribution, and every row and item of the template has content, "Not covered", or an observed rule naming where.

## 3. Confirm

Show the user the whole draft section, with the observed rules and the conflicts listed first, in one message; on a re-run, list first only new observed rules, new conflicts and conflicts still open. Ask them to confirm or correct the observed rules, settle each conflict (or leave it open, under Conflicts and open questions), and say whether to fill the "Not covered" entries now. To fill them, run the matching rounds of the interview for just those entries (round 3 for mechanics, round 4 for moments); for any other entry, propose one rule with your recommendation. Mark copy written this way `(written in interview)`, and the section `Source: assets and interview`.

Then write one rewrite for each rule a source breaks that the settlements keep in force (three at most, counting rewrites kept from the last run): a real piece of copy that breaks it, and the same copy in the voice.

Done when the user has confirmed or corrected every observed rule, settled or left open every conflict, and either filled the gaps or left them "Not covered".

## 4. Write

1. Write the section as the template describes. Confirmed observed rules keep where they were seen: `(observed: checkout errors; confirmed)`. The file holds two sections, each between its own markers:
   - **File missing:** create it with the `# Identity Audit` title and your section.
   - **File exists:** replace only what sits between the `ds-skills:voice-and-tone` markers, or append your section at the end when they are absent. Leave the `ds-skills:visual-identity` section exactly as it is.
2. When `IDENTITY_AUDIT` is new or changed, write it to the context block, as the project context reference describes.
3. Look for a catalogue: `CATALOGUE_PATH` from the context block, else `<DESIGN_SYSTEM_FOLDER>/tokens-catalogue`, holding an `index.html` with `<meta name="generator" content="ds-skills build-catalogue">`. When there is one, offer to add the Voice & tone section by rebuilding it:
   - the Design System Folder has a `tokens:catalogue` script: add `--identity <this audit, relative to the Design System Folder>` to its command when it lacks one, then run it;
   - otherwise run `/ds-catalogue`, which reuses the options the page records and adds the audit.
4. Offer to point writers and agents at the section with a line in `AGENTS.md`, outside the context block: "Write UI copy following the Voice & tone section of IDENTITY_AUDIT.md" (with the audit's real path). On yes, add it, unless a line already points there.
5. Tell the user where the section is and what changed since the last run, if any.

Done when the section is written, the context block is current, and the user has answered the catalogue offer (or there is no catalogue) and the `AGENTS.md` offer.
