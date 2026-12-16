---
"@vegastack/ui": patch
---

🐛 The thread's stuck day and its scroll button read as layers in both themes.

- [ThreadMessage](/docs/components/thread-message): `ThreadDayDivider`'s stuck band paints the surface
  the thread scrolls over (new `surface`, `"var(--background)"` by default) with a short fade below,
  instead of a page-coloured band that turned dark on a card; messages pass cleanly under it.
- [MessageScroller](/docs/components/message-scroller): the scroll button wears the raised popup
  surface, edge and shadow, and sits in the bottom fade above the composer rather than over the last
  line (BRD-1).
