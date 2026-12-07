# Voice & tone template

The section `/ds-voice` owns in `IDENTITY_AUDIT.md`. Keep the markers exactly as written: `/ds-branding` owns the `ds-skills:visual-identity` section of the same file, each skill rewrites only what sits between its own markers, and `/ds-catalogue` shows what sits between these. Use plain Markdown only: headings, paragraphs, lists without nesting, tables and block quotes.

A new file starts with:

```markdown
# Identity Audit

<!-- Written by /ds-branding and /ds-voice. Input for /ds-generate and /ds-catalogue. -->
```

The section:

```markdown
<!-- ds-skills:voice-and-tone:start -->
## Voice & tone

<!-- Written by /ds-voice on YYYY-MM-DD. -->

- **Source:** <assets | interview | assets and interview>
- **Sources read:** <each guide, site, copy folder and file, with its date or version when known, and what it contributed>
- **Audience:** <who the product speaks to, and what they already know>

### Voice

The personality the brand keeps in every sentence.

| We are | We are not | In practice |
| --- | --- | --- |
| Warm | Gushing | Talk like a friend who knows coffee; one exclamation mark per screen at most |

### Tone by moment

How the voice flexes. "Not covered" when no source shows the moment.

| Moment | Tone | Example |
| --- | --- | --- |
| Marketing and onboarding | | |
| Success and confirmation | | |
| Empty states | | |
| Errors and failures | | |
| Destructive actions | | |
| Reminders and notifications | | |

### Grammar and mechanics

Rules a guide states stand as written; rules seen only in copy end with "(observed: <where>)" until the user confirms them. "Not stated" when nothing shows.

- **Person:** <e.g. "we" for the company, "you" for the reader>
- **Capitalisation:** <e.g. sentence case for headings, buttons and menu items>
- **Contractions:** <e.g. yes: "we'll", "don't">
- **Punctuation:** <exclamation marks, the serial comma, ellipses, emoji>
- **Numbers, dates, times and currency:** <e.g. "14 March", "2 days", "£12.50">
- **Spelling:** <locale, e.g. British English (en-GB)>

### Word list

| Use | Avoid | Why |
| --- | --- | --- |

**Product terms:** <the names of things in the product, spelled and cased exactly>

### UI copy patterns

- **Buttons and links:** <e.g. a verb and its object, "Update card", never "Click here">
- **Errors:** <e.g. what happened, then what to do; never blame the reader>
- **Empty states:** <e.g. say why it's empty and offer one next step>
- **Confirmations:** <e.g. name the action and its consequence: "Cancel subscription?">
- **Form labels and hints:** <...>
- **Alt text:** <...>

### Examples

> Quote from a source.

Why it works.

**Rewrite:** "<copy that breaks a rule>" becomes "<the same copy in the voice>": <the rule it now follows>.

### Conflicts and open questions

Disagreements between sources and how they were settled, rules the user still has to confirm, and moments to cover later.
<!-- ds-skills:voice-and-tone:end -->
```
