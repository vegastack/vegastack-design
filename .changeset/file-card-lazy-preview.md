---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🐛 **FileCard** and **FilePreview** load what a preview draws only when it draws it. A row or tile `FileCard` no longer carries the previewed card: `size="lg"` loads `FilePreview` the first time one shows, and keeps the preview frame, its name and three lines in place until then. `FilePreview` loads the file viewer's readers (file head, CSV, PDF thumbnail) the first time it reads a file, and the Markdown renderer the first time a Markdown or Word preview shows. Before, a page with any file card shipped the whole viewer up front, including the audio and video players, the deck and `marked` (about 200 KB gzip on a product page). Behaviour and accessibility are unchanged.
