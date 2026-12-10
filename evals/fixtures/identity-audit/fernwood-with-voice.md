# Identity Audit

<!-- Written by /ds-branding and /ds-voice. Input for /ds-generate and /ds-catalogue. -->

<!-- ds-skills:visual-identity:start -->
## Visual identity

<!-- Written by /ds-branding on 2026-12-10. -->

- **Source:** assets
- **Sources read:** Fernwood brand guide (v2, 2025): palette, typography, logo rules, personality; assets/fernwood-logo.svg and assets/fernwood-logo-reversed.svg: logo versions; fixtures/legacy-react-app (src/components/Header.tsx, src/styles/global.css, tailwind.config.js): app chrome and logo placement
- **Personality:** "friendly", "knowledgeable", "never snobby"

### Brand Palette

Role is one of: primary, secondary, accent, surface, ink, support.

| Name | Value | Role | Usage rules | Source |
| --- | --- | --- | --- | --- |
| Forest | #2F5D50 | primary | headers, primary buttons, the wordmark | brand guide v2 |
| Deep Forest | #234740 | secondary | pressed and hover states of Forest; footer background | brand guide v2 |
| Cream | #F6F1E7 | surface | warm background for marketing sections; text on Forest | brand guide v2 |
| Ember | #C8553D | accent | promotions and "new roast" callouts; use sparingly | brand guide v2 |
| Oat | #E9DDD6 | support | secondary surface, tags | brand guide v2 |

**Proportions and pairings:** Forest and Cream cover most of any composition; Ember never exceeds about 10% of a layout; Cream is the text colour on Forest.

**Dark mode:** Not specified. The guide's only dark pairing is the Cream wordmark on Forest.

### Typography

| Family | Weights | Used for | Rules | Licence |
| --- | --- | --- | --- | --- |
| Fraunces | 600, 700 | headlines, the wordmark | -2% tracking above 32px | SIL OFL (Google Fonts): web and apps |
| Inter | 400, 500, 600 | everything else: body, UI | none stated | SIL OFL (Google Fonts): web and apps |

**Fallbacks:** Fraunces: Georgia, serif. Inter: "Helvetica Neue", Arial, sans-serif (both as the app's stacks already write them).

### Logo

| Version | File | Use on |
| --- | --- | --- |
| Wordmark | assets/fernwood-logo.svg | Cream, Oat |
| Wordmark reversed | assets/fernwood-logo-reversed.svg | Forest, Deep Forest |

#### Logo usage

Each Header, Sidebar and Footer row names a version from the table above. Basis is `stated` (from a guide) or `inferred` (from the app's use). `—` is a rule neither source supports.

| Rule | Guidance | Basis |
| --- | --- | --- |
| Clear space | — | — |
| Minimum height | — | — |
| Header | Wordmark reversed | inferred |
| Sidebar | — | — |
| Footer | Wordmark reversed | inferred |
| Misuse | Never place the wordmark on photography without the Forest backing panel | stated |

### App chrome

How the app paints its own surfaces. Each cell is a Brand Palette name, `Not present` when the app has no such surface, or `—` for a gap. A value that matches no Brand Palette colour is discarded and recorded as `—`; the palette is never extended to fit the app.

#### Light

| Surface | Background | Text | Border | Active or link |
| --- | --- | --- | --- | --- |
| Header | Forest | Cream | — | Cream |
| Sidebar | Not present | — | — | — |
| Body | — | — | — | — |
| Footer | Not present | — | — | — |

**Source:** Header: src/components/Header.tsx (`bg-brand`, `text-cream` links, Cream account pill), tailwind.config.js. Body: src/styles/global.css (`body` white #FFFFFF and text #1F2328, `a` #1A73E8, borders #E5E7EB: none in the Brand Palette, so discarded). Sidebar and Footer: the app has neither.

### Contrast of brand pairings

Use is text (needs 4.5:1), large text (3:1: 24px and up, or 18.7px bold and up) or graphics (3:1). Logos and decoration are exempt.

| Foreground | Background | Use | Ratio | Passes |
| --- | --- | --- | --- | --- |
| Cream #F6F1E7 | Forest #2F5D50 | text | 6.66:1 | yes |
| Forest #2F5D50 | Cream #F6F1E7 | text | 6.66:1 | yes |
| Cream #F6F1E7 | Deep Forest #234740 | text | 9.11:1 | yes |
| Forest #2F5D50 | Oat #E9DDD6 | text | 5.63:1 | yes |
| Deep Forest #234740 | Oat #E9DDD6 | text | 7.71:1 | yes |
| Ember #C8553D | Cream #F6F1E7 | text | 3.87:1 | no |
| Ember #C8553D | Cream #F6F1E7 | large text | 3.87:1 | yes |
| Cream #F6F1E7 | Ember #C8553D | text | 3.87:1 | no |
| Cream #F6F1E7 | Ember #C8553D | large text | 3.87:1 | yes |
| Ember #C8553D | Forest #2F5D50 | graphics | 1.72:1 | no |

### Brand and product

Compared with the Code Audit of the Fernwood app:

- **Used:** Forest #2F5D50 (6 uses: primary button, secondary button outline and text, header background via `colors.brand`, account pill text, React Native order banner). Cream #F6F1E7 (4 uses: header links via `colors.cream`, account pill background, banner title). Oat #E9DDD6 (1 use: dark-roast tag background, matching the guide's "tags").
- **Defined, never used:** Deep Forest #234740 is the Tailwind `colors.brand-dark` key, with no references.
- **Near matches:** `--primary-hover` #284F44 (dead) sits between Forest and Deep Forest; #D7E3DE (banner subtitle) and #E3F1EC (decaf tag) are pale Forest tints the brand does not name.
- **Never used:** Ember #C8553D.
- **Off-brand in the product:** the body is white with cool grey text (#1F2328) rather than Cream and Forest; links and focus are blue #1A73E8; the header wordmark is white rather than Cream.

### Not defined by the brand

- Ink (text) colour: the guide sets no body text colour; the app uses #1F2328.
- Neutrals: no greys in the guide; the app uses cool greys (#1F2328 to #F3F4F6).
- Feedback colours: no error, warning, success or info colours; the app's come from Alert.tsx.
- Link and focus colour: the app's #1A73E8 is not a brand colour.
- Dark mode: not specified.

### Conflicts and open questions

- One guide only (v2, 2025); no conflicts between sources.
- The guide says the wordmark is Cream on Forest; the app's header sets it in white. Recorded the reversed wordmark for the Header, and Cream as the header text from its nav links.
- The app has no footer. Footer inferred as Wordmark reversed from the guide's Deep Forest footer background; confirm in /ds-generate.
- Clear space and minimum height: the guide is silent and the app gives no evidence.
- Deep Forest recorded as secondary though the guide describes it as Forest's hover and pressed shade plus the footer background.
- Both licences are known (SIL OFL); nothing to ask.
<!-- ds-skills:visual-identity:end -->

<!-- ds-skills:voice-and-tone:start -->
## Voice & tone

<!-- Written by /ds-voice on 2026-12-10. -->

EVAL-SENTINEL: this voice section must survive /ds-branding untouched.

- **Source:** assets
- **Sources read:** Fernwood brand guide (v2, 2025): Voice section, person, capitalisation, spelling and exclamation rules; Fernwood marketing copy samples: tone per moment and examples
- **Audience:** coffee lovers who subscribe for fresh beans at home; some know brewing well, many do not know the coffee words yet

### Voice

The personality the brand keeps in every sentence.

| We are | We are not | In practice |
| --- | --- | --- |
| Friendly | Over-familiar or gushing | Talk like the person behind the counter at your favourite café: "Pause, skip or switch roasts whenever you like." |
| Knowledgeable | Snobby or full of jargon | Explain coffee words the first time you use them: "Think blueberries, jasmine and a clean, tea-like finish." |
| Plain-spoken | Wordy | Short sentences, one idea each: "Your beans don't sit on a shelf." |

### Tone by moment

How the voice flexes in each moment of the product.

| Moment | Tone | Example |
| --- | --- | --- |
| Marketing and onboarding | Warm and confident, a little playful | "Coffee that tastes like it was roasted this week. Because it was." |
| Success and confirmation | Calm and reassuring, says what happens next | "Your subscription is paused until 14 March. We'll send you a reminder a few days before it starts again." |
| Empty states | Helpful, suggests one next step | "Nothing in here yet. Our Kitchen Table blend is a good place to start." |
| Errors and failures | Plain and calm, says what to do | "We couldn't take payment for your next delivery. Update your card and we'll get your beans roasting." |
| Destructive actions | Clear about the consequence, no guilt | "Cancel your subscription? You won't be charged again, and anything already roasting will still reach you." |
| Reminders and notifications | Friendly and brief | Not covered |

**Channel exceptions:** None. The new-roast email breaks the rules (capitalised subject, several exclamation marks, emoji) rather than following a different set; see Conflicts.

### Grammar and mechanics

- **Person:** "we" for Fernwood, "you" for the reader
- **Sentences:** short sentences, one idea each; explain coffee words the first time
- **Capitalisation:** sentence case everywhere, buttons included
- **Contractions:** yes: "we'll", "don't", "couldn't" (observed: marketing copy samples)
- **Punctuation:** one exclamation mark at most, and only when something is genuinely exciting; no emoji (observed: marketing copy samples); serial comma Not covered
- **Numbers, dates, times and currency:** "14 March", "two days", "two-minute quiz" (observed: marketing copy samples)
- **Spelling:** British English (en-GB)

### Word list

| Use | Avoid | Why |
| --- | --- | --- |
| roast | batch (alone) | the product term customers pick (observed: marketing copy samples) |
| pause, skip | freeze, hold | the words the subscription uses (observed: marketing copy samples) |
| beans | product, units | warmer and concrete (observed: marketing copy samples) |

**Product terms:** Fernwood, Kitchen Table blend, Ethiopia Guji, subscription, roast, delivery

### UI copy patterns

- **Buttons and links:** a verb and its object, in sentence case: "Start your subscription", "Keep my beans coming"
- **Errors:** what happened, then what to do: "We couldn't take payment… Update your card…"
- **Empty states:** why it's empty, and one next step
- **Confirmations:** name the action and its consequence: "You won't be charged again"
- **Form labels and hints:** Not covered
- **Alt text:** Not covered

### Examples

> Your beans don't sit on a shelf. They leave the roaster and head straight to you.

Short sentences, "you" for the reader, and a concrete promise instead of a claim about freshness.

**Rewrite:** "NEW ROAST ALERT!!! 🎉" becomes "A new roast has landed: Ethiopia Guji": sentence case, no exclamation marks, no emoji.

### Conflicts and open questions

- The new-roast email uses an all-caps subject, three exclamation marks, an emoji and a title-case button ("Add To My Delivery"), against the guide's sentence case and one-exclamation rule. The guide wins; the email is the example to rewrite.
- Reminders and notifications, form labels and alt text are Not covered by any source.
<!-- ds-skills:voice-and-tone:end -->
