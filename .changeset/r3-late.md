---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🐛 **`TextEdit` keeps words its host couldn't save.** `onCommit` may return the save: `false`, a rejection or a throw leaves the text uncommitted, so the next blur, hide, unmount or `flush()` hands it over again, and a new `value` waits rather than replace it. An older answer never settles newer words. Returning nothing works as before. When the app keeps or drops refused words itself, it calls `markSaved()`.

**Fixes from the batch's review**

- `--shell-topbar-height` is the phone bar's 56px at phone width too, so a page sized by it no longer runs 8px long. `ShellColumnHeader` follows it. Setting the token still sets both.
- `FormDialog`: while `pending`, the ways out work as before (`dirty` asks first); only a second submit is blocked, so a save that never answers traps nobody.
- `Transcript lineAction`: once pressed, the line's button stays mounted, so a popover opened beside it keeps its place and gives the focus back.
- `FileChip`: a chip nobody can press copies its whole name ("report.final.pdf"), and a page search finds it.
