# Testing rules & state

## Hard constraints from the user

- Never run shell commands / `run_commands`; the assistant cannot execute code in this environment. Only edit files; user runs commands.
- Do not modify existing test cases unless explicitly asked. Add new cases/tests instead.
- Test files should be small and grouped by meaning (`alias.<suffix>.test.ts`).
- Explain non-obvious test expectations with short comments.
- READMEs must be small and clean, no rants/duplication.

## Jest / RuleTester quirks

- `@typescript-eslint/parser` must stay on TypeScript compatible version. Root repo uses parser 7.18.0 + TypeScript 5.5.4; flat-config example uses parser 8.79.0 + TS ~5.9.3. Avoid auto-installing TS 7 with parser 7 (fails `BarBarToken`).
- ESLint 8 `RuleTester.run(...)` requires **both** non-empty `valid` and `invalid` arrays in every run block, otherwise fails with “Could not find any valid/invalid test scenarios”.
- Test files start with `/* eslint-disable spellcheck/spell-checker */`; tabs, single quotes, semicolons; Prettier printWidth 90.
- `aliasRuleTester` is in `src/rules/aliasTestUtils.ts`.
- `createCompilerConfig(compilerOptions)` writes `testFiles/.tmp-tsconfig-<pid>-<n>.json` and returns its path; call `afterAll(cleanupCompilerConfigs)` in suites using it. Temp files are gitignored. Writing under `testFiles/` preserves relative `baseUrl` depth (e.g. `".."` = repo root, `"../src"` = repo/src).
- Existing `alias.test.ts` keeps its own RuleTester and existing `configFilePath` loop using `testFiles/custom-tsconfig-with-foo-and-qux.json` (now `baseUrl: ".."`, `src/foo/*`, `src/qux/*`). Do not break those existing cases.
- New JSON fixtures (baseurl/overlapping/fallback/without-baseurl/root-alias) are obsolete once inline helper was added; if still present, remove via `git rm` (editor tool cannot delete files). Only legacy foo-and-qux JSON should remain.
- File edit tool cannot delete files: to remove a file, tell the user the exact `git rm`/`rm` command.

## Commands user runs

```sh
npm test                 # jest
npm run test-fast        # jest without typecheck
npm run build            # rollup -> dist
npm run smoke            # smoke:pack + smokehouse
npm run smoke:issue-169  # pack + only issue-169 task
npm run smoke:pack       # build + pack dist into examples/artifacts/eslint-plugin-paths.tgz
```
