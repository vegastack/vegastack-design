# Micro-craft checklist (C1–C27)

Every crop, every element. These came from defects the operator found that rule-list passes missed:
icons centred on multi-line rows, meta wrapping under the icon column, an orphan "|" in the page bar,
a Share button that only copied a link, "No change" in red, four sparkline colours, mixed "as of"
stamps, status icons whose fill ignored order. Each finding: element · C-number · crop · fix location.

## Alignment

1. **C1** Leading icon or avatar top-aligned to the first text line (its centre on the first line's
   x-height box), never centred on a multi-line block.
2. **C2** Every text line of a row (title, description, meta) starts in one text column; nothing wraps
   under the icon column.
3. **C3** Trailing elements (chevron, count, actions) align to the first line or are vertically
   centred — by one rule per component, the same everywhere.
4. **C4** Baselines: status dot, avatar, name and meta share one baseline in a line.
5. **C5** Numbers right-aligned in columns with tabular figures; headers align with their values.

## Structure

6. **C6** No orphan separators, dividers or empty slots (a separator renders only between two
   present items).
7. **C7** No desktop-only furniture on phone (column headers over single-column lists, hover-only
   controls).
8. **C8** Dividers only where L1 allows; spacing separates rows.
9. **C9** Repeated captions or labels said once.

## Honesty and states

10. **C10** A control does what its label says (Share opens sharing; "Copy link" copies).
11. **C11** Semantic colour only for meaning: red bad or destructive, green good, neutral for no
    change; direction is not judgement unless the metric has a known good direction.
12. **C12** One colour per data series meaning; sparklines and charts use the series palette by
    meaning, not per tile.
13. **C13** Consistent stamps: "as of" / "updated" shown by one rule for every tile of a kind.
14. **C14** State indicators encode state correctly (status icon fill by position in its group;
    progress, health, presence).
15. **C15** Ranges, filters and summaries agree (no "Last 7 days" summary under a "Last 30 days"
    filter unless labelled).

## Type, shape, copy

16. **C16** T1 sizes only; truncation only where content may be long, never on short labels.
17. **C17** Corner shape per the amended BRD-12: tags and badges squircle in forms, panels and rows;
    capsule only for counts, floating elements and toolbar filters.
18. **C18** Copy is plain and professional, no awkward semicolons or internal words (`ui-copy` skill).

## Data realism

19. **C19** Judged with realistic seeded data (long names, many items, empty, one item, overflow),
    not a near-empty workspace.

## Surfaces and layers

Operator, 15-12-2026: going borderless must not let foreground and background "just get mixed";
examine it across variants and scenarios. Judge every crop for these, in both themes and every accent.

23. **C23 Adjacent tones are distinct.** Every pair of neighbouring tones (canvas↔surface,
    surface↔raised, raised↔overlay, and each of them ↔ hover, selected, pressed and focus fills) is
    measurably different, by at least the DS's minimum lightness step (checked by the contrast
    script). A separated surface never relies on a step smaller than that. Where the step can't be
    large enough (dark mode, nested surfaces), the surface gets a shadow or a 1px low-alpha edge,
    chosen by rule, never ad hoc. **If you cannot see where a surface ends, it fails**, even when
    the design intends it to be borderless.
24. **C24 Contrast on every tone.** Text and icons meet contrast on every tone they can sit on
    (canvas, surface, raised, hover, selected), not only on the default background.
25. **C25 Nesting.** A surface inside a surface shifts one step (never the same tone twice) and the
    stack never goes more than two steps deep.
26. **C26 Layers read as layers.** Dropdowns, popovers, sheets, drawers and dialogs are visibly above
    the page (tone + shadow, plus a scrim when modal) on every background they can open over,
    including a raised card or a dark media area.
27. **C27 Judged in context.** Every part is also judged inside real app pages with seeded data —
    opened, typed into, scrolled, hovered, focused and dismissed as a person would — because parts
    that pass in isolation fail in context (crowded page, long content, nested surfaces, sticky
    headers). A docs-preview pass alone never clears a part. See the flow walk in
    [capture.md](capture.md).

## Say it once

22. **C22 Each fact appears once per card, row or region.** Every line has one job: the preview
    shows the work, the title or AI line states the outcome, the meta or needs line carries the ask.
    The same fact (a count, a status, an ask, a name) said in two or more lines of one card, row or
    region is a defect, even when the wording differs ("N waiting" in a preview, a summary and a
    badge). Name the lines that repeat and which one keeps the fact. (C9 covers a caption repeated
    across many items; C22 covers one fact repeated inside one item.)

## Taste gates (Amendment 4; a part must pass both)

20. **C20 The old-school test (L32).** Fail the part if it is a uniform grid of identical boxes, a
    wall of key/value rows, a table where a story would serve, decorative emoji used as identity,
    avatar soup with "+N" on every item, the same label repeated on every item, or anything that
    would look the same in a 2015 admin panel. A list or overview page must show _life_: what is
    happening now, who and which agents are working, what needs the person, ranked for them.
21. **C21 Screenshot-worthy in every state (L35).** Loaded, empty, one item, crowded, error,
    loading, phone and dark: each capture has a clear focal point, one accent, generous space and
    real-looking content, so any screenshot of it could go in a launch post.

**"Fine", "plain but correct", "acceptable" and "nothing broken" are FAILS on C20 and C21.**
Correctness is the floor, not the verdict. A part that is clean but forgettable gets `defect` with
the reason "fails old-school test" or "not screenshot-worthy", and names what would give it life
(the focal point, the live signal, the identity mark, the ranking).

## Visual defects the checklist implies (seen in this program)

- Clipped primary action at 390 (the toolbar must fold; the primary stays visible).
- Outline ring on a segmented thumb in dark (tone only, L1).
- Last tab touching the edge with no fade or scroll cue (L17).
- A popover or list running past the viewport bottom (constrain to the available height, scroll
  inside).
- Faint control boundaries in light (unchecked box, off switch track): report measured contrast
  against WCAG 1.4.11's 3:1.
- Resting borders on cards, rows and demo wrappers (L1); the docs preview frame's own outline is
  chrome and is not a defect.
- A hover-reveal control that collapses to 0×0 (it must keep its box and fade with opacity).
