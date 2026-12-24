# Slop list and micro-craft checklist

Apply every line to every crop. Each finding: element · number · capture · fix location. Rules
themselves live in the register and the decisions; a line here names the check and cites them.

## Contents

- [The slop list (S1–S11)](#the-slop-list-s1s11)
- [Alignment (C1–C5)](#alignment-c1c5)
- [Structure (C6–C9)](#structure-c6c9)
- [Honesty and states (C10–C15)](#honesty-and-states-c10c15)
- [Type, shape, copy (C16–C18)](#type-shape-copy-c16c18)
- [Data realism (C19)](#data-realism-c19)
- [Taste gates (C20–C22)](#taste-gates-c20c22)
- [Surfaces and layers (C23–C27)](#surfaces-and-layers-c23c27)
- [Signals and list rhythm (C28–C31)](#signals-and-list-rhythm-c28c31)
- [Agents and threads (C32–C36)](#agents-and-threads-c32c36)
- [Standing rulings](#standing-rulings)
- [Visual defects seen before](#visual-defects-seen-before)

## The slop list (S1–S11)

Every screen is checked against all eleven. A hit is a defect even when nothing else is wrong.

1. **S1 Reserved hover space.** A hover control takes the place of an existing trailing fact (the
   time, a count, a status dot) in the same box; no empty slot, no dead gutter. On touch the ⋯
   lives in swipe or long-press. An empty column waiting for a ⋯ is the defect.
2. **S2 Hover fills touching edges.** A row's hover or selected fill is inset the same on both
   sides with its own radius (LAY-20). A fill that runs into one edge fails.
3. **S3 Big buttons.** Action buttons are compact (28–32 web, 32–36 phone) with the hit area from
   slop (A11Y-2, A11Y-24); one hero CTA per screen may be large. A thread card's answers are pills
   at the default size, and share the width on a phone.
4. **S4 Mismatched radii.** Nested corners are concentric (BRD-9). A chip inside a round field
   follows the field's curve; elsewhere chips keep their small corners (decision 70). A sharp
   chip in a pill field fails.
5. **S5 Chrome that says nothing.** No agent tag over the composer; the current agent is
   preselected in the @ picker, and agent, model and scope sit in a quiet row under the field.
6. **S6 Fills behind content.** Email, draft, question and preview cards are transparent with a
   hairline or no edge (COL-25, decision 32); no grey slab, no warning tint (decision 73).
7. **S7 Theme-blind states.** Hover, active and animated icons keep the accent in every accent
   theme, light and dark (COL-24). Judge it on teal and on the full matrix for nav parts.
8. **S8 Uneven gaps in a group.** Items of one nav group share one gap; an untitled section adds
   no extra space.
9. **S9 Jitter on layout change.** Opening a panel, maximising or changing page animates size and
   position (MOT-16); the shell stays still, content never reloads or jumps, a thread keeps its
   scroll. Compare two frames.
10. **S10 Static placeholders.** Hero inputs (Ask, Search, New task) cycle personal example
    prompts with a typing animation; reduced motion shows the first one still (MOT-18).
11. **S11 Badges for status.** Status is a word in its colour in the meta line ("Needs you ·
    reason" in amber) with a leading state glyph (ring working, bulb suggested, check done); a
    filled status pill fails. Badges are for counts and Beta.

## Alignment (C1–C5)

1. **C1** A leading icon or avatar aligns to the first text line, never centred on a multi-line
   block.
2. **C2** Every text line of a row (title, description, meta) starts in one column; nothing wraps
   under the icon column.
3. **C3** Trailing elements align by one rule per part, the same everywhere.
4. **C4** Dot, avatar, name and meta share one baseline in a line.
5. **C5** Numbers right-aligned in columns with tabular figures; headers align with their values.

## Structure (C6–C9)

6. **C6** No orphan separators or empty slots: a separator renders only between two present items.
7. **C7** No desktop-only furniture on phone (column headers over one-column lists, hover-only
   controls).
8. **C8** Dividers are not borders (BRD-14): grouped settings rows keep inset dividers;
   navigation and thread lists have none. A "borderless" pass that removed a divider fails.
9. **C9** A caption or label repeated on every item is said once.

## Honesty and states (C10–C15)

10. **C10** A control does what its label says (Share opens sharing; Copy link copies).
11. **C11** Semantic colour only for meaning; no change is neutral; direction is not judgement
    unless the metric has a known good direction.
12. **C12** Each metric keeps one categorical colour across the app; text and controls stay ink.
13. **C13** Stamps ("as of", "updated") follow one rule for every tile of a kind.
14. **C14** State indicators encode state correctly (status fill by position, progress, presence).
15. **C15** Ranges, filters and summaries agree.

## Type, shape, copy (C16–C18)

16. **C16** Type comes from the type tokens (TYP-18, TYP-21); 13 and 15 px are tokens, never raw
    sizes. Serif only at the moments TYP-22 names (decisions 60, 61); serif on a UI label, a
    brief, a summary or an empty state is a defect. Truncation only where content may be long.
17. **C17** Corners by role (BRD-12) and concentric inside a scope (BRD-9, S4, decision 70).
18. **C18** Copy follows `vegastack-words` (glossary words, no internal names, no "chat").

## Data realism (C19)

19. **C19** Judged with realistic seeded data: long names, many items, one, empty, overflow.

## Taste gates (C20–C22)

20. **C20 The old-school test.** Fail a uniform grid of identical boxes, a wall of key/value rows,
    a table where a story would serve, emoji as identity (ICO-12), "+N" faces on every item, the
    same label on every item, anything a 2015 admin panel would show. A list or overview shows
    life: what is happening now, who and which agents are working, what needs the person, ranked.
21. **C21 Screenshot-worthy in every state.** Loaded, empty, one item, crowded, error, loading,
    phone, dark: a clear focal point, one accent, generous space, real-looking content.
22. **C22 Say it once.** One fact appears once per card, row or region, whatever the wording.
    Name the lines that repeat and which keeps the fact (the preview shows the work, the title the
    outcome, the needs line the ask).

"Fine", "plain but correct", "acceptable" and "nothing broken" fail C20 and C21.

## Surfaces and layers (C23–C27)

Judge in both themes and every accent you captured.

23. **C23 Adjacent tones are distinct.** Every neighbouring pair (canvas↔surface, surface↔raised,
    raised↔overlay, each ↔ hover, selected, pressed) is visibly different; where the step can't
    be large enough, the surface gets the rule's shadow or low-alpha edge (BRD-1, BRD-3), never an
    ad hoc border. **Check every boundary outermost first.** In a docs crop the outer rounded
    outline is the preview frame (chrome); find the part's own edge inside it. If you cannot see
    where a surface ends, it fails.
24. **C24** Text and icons meet contrast on every tone they can sit on.
25. **C25** A nested surface shifts one step; the stack never goes more than two deep.
26. **C26** Overlays read as layers (tone + shadow, scrim when modal) over any ground, a raised
    card or media included.
27. **C27** Judged in context: opened, typed into, scrolled, hovered, focused and dismissed in a
    real page with seeded data (the flow walk in [capture.md](capture.md)).

## Signals and list rhythm (C28–C31)

28. **C28 One form per signal.** Needs you is the amber word with its reason (decision 12, S11);
    unread is the blue dot, in lists only; working is the ring and the live step; presence is the
    agent's small mark (COL-32). Two marks of different colour and meaning in one card or row
    fail: keep the one that matches the signal.
29. **C29 Time and slots.** Times in a list sit in one right-aligned column with tabular figures.
    Leading slots (avatar, mark, tile) keep the text column so a row without one doesn't shift.
    Trailing: the ⋯ swaps with the time (S1); never a reserved trailing gap.
30. **C30** Initials are always two letters, everywhere.
31. **C31 Inline glyph alignment.** A glyph beside text (face, favicon, tile, icon, dot) sits in
    one box centred on the cap height, the same box per text size and the same 4 px gap.

## Agents and threads (C32–C36)

32. **C32 Agent states.** Idle is still; working shows the ring and a plain live step in present
    tense ("Updating Q-212"), a timer only after 5 s, then a past-tense summary (decisions 53, 65);
    no playful working word and no pixel type in the work log. Live words sweep (MOT-19) and stop
    when the state ends; reduced motion is still.
33. **C33 Faces.** Agents are their faces (BRD-13); nothing sits behind a face. On a record the face
    may sit in its state ring (`AgentActivity`): turning while it works, still and amber when it needs
    you, no ring when queued or idle. One animated mark per row; no loop without a state change
    (MOT-8).
34. **C34 Your bubble** takes the agent's colour at its bubble tint (decision 71); outside an
    agent, the accent. Thread text uses the chat type scale (TYP-20).
35. **C35 Hero surfaces** (COL-28): one per screen (the Check-in card's Aurora with no edge,
    decisions 26 and 63; an agent's first run; voice); a moving surface pauses off-screen and
    under reduced motion. Patterns and grain only where COL-31 allows.
36. **C36 Illustrations** come from the design system's set (ICO-3), drawn in their family's
    style; no ASCII or dot-matrix art in empty states (decision 27).

## Standing rulings

Operator rulings still in force; judge by them where an older habit disagrees.

- **Fixed skeleton:** only the top bar line, the left sidebar and the details panel frame (rows
  key-left, value-right) are fixed; everything inside the page follows the approved design.
- **No empty heading:** a section that can be empty shows one quiet line and one starter, or folds.
- **Function before minimalism:** every action a person needs on a record is one click away;
  handy facts are up front; More details holds only rare fields.
- **Record anatomy** per API-51; a record's people show strength as four signal bars.
- **Overview cards in a row share one height**; time on the title line; fixed order per kind.
- **Line tabs keep their line**; segmented tabs keep their track.
- **Notices:** actions and links in ink; only the icon carries the variant colour.
- **A multi-value field's kind** (Work, Mobile) is a compact dropdown inside the input.
- **AI guesses** show as Suggested until kept or changed.
- **Stages and statuses keep one hue everywhere**; text stays ink.

## Visual defects seen before

- A primary clipped at 390 (the toolbar folds; the primary stays whole).
- An outline ring on a segmented thumb in dark (tone only).
- The last tab touching the edge with no fade or scroll cue (LAY-14).
- A popover or list running past the viewport bottom (constrain to the available height, scroll
  inside).
- Faint control boundaries in light (unchecked box, off switch track): report measured contrast
  against WCAG 1.4.11's 3:1.
- Resting borders on cards and demo wrappers (BRD-1, BRD-14); the preview frame's own outline is
  chrome, not a defect.
- A hover control that reserves an empty trailing slot instead of taking the place of the
  trailing fact (S1).
- An icon that loses the accent on hover in a non-default accent (S7).
