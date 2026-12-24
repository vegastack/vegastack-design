---
"@vegastack/ui": minor
---

🔧 `DraftBlock`, one email: its subject is the card's title, typed there; To, Cc, Bcc and From are chips, a round plus adds an address with people listed under it, and "+ Cc" and "+ Bcc" become rows. Its last row is More (`menuItems`, Copy, Don't send), Save as draft (`onSaveDraft`) and Send. A sent email stays, with a green check, `settledLine` and `settledLink` under it. An invitation's guests are the same chips.

`StatusGlyph`: a check is one filled disc with the check cut out, green for `state="done"` and muted for `status="done"`, a finished step. `Helpers`, `TaskList`, `PlanCard`, `ReviewBlock`, `AgentPanel` and a message's plan draw their done checks with it.

`WorkLog`: the step running now has the dotted bolt in place of its icon.
