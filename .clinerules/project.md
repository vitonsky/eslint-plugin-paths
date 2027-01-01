# Project principles — eslint-plugin-paths

## Architecture

- The package exports one ESLint rule (`paths/alias`) that rewrites imports to aliases from `tsconfig.json` / `jsconfig.json` `compilerOptions.paths`.
- Config reading lives in `src/utils/getCompilerConfigFromFile.ts`; it currently returns only raw `{ baseUrl?, paths }` and does not resolve `extends`/`rootDir`.
- Rule behavior should stay pure enough to reason about from import specifiers + config: relative imports resolve from the importing file, absolute filesystem paths normalize as-is, bare specifiers resolve from the effective base directory.
- Always use boundary-aware checks (`path.relative`/`isInsideDirectory`) for "is inside directory"; never raw `startsWith` (prefix collisions like `src/foo` vs `src/foobar`).
- Config-relative semantics matter: when a config file path is explicit, relative `baseUrl`/`paths` belong to that config's directory; when using the default package config it's the package dir.
- Preserve existing rule policies unless explicitly asked to change them: files inside an alias directory may keep relative imports, while root-relative/absolute imports are converted; quote style and `/index` fallback are preserved.
- Bare imports are dangerous to rewrite blindly: skip Node built-ins, existing alias specifiers, and aliases covering the base root itself so package imports are not turned into local paths.
- Multiple alias targets are first-match-wins; document/rely on this deliberately.
- The rule currently handles only `ImportDeclaration`; don't imply support for `require`, dynamic import, or `export ... from` unless implemented.

## Known limitations

Keep in mind these are not implemented (verify issue tracker before assuming): full glob patterns in `paths`, `extends`/`get-tsconfig` parsing, manual paths option, excluded paths/inverting aliases, `scope: "everywhere"`, glob support in `ignoredPaths`, `context.filename` fallback for inline editors.

## Tooling traps

- ESLint 8 legacy config eagerly loads nested `.eslintrc` files (including fixture configs) before `.eslintignore`; avoid introducing nested configs that reference uninstalled plugins. If root lint-staged hits this, keep `.lintstagedrc`/husky config declarative and avoid JS-function lint-staged configs.
- Prefer root-cause fixes over workarounds; if a workaround is necessary, isolate it and explain the tradeoff.
- Check existing tests/fixtures before changing resolver semantics; backwards-compatible behavior encoded in old tests is usually intentional unless the task says otherwise.

