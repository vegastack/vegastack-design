---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🐛 Scroll containers fade at exactly the edges where content runs past, on both ends of their axis, and nowhere else (L17), so a cut row always reads as "more".

- **ScrollArea**: scroll shadows are on by default (`fade="both"`, read from Base UI's overflow
  distances, so only an edge with content past it fades); `fade="none"` opts out.
- **Transcript**, **StatusPicker** and the **TextEdit** code-language list fade at both ends.
  `MessageScrollerViewport` takes `className="scroll-fade-y"` for a top fade too.
- **Board** lanes fade where their cards run past; **QuickActions**, **RecentStrip** (and its
  loading skeleton) and board lanes reach the full fade within 16px of scroll, so a short overflow
  never cuts a tile hard.
- **Timeline**: bars that scroll under the sticky label column fade at its edge once the timeline
  leaves its start, with the new `sticky-fade-e` utility.
- **cn**: the `scroll-fade-*` and `scroll-area-fade-*` utilities are one merge group, so a later
  fade replaces an earlier one instead of the stylesheet order deciding.
