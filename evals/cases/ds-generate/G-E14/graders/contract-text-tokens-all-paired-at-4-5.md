---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/semantic/pairs.js' }
---

PASS if every text colour token is paired at min 4.5: text.primary, text.secondary and text.tertiary on bg.neutral.default, bg.neutral.subtle and bg.raised.default; text.inverse.primary and text.inverse.secondary on bg.inverse.default; text.brand on bg.neutral.default; text.onBrand on bg.brand.strong; text.accent and text.onAccent when those tokens exist; the status text tokens. text.disabled must have no pair. FAIL if any text token other than text.disabled is missing or uses a minimum below 4.5.
