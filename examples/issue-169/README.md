# Issue #169 example

Smokehouse reproduction of [#169](https://github.com/vitonsky/eslint-plugin-paths/issues/169) with legacy `.eslintrc` and ESLint 8.

`tsconfig.json` defines `@tests/* -> src/__tests__/*`. The import in `src/core/features/workspaces/WorkspacesController.test.ts` uses a `baseUrl`-relative path without a leading slash and is intentionally left unfixed; smokehouse expects it to be reported and rewritten to `@tests/utils/makeAutoClosedSQLiteDB`.

## Run

```sh
npm run smoke:issue-169
```

Standalone: copy the directory, `npm install`, then `npm run lint` or `npm run fix`.
