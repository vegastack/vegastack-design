---
"@vegastack/ui": patch
---

🔧 Chart Spec reaches Chart Check by its relative path (`./chart-check`), so a server or worker that loads chart-spec without the `@/` alias (a consuming app's agent engine, drizzle-kit loading a schema that imports it) still resolves it. `verify-registry-deps` counts a lib's relative sibling import as a registry dependency.
