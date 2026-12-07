---
status: accepted
---

# AGENTS.md holds the design system context; CLAUDE.md imports it

Skills persist project settings (Design System Folder, tokens and catalogue paths, audit file paths, Target Platform, Form Factor, Theme Mode) in a fenced `## Design System` block in `AGENTS.md`, creating the file if needed, and ensure `CLAUDE.md` exists and contains `@AGENTS.md`. `AGENTS.md` is read by Codex, Cursor and most other agents, while Claude Code follows the import, so one file serves every harness. This repo follows the same convention for its own contributor instructions, deliberately reversing the original note that had `AGENTS.md` point to `CLAUDE.md`, so the kit practises what it writes into users' projects.

## Considered Options

- **Write to whichever of `CLAUDE.md` / `AGENTS.md` already exists.** Rejected: context would land in different files across projects, and later skills would have to search both.
- **A dedicated config file (e.g. `ds.config.json`).** Rejected: agents do not load it automatically, so every skill would need to re-read it and the context would be invisible to ordinary sessions.
