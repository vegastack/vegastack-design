# Slop list and micro-craft checklist

Applied to every crop. A finding names the element, the number, the capture and the likely source.
Register IDs are cited, not looked up.

## The slop list

A hit is a defect even when nothing else is wrong.

- **S1 Reserved hover space.** A hover control takes the place of an existing trailing fact (the time, a
  count, a status dot) in the same box. An empty column or gutter waiting for a ⋯ fails. On touch the ⋯
  lives in swipe or long-press.
- **S2 Hover fills touching edges.** A row's hover or selected fill is inset equally on both sides with
  its own radius (LAY-20).
- **S3 Big buttons.** Actions are compact (28–32 web, 32–40 phone) with the hit area from slop
  (A11Y-24); one hero CTA per screen may be large. A thread card's answers are pills at the default size, and share the width on a phone.
- **S4 Mismatched radii.** Nested corners are concentric (BRD-9). A label (a badge, a tag,
  a status, a chip) is a pill wherever it sits; the field that holds it is a 10px rounded rectangle (BRD-12).
- **S5 Chrome that says nothing.** No agent tag over the composer: the current agent is preselected in
  the @ picker, and agent, model and scope sit in a quiet row under the field.
- **S6 Fills behind content.** Email, draft, question and preview cards are transparent with a hairline
  or no edge (COL-25): no grey slab, no warning tint.
- **S7 Theme-blind states.** Hover, active and animated icons keep the accent in every accent and both
  themes (COL-24).
- **S8 Uneven gaps in a group.** Items of one nav group share one gap; an untitled section adds none.
- **S9 Jitter on layout change.** Opening a panel, maximising or changing page animates size and
  position (MOT-16) while the shell stays still, content doesn't reload and a thread keeps its scroll.
  Compare two frames.
- **S10 Static placeholders.** Hero inputs (Ask, Search, New task) type out personal example prompts;
  under reduced motion the first one shows still (MOT-18).
- **S11 Badges for status.** Status is a word in its colour in the meta line ("Needs you · reason" in
  amber) with a leading glyph: ring working, bulb suggested, check done. Badges are for counts and Beta.

## Alignment

- **C1** A leading icon or avatar aligns to the first text line, not the middle of a multi-line block.
- **C2** Every text line of a row starts in one column; nothing wraps under the icon.
- **C3** Trailing elements align by one rule per part.
- **C4** Dot, avatar, name and meta share one baseline.
- **C5** Numbers are right-aligned in columns with tabular figures; headers align with their values.

## Structure

- **C6** A separator renders only between two present items; no empty slots.
- **C7** No desktop furniture on phone: column headers over a one-column list, hover-only controls.
- **C8** Dividers aren't borders (BRD-14). Grouped settings rows keep inset dividers; navigation and
  thread lists have none.
- **C9** A caption or label repeated on every item is said once.

## Honesty and states

- **C10** A control does what its label says (Share opens sharing; Copy link copies).
- **C11** Semantic colour only for meaning. No change is neutral, and up isn't good unless the metric
  has a known good direction.
- **C12** Each metric keeps one categorical colour across the app; text and controls stay ink.
- **C13** Stamps ("as of", "updated") follow one rule for every tile of a kind.
- **C14** State indicators encode state correctly (status fill by position, progress, presence).
- **C15** Ranges, filters and summaries agree.

## Type, shape, copy, data

- **C16** Type comes from the type tokens (TYP-18, TYP-21). Serif only at the moments TYP-22 names; on a
  UI label, a brief, a summary or an empty state it is a defect. Truncate only where content may be long.
- **C17** Corners by role (BRD-12), concentric inside a scope (BRD-9).
- **C18** Copy follows vegastack-words: glossary words, no internal names, no "chat".
- **C19** Judged with long names, many items, one, empty and overflow.

## Taste gates

- **C20 The old-school test.** Fail a uniform grid of identical boxes, a wall of key/value rows, a table
  where a story would serve, emoji as identity (ICO-12), "+N" faces or the same label on every item,
  anything a 2015 admin panel would show. A list or overview shows life: what is happening now, who and
  which agents are working, what needs the person, ranked.
- **C21 Screenshot-worthy in every state:** loaded, empty, one item, crowded, error, loading, phone,
  dark. A clear focal point, one accent, generous space, real-looking content.
- **C22 Say it once.** One fact appears once per card, row or region, whatever the wording. The preview
  shows the work, the title the outcome, the needs line the ask.

## Surfaces and layers

- **C23 Adjacent tones are distinct**, in both themes and every accent captured: canvas and surface,
  surface and raised, raised and overlay, and each with its hover, selected and pressed. Check the
  outermost boundary first. In a docs crop the outer rounded outline is the preview frame; find the
  part's own edge inside it. If you can't see where a surface ends, it fails.
- **C24** Text and icons meet contrast on every tone they can sit on.
- **C25** A nested surface shifts one step, two deep at most.
- **C26** Overlays read as layers (tone, shadow, scrim when modal) over any ground, including a raised
  card or media. A phone sheet: one ×, on its circle at the start; the title centred; Save or Done as
  the green ✓ at the end, the ×'s size; header actions circles or real buttons, never bare text.
- **C27** Judged in context: opened, typed into, scrolled, hovered, focused and dismissed in a real page
  with seeded data.

## Signals and list rhythm

- **C28 One form per signal.** Needs you is the amber word with its reason; unread is the blue dot, in
  lists only; working is the dotted bolt and the live step; presence is the agent's small mark (COL-32). Two
  marks of different colour and meaning in one card or row fail: keep the one that matches the signal.
- **C29 Time and slots.** Times sit in one right-aligned column with tabular figures. A leading slot
  (avatar, mark, tile) keeps the text column, so a row without one doesn't shift.
- **C30** Initials are always two letters.
- **C31** A glyph beside text (face, favicon, tile, icon, dot) sits in one box centred on the cap height,
  the same box per text size, with a 4 px gap.

## Agents and threads

- **C32 Agent states.** Idle is still. Working shows the dotted bolt, in the text's colour, and a plain live step in the present tense
  ("Updating Q-212"), a timer only after 5 s, then a past-tense summary. No playful working word or pixel
  type. Live words sweep (MOT-19) and stop when the state ends; skeletons breathe together, with no shine.
- **C33 Faces.** Agents are their faces (BRD-13) with nothing behind them. A working face stays
  plain, with the bolt beside it and nothing turning on or round it; a face that needs you may sit in
  a still amber ring (`AgentActivity`). One animated mark per row; no loop without a state change (MOT-8).
- **C34 Your bubble** takes the agent's colour at its bubble tint; outside an agent, the accent. Thread
  text uses the chat type scale (TYP-20).
- **C35 Hero surfaces** (COL-28): one per screen (the check-in card's Aurora with no edge, an agent's
  first run, voice). A moving one pauses off-screen and under reduced motion. Patterns and grain only
  where COL-31 allows.
- **C36 Illustrations** come from the design system's set (ICO-3); no ASCII or dot-matrix art.

## Also check

The operator's standing rulings and defects seen before that no number above covers:

- Only the top bar line, the left sidebar and the details panel frame (key left, value right) are fixed;
  everything inside the page follows the approved design.
- An empty section shows one quiet line and one starter, or folds; never a heading over nothing.
- Every action a person needs on a record is one click away. More details holds only rare fields.
- A record's people show strength as four signal bars.
- Overview cards in a row share one height, with the time on the title line and one content order.
- Every tab bar has the one look: plain words, the current tab on a soft neutral pill that hugs its
  words, a count inside it in quieter ink. No track, underline or border, and no tab wider than what
  it holds to keep room for a number; picking a tab nudges no other.
- A notice's actions and links are ink; only its icon carries the variant colour.
- Values an AI filled show as Suggested until kept or changed.
- Stages and statuses keep one hue everywhere; their text stays ink.
- At 390 the toolbar folds (search to an icon, a compact primary) and the primary stays whole.
- Scrolling tabs show a fade or cue at the edge (LAY-14).
- A popover or list fits the available height and scrolls inside, never past the viewport's bottom.
- Control boundaries in light (an unchecked box, an off switch track) reach 3:1; report the measured
  contrast.
