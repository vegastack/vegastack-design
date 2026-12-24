---
"@vegastack/ui": patch
---

🐛 `useStickToBottom` no longer fights a slow drag up: any move up lets go, and only a move down to the end, Jump to latest or a send follows again. When a phone's keyboard opens, or the composer over the page grows, a reader at the end stays at the end, and `atBottom` is read again. With `scroller: "page"` a new line slides in over a few frames instead of jumping; reduced motion goes in one step. While it follows the end, the browser's own scroll anchoring is off, so nothing moves the view twice.

A `StatusLine` (and a `MessageNotice`) whose words wrap keeps its icon beside the first line; on a narrow screen it stood alone above them.
