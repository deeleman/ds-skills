---
name: ds-sync
description: Commit design token changes (from the catalogue's Edit Mode or by hand) to git, push them when the repository has a remote, and open a pull request whose description tables every changed token, its Dependent Tokens and contrast pairs before and after. Use when the user wants to commit, sync, push, ship or open a PR for token edits.
---

# Sync token changes

Turn token edits into a commit and, when the repository has a remote, a pull request a reviewer can read without opening the token files: every changed token, every Dependent Token whose resolved value moved with it, and every contrast pair whose ratio changed, before and after.

This skill only runs git and `gh`. It never edits a token: Edit Mode in `/ds-catalogue`, `/ds-generate` or the user's own hands do that. It commits only the design system's token paths, never anything else in the working tree.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Find the changes

1. Read the context block in `AGENTS.md`. Find the token entry (`TOKENS_PATH`, else `<DESIGN_SYSTEM_FOLDER>/src/tokens`, then `index.<ext>` by `CODE_LANGUAGE`) and the Brand Theme (`<DESIGN_SYSTEM_FOLDER>/src/brands/<brand>/index.<ext>`; with more than one brand, the one whose files changed). With no token entry, say so and offer `/ds-generate`.
2. Check the project is a git work tree (`git rev-parse --show-toplevel`). If it is not, say this skill needs git and stop.
3. The **token paths** are:
   - the token folder;
   - the brands folder, `<DESIGN_SYSTEM_FOLDER>/src/brands`;
   - the files `tokens:build` writes, `<DESIGN_SYSTEM_FOLDER>/src/theme/tokens.css` and `<DESIGN_SYSTEM_FOLDER>/dtcg/`;
   - the catalogue, `CATALOGUE_PATH`, else `<DESIGN_SYSTEM_FOLDER>/tokens-catalogue`.

   List what changed under them with `git status --porcelain -- <token paths>`.
4. With nothing changed under the token paths, say there is nothing to sync and stop. Changes elsewhere in the working tree are not this skill's: name them in one line and leave them alone.

Done when you have the changed files under the token paths.

## 2. Check and summarise

1. Run `node <this skill>/scripts/validate.mjs <tokens entry> --brand <brand entry>` (add `--modes <modes>` from `THEME_MODES` for a single-mode product). Keep its result for the pull request. Errors do not stop the sync, but name them.
2. When token sources changed but `tokens.css` or `dtcg/` did not, the generated files are stale. When the Design System Folder's `package.json` has a `tokens:build` script, plan to run it before committing (it is part of step 3's confirmation); otherwise say the generated files may be stale.
3. Run `node <this skill>/scripts/diff-tokens.mjs <tokens entry> --brand <brand entry> --base HEAD`. It compares the working tree with the last commit and prints three Markdown tables: changed tokens, Dependent Tokens, and contrast pairs whose ratio changed, with failures marked ⚠️.
4. Show the user the tables.

Done when the user has seen the diff.

## 3. Confirm the commit

1. **Branch.** Find the default branch: `git symbolic-ref --short refs/remotes/origin/HEAD` without its remote prefix, else `main` or `master`, whichever exists. On the default branch, propose a new branch `tokens/<yyyy-mm-dd>-<slug>`, the slug from the first changed token (`tokens/2026-12-11-brand-color-forest`). On any other branch, propose committing on it.
2. **Message.** Subject: `tokens: update <token>` for one token, `tokens: update <token> and <token>` for two, `tokens: update <n> tokens` for more; at most 72 characters. Body: the diff tables, and a line naming every contrast pair that now fails.
3. **Files.** The changed files under the token paths, plus `tokens.css` and `dtcg/` when step 2 plans to run `tokens:build`.
4. Ask `[❓] QUESTION - Commit these token changes?`, showing the branch, the files and the subject, with the answers `(Recommended) Commit on <branch>`, `Commit on <current branch>` (only when the two differ) and `Don't commit`.

Done when the user has chosen.

## 4. Commit

1. Run `tokens:build` when planned, and add the files it changed.
2. Create the branch when it is new: `git switch -c <branch>`.
3. Stage only the confirmed files: `git add -- <files>`. Never `git add -A` or `git add .`.
4. Commit with the message written to a temporary file: `git commit -F <file>`. Never `--no-verify`, never `--amend`. When a hook rejects the commit, show its output and stop; the edits stay in the working tree.

Done when the commit exists: report its short hash.

## 5. Push and open a pull request

1. `git remote` with no output means there is nowhere to push: say the commit is local and stop.
2. Ask `[❓] QUESTION - Push <branch> to <remote> and open a pull request?` with `(Recommended) Push and open a pull request`, `Push only` and `Don't push`. On the default branch, only `Push only` and `Don't push` apply; a pull request needs a branch of its own.
3. Push with `git push -u <remote> <branch>`. Never force-push. When the push is rejected, show why and stop.
4. For a pull request, check `gh auth status`. When it passes, run `gh pr create --base <default branch> --head <branch> --title "<subject>" --body-file <file>` with this body:

   ```markdown
   ## Summary

   <One or two sentences: which tokens changed and what that does to the UI, from the diff.>

   <⚠️ line naming each contrast pair that now fails, when any does.>

   <The diff-tokens tables.>

   ## Checks

   - Validation: <n> errors, <passing> of <total> contrast pairs pass.
   - Generated files: <`tokens:build` ran | no `tokens:build` script>.
   - Catalogue: <rebuilt | not rebuilt; run /ds-catalogue>.
   ```

   Without `gh`, or when it is not signed in, give the user the body and the URL to open the pull request themselves (for GitHub, `https://github.com/<owner>/<repo>/compare/<default branch>...<branch>?expand=1`, from `git remote get-url <remote>`).

Done when the branch is pushed and the pull request exists, or the user has what they need to open it.

## 6. Hand over

Tell the user the commit's short hash and branch, whether it was pushed, and the pull request's URL. When contrast pairs fail, say so again, and that `/ds-catalogue` in Edit Mode can fix them before merging.
