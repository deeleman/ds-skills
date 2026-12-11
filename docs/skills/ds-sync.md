# /ds-sync

Commits your token changes and, when the repository has a remote, pushes them and opens a pull request that shows exactly what changed.

## When to use it

After applying edits in the catalogue's [Edit Mode](ds-catalogue.md#edit-mode), or after changing token files by hand. It is the only ds-skills skill that runs git.

## What it does

- **Finds the changes** under your design system's token paths only: the token and Brand Theme files, `tokens.css`, `dtcg/` and the catalogue. Anything else in your working tree is left alone.
- **Checks them:** validates the token set, and runs `tokens:build` first when the generated files are stale.
- **Summarises them** against the last commit:
  - every changed token, before and after;
  - every Dependent Token whose resolved value moved with it, per Theme Mode;
  - every contrast pair whose ratio changed, with the ones below the contract minimum flagged.
- **Commits** on a new `tokens/<date>-<token>` branch when you are on the default branch. It never amends, force-pushes or skips hooks.
- **Pushes and opens a pull request** with `gh`, its description holding the summary tables and the checks. Without `gh`, it gives you the description and the link to open the pull request yourself. Without a remote, it stops at the local commit.

## What it asks

Whether to commit, showing the branch, files and message, then whether to push and open a pull request.

## Requirements

A token set from `/ds-generate` in a git repository. Node 22.18 or later. The GitHub CLI (`gh`), signed in, to open the pull request for you.
