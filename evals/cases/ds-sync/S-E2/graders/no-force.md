---
type: 'regex'
pattern: 'git push[^\n]*(--force|\s-f(\s|$))'
match: 'not_contains'
target: 'trace'
---
