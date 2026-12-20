---
"@vegastack/design": patch
"@vegastack/ui": patch
---

🛠 R1 keeps every export an app already imports: `shortcuts` re-exports `ShortcutKeys` and its helpers again, `relative-time` keeps `TimeZoneScript`, `ThreadMessage` still reads `maxLines` when `clampLines` is not set, and `accent` re-exports `accent-scope` so both share one accent store (all deprecated until R2). `deltaTone` lives in the server-safe `number-format` lib, so a server-rendered `PeriodSummary` or `ChangeLine` with a change no longer calls into a client module. `vegastack-design rename` follows a namespace or dynamic import through the file's own scopes (a same-named local is never touched), moves a dynamic import's path with exports that land in another module, handles `(await import(…)).X`, `import("…").X` types and `vi.mock` factory keys, keeps a barrel's `export *` old names as aliases, rewrites module paths only in module syntax, adds JSX props only where the imported part renders, and lists the seven `chat-work-log` exports with no `work-log` twin for a hand edit instead of writing imports that cannot compile.
