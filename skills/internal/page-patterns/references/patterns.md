# The patterns in full

## Record page (L19–L22)

**Header** (`RecordHeader`): title (renamed in place), optional id chip, one line (kind · place or
the key fact), ≤4 tabs (`ScopeTabs`). Nothing else in the title block: no chips of facts, no count
strips, no action row of three buttons. One title-row primary only when the record has one main act.

**Overview**, one column in the reading width (`max-w-reading`):

1. **Brief** — the focal point, in serif: two calm sentences generated from the record's activity,
   "Updated 2h ago", regenerate, sources on hover; streams on first generation, static on revisit.
   Under it at most two suggested next actions as quiet chips (draft, prepare, schedule, follow up).
2. **Up next** — the next activity and open work as one short timeline, not two boxes and a list.
3. **Related records** as `PreviewCard`s (deals, projects) with a living preview, not field rows.
4. **People** — faces with one subtle strength meter; never bars plus words plus a column header.
5. **Recent** — three items + "See all activity" (the Activity tab holds the rest).

**Side panel** (`RecordAside`, `PropertyList`): essentials only — owner, status, types and the 3–5
facts people use daily. Everything else folds under **More details**. Empty fields are hidden, never
"—". Linked-record sections (Contacts, Projects) are folding sections with a `+` in their header.

**One way to say each fact.** A fact appears once on the screen: if the brief says the last
interaction, no "Last interaction" box repeats it; if the panel shows the owner, the header does not.

Typical failures: a title block with a chip, place, three buttons and a tab bar of six; summary boxes
("Last interaction", "Next activity") plus a counter strip (12 · 9 · 8 · 5) plus a "Recent" list that
say the same thing three ways; a Team list with bars and "Very strong" words; a side panel of 15
fields including "—" values.

## List and overview pages

**Header** (`ListPageHeader`): title, optional one line, `ScopeTabs` ("Yours · All", counts in
tabular figures), then the `ListToolbar`: search, sort, view, filters (chips only once one is set),
and the one primary `NewButton` rightmost. At 390 the toolbar folds: search becomes an icon and the
primary becomes the compact pill; the primary is never clipped.

**Body**: your items first, as **living cards** (`PreviewCard` with a mini preview: a few calendar
slots, the latest message, a task stack, agents working as faces) ranked by relevance to the
person; everything else as **compact rows** (`DataList`, comfortable density) with an identity mark,
the title as content, one meta line and the ⋯. Never a uniform grid where every card has the same
fields, the same faces stack and the same button.

**Card grid**: 2–4 columns, 16/24px gaps, surface tone, no borders, hover lifts one tone.

**Inbox and request lists** (For you, approvals, mentions): one row per ask — the identity mark
(agent face, person, record icon), the **title as the ask itself**, one meta line of new
information (source · time), the kind said once (a small label or the mark, not a line of its own
plus a meta that repeats it), the trailing time and unread dot aligned to the first line, the one-tap
Respond on hover or focus. Rank by what needs the person (blocking and expiring first, then newest),
not by time alone. Two asks from the same source must read differently (name what each is about).
DS parts: `ForYouCard` for the For you item, `DataList` or the `Inbox` part for the list.

**States**: loading uses skeletons in place of the real layout; empty uses `EmptyHero` (tier 1)
with starters; filtered-empty says "No {things} match" with Clear filters; failure is `ListError`.

## Forms (L29) and drawers (L26)

- Create and edit forms open in a **`Drawer`** (inset 12px on web, large free-corner radius, raised
  tone, own scroll, sticky header and footer; bottom drawer with a handle on phones). Never an
  edge-to-edge sheet. Dialogs only for short confirmations.
- Order: one line of why → **the fastest path first** (paste a URL or a spec, auto-detect, fill the
  rest) → the type choice as **choice tiles** (`ChoiceCard`: icon, title, one line), never loose
  buttons → fields (`Field`, `FieldGrid`; an example in the placeholder; help below only when
  needed) → a **live preview** of the result → sticky footer, primary on the right with what happens
  next in muted text beside it.
- Repeating groups are compact cards with one header row. One spacing scale: field gap 16, section gap
  24/32. AI-filled values carry a "filled by AI" mark and one-tap undo (`SuggestionChip`).
- Typical failure: an advanced path ("Import from OpenAPI") hidden at the bottom next to "Add
  operation"; a bare URL field first with no detection; full-width empty fields with no examples;
  the primary floating at the bottom-right with no context.

## Proposed changes (Inbox Confirm, AI suggestions)

The detail shows **the thing proposed**: the suggested task with its title, owner, due date and
source, the field values an agent wants to set, the rows to import. Then the canonical pair:
**Confirm** (the primary; it creates or applies) and **Dismiss** (a ghost beside it). Discuss and
Snooze are secondary. Several proposals: each row carries its own Confirm · Dismiss plus a
"Confirm all" primary. Never Approve, Reject, Skip, Discard or a "Create task" verb for this.

## Empty tiers (L8, L27)

- **Tier 1** — a whole view with nothing yet: `EmptyHero`.
- **Tier 2** — a tab, panel or section: `Empty` with a small pixel mark that draws once, one sentence
  of what will arrive and why nothing is good news, at most one action. "No updates" alone fails.
- **Tiers 3+** — a field, a chip, a cell: hide it, or a muted one-liner.
- A detail view never shows a header with nothing under it (L30): show the thing, or `ListError`.

## Settings

720 wide; `SettingsRow` sections (title, one line of why, rows of label + control on one measure); a
settings overview of `PreviewCard`s by area; descriptions ≤ ~100 chars (`ui-copy`). Advanced behind
"More options".

## Navigation (L34)

The column nav (`NavTree`) and the sidebar's Recent, Favourites, spaces and chats: order stays put
while visible; updates apply on the next visit or once the list is out of view; the current item is
scrolled into view and never hidden in a fold; selection and fold state persist; keyboard order =
visual order. `RecentStrip` for "opened last" on overviews.
