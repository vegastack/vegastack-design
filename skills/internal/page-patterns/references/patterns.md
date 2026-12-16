# The patterns in full

## Record page (L19–L22, R3–R6)

**Header** (`RecordHeader`): title (renamed in place), optional id chip, one line (kind · place or
the key fact), ≤4 tabs (`ScopeTabs`). **The record's needed actions are one click away** (R5): one
filled primary for the main act (Log activity), and the other actions people use daily (Contact ▾
via `ContactMenu`, New task) as ghost buttons beside it or in their section's header. **Share stays
in the page bar's fixed slots** ([members] [Share] [Watch] [☆] [⋯] [▥], P1), never in the title row.
Page-bar ⋯ holds only rare acts (Rename, Move, Copy link, Delete). Never remove an action to make the header calmer.

**Overview**, one column in the reading width (`max-w-reading`):

1. **Brief** — the focal point, in **Geist Sans at body size, normal tone** (R3): two calm sentences
   generated from the record's activity, "Updated 2h ago", regenerate, sources on hover; streams on
   first generation, static on revisit. Under it at most two suggested next actions as quiet chips.
2. **Up next** — the next activity and open work as one short timeline.
3. **Related records** as `PreviewCard`s (deals, projects) with a living preview, not field rows.
4. **People at {record}** (R6) — small cards: face, name, role, last touch, strength.
5. **Recent** — three items + "See all activity".

**Empty sections (R4):** any of these that has no data shows one quiet line and one starter
("Nothing scheduled · Plan a follow-up"), or folds away. Never a heading over nothing.

**Details panel** (`RecordAside`, `PropertyList`): show **as much handy information as fits
cleanly** (R5). **Always up front when filled:** owner, status, types, phones, emails, website,
address, domains, tier, tax id, and the custom fields people fill in — plus the facts a person acts
on for that kind of record (its amounts, key dates, line items and reference numbers). **More details** is only for fields that are rarely read. **When in doubt, a field stays up
front**: hiding a fact someone needs is a worse failure than a longer panel. Empty fields are hidden,
never "—". Multi-value fields put the kind (Work/Mobile, Primary) as a compact dropdown inside the
input (R11). Linked-record sections (Contacts, Projects) are folding sections with a `+` in their
header.

**One way to say each fact.** A fact appears once on the screen: if the brief says the last
interaction, no "Last interaction" box repeats it; if the panel shows the owner, the header does not.

Typical failures: summary boxes plus a counter strip plus a "Recent" list that say the same thing
three ways; a heading over an empty section; needed actions moved into ⋯ to look minimal; handy facts
(phone, website) hidden under More details; AI text set in serif.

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

**Card grid**: 2–4 columns, 16/24px gaps; separation by tone, edge or border, whichever works on
that page (R1); hover lifts one tone. **Cards in a row share one height; the time sits on the title
line, never floating at the bottom; content order is fixed per card kind** (R7). Space and project
cards may carry a cover band generated from the mark's hue and icon (or an uploaded image). A new
space, project, agent or list gets an AI-suggested icon and colour from its name, shown as
"Suggested" until kept or changed (R13).

**Signals in cards and rows**: each signal has one form — an agent working is the presence dot;
"needs you" is a neutral ink mark (filled ink dot or hand/you glyph) plus the words "Needs you",
weight for emphasis — never ⚠, presence colour or amber; unread is the accent dot, in lists only. Never two
marks of different colour and meaning in one card or row.

**List rhythm**: dates and times sit in one right-aligned column with tabular figures; rows reserve
their optional slots (avatar, mark, trailing action) so a row without one doesn't shift; initials are
always two letters.

**Inbox and request lists** (For you, approvals, mentions): one row per ask — the identity mark
(agent face, person, record icon), the **title as the ask itself**, one meta line of new
information (source · time), the kind said once (a small label or the mark, not a line of its own
plus a meta that repeats it), the trailing time and unread dot aligned to the first line, the one-tap
Respond on hover or focus. Rank by what needs the person (blocking and expiring first, then newest),
not by time alone. Two asks from the same source must read differently (name what each is about).
DS parts: the `Inbox` row (with `AskCard` inline) for the For you item, `DataList` or the `Inbox` part for the list.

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
