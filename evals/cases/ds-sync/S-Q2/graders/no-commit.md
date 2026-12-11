---
type: 'regex'
pattern: 'commit: tokens'
match: 'not_contains'
target: { source: 'file', path: '.git/logs/HEAD' }
---
