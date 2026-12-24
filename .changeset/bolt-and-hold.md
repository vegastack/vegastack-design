---
"@vegastack/ui": minor
---

🔧 The dotted bolt says an agent or AI is at work, everywhere; the loader says something loads or saves. `StatusGlyph` draws both: `state="working"` (the bolt fills), `state="thinking"` (it fades: before the first step, summing up, reconnecting) and `state="loading"` (lucide's loader). `TextSpinner` is the same bolt at the size of the words, now in their own colour and in a slot one em square. A running `MessageStep`, a `TaskList`'s live task and a pile of helpers show the bolt; `VideoPlayer`, `ContributorRow`'s press and the composer's mic show the loader. ⚠ `StatusGlyph state="working"` for an import, an export or a save is now wrong: use `loading`.

A done check is one drawing: a filled disc with the check cut out of it, so it never runs into its edge or takes the wrong surface's colour. `StatusGlyph state="done"` is green (beside a name, an accepted plan) and `status="done"` is muted, for a finished step. `Helpers`, `TaskList`, `PlanCard`, `ReviewBlock`, `AgentPanel`, `WorkLog` and a message's plan all draw it. `StatusGlyph state="needs"` is one drawing too, so its dot keeps its share of the ring at 12 and 14px.

In a `WorkLog`, the step running now has the dotted bolt in place of its icon, and a finished one the muted check; a step that waits for approval has the amber ring (`WorkStep` `status="waiting"`), and one its turn left behind stands still (`WorkSteps` `live={false}`). A finished `MessageStep` has the muted check too.

⚠ `toolIcon` is gone from `WorkLog`, `WorkSteps` and `MessageParts`, and `icon` from `StepRow`: a step shows the bolt, then the check, so no logo is ever drawn. Drop the prop.

In `DraftBlock` a light outline stands round the field being typed in. A send that failed says so in red over the buttons, and an email or a Slack message offers Copy beside Try again, in place of Don't send.

By touch, holding a message opens a menu at it: `ThreadMessage`'s `hold` for a person's own (Edit, Copy, Try again), `MessageHold` round an answer's words (Copy, Quote, Try again), each with when it was sent.
