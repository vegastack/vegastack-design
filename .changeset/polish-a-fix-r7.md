---
"@vegastack/ui": patch
---

🔧 Fix round 7 (final craft defects, 16-12-2026).

- **ChartCard**: a provenance group's trigger ("Sources · 3") reads at the card's meta size, not a
  step above it.
- **DataList**: cards in one grid row share the row's height, whatever their meta wraps to.
- **Home**: a card's ⋯ menu is as wide as its items, so a one-item menu no longer covers the title.
- **MediaCard**: at `lg` with an image badge, the fallback glyph centres above the badge instead of
  under it.
- **PreviewCard (MiniThread)**: a tool step's glyph centres in the agent face's column and its text
  starts where the reply's does.
- **PropertyList**: a date with its absolute-time tooltip hangs its 24px target like a ghost chip, so
  its text sits on the key's line.
- **ThreadRow**: an automation's second line drops whole parts from its end when the row is narrow,
  never cutting a time or leaving a trailing "·".
- **Transcript**: the rename field hangs its padding outside the speaker's name, so the name keeps
  the read-only turn's column and gap after the dot.
