---
"@vegastack/ui": patch
---

🐛 Media Dock and Media Player Controls: a frosted dock bar, and a pin's tooltip that stays shut after its thread closes

- The dock's bar is frosted, as drawn (Activity CMT-6 v3): its glass fill is the solid glass at 88% instead of the shared 70%, so the page's text no longer reads through the controls. The shared glass tokens and the other glass surfaces are unchanged; Reduce Transparency and Increase Contrast still make it solid.
- A pressed pin hands off to the thread it opened: its tooltip and its range stay shut while the thread is open and when focus comes back to the pin as it closes, until focus then leaves the pin or a mouse moves off it. On a phone the tooltip no longer stays over the player after the thread's sheet closes.
