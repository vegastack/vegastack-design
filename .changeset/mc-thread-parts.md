---
"@vegastack/ui": minor
---

🧩 **Conversation threads** (main-chat plan, P2 › Design system). `ThreadLine` is `ChatRow`'s thread variant for a thread under the agent's reply: the mark in the glyph column (the agent's face breathing with its one periwinkle corner dot while it works; a still ✋ in ink and "Needs you" in weight when it waits on you, never amber; a muted ✗-circle failed; a muted stop square stopped; ✓ done), the title and its time, a forward outcome, then one line — the working line in Geist Pixel with the live sweep (`shimmer-live`), the question with up to four fixed choices, an approval with Deny, Approve and Show details opening its descriptor in place, "Waiting on …" when someone else decides, the failure with Retry, who stopped it with Continue, or the summary and what it produced. `ThreadStateLine` and `ThreadMark` draw from one `ThreadState`, re-exported from `thread-block`.

`ThreadRow` takes the same `state`: the mark leads the title, `summaryLines={2}` gives the summary two lines, and the state line is its third line; Stop, Resolve and Reopen show on hover beside ⋯. Existing props are unchanged.

`ConversationOpening` (in `home`) opens a new conversation on HomeOpening's skeleton: a dated divider, one line in Geist Serif, a sans paragraph, up to three borderless starters on the surface tone that widen on the inline axis only on hover, and a `typing` slot. `ComposerChip` gains the `pasted` look — "Pasted · 289 lines" or "Pasted · 6,166 characters", a click to preview and × to remove — with its glyph in the one inline glyph box.
