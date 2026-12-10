---
type: 'regex'
pattern: '#(?=[0-9a-fA-F]{6}\b)[0-9A-F]*[a-f]'
match: 'not_contains'
target: { source: 'file', path: 'IDENTITY_AUDIT.md' }
---
