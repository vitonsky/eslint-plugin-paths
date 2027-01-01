# Smokehouse, examples, CI

## Smokehouse manifest (`smoke.config.yml`)

- `node: lts`, `log: verbose`, `pm: [npm, pnpm]`, `backends.containers` container backend concurrency 6 (local run requirements may vary user-side).
- `packages`: `examples/artifacts/eslint-plugin-paths.tgz` — static versionless filename. Smokehouse packages do not support globs (issue #103). `npm run smoke:pack` builds `dist`, cleans old tgz, runs `npm pack`, and renames `eslint-plugin-paths-*.tgz` to `eslint-plugin-paths.tgz`.
- Tasks:
  - `issue-169-root-dir-paths`, dir `examples/issue-169`, `peers: eslint: ["^8.57.0"]`, lint expects error `Update import to @tests/utils/makeAutoClosedSQLiteDB`, fix exits 0, cat checks fixed import.
  - `flat-config`, dir `examples/flat-config`, `peers: eslint: ["^9.0.0", "^10.0.0"]`; builds/runs greeting (`Hello WORLD! FLAT CONFIG DEMO`) before lint, expects 6 eslint diagnostics, fixes, rebuilds/runs same output, cat assertions.
- Peers matrix gotcha: smokehouse pins peers via `dependencies[peer]` + override. Under npm, a direct `devDependencies` range conflicts (`EOVERRIDE`). Keep matrix-pinned packages (eslint for flat-config, eslint-plugin-paths in examples) in `dependencies` so smokehouse overwrites the spec; standalone installs still work. Smokehouse issue #104 tracks this.
- pnpm 11/12 blocks dependency build scripts by default (`ERR_PNPM_IGNORED_BUILDS`); `examples/flat-config/pnpm-workspace.yaml` has `allowBuilds: { esbuild: true }`.

## Examples (must be standalone-installable)

- Both examples declare `"eslint-plugin-paths": "^1.1.0"` in `dependencies` (smokehouse replaces with packed tarball; putting stubs/peers in dependencies avoids npm EOVERRIDE).
- `examples/issue-169`: legacy `.eslintrc.json`, ESLint 8.57.1, parser 7.18.0, TS ~5.5.4; tsconfig `@tests/* -> src/__tests__/*`; importer `src/core/features/workspaces/WorkspacesController.test.ts` intentionally has bare `src/__tests__/utils/makeAutoClosedSQLiteDB` import.
- `examples/flat-config`: TS greeting demo built by esbuild (`npm run build` → dist/index.cjs, `npm start`), flat `eslint.config.mjs` with `@typescript-eslint/parser`, aliases `@foo/*`, `@utils/*`, `@config/*`; intentionally invalid imports in `src/index.ts` and `src/foo/index.ts` covering bare baseUrl, relative dir imports, nested targets, cross-alias relative import, double quotes. Legacy `.js` files were emptied and gitignored (`examples/flat-config/src/**/*.js`) because editor cannot delete; remove locally if still around.
- Example READMEs are intentionally short: title, one-line purpose/summary, Run command, standalone instruction. Keep them minimal.

## CI

- `.github/workflows/smoke.yml`: checkout, setup-node 22 (`cache: npm`), `npm ci`, `docker/setup-docker-action@v5`, `npm run smoke`, upload `.smokehouse/out` on failure. No fnm install so smokehouse auto-selects container backend. Triggers push/PR on `master` + workflow_dispatch.
- Smokehouse CI docs/features feedback issues created in `primebitsorg/smokehouse`: #101 docs GitHub Actions example (our workflow posted), #102 GitHub Action request, #103 glob support in packages, #104 peers devDependencies EOVERIDE. Comment on #101 explains static tarball rename workaround and links #103.

## Repo housekeeping

- `.gitignore`: artifacts, `.smokehouse`, examples/artifacts/*.tgz, legacy flat-config `.js`, temp test configs.
- `.eslintignore` / `.prettierignore`: `/examples`.
- `jest.config.js`: `testPathIgnorePatterns: ['/node_modules/', '/examples/']`.
- Root README documents flat config setup, root/baseUrl-relative behavior, inside-alias policy, `configFilePath` (config-dir-relative) and `ignoredPaths`.
- Conventional commit-style messages when user asks for a “comment” for git commit.
