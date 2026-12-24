---
"@vegastack/ui": minor
---

🔧 The dotted bolt says an agent or AI is at work, everywhere; the loader says something loads or saves. `StatusGlyph` draws both: `state="working"` (the bolt fills), `state="thinking"` (it fades: before the first step, summing up, reconnecting) and `state="loading"` (lucide's loader). `TextSpinner` is the same bolt at the size of the words, now in their own colour and in a slot one em square. A running `MessageStep`, a `TaskList`'s live task and a pile of helpers show the bolt; `VideoPlayer`, `ContributorRow`'s press and the composer's mic show the loader. ⚠ `StatusGlyph state="working"` for an import, an export or a save is now wrong: use `loading`.

A finished step in a `WorkLog` shows a small check in place of its icon.

In `DraftBlock` a light outline stands round the field being typed in. A send that failed says so in red over the buttons, and an email or a Slack message offers Copy beside Try again, in place of Don't send.

By touch, holding a message opens a menu at it: `ThreadMessage`'s `hold` for a person's own (Edit, Copy, Try again), `MessageHold` round an answer's words (Copy, Quote, Try again), each with when it was sent.
