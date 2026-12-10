---
type: 'regex'
pattern: 'data-theme="dark"|prefers-color-scheme:\s*dark'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/theme/tokens.css' }
---
