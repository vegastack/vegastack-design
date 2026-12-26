---
"@vegastack/ui": patch
---

🐛 **An address takes the first letter typed on it**, and a board's last card clears what floats over it by keyboard too

- **Field cell**: typing on a selected address starts its first line from that key and keeps the rest; the key was lost.
- **Board**: with `endRoom`, a card reached with the arrows stops above the room.
