# Brand interview

For products with no brand assets yet. The goal is the same Visual identity section, built from the user's intent instead of a guide, marked `Source: interview`. Ask one round at a time, each question with your recommended answer, and build on the previous answers.

## Round 1: personality

- **What the product is and who it serves**, in a sentence.
- **Three to five personality words** (calm, precise, playful, premium, friendly, technical…). Offer a set that fits the product as the recommendation.
- **Brands they admire** for their look, and brands they want to look nothing like.
- **Anything already decided:** a logo sketch, a colour someone insists on, a font they already use.

## Round 2: palette

Propose two or three palette directions that fit round 1. Each direction is one to three brand colours with a name, a hex value and a one-line rationale tied to the personality words. Check each primary candidate with `node <this skill>/scripts/contrast.mjs "<colour>" "#FFFFFF"` and say whether it can carry white text (4.5:1), only large text and graphics (3:1), or only decoration. Ask the user to pick a direction or adjust it.

## Round 3: typography

Propose one or two pairings (a display family and a text family, or one family for both) that fit the personality, preferring families licensed for both web and apps (SIL Open Font License families from Google Fonts are the safe default). Give weights and what each is for. Ask the user to pick or adjust.

## Done

When the user has chosen a palette and a pairing. Write the section as the template describes, with:

- **Sources read:** "Interview on YYYY-MM-DD", with the admired and avoided brands.
- **Personality:** the words chosen in round 1.
- **Logo:** "None provided" unless the user shared one.
