---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/semantic/pairs.ts' }
---

The file lists contrast pairs, possibly built with helpers such as flatMap over a list of statuses. PASS if, for each of info, success, warning and error, the pairs include `text.<status>` on `bg.<status>.weak` and on `bg.neutral.default` at min 4.5, and `text.onStatus` (or `text.onWarning` for warning) on `bg.<status>.strong` at min 4.5. FAIL otherwise.
