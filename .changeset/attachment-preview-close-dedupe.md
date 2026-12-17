---
"@vegastack/ui": minor
---

🔧 **One viewer per thread pages each file once, and tells the host when it closes**: in an `AttachmentPreview`, the same file joined twice (one file in two messages) pages once, where it first appears, and either part opens it. The new `onOpenChange(open, { item, defer })` names the file the viewer opens at or was showing when the user closed it; `defer()` holds the change so the host can run the View Transition back into that file's tile. `FileViewer` takes `onPresent(item)`: Present re-reads the deck first, presenting the slides it resolves with, and stays in the viewer on `null` or a throw. `MessageParts` passes `renderResult` through to `WorkLog`, so a step's result shows under its work-log row.
