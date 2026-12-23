---
"@vegastack/ui": minor
---

🔧 **Plain comments read as the design draws them.** `CommentThread variant="plain"`, `CommentStream` and `UpdateStream` change; the card doesn't, but for its ⋯ on touch.

- No line beside a comment's replies, a 12px gap after the face, and a reply's face is 20px. An update keeps the thin rule beside its replies.
- With `time="clock"` a folded run says "2 replies · last 09:34", as the reply itself does.
- On a touch screen nothing stands beside the name: a long press on the comment opens the ⋯, which holds Reply, Add reaction and Resolve too. A mouse on such a device shows the ⋯ on hover; a keyboard and a screen reader reach it as before. A test that taps Reply on a phone opens the ⋯ first.
- Pass `onCopyText` (`UpdateStream` takes it now too): without it the text stays selectable on touch, and the ⋯ opens from a press on the comment's top line, beside the name. A link keeps the browser's own menu. A comment that is only a photo, or deleted, opens it from anywhere.
- On a touch screen the rows of a comment's ⋯ are 44px, the card's too.
