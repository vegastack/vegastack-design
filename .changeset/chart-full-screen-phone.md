---
"@vegastack/ui": patch
---

🐛 Chart Card's full screen on a phone: Ask AI and CSV sit on their own row under the takeaway, so the title and takeaway keep the screen's width instead of a narrow column beside the buttons.

🔧 Chart Spec reaches Chart Check by its relative path (`./chart-check`), so a server or worker that loads chart-spec without the `@/` alias (a consuming app's agent engine, drizzle-kit loading a schema that imports it) still resolves it. `verify-registry-deps` counts a lib's relative sibling import as a registry dependency.
