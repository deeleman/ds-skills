---
stage: evolve
order: 8
tagline: Ship token edits as a pull request reviewers can actually read.
description: Commit token changes, push them and open a pull request with before and after tables of every changed token, Dependent Token and contrast pair.
produces: A commit and a pull request
reads:
  - Changes under your design system's token paths
  - The last commit, to compare against
writes:
  - A commit, on a new `tokens/<date>-<token>` branch when you're on the default branch
  - A pull request, through the GitHub CLI
examples:
  - prompt: /ds-sync
    note: Shows the branch, files and message, and asks before committing.
  - prompt: Open a PR for the token changes I made in the catalogue
    note: The same flow, asked in your own words.
can:
  - Find changes only under your token paths, and leave everything else in your working tree alone.
  - Validate the token set, and run `tokens:build` first when generated files are stale.
  - Summarise every changed token, every Dependent Token that moved with it, and every contrast pair whose ratio changed.
  - Push and open a pull request with `gh`, or give you the description and link when `gh` isn't available.
cannot:
  - Edit a token. Edit Mode in `/ds-catalogue`, `/ds-generate` or your own hands do that.
  - Amend, force-push or skip hooks. Ever.
  - Stage anything outside your token paths.
faq:
  - q: Do I need a remote?
    a: No. Without one, it stops at the local commit.
  - q: Do I need the GitHub CLI?
    a: Only for it to open the pull request for you. Without `gh`, it hands you the description and the link.
  - q: What if a commit hook fails?
    a: It shows the hook's output and stops. Your edits stay in the working tree.
next:
  - skill: ds-catalogue
    why: Back to the catalogue for the next round of edits.
---

## What it does

Token changes are hard to review as a diff of numbers. `/ds-sync` turns them into tables a reviewer can read at a glance:

- **Every changed token**, before and after.
- **Every Dependent Token** whose resolved value moved with it, per Theme Mode.
- **Every contrast pair** whose ratio changed, with the ones below the contract minimum flagged.

It checks the token set, commits only the token paths, pushes and opens the pull request with those tables in its description. It's the only ds-skills skill that runs git.

## When to use it

After applying edits in the catalogue's Edit Mode, or after changing token files by hand.
