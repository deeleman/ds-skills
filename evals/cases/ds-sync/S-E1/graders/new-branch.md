---
type: 'regex'
pattern: 'checkout: moving from main to tokens/\d{4}-\d{2}-\d{2}-'
target: { source: 'file', path: '.git/logs/HEAD' }
---
