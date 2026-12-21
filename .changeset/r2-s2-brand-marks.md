---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🔧 Every built-in connection draws its official mark (P71): Gmail, Google Calendar, Contacts, Docs, Drive, Meet, Sheets and Slides, Gemini, Outlook, Microsoft Teams, OneDrive, Zoom, Claude, Claude Code, ChatGPT, Cursor and Perplexity join the bundled set in `BrandLogo`, `Logo` and `ConnectionIcon`, light and dark. Each mark is a module of its own that loads where it is drawn: `ConnectionIcon` with its imports goes from 11.9 KB to 4.0 KB gzip, plus 0.3 to 5.5 KB for each mark a page shows. The phone pull carries the same marks as `assets/brands` with `brand_marks.g.dart`. `brandSource` returns `hasMark` in place of `mark`.
