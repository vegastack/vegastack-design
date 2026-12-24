---
"@vegastack/ui": minor
---

🔧 `VersionList` opens a version in its place with `renderVersion`, and says its number (`n`). `RecordPanel` takes `width="wide"` (420px) for an agent's settings. `AgentCard` says why the last run didn't finish (`failed`), and a template says when it runs (`when`). `ReplyRow` takes `onUndo`. `FillFromText` takes its line from the caller (`helper`); the fixed one is gone. `SuggestionChip` shows the value without "Suggested:", which a screen reader still hears. `DiffView` reads in the reading font. A resolved thread says Done. `ConnectionIcon` knows Codex.

On a phone, Put back in `DraftBlock` is as tall as its row needs (32px).

In a thread, the line between two steps keeps the same gap to the mark above and the one below, and touches neither.

One working mark everywhere: a turning loader in the text's colour (`StatusGlyph state="working"`), 14px beside a live line. ⚠ An agent's face stays plain while it works, with the loader beside it and nothing turning on or round it: `AgentActivity`, `AgentCard`, `AgentPanel`, `PeopleRow`, the agent's card and `BoardCard`'s agent. `AgentFace` loses `presence` and its gear; `DotRing`, `motion-breathe` and `motion-breathe-think` are gone.

An outline button in an `Alert` wears the alert's own colour: no fill, a line and a label in its family, a faint tint under the pointer, ink in `default` and `agent`. The success alert's icon is green.

`WorkLog` says Thinking, not Starting, once a thought arrives and no step has.
