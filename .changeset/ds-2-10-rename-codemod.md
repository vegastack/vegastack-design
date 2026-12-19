---
"@vegastack/design": minor
---

🛠 `vegastack-design rename [--dry-run] [--map r1] [--root <dir>]` moves an app onto renamed parts in one commit: it rewrites imports, re-exports, dynamic imports, `vi.mock` paths and references that resolve to a renamed registry module (with the app's own `typescript`, so nothing new installs), keeps a file's name where the new one is already taken, adds the props a rename needs (`<AgentName lazy variant="compact">`), and renames the retired token, class and `data-slot` strings. Registry copies and generated files are left to the pull and their generators.
