---
"@vegastack/ui": patch
---

🐛 File viewer: on a slow line, a PDF draws only the pages in view

- On a line that saves data or is slower than 4G, the pages either side of the ones in view are no longer drawn ahead. Each page draws once the reader scrolls it into view, so a large PDF doesn't download pages the reader may never reach. On other lines, nothing changes.
- Find and the page that draws a PDF page share one read of its text, so a page Find has just read isn't read again when it scrolls into view. A second Next while Find is still reading on no longer reads past the next match.
