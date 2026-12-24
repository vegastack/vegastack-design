---
"@vegastack/ui": minor
---

🔧 `VersionList` opens a version in its place with `renderVersion`, and says its number (`n`). `RecordPanel` takes `width="wide"` (420px) for an agent's settings. `AgentCard` says why the last run didn't finish (`failed`), and a template says when it runs (`when`). `ReplyRow` takes `onUndo`. `FillFromText` takes its line from the caller (`helper`); the fixed one is gone. `SuggestionChip` shows the value without "Suggested:", which a screen reader still hears. `DiffView` reads in the reading font. A resolved thread says Done. `ConnectionIcon` knows Codex.

On a phone, Put back in `DraftBlock` is as tall as its row needs (32px).

In a thread, the line between two steps keeps the same gap to the mark above and the one below, and touches neither. The live rings in `WorkLog`, `HelpersBlock` and `AgentActivity` turn in the text's colour; a running helper has the same ring instead of a blue dot, which means unread.

`WorkLog` says Thinking, not Starting, once a thought arrives and no step has.
