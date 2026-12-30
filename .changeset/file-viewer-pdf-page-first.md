---
"@vegastack/ui": patch
---

🐛 File viewer: a PDF shows the page it opens at first, page-shaped while it loads

- While a PDF opens, the stage shows a page-shaped sheet where the page will be, instead of a spinner. A page that is still being drawn shows the same faint lines on its paper.
- The page asked for is drawn before the pages on either side, which wait until the pages in view are drawn. A page's edge above the view, or a page under the find bar, no longer counts as in view.
- A find that jumps to a page shows that page from its top, under the find bar, with no strip of the page before it, when its words are in the upper two thirds of the view.
- The page number counts from below the find bar, so it names the page with the match on a phone.
- Find no longer downloads a whole PDF to count its matches. It reads the page it opens at and marks the match there. On a fast line it counts the rest once the pages in view are drawn and the browser is idle, a page at a time. On a line that saves data or is slower than 4G it reads on only when the reader steps past the last match found, and shows "1 of 1+" until the count is known.
