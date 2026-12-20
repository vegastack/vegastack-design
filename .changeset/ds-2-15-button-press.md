---
"@vegastack/ui": minor
---

🔧 `Button` sinks to 97% while pressed (it was a 1px nudge), and its `loading` spinner shows only after 300 ms and then holds at least 500 ms (`useDelayedPending`) — the press is still blocked at once. Sheet bodies and menu lists keep their scroll to themselves (`overscroll-contain`). MultiStepForm's pinned actions draw their hairline from CSS `scroll-state(stuck)` where the browser has it.
