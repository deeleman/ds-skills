---
type: 'regex'
pattern: '"(?:typescript|@types/react)"'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/package.json' }
---
