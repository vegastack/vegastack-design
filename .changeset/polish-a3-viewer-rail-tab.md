---
"@vegastack/ui": minor
---

⚠️ `FileViewerRailTab` gains `"files"` (the built-in "In this chat" tab). A host that switches exhaustively over the union, or types a `Record<FileViewerRailTab, …>`, adds the `files` case. `AttachmentPreview` takes `viewer`, its `FileViewer`'s options beyond the files it pages through, so one chat scope can open with the "In this chat" rail (`rail: { files: true }`, `railSide: "start"`) or the phone drawer (`phoneLayout: "drawer"`).
