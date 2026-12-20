---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🐛 **FileCard**, **FilePreview** and **PageHeader** load what they draw only when they draw it. A row or tile `FileCard` no longer carries the previewed card: `size="lg"` loads `FilePreview` the first time one shows, and keeps the preview frame, its name and three lines in place until then. `FilePreview` loads the file viewer's readers (file head, CSV, PDF thumbnail) the first time it reads a file, and the Markdown renderer the first time a Markdown or Word preview shows. Before, a page with any file card shipped the whole viewer up front, including the audio and video players, the deck and `marked` (about 200 KB gzip on a product page). `PageHeader` loads `ListToolbar` (its search, filters, menus and sheets) only for a header with `toolbar`: a section heading or a record page header no longer carries it (about 45 KB gzip). Server rendering draws the toolbar in place, and until its code arrives the row keeps its height. Behaviour and accessibility are unchanged.
