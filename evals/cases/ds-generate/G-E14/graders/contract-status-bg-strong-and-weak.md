---
type: 'regex'
pattern: '(?=[\s\S]*\binfo:\s*\{[^}]*\bstrong\b[^}]*\bweak\b|[\s\S]*\binfo:\s*\{[^}]*\bweak\b[^}]*\bstrong\b)(?=[\s\S]*\bsuccess:\s*\{[^}]*\bstrong\b[^}]*\bweak\b|[\s\S]*\bsuccess:\s*\{[^}]*\bweak\b[^}]*\bstrong\b)(?=[\s\S]*\bwarning:\s*\{[^}]*\bstrong\b[^}]*\bweak\b|[\s\S]*\bwarning:\s*\{[^}]*\bweak\b[^}]*\bstrong\b)(?=[\s\S]*\berror:\s*\{[^}]*\bstrong\b[^}]*\bweak\b|[\s\S]*\berror:\s*\{[^}]*\bweak\b[^}]*\bstrong\b)[\s\S]'
target: { source: 'file', path: 'packages/design-system/src/tokens/semantic/color.js' }
---
