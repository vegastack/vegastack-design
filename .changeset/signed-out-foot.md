---
"@vegastack/ui": minor
---

🧩 Signed Out Frame: a quiet line at the foot of the column

- `SignedOutPanel` takes `foot`: one line at the bottom of the column, under everything the page asks for. How someone new gets in ("New here? Ask your admin for an invite."), whose account a step is for ("Signing in as priya@halo.in"), where to change it later. The frame's column now grows to the window's height so the line can stand at its bottom; a panel without one is unchanged.
- A panel without a description keeps that line's room, as its skeleton does, so its form starts where the next step's form starts.
- Record Changes: a focused line hides the dividers on either side, as a hovered one does.
