---
"@vegastack/ui": patch
---

🐛 Drawer: a sheet closed in the same frame its page changed height now finishes closing

- A closing drawer's height no longer animates. Base UI pins a closing drawer to the last height it measured. A sheet closed in the same frame its page grew or shrank (Done pressed right after Clear on a phone's sort page) animated to that stale height while Base UI measured the animation and pinned it back, frame after frame. Under reduced motion it stayed on screen for seconds, flickering between the two heights, and the keys never went back to the trigger.
