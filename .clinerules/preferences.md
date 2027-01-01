# Working style & user preferences

- Never run shell/code yourself; only edit files and let the user run commands. Do not call run_commands.
- Keep responses, READMEs, tests, and comments concise; no rants, duplicated boilerplate, or session-specific trivia in docs.
- Prefer minimal, root-cause fixes over workarounds; keep configs declarative (avoid JS-function lint-staged hooks when a declarative option exists).
- Preserve existing tests/behavior unless the user explicitly asks to change them; add new cases instead of rewriting old expectations.
- Ask/verify assumptions with code or docs rather than guessing; when APIs/versions matter, pin compatible versions and check actual constraint/ranges.
- Never write fake/empty files to work around a missing delete capability: report exact `git rm`/`rm` commands to the user.
- Keep documentation focused on durable usage/behavior, not on the current task's history or issue numbers.
- Follow repo style: tabs, single quotes, semicolons, Prettier printWidth 90; comments explain non-obvious expectations.
- When asked for a commit “comment”, provide a conventional commit message (short subject, concise rationale bullets).
- Prefer self-contained, runnable reproductions/examples with real dependencies; tests should demonstrate the behavior they claim.
