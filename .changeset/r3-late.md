---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🐛 **`TextEdit` keeps words its host couldn't save.** `onCommit` may return the save: `false`, a rejection or a throw leaves the text uncommitted, so the next blur, hide, unmount or `flush()` hands it over again, and a new `value` waits rather than replace it. An older answer never settles newer words. Returning nothing works as before. When the app keeps or drops refused words itself, it calls `markSaved()`.
