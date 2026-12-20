---
"@vegastack/design-tokens": minor
"@vegastack/ui": patch
---

🔧 Overlays and lists: a closing dialog's backdrop stays faded out until the popup's exit ends; a popover and the command list keep their scroll to themselves (`overscroll-contain`); `InputGroupTextarea` grows with its text (`field-sizing: content`); DataList and ThreadRow rows skip rendering off screen (`content-visibility: auto`); a pinned footer (`data-toaster-lift`, MultiStepForm's sticky actions) lifts the Toaster. New `bubble-tint` utility: your bubble's ground in the agent's colour (8% light, 15% dark; `unread` outside an agent scope), exposed as `--bubble-tint` for a fade inside.
