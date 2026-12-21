---
---

🛠 On macOS the browser step of `tooling/verify.mjs` installs Playwright's chromium-headless-shell when the shared cache lacks the pinned build (`tooling/ensure-headless-shell.mjs`), so a clean worktree runs the browser tests with no manual step; Linux and CI are unchanged. The text-edit tests wait for a panel field's focus, not its existence, before typing.
