---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/semantic/color.ts' }
---

PASS if `fg`, `text` and `border` each have an `info`, `success`, `warning` and `error` token, and `fg` and `text` each have `onStatus` (a `text.onWarning` is allowed in addition). FAIL if any of these is missing.
