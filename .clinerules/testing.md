# Testing principles

## Working constraints

- Never run shell commands/code; only edit files. Leave commands for the user and ask for results.
- Do not change existing test cases unless explicitly allowed; append new cases/new files. Preserve existing expectations even when refactoring structure.
- Keep test files small and grouped by meaning (`<rule>.<topic>.test.ts`); shared setup belongs in a helper (e.g. `aliasTestUtils.ts`).
- Add a short comment above non-obvious cases explaining why they are valid/invalid.

## RuleTester (ESLint 8) behavior

- Every `RuleTester.run` block needs **both** non-empty `valid` and `invalid` arrays; otherwise it throws “Could not find any valid/invalid test scenarios”.
- If a failing case is expected, include the exact diagnostic text; for fixes include expected `output`. Expectation order/content must match rule messages.
- `RuleTester` runs against the actual filesystem/config parser; `configFilePath` must point to an existent file at runtime.

## Compiler-config fixtures

- Prefer inline config objects over many committed JSON fixtures: use a helper that writes a temporary config into a directory at the correct depth (relative `baseUrl`/`paths` depend on config file location), returns the path, and register cleanup in `afterAll`.
- Temp files should be gitignored as a safety net and cleaned up deterministically.
- Existing legacy JSON fixtures referenced by old hard-coded test paths should stay until those cases are explicitly migrated.
- Remember relative path depth: configs placed in `testFiles/` need `baseUrl: ".."` to mean package root and `"../src"` for `src/`.

## Dependency/tooling traps

- Pin compatible parser/TypeScript versions when adding TypeScript examples: latest TypeScript may be unsupported by an older `@typescript-eslint/parser` (symptom: missing AST `SyntaxKind` properties). Don't let npm auto-resolve incompatible majors.
- Test files follow repo style: tabs, single quotes, semicolons, printWidth 90, and a file-level `/* eslint-disable spellcheck/spell-checker */` when needed.
- If fixtures become obsolete, the edit tool cannot delete files—tell the user exact `git rm`/`rm` commands instead of emptying/corrupting them.

## Verification

User runs `npm test`, `npm run test-fast`, `npm run build`, `npm run smoke` / task-specific smoke commands. Report what you changed and exactly which command the user should run.

