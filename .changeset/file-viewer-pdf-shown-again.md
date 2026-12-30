---
"@vegastack/ui": patch
---

🐛 File viewer: a PDF shown again after its page was hidden opens anew

- A page kept under React's `<Activity>` (Next.js keeps a page it left that way and shows it again on Back) closed its PDF when hidden, then drew from the closed document when shown again: it threw, and the page said it couldn't load. The viewer now opens the file anew when it shows again, with the spinner meanwhile.
- The document closes after its pages have given back what they hold, so hiding or leaving a PDF no longer throws either.
