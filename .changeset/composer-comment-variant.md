---
"@vegastack/ui": minor
---

🔧 Composer: the comment box as a look (`variant="comment"`)

- `Composer variant="comment"` is the comment box as drawn (CMT-1, CMT-7 v3): the edge alone with no drop, 44px at rest with +, the mic and Send in 32px circles, and the idle mic a plain muted glyph. A host's own box in a thread (a record's log box, with its chips) wears it, so every box there is one box.
- `CommentComposer` now wears it instead of its own copy of those classes; it looks the same. Its mic is plain beside a labelled Send too, as drawn. The quiet grey pill keeps its shape and goes `flat`.
- `Composer line`: words that wrap or take a new paragraph no longer open the two-row card. The line grows line by line in its row, + and Send on its last line (`data-grown`), as a comment box is drawn; files or a voice note still open the card.
