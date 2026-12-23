---
"@vegastack/ui": minor
---

🔧 **A message's own buttons no longer lie on each other.** `ThreadMessage` takes `actions`, shown in its row after Copy and Edit, and `reactions`, the pills.

- With a mouse the pills sit at the bubble's edge and the row shows beside them. On touch the pills are under the row, and no two touch targets overlap, also where `Reactions` wrap onto a second line.
- On touch the row now takes its room, so whatever follows the message is never covered.
- An app that put Add reaction in a second row under the message passes it as `actions` and its pills as `reactions`, and deletes that row.
