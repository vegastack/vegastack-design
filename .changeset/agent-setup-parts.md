---
"@vegastack/ui": minor
---

🔧 `VersionList` opens a version in its place with `renderVersion`, and says its number (`n`). `RecordPanel` takes `width="wide"` (420px) for an agent's settings. `AgentCard` says why the last run didn't finish (`failed`), and a template says when it runs (`when`). `ReplyRow` takes `onUndo`. `FillFromText` takes its line from the caller (`helper`); the fixed one is gone. `SuggestionChip` shows the value without "Suggested:", which a screen reader still hears. `DiffView` reads in the reading font. A resolved thread says Done. `ConnectionIcon` knows Codex.

On a phone, Put back in `DraftBlock` is as tall as its row needs (32px).

In a thread, the line between two steps keeps the same gap to the mark above and the one below, and touches neither.

One mark for an agent at work, everywhere: the dotted bolt in the text's colour (`StatusGlyph state="working"`), beside a live line and after a name. ⚠ An agent's face stays plain while it works, with nothing turning on or round it: `AgentActivity`, `AgentCard`, `PeopleRow`, a comment's working row and the agent's card. Where you draw a working `AgentFace` or `PersonAvatar` yourself, such as `BoardCard`'s `agent`, use `<AgentActivity size="mark" state="working">`, or the card shows no sign of work. An animated `WorkflowIcon` turns in the text's colour. Gone: `AgentFace`'s `presence` and gear, `DotRing`, `faceDotAnchor`, the `FACE_DOT_*` and `FACE_PICK_*` lists, `motion-breathe` and `motion-breathe-think`.

An `Alert`'s plain and outline buttons and its dismiss wear the alert's own colour, ink in `default` and `agent`, and `AlertAction` puts plain buttons before the action whatever order you pass them in (a trigger by its `render`). The success alert's icon is green, and an agent's face in an alert has no ring.

`WorkLog`'s line wraps and shows whole once it is open. `Meter`'s empty track is lighter. By touch, a draft email's To, From and Subject stand evenly apart. `PeopleRow` names the state of each agent that works or needs you, for a screen reader and in its tooltip.

`WorkLog` says Thinking, not Starting, once a thought arrives and no step has.
