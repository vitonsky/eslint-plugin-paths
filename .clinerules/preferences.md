# User preferences & working style

- **Never run shell commands** (`run_commands` is disallowed); only edit files. Ask/leave commands for the user to run and report results.
- Do not run project code yourself; use smokehouse/test scripts as the verification path for the user.
- Keep responses/tests/READMEs concise and clean; no rants or duplicated boilerplate.
- Do not change existing test cases unless explicitly requested; add new tests/cases and keep example READMEs short.
- Prefer declarative configs (e.g. keep `.lintstagedrc` JSON, no JS function config hacks) and minimal, targeted fixes.
- When user asks for a “comment” for git, provide a conventional-commit message code block.
- If a tool limitation prevents something (e.g. editor cannot delete files), clearly tell the user the exact cleanup command (`git rm`/`rm`).
- Repo conventions: tabs, single quotes, semicolons, Prettier printWidth 90, `/* eslint-disable spellcheck/spell-checker */` in test files.
- When a small reproduction/example is requested, make it standalone-installable (real dependencies) and actually runnable, not just import snippets.
