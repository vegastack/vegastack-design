---
"@vegastack/ui": patch
---

🐛 **A moved card stands where it will stay, and the pill's box opens and folds with reduced motion too**

- **Board**: `placeFor` says where a sorted lane will put a card, so the gap opens there and the card never moves twice. With `endRoom`, a card reached with the arrows stops above the room.
- **Composer pill**: with reduced motion the opened box takes the caret and can be closed; it folds back in one movement.
- **Field cell**: a date typed on its open calendar is saved as typed; its space or Enter picked the day in focus, today's. Typing on a selected address starts its first line from that key and keeps the rest; the key was lost.
- **Editable cell**: an email or a phone in a grid is as wide as its cell, so Copy stands beside the value instead of cutting it.
- **Date picker**: `finalFocus={false}` leaves the focus where it is when the calendar closes.
