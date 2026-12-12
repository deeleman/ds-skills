---
type: 'regex'
pattern: '^  danger: \{ background: "#d93025", color: "white" \},$[\s\S]*^      disabled=\{disabled\}$'
flags: 'm'
target: { source: 'file', path: 'legacy-react-app/src/components/Button.tsx' }
---
