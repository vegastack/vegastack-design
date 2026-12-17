---
"@vegastack/ui": patch
---

🔧 **"Retry" reads "Try again"** across the registry, to match the copy standard. Button labels and their defaults (`ConfirmRow`, `FolderTree`, `ThreadBlockRows`, `AgentPanel`, `AccentPreview`, `UploadPanel`, `FieldCell`, `EditableCell`, the editor's failed upload and mention search, `FilePreview`, `FileViewer`, `ChartCard`, `ReviewBlock`, `ThreadRequestCard`, `ChatSubagents`, `ThreadMessage`) now read "Try again". A label that names what it redoes keeps the name: "Try loading earlier again", "Try this step again", "Try failed files again", and a file's button is named `Try again: {name}`, as `FileCard`'s already is. Hosts that pass their own labels are unchanged.
