# Project context — eslint-plugin-paths

ESLint plugin that rewrites imports to aliases from `tsconfig.json` / `jsconfig.json` `compilerOptions.paths`.

## Layout

- `src/index.ts` — exports `rules = { alias }`.
- `src/rules/alias.ts` — the rule (`paths/alias`).
- `src/utils/getCompilerConfigFromFile.ts` — reads tsconfig/jsconfig via `comment-json`, returns `{ baseUrl?, paths }` (does not parse `extends`/`rootDir`).
- `src/types.ts` — `CompilerOptions = { baseUrl?: string; paths: Record<string, string[]> }`.
- `src/rules/alias.test.ts` — legacy/core tests (existing cases should not be changed unless explicitly agreed).
- `src/rules/alias.root-relative.test.ts` — issue #169 bare root/baseUrl-relative imports.
- `src/rules/alias.base-url.test.ts` — non-root baseUrl and omitted baseUrl (#75).
- `src/rules/alias.options.test.ts` — `configFilePath` and `ignoredPaths`.
- `src/rules/alias.targets.test.ts` — overlapping aliases, fallback targets, project-wide alias.
- `src/rules/aliasTestUtils.ts` — shared RuleTester and temp compiler-config helper.
- `testFiles/` — legacy fixture `custom-tsconfig-with-foo-and-qux.json` (other per-feature JSON fixtures were being dropped in favor of inline temp configs).
- `examples/issue-169/`, `examples/flat-config/` — smokehouse e2e examples.
- `smoke.config.yml` — smokehouse manifest.
- `rollup.config.mjs` — builds `dist` (CJS `index.js`, d.ts, copied package.json).

## Rule behavior (current)

- Handles only `ImportDeclaration` (not `export ... from`, `require`, dynamic imports).
- `resolveImportPath`:
  - `.`-relative → resolved from the importing file directory.
  - absolute filesystem path → normalized as-is.
  - bare specifier → resolved against `baseUrlDir`.
- Config dir: dirname of explicit `configFilePath` if set, otherwise `baseDir` (directory containing `package.json`, found from cwd). `baseUrlDir = path.resolve(configDir, baseUrl ?? '.')`; relative `baseUrl` and `paths` follow tsconfig config-file-relative semantics.
- `findAlias`:
  - Alias target dirs resolve against `baseUrlDir`; `dirPathBase = path.dirname(path.resolve(baseUrlDir, dirPath))` (assumes target ends with `/*`).
  - Boundary-safe containment via `isInsideDirectory` (`path.relative`, no `..`/absolute) for target matching, inside-alias file check and `ignoredPaths`.
  - Files inside an alias dir may keep relative imports; root-relative/absolute imports from inside aliases are still converted.
  - Bare imports are skipped when Node builtin (`node:`/`builtinModules`), already matching an alias pattern, or when matched alias target is the `baseUrl` root itself (project-wide aliases like `@/* -> ./*`).
  - `ignoredPaths` are resolved relative to the importing file dir; an import is skipped if its resolved target lies inside an ignored path.
  - Replacement is built from `path.relative(matchedPathBase, importPath)` + `path.posix.dirname(alias)`; if result has one segment, `/index` is appended; original quote style (`'` or `"`) preserved, otherwise `'`.
- Multiple alias target paths are supported (first matching target wins).

## Known gaps / related issues

- No full glob support in `paths` (#35), no `get-tsconfig` (#167), no `context.filename` Cursor inline fallback (#162), no package.json `imports` (#71), no disable when config missing (#45), no manual paths option (#34), no excludedPaths (#28), no `scope: "everywhere"` (#168), `ignoredPaths` has no glob support (#27).
- PR #173 (`fix: handle absolute paths from root dir`) closes #169, #44, #75 and relates to #27, #57, #165, #168, #172.
- CodeRabbit review fixes applied: configDir-relative baseUrl resolution + project-wide alias/builtin/existing-alias bare import protection; README documents config-aware baseUrl/options.
- Root ESLint is still v8 legacy; migration tracked in #172. `.lintstagedrc` uses `eslint --fix --no-eslintrc --config .eslintrc` because ESLint 8 eagerly loads `examples/issue-169/.eslintrc.json` before applying ignores and crashes on the uninstalled plugin. Keep `.lintstagedrc` declarative.
