# Issue #169 — root-relative imports without leading slash

This smokehouse example reproduces [issue #169](https://github.com/vitonsky/eslint-plugin-paths/issues/169).

## Purpose

The fixture has a `tsconfig.json` with:

```json
{
	"compilerOptions": {
		"rootDir": ".",
		"baseUrl": ".",
		"paths": {
			"@tests/*": ["src/__tests__/*"]
		}
	}
}
```

A file outside the alias directory (`src/core/features/workspaces/WorkspacesController.test.ts`)
imports a module through a `baseUrl`-relative path without a leading slash:

```ts
import { makeAutoClosedSQLiteDB } from 'src/__tests__/utils/makeAutoClosedSQLiteDB';
```

The expected fix is:

```ts
import { makeAutoClosedSQLiteDB } from '@tests/utils/makeAutoClosedSQLiteDB';
```

## What it proves

- The rule reacts to bare `baseUrl`/`rootDir`-relative imports, not only paths starting with `.`, `/`, or `~`.
- Resolution uses the tsconfig base directory/`baseUrl` instead of the process working directory.
- `eslint --fix` rewrites the import to the matching alias.
- The behavior works with the packed npm tarball installed into a clean workspace using legacy `.eslintrc` ESLint config.

Smokehouse checks, in order:

1. `eslint` reports `Update import to @tests/utils/makeAutoClosedSQLiteDB` (exit `1`).
2. `eslint --fix` succeeds (exit `0`).
3. The file no longer contains the bare path and contains `@tests/utils/makeAutoClosedSQLiteDB`.

## Run

```sh
npm run smoke:issue-169
```

The fixture intentionally contains the unfixed import; run smokehouse rather than editing the fixture in place.
