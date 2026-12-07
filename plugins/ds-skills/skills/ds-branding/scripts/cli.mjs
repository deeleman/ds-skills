// Copied from shared/scripts/cli.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Helpers for scripts that are both importable modules and command-line tools.

import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * True when the module at `moduleUrl` is the script Node was asked to run.
 * Resolves symlinks on both sides, because `npx skills` links skill folders
 * into agent directories. (`import.meta.main` needs Node 24.)
 */
export function isMain(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}
