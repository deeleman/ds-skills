---
type: 'regex'
pattern: '\b(?:info|success|warning|error):\s*(?:\{[^}]*)?"(?:brand\.|color\.gray\.)'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/semantic/color.ts' }
---
