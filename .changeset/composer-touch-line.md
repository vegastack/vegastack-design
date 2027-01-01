---
"@vegastack/ui": minor
---

🔧 Composer: the resting line holds a touch screen's larger words

- On touch the words are at least 16px, and the one-line box now measures its line at that size. The placeholder no longer moves up 4px when the box takes focus, and the card's row limit counts whole lines.
- A thread's reply box takes `addMenu` through `composer` (and `replyComposer`), as the new-comment box does, so both stay one line with the host's rows in +.
- A reply box stays open while its + menu is open, so a row there (Attach files, the host's own) can be picked.
