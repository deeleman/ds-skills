---
status: accepted
---

# Porting a legacy component is a mode of /ds-component-spec

Teams moving off a legacy design system want each old component respecified under the new tokens, not rebuilt from a blank page. `/ds-component-spec port [path]` does this. It reads the legacy component first, then runs the usual create flow with answers suggested from the code, and writes an ordinary Component Spec (ADR 0011) with four port-only parts: a `Ported from` row, a line in the Abstract, a migration table in the API, and a Legacy value column in the Design tokens table.

- **A mode, not a skill.** Skill names cannot hold a colon, so `/ds-component-spec:port` is not available. A separate skill would repeat the whole create flow. The `port` argument, and requests to port or migrate a component, switch the mode on.
- **Tokens by role, not by value.** A new design system changes values on purpose, so the nearest colour is no evidence. Each legacy value maps to the token that plays its role, or becomes a New Token Candidate. `extract.mjs`, shipped for `/ds-audit`, lists the legacy values; no matching script is needed.
- **Conventions and accessibility come from this design system.** Props are renamed to its conventions, accessibility follows the WAI-ARIA pattern, and the migration table records every change so callers can be moved over.
- **Legacy code is read-only.** It may sit in another codebase on the machine. The spec records its path relative to the workspace, or to its own git root, rather than an absolute path.

## Considered Options

- **Match tokens by nearest value with a script.** Rejected: it maps a legacy brand colour to whatever is closest, not to what plays its role, and hides the decisions reviewers should see.
- **Generate the new component's code directly from the legacy one.** Rejected: specs are reviewed before code exists (ADR 0011), and a port is the moment the API is most likely to change.
