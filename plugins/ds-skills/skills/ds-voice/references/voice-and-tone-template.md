# Voice & tone template

The section `/ds-voice` owns in `IDENTITY_AUDIT.md`. Keep the markers exactly as written: `/ds-branding` owns the `ds-skills:visual-identity` section of the same file, each skill rewrites only what sits between its own markers, and `/ds-catalogue` shows what sits between these.

How to fill it:

- Everything in `<angle brackets>` is a placeholder: replace it, or write "Not covered" when no source shows it. Plain text outside brackets is fixed copy; keep it.
- An observed rule ends with `(observed: <where>)`, and with `(observed: <where>; confirmed)` once the user confirms it.
- Use plain Markdown only: headings, paragraphs, lists without nesting, tables and block quotes. The catalogue renders nothing else.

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
| <trait> | <what it is not> | <how it shows in a sentence> |

### Tone by moment

How the voice flexes in each moment of the product.

| Moment | Tone | Example |
| --- | --- | --- |
| Marketing and onboarding | <tone> | <quote> |
| Success and confirmation | <tone> | <quote> |
| Empty states | <tone> | <quote> |
| Errors and failures | <tone> | <quote> |
| Destructive actions | <tone> | <quote> |
| Reminders and notifications | <tone> | <quote> |

**Channel exceptions:** <channels whose rules differ from the product's, and how | None>

### Grammar and mechanics

- **Person:** <e.g. "we" for the company, "you" for the reader>
- **Sentences:** <length and reading level, e.g. short sentences, one idea each>
- **Capitalisation:** <headings, buttons and menu items, e.g. sentence case everywhere>
- **Contractions:** <e.g. yes: "we'll", "don't">
- **Punctuation:** <exclamation marks, the serial comma, ellipses and emoji>
- **Numbers, dates, times and currency:** <e.g. "14 March", "two days", "£12.50">
- **Spelling:** <locale, e.g. British English (en-GB)>

### Word list

| Use | Avoid | Why |
| --- | --- | --- |
| <word> | <word> | <reason> |

**Product terms:** <the names of things in the product, spelled and cased exactly>

### UI copy patterns

- **Buttons and links:** <e.g. a verb and its object, "Update card">
- **Errors:** <e.g. what happened, then what to do>
- **Empty states:** <e.g. why it's empty, and one next step>
- **Confirmations:** <e.g. name the action and its consequence>
- **Form labels and hints:** <pattern>
- **Alt text:** <pattern>

### Examples

> <quote from a source>

<why it works>

**Rewrite:** "<copy that breaks a rule>" becomes "<the same copy in the voice>": <the rule it now follows>.

### Conflicts and open questions

- <each disagreement between sources and how the user settled it, terms used for the same thing, and entries left "Not covered" to fill later>
<!-- ds-skills:voice-and-tone:end -->
```
