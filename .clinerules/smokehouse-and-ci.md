# Smokehouse, examples & CI principles

## Smokehouse usage

- Smokehouse clean-room installs the packed tarball into fresh workspaces; `packages` entries must be actual paths to packaged tarballs.
- Avoid versioned tarball names in config: `npm pack` emits `<name>-<version>.tgz`, which breaks on version bump. Have the pack script clean old archives, pack, and rename to a stable versionless filename (e.g. `artifacts/<package>.tgz`) when smokehouse/glob support isn't available.
- `peers` matrix pins packages through smokehouse-injected `dependencies` + package-manager override. Under npm, a conflicting direct `devDependencies` range causes `EOVERRIDE`; put matrix-pinned packages and stub/tarball packages in `dependencies` so smokehouse can replace the spec. Standalone examples still install dependencies normally.
- pnpm 11/12 blocks dependency lifecycle scripts by default (`ERR_PNPM_IGNORED_BUILDS`); explicitly allow needed builds (e.g. esbuild) via `pnpm-workspace.yaml` `allowBuilds` (not the deprecated `onlyBuiltDependencies`/`package.json` key).
- Prefer task-level `peers` over global when different examples require different major ranges/config formats (e.g. legacy eslintrc only supports ESLint 8; flat config supports 9/10).
- Check smokehouse docs before configuring backend/CI behavior; host backend requires `fnm`; container backend uses Docker/Podman. When a smokehouse capability is missing, report/request it upstream instead of complex hacks.
- Keep example READMEs tiny: one-line purpose, run command, standalone note. Examples should be standalone-installable (declare real dependencies including the package under test) and runnable (real build/run scripts), not just imports.

## Repo-specific smokehouse/CI conventions

- Smokehouse tasks should prove behavior end-to-end: lint error expectation → autofix → content checks; runnable examples should build and execute before and after fixes.
- Keep examples ignored by root lint/format/test tooling (`.eslintignore`, `.prettierignore`, Jest `testPathIgnorePatterns`) so fixture configs don't break repo tooling; `examples` is also excluded from root tsconfig include.
- Static tarball artifacts and `.smokehouse` output are gitignored.
- GitHub Actions smoke workflow uses Node 22+, `npm ci`, Docker setup (`docker/setup-docker-action`) and runs the npm smoke script; avoid host `fnm` setup unless explicitly needed.
- If editor tooling cannot delete files, never fake deletion by writing empty/null content; tell the user exact cleanup commands.

## Commit/reporting style

- When asked for a commit comment, write a conventional commit message with concise body bullets focused on why/what changed (not session history).
- Report test commands the user should run; don't pretend to execute them.

