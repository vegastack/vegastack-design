---
"@vegastack/ui": patch
---

🐛 Media Dock, Media Player Controls and Comment Media: a frosted dock bar, a pin's tooltip that stays shut after its thread closes, and photos that never grow their row

- The dock's bar is frosted, as drawn (Activity CMT-6 v3): its glass fill is the solid glass at 88% instead of the shared 70%, so the page's text no longer reads through the controls. The shared glass tokens and the other glass surfaces are unchanged; Reduce Transparency and Increase Contrast still make it solid.
- A pressed pin hands off to the thread it opened: its tooltip and its range stay shut, also when focus comes back to the pin as the thread closes, until someone comes to the pin on purpose (a mouse, or focus moved there by Tab, an arrow, Home or End). On a phone the tooltip no longer stays over the player after the thread's sheet closes.
- `CommentMedia` photos take their drawn boxes (CMT-6 v3): one photo fits 320 × 198 (280 × 174 on a phone), several fit 128px squares (108 on a phone, also the tiles with `max`). A photo stored without `width` and `height` fills its box, cropped, so the row's height is set before the image loads and never grows after (a jump to the latest comment stays put); one with them keeps its own shape inside the box.
