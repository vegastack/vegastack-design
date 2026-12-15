---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 Round 5 craft fixes: fades only where something is hidden, one Won hue, one-tone grids and threads.

- **scroll-fade** (all axes): the reveal range is a fixed 16px of scroll, no longer capped at half
  the overflow, so a fade is in proportion to what is hidden. A 2px spill shows a ~1px fade, a 7px
  spill about 12px, and 16px or more fades in full, as before; a box that fits shows none.
- **ConfirmRow**: the proposed value stays in the ink (a stage's one hue is its icon's, R17), so
  "Won" is never green text beside a check-ink dot; settled rows stay muted. The text keeps 15rem
  before the actions wrap under it, so a phone row never squeezes around a status word.
- **DataGrid**: every sticky layer (frozen columns, header, footer, gutters) and the range tints
  paint `--data-grid-bg`, the page by default; a grid on a card sets
  `[--data-grid-bg:var(--card)]` and reads in one tone. A select cell fills its cell, so every
  row's chevron sits at the column's end.
- **DataList**: in a merged meta line a status keeps its whole word ("En… · ✓ Active · $1,280") and
  takes the line's small size.
- **CommentThread**: a comment inside a thread card or a replies list is a row, not a surface, so it
  draws no surface edge; the doubled hairlines between replies are gone.
- **ComboboxChips**: the chips field takes the `control` corner like the single input (BRD-12); at
  32px `card` read as a capsule.
- **DateRangePicker** and **DateTimePicker**: the trigger rests like every other field (FOC-17), no
  light fill. The date-time picker's time list fades at the edges it runs past.
- **DialogBody**: fades at the edge it runs past, so the field cut by the footer reads as "more".
- **DocumentLayoutBlockRow**: without a leading control the text starts on the header's 12px; the
  section's "Show more" button starts where the page rows' icons do.
