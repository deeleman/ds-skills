---
status: accepted
---

# Evals live outside the plugin; e2e evals run in CI

The skills are prompts, so unit tests of the shared scripts cannot tell whether a skill:
- fires on the right request;
- asks the right question at the right point;
- respects context keys already set;
- produces a token set that passes its own gates.

An eval suite run with `claude plugin eval` can. That command looks for a suite inside the plugin (`evals/` by default), but `plugins/ds-skills/` is the only folder users receive, so a suite there would ship to every user.

The suite therefore lives in `evals/` at the repo root. `scripts/eval.mjs` runs `claude plugin eval .` with `--eval-dir evals`. That makes the repo root the containment root, and each case loads the plugin with `plugins: ["../../../../plugins/ds-skills"]`. Nothing in the plugin changes.

Cases start from a workspace that a scaffold seeds as the operator:
- Each case's `scaffold.sh` copies repo fixtures and the golden audits in `evals/fixtures/`, as listed in its `scaffold.json`.
- Fixtures are never duplicated into the suite, so they cannot drift.
- Every `scaffold.sh` is an identical copy of `evals/lib/scaffold.sh`. The runner resolves symlinks, so a link would lose the case's own path.

Three things learned from running the suite shape how cases are written:
- **No question tool.** Eval runs have no `AskUserQuestion`. A question case checks for the `[❓] QUESTION - ` text in the final message. An e2e case tells the skill to take the recommended answer, or one the prompt gives, instead of stopping.
- **Plugin files need a grant.** Skills read their own references and run their own scripts, which sit outside the run's working directory. The runner grants `Read(//<plugin path>/**)`.
- **Bash will not start everywhere.** The Bash sandbox refuses to start on a machine whose AWS config has a `credential_process`. It cannot fence off what such a process reads. So e2e and known-gap cases, which need Bash for the skills' Node scripts and `tsc`, run in CI (`.github/workflows/evals.yml`, nightly and on demand). Locally, `npm run eval` runs the trigger and question cases. `EVALS_E2E=1` opts in on a machine without such a profile.

## Considered Options

- **Ship the suite inside the plugin.** Simplest, and the officially supported layout. Rejected: users would receive the cases and fixtures.
- **A separate wrapper plugin in `evals/`.** Rejected: its containment root would be `evals/`, so cases could not load `../plugins/ds-skills`.
- **A custom harness around `claude -p`.** Rejected: it would reimplement graders, sandboxing and reporting that `claude plugin eval` already provides.
