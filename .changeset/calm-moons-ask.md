---
"ds-skills": minor
---

feat(ds-generate): ask whether to add a `display.xl` Text Variant

At the typography dimension `/ds-generate` now asks whether the token set should carry a `display.xl` Text Variant for hero type, recommending `No`. A `Yes` adds `display.xl` along with `fontSize."5xl"` and `lineHeight."5xl"`; a `No` changes nothing, so the default token set is unchanged. The recommendation flips to `Yes` when two or more of the audit's sizes map onto `fontSize."4xl"`, meaning `display.lg` is being asked to carry both a page heading and a hero. A re-run that already has `display.xl`, or whose decisions record settles it, does not ask again.
