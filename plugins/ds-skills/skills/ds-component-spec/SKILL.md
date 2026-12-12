---
name: ds-component-spec
description: Write or edit a Component Spec, the Markdown contract for one design system component (abstract, anatomy, API, accessibility, examples, design tokens, FAQ, do's and don'ts, changelog), for web or React Native. Use when planning a new component (Button, Dialog, Tabs…) before building it, or when changing the spec of an existing one.
---

# Component Specs

Write a **Component Spec**: one Markdown file that tells an agent exactly how to build a component, and tells a person what it is for. A spec is never code. This skill writes specs only, and leaves building the component to a later step.

Each spec lives at `<DESIGN_SYSTEM_FOLDER>/src/components/<web|native>/<category>/<Name>/<Name>.spec.md`, beside the `/ds-components` primitives and never touching them. Read these before step 1:

- [references/project-context.md](references/project-context.md): the context block and the question format every question below follows.
- [references/component-categories.md](references/component-categories.md): the nine Component Categories, their folder slugs and scopes.
- [references/spec-template.md](references/spec-template.md): the spec's shape and how to write it.
- [references/example-spec.md](references/example-spec.md): a finished spec, for tone and depth. Its tokens come from a sample project; take yours from step 1's listing.
- [references/aria-patterns.md](references/aria-patterns.md): the only patterns, roles and states a spec may name.

## Guardrails

- **Tokens are copied, never coined.** Every token a spec names appears in the `list-tokens.mjs` output for this project. A need no token meets becomes a **New Token Candidate** in the spec's Design tokens section, with the nearest existing token.
- **Roles come from [references/aria-patterns.md](references/aria-patterns.md).** On React Native, a pattern with no `role` says so in the spec.
- **Specs stay under 700 lines.** A longer draft means the component is too broad: write it whole, after confirmation, and flag it in the report with suggested splits. Leave its content as drafted.
- **Write after confirming.** Show the target path and a summary, and write once the user agrees.

## 1. Check the foundations

1. Read the context block in `AGENTS.md`. Take `DESIGN_SYSTEM_FOLDER`, `TOKENS_PATH` (else `<DESIGN_SYSTEM_FOLDER>/src/tokens`), `TARGET_PLATFORMS`, `FORM_FACTORS` and `CODE_LANGUAGE`. This skill reads the context and writes no keys.
2. When `DESIGN_SYSTEM_FOLDER` is unset or the tokens entry (`index.ts`, else `index.js`) is missing, say a spec needs a token set to cite, and offer `/ds-generate`. Stop there.
3. Run `node <this skill>/scripts/list-tokens.mjs <tokens entry> --tier primitive,semantic,component` and keep the output: it is the full list of tokens a spec may cite. When it fails to load the tokens, report the error and offer `/ds-generate`.
4. Note whether the `/ds-components` primitives are installed (`<DESIGN_SYSTEM_FOLDER>/src/components/web/Box.*` or `native/Box.*`).
5. Get today's date from the system clock (`date +%F`); every date this skill writes is that one.

Done when the token listing is in hand, or the user has been sent to `/ds-generate`.

## 2. Choose category, platform and task

Ask these in order, each one after the previous answer:

1. **Category.** List the nine Component Categories from [references/component-categories.md](references/component-categories.md) as a numbered list with each scope line, and ask for a number. The question tool holds at most 3 answers, so ask this one in chat. Accept a number from 1 to 9 or a category's exact name; for anything else, say the list is fixed and ask again.
2. **Target Platform.** Offer the values in `TARGET_PLATFORMS`: `web` writes under `web/`, `react-native` under `native/`. With one value set, use it and say so. With none set, ask for one of the two.
3. **Task:** create a new spec (Recommended), or edit an existing one.

Done when the category, Target Platform and task are settled. The category folder is `<DESIGN_SYSTEM_FOLDER>/src/components/<web|native>/<slug>/`.

## 3a. Create a spec

1. **Name and goal.** Ask for the component's name and, in a sentence, its goal. Turn the name into PascalCase (`date picker` becomes `DatePicker`).
2. **Existing folder.** When `<category folder>/<Name>/<Name>.spec.md` exists, say so and offer to edit it instead (step 3b); never overwrite it. When the folder exists without a spec (the component's code is already there), write the spec beside that code, and read the code for the API.
3. **Category check.** When the name or goal belongs to another category by the scope table (a Tooltip under Actions), say which and why, once, and offer to switch. The user's answer stands.
4. **One follow-up round, when needed.** Ask only what the goal leaves open and the spec cannot be right without: interactive or static, controlled or uncontrolled, the variants it needs. Ask at most 3 questions, each with a recommended answer. Skip the round when nothing is open.
5. **Draft** from [references/spec-template.md](references/spec-template.md):
   - Frontmatter: Spec version `0.1.0`, Status `Draft`, Author and Reviewers `<TBD>`, Last updated today, the Target Platform, the category's name, and `CODE_LANGUAGE` (else the token entry's language).
   - Anatomy and examples: when the primitives are installed, build on `Box`, `Text`, `Flex`, `Row` and `Column` with token-key props; otherwise use plain elements (`button`, `div` on web; `Pressable`, `View`, `Text` on React Native). Code is JSX that works in TypeScript and JavaScript alike; prop types are written in TypeScript notation in the API table.
   - Design tokens: look for `component.<name>` in the listing first (camelCase, `textField` for TextField). Cite component tokens, then semantic tokens, and primitives only for non-colour scales (space, size, radius, borderWidth, duration, easing, zIndex), as the token contract allows. When the component has no component token group, list `<name>.*` tokens as New Token Candidates.
   - Accessibility: pick the pattern from [references/aria-patterns.md](references/aria-patterns.md); on React Native use its `role` column. Take the touch target from `FORM_FACTORS`.
   - Changelog: one row, `0.1.0 | <today> | <TBD> | First draft.`
6. **Confirm.** Count the draft's lines. Show the target path, the line count, a one-line summary per section, and the New Token Candidates, and ask to write it. Apply any changes the user asks for, then write.

Done when the spec is written, or the user stopped.

## 3b. Edit a spec

1. **Find the specs.** List the subfolders of the category folder that hold `<Name>/<Name>.spec.md`, as a numbered list with each spec's version and status. List subfolders without a spec separately, as "no spec yet". When there are no specs at all, say the category has none on this platform and offer to create one (step 3a); a "no spec yet" folder is offered as the name.
2. **Pick the spec,** then read it whole.
3. **Pick the sections** to change, as a numbered list of the nine sections, accepting several numbers. Then ask what should change and why.
4. **Apply the change** to the chosen sections, following the guardrails. Then check the sections the change touches: a new or renamed prop reaches Anatomy, examples, Accessibility and Design tokens. Propose those follow-on edits, each in one line; leave every other section exactly as it is.
5. **Version and changelog:**
   - Bump the version: **patch** for wording, examples, FAQ and Do's and Don'ts; **minor** for an added prop, variant, slot or token; **major** for a removed or renamed prop, a changed default or a changed role.
   - Set Last updated to today, and add a Changelog row: `<version> | <today> | <TBD> | <what changed, in one line>`.
   - Leave Status as it is. When it is `Approved` and the bump is minor or major, suggest moving it back to `In review` in the report.
6. **Confirm.** Show each changed section's before and after in brief, the follow-on edits, the new version and the line count, and ask to write. Write once the user agrees.

Done when the edited spec is written, or the user stopped.

## 4. Report

Report in chat, briefly:

- the spec's path, version and line count;
- the New Token Candidates, each with what it is for and the nearest existing token, as next work for `/ds-generate`;
- open questions the spec leaves for the team;
- when the spec runs over 700 lines: the component is too broad, with two or three suggested splits by part or job;
- after an edit: the bump and why, and the Status suggestion when there is one.

Then name the next step: building the component from the spec (on the `/ds-components` primitives when they are installed), and reviewing the spec with the team before then.
