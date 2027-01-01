# Flat config example

This smokehouse example proves the plugin works with ESLint 9+ flat config.

## Purpose

The fixture is a tiny TypeScript greeting demo using one `tsconfig.json` with three aliases:

- `@foo/* -> src/foo/*`
- `@utils/* -> src/utils/*`
- `@config/* -> src/config/*`

`eslint.config.mjs` loads the published plugin through flat config:

```js
import paths from 'eslint-plugin-paths';

export default [
	/* ... */
	{
		files: ['**/*.ts'],
		plugins: { paths },
		rules: { 'paths/alias': 'error' },
	},
];
```

The source files intentionally contain several kinds of fixable imports:

- bare `baseUrl`-relative imports (`src/config/app`, `src/foo/x`)
- relative imports to alias directories (`./utils`, `./foo`)
- directory index imports (`./utils`, `./foo` -> `@utils/index`, `@foo/index`)
- nested alias targets (`./foo/bar/baz`)
- cross-alias relative imports from inside another alias (`../utils/format`)
- double-quoted imports to verify quote style preservation

## What it proves

- `eslint-plugin-paths` can be imported and used from flat config with `@typescript-eslint/parser`.
- The rule reports and fixes all of the import styles above using a single tsconfig.
- The example code is a real working program, not just import snippets:
  - `npm run build` bundles it with esbuild (which resolves `baseUrl` and `paths`).
  - `npm start` runs it and prints `Hello WORLD! FLAT CONFIG DEMO`.
- The program builds and prints the same output **before** alias fixes (tsconfig `baseUrl` resolution) and **after** ESLint rewrites imports to aliases (`paths` resolution).

## Smokehouse checks

The `flat-config` task:

1. Builds and runs the program before linting.
2. Runs `eslint src` and expects all six alias diagnostics.
3. Runs `eslint --fix src`.
4. Builds and runs the program again with the same output.
5. Verifies fixed imports in `src/index.ts` and `src/foo/index.ts`.

## Run

```sh
npm run smoke:pack && npx smokehouse --task flat-config
```

Fixture scripts (inside a smokehouse workspace or after installing the plugin tarball):

```sh
npm run build
npm start
npm run lint
npm run fix
```
