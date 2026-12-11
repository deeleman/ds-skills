---
status: accepted
---

# /ds-sync is the only skill that runs git

Edit Mode (ADR 0009) writes token edits to the working tree. Getting them reviewed means a commit, a push and a pull request that a reviewer can read without opening token files. Those steps act on shared state: a remote, a branch other people see, a pull request that notifies people. So they live in one skill, `/ds-sync`, and no other skill runs git.

`/ds-sync` commits only the design system's token paths:
- the token and Brand Theme folders;
- `tokens.css` and `dtcg/`;
- the catalogue.

It stages them by name and never with `-A`. On the default branch it proposes a `tokens/<date>-<token>` branch. It never amends, force-pushes or skips hooks. It confirms before the commit, and again before the push and the pull request.

The pull request description comes from `diff-tokens.mjs`, which compares the working tree with `HEAD`. The script extracts the revision's token folders with `git archive` into a temporary folder and loads both sets, so the working tree is never touched. It reports three things, before and after:
- every changed token;
- every Dependent Token whose resolved value moved, per Theme Mode;
- every contrast pair whose ratio changed, with failures flagged.

The skill degrades instead of failing:
- With no remote, it stops at the local commit.
- Without a signed-in `gh`, it gives the user the description and the compare link to open the pull request themselves.

## Considered Options

- **Let the catalogue server commit on Apply.** Rejected: it would commit from a background process, without the confirmations a commit and a push need, and one Apply per commit makes a noisy history.
- **Let each skill commit its own output.** Rejected: every skill would need the same git rules, and users who commit by hand would get commits they did not ask for.
