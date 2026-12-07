# Changesets

Every PR that changes a shipped skill, script or manifest adds a changeset:

```sh
npm run changeset
```

Pick `patch` for fixes and wording, `minor` for new skills or new behaviour, `major` for changes to generated output that break projects already using the kit. On merge to `main`, the Release workflow opens a "chore: version skills" PR that bumps `package.json`, syncs `.claude-plugin/plugin.json` and writes `CHANGELOG.md`.
