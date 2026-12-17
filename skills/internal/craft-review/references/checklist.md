# Micro-craft checklist (C1–C31, R1–R14)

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
12. **C12** Each metric has its own categorical colour from the chart palette, **stable across the
    app** (the same metric is the same colour on every tile, chart and page; R8). A metric that
    changes colour between places, or tiles that are all grey or all one hue, is a defect. Text and
    controls stay in ink.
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

## Signals and list rhythm

- **C28 One form per signal; never two different marks in one card or row.** Presence (an agent
  working) is only the presence dot. "Needs you" is a neutral ink mark (a filled ink dot or a hand/you glyph)
  plus the words "Needs you", with weight carrying the emphasis (a count chip in ink where a number
  is needed) — never the ⚠ warning glyph, the presence colour or an amber cue, because it is the
  person's turn, not an error. Unread is the
  accent dot, and only in lists. Two marks of different colour and meaning in one card or row (a
  presence dot by the name plus a coloured dot on the ask line) is a defect: keep the one that
  matches the signal and render the other in its own form.
- **C28b Agent type.** Geist Pixel is only for the live step line (what the agent is doing right
  now); every other agent text — names, summaries, results, asks, finished steps — is Geist Sans.
- **C29 Time and optional slots.** Dates and times in a list sit in one right-aligned column
  (tabular figures, same baseline rule on every row). Rows reserve optional slots (avatar, mark,
  trailing action) so a row without one does not shift its text.
- **C30 One initials rule.** Initials are always two letters, everywhere (avatars, chips, faces
  without photos). One, three or mixed-case initials are a defect.
- **C31 Inline glyph alignment.** A glyph beside text inline (avatar, face, favicon, tile, icon,
  dot) sits in one box centred on the label's cap height (±0.5px), same box size per text size
  (14px at 12–13px text, 16px at 14–15px, 18px at 16px), same 4px gap; avatars, faces, tiles and
  favicons fill 87.5% of it, outline icons all of it, dots 37.5%, so tiles are never larger than
  outline icons.

## Surfaces and layers

Operator, 15-12-2026: going borderless must not let foreground and background "just get mixed";
examine it across variants and scenarios. Judge every crop for these, in both themes and every accent.

23. **C23 Adjacent tones are distinct.** Every pair of neighbouring tones (canvas↔surface,
    surface↔raised, raised↔overlay, and each of them ↔ hover, selected, pressed and focus fills) is
    measurably different, by at least the DS's minimum lightness step (checked by the contrast
    script). A separated surface never relies on a step smaller than that. Where the step can't be
    large enough (dark mode, nested surfaces), the surface gets a shadow or a 1px low-alpha edge,
    chosen by rule, never ad hoc. **Tone, edge or border — whichever separates best, chosen** (R1): a
    grey surface on a white page may carry a border. **Check every boundary in the crop, outermost first.** In a docs preview crop the
    outer rounded outline is the preview frame (chrome), not the part: find the part's own edge inside
    it, and if the part has none against the frame's tone, that is the failure. Then (the surface
    against its parent canvas, then each nested surface such as a header, footer band or well). **If you cannot see where a surface ends, it
    fails**; "borderless" is never a reason to accept melting surfaces.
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

## Operator rulings R1–R13 (Amendment 5; they override earlier rules)

28. **R1** Separation by tone, edge or border, chosen per surface; never none where surfaces melt.
29. **R2** Only the skeleton is fixed: the top bar line, the left sidebar and the details panel frame
    (touching the top bar, its background to the frame edge, no border between, rows
    key-left/value-right). Changing those is a defect; everything inside the page, its layout
    included, follows the approved design (operator, 17-12-2026).
30. **R3** Serif appears **only** in Library documents (title and reading view). Serif on AI briefs,
    summaries, AI lines, greetings, empty states or heroes is a defect: AI text is Geist Sans, body
    size, normal tone.
31. **R4** No empty heading: a record section that can be empty (Up next, Deals, People, Recent)
    shows one quiet line and one starter action, or folds away. A heading over nothing, or over
    "No X", is a defect.
32. **R5** Function before minimalism: every action a person needs on a record is **one click away**
    (Log activity, Contact ▾, New task, and Share in the page bar's fixed slot), and the details panel shows the handy facts up front
    (owner, status, types, phones, emails, website, address, domains, tier, tax id, custom fields);
    "More details" holds only rarely used fields. A needed action hidden in ⋯ or a sub-menu, or a
    handy fact hidden under More details, is a defect.
33. **R6** A record's people are small cards (face, name, role, last touch, strength) under "People
    at {record}".
34. **R7** Cards in a row share one height; time sits on the title line; content order is fixed per
    card kind. Space and project cards may carry a cover band.
35. **R8** Character colour: see C12. Identity marks, illustrations and data use the palette.
36. **R9** Removing borders never removes a component's defining line: underline tabs keep the
    full-width baseline and active indicator; segmented tabs keep their track.
37. **R10** In alerts and toasts, actions and links are ink; only the icon carries the variant
    colour. Work-log status icons are all neutral (shape differs, not colour); one size and colour
    for all step text.
38. **R11** A multi-value field's kind (Work/Mobile, Primary) is a compact dropdown inside the input,
    never a pill beside it.
39. **R12** The focused composer glow is a subtle cool blue-violet, never warm amber.
40. **R13** Where AI makes a small guess (icon and colour from a name, and similar), it shows a quiet
    "Suggested" state until the person keeps or changes it, with a deterministic fallback.

41. **R14 Presence is a small signal.** Presence is one muted blue-violet, used only for: the 6px
    working dot (including the one dot at an agent face's bottom-right corner), a faint composer focus
    glow, and the agent alert's icon. Nothing ever sits behind a face: no ring, halo or disc. It never appears on large fills, card backgrounds, buttons, headings or body text,
    and never tints sparkle icons; no neon, gradient or presence-coloured shimmer (the neutral live
    sweep of check 42a is ink, not presence). At most one presence mark per row,
    and none when nothing is working. Agent text stays ink or muted. Any violation is a defect, and
    an "AI-slop" look (glowing gradients, tinted sparkles, coloured agent text) fails C20 and C21.
    The Check-in card's lilac gradient (COL-28) is not presence and is allowed: Home's one highlighted surface (operator, 17-12-2026).

42. **R15 Agents show they're alive, calmly.** States: idle (still, no dot) · thinking (Pulse) ·
    working (Strike + the real step verb, "Reading 4 files") · needs you (a still Hand in body ink +
    "Needs you" in weight, never ⚠, amber or presence) · done (one settle, then still, no dot) ·
    failed (still, neutral glyph). A working or thinking face breathes on its own (3% swell) with its
    pose badge (gear in neutral ink, thought cloud in the face's material) and one 6px presence dot at
    its bottom-right with a surface-coloured gap; nothing behind the face. One animated mark per row;
    no loop without a state change; reduced motion is still with the same words. Agent text is Geist
    Sans except a chat turn's live step line (Geist Pixel). A fake "Thinking…" loop, a ring/halo
    behind a face, amber needs-you or a coloured done mark is a defect.
    42a. **R15 / MOT-19 The live sweep (operator 16-12-2026: "add shimmer also on words in a clean way.
    even for skeleton loaders a subtle shimmer will look elegant").** The words of a live agent state
    sweep with `shimmer-live`: a soft band of slightly stronger ink through muted words, about 2s a
    pass — the live line's "Thinking" and step verbs, a row's step, a running Subagent's verb, Quick
    ask or the composer while sending, the Assistant's "Reading…". It stops the moment the state
    ends (plain muted ink after). Every skeleton sweeps with `skeleton-sweep`, one barely-there band,
    all skeletons on a page in phase. Reduced motion: no sweep anywhere. Defects: a sweep on a
    heading, title, body text, button or chip; a sweep on words whose state ended (a done row still
    shimmering); two sweeps in one row; a periwinkle, rainbow or bright-white band; text that dims
    below AA mid-sweep; skeletons pulsing or sweeping out of step; a live state's words with no sweep
    where the system has one (a missed adoption); any sweep under reduced motion.
43. **R16 Relationship strength is signal bars.** One `StrengthBars` mark: four ascending bars, filled
    count = strength (0–4), ink filled, a visible faint track for empty (reads as "3 of 4"), with a
    label for screen readers. Any dot meter or 1–5 meter left is a defect.
44. **R17 Deal stages keep their colour everywhere.** Each stage has one colour (configured, else the
    palette by order; Won = check ink, Lost = muted), used on the deal-card track (done segments in
    stage colour, current strongest, ahead a faint track), stage chips, board headers, list cells,
    pickers, the deal header and Analytics. A neutral stage, or one stage in two hues, is a defect;
    text stays ink. The same applies to any status: one hue per status everywhere, human labels only.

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
