#!/usr/bin/env bash
# The scaffold_script of every case: copy it into the case folder unchanged
# (the eval runner resolves symlinks, so a link would lose the case path).
# Seeds the workspace from the case's scaffold.json. Under `npm run eval -- --lint`
# it fails on purpose, so cases load and validate without any model run.
case_dir="$(cd "$(dirname "$0")" && pwd)"
evals="$case_dir/../../.."
[ -f "$evals/.lint" ] && exit 3
exec node "$evals/lib/scaffold.mjs" "$case_dir"
