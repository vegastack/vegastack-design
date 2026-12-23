# The patterns in full

## Contents

- [Record pages](#record-pages)
- [Lists and overviews](#lists-and-overviews)
- [Inbox](#inbox)
- [Boards](#boards)
- [Home](#home)
- [Agents](#agents)
- [Forms and drawers](#forms-and-drawers)
- [Suggestions and reviews](#suggestions-and-reviews)
- [Empty states](#empty-states)
- [Settings](#settings)
- [Navigation](#navigation)

## Record pages

**Every record opens on Overview** (decisions 37, 41). Tabs by kind (decisions 41, 66, 92):

| Record kind                  | Tabs                                                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contact, Lead, Deal, Company | Overview · Activity · Tasks · Library · Recordings. Activity is one stream (emails, calls, meetings, comments, changes, agent work) with filters; a company's comments are its Comments filter |
| Project                      | Overview · Tasks · Library · Recordings · Updates (the weekly update with its health, the discussion under it)                                                                                 |
| Space                        | Overview · Tasks · Library · Recordings · Comments; changes are a filter ("Include changes"), never a tab. Tasks, Library and Recordings include its projects' items, each with a project chip |
| Task                         | No tabs: its page is its overview; comments, changes and agent work in one stream under the description, filtered All · Comments · Changes                                                     |
| Page, File, Table row        | Comments in the side panel, anchored to the text; history in ⋯ › Version history                                                                                                               |
| Recording                    | Opens on Summary (decision 16); comments pinned to a moment beside the transcript; slides and series in ⋯                                                                                      |
| Agent                        | Side panel tabs Threads · About (decision 34)                                                                                                                                                  |
| Product                      | No comments                                                                                                                                                                                    |

Never a "Chat", "Threads", "Files" or "Changes" tab. Comment replies are **replies**; "thread"
means only an agent's work (decision 41).

**Header** (`RecordHeader`): title (renamed in place), optional id chip, one line (kind · place or
the key fact; a project's breadcrumb shows its space), the tabs (`ScopeTabs`). One filled primary
for the main act; the other daily actions (Contact ▾ via `ContactMenu`, New task) as ghost buttons
beside it or in their section's header. Share stays in the page bar.

**Overview**, one column in the reading width:

1. **Brief**: two calm sentences from the record's activity, in sans at body size, "Updated 2h
   ago", regenerate, sources on hover; at most two suggested next actions as quiet chips under it.
2. **Up next** (`UpNext`): the next activity and open work as one short timeline.
3. **Related records** as cards with a small living preview (`Card media`), not field rows.
4. **People at {record}**: small cards (face, name, role, last touch, strength bars). A project
   lists its space's members, and people not in the space under **Also on this project**, each with
   their own team as the meta line ("Anu · Purchase", P1).
5. **Recent**: three items + "See all activity".

Any section with no data shows one quiet line and one starter ("Nothing scheduled · Plan a
follow-up"), or folds away.

**Details panel** (`RecordPanel`, `PropertyList`): as much handy information as fits cleanly.
Always up front when filled: owner, status, types, phones, emails, website, address, domains,
tier, tax id, the custom fields people fill, and the facts a person acts on for that kind (amounts,
key dates, reference numbers, a deal's value and expected close date). More details holds only
rarely read fields. Empty fields are hidden, never "—". A multi-value field's kind (Work, Mobile)
is a compact dropdown inside the input. Linked-record sections fold, with a `+` in their header.

Typical failures: summary boxes, a counter strip and a Recent list saying the same thing three
ways; a heading over an empty section; daily actions moved into ⋯ to look calm; phone and website
hidden under More details; the brief set in serif; a fifth "Files" or "Chat" tab.

## Lists and overviews

**Header** (`PageHeader`): title, optional one line, the switcher (`ScopeTabs`: Mine · Created ·
Shared · All, counts in tabular figures), then the `ListToolbar`: search, sort, view, filters
(chips only once one is set) and the one create button, last. At 390 the toolbar folds: search
becomes an icon, the primary becomes the compact pill, and the primary is never clipped.

**Body**: your items first, with life (agents working, what changed, what needs you), ranked for
the person; the rest as compact rows (`DataList`, `Item`): identity mark or tile, the title as the
content, one meta line with status as a word, the trailing time that the ⋯ swaps into. Tasks show
people as faces (decision 36); a working agent sits beside the title (mark plus activity), never in
an agent column. Default views: Deals as a list (decision 38); Products by families first (39);
Spaces as a grid of tiles (42).

**Card grids**: 2–4 columns; cards in a row share one height; the time sits on the title line;
content order is fixed per card kind. A new space, project or agent gets a suggested icon and
colour from its name, shown as Suggested until kept or changed.

**List rhythm**: times in one right-aligned column with tabular figures; leading slots (face, mark,
tile) keep the text column; two-letter initials.

**States**: skeletons in the real layout (each part exports its own); filtered-empty "No {things}
match" with Clear filters; failure `ListError`.

## Inbox

- **Web** (decisions 9, 35): a full page, the list on the left and the **real record** opened in
  the right pane (the actual task, thread, run or deal, never a half-copy), J/K and arrows, "3 of 12"
  stepper, "No item open" when nothing is selected. No sheet beside the list.
- **Phone**: the list, swipe and quick actions; the record opens as a page.
- **Rows** (decision 51): start with who or what it's from (face, agent, app logo, company logo);
  the title is the ask itself, one line on web and two on phone; one meta line of new information
  with the state word ("Needs you · reason"); the kind said once; the time on the first line,
  swapping with the row's actions on hover or focus.
- **Act on the row itself** (approve, answer, confirm, done); only otherwise open the record.
  An overdue reminder is answered once, on its task (Respond opens it).
- **Rank** by what needs the person (blocking and expiring first, then newest). Two asks from one
  source read differently.
- For you and Updates stay simple; empty For you reads "Nothing needs you right now." The check-in
  is never an Inbox row.

## Boards

Lanes are the workspace's statuses (a deal board: the open stages plus Won; Lost is a link to the
filtered list). Suggested is the first lane, foldable to a slim rail ("2 suggested"); Start moves a
card into the first status lane, Dismiss removes it. Needs you isn't a lane: a card that needs you
carries the amber word and its one-line ask, one Needs you slot per card with "+N more", and the
board header's "Needs you · 2" chip dims everything else. Tasks and Deals share one card style
(`BoardCard`, decision 38). Lanes are plain, no column slab.

## Home

One page scroll (the right panel never scrolls on its own). The greeting line in serif, the day's
sentence after it in sans (decision 60). The check-in card is Home's one hero surface (Aurora, no
edge; decisions 26, 63) with its kicker, the time-of-day line, Start check-in (the one large CTA),
Last check-in and the streak. Your work is plain rows on the page, not boxed (call 1); an accordion
keeps its text size open. Your week shows closed tasks per day, framed positively. The thought for
the day closes the page as a muted serif quote, not a card. Ask is a floating capsule with a +
beside it that opens the Create menu; no quick-actions row, no suggestion chips (decision 62).

## Agents

The directory shows each agent as a card with its face and character, a precomputed summary, what
it does, did and needs from you, never a live last message. Retired agents fold at the bottom,
seen only by maintainers, admins and the owner (decision 46). The agent page answers "what it does,
what it did, what it needs from you" with no prior knowledge; the top bar carries no "who can use
it" text (decision 18).

## Forms and drawers

- Create and edit forms open in a **drawer** (inset, own scroll, sticky header and footer; a
  bottom drawer with a handle on phones). Dialogs only for short confirmations.
- Order: one line of why → **the fastest path first** (paste a URL or a spec, auto-detect, fill the
  rest) → the type choice as **choice tiles** (`ChoiceCard`: icon, title, one line), never loose
  buttons → fields (an example in the placeholder; help below only when needed) → a **live
  preview** of the result → the footer, Cancel first and the primary last, with what happens next
  beside it.
- **New task**: one row of chips right under the title (Place, Assignee, Due date), smart defaults
  (assigned to you; the default space), Priority and the rest under More (decision 13, call 3);
  required custom fields show as chips after More. One **Place** chip picks a space or a project
  inside it (decision 83).
- AI-filled values show as Suggested until kept or changed (`FillValue`); a gap in a draft you're
  about to send is a placeholder, and Send waits until none is left (decision 75).

## Suggestions and reviews

Show **the thing proposed** itself (the task with its title, owner, due date and source; the field
values; the rows), never a header and a count. Then the words the glossary gives it: a suggestion
gets **Start** · **Dismiss** (decision 59); an agent's review card **Create {n} tasks** ·
**Discard**; a request for your go-ahead **Approve**; a permission ask **Allow ▾** · **Deny ▾** as
small pills. Nothing is created until the person acts.

## Empty states

One `Empty` part, by where it sits:

- **hero** (a whole first-visit view): the hand-drawn illustration the design gives it, a short
  title, one sentence, one primary.
- **page** and **section**: one sentence of what will arrive and why nothing is fine, at most one
  action; art only where the design draws it.
- **inline** (a field, a chip, a cell): hide it, or a muted one-liner.

Copy is short and a little fun (the examples in `vegastack-words`). No ASCII or dot-matrix
art (decision 27). A detail view never shows a header with nothing under it: show the thing, or
`ListError`.

## Settings

Grouped cards with inset dividers (BRD-14) in the reading width; a muted label above each group
and a footnote below where needed; a single-row group is a capsule card. Rows: label and control on
one measure; the ⋯ or Remove takes the place of trailing meta. Descriptions one sentence of about
100 characters. Advanced behind "More options". Connections show official logos and descriptions.

## Navigation

The column nav (`NavTree`) and the sidebar's Recent, Favourites and Spaces: order stays put while
visible and updates on the next visit or once out of view; the current item is scrolled into view
and never hidden in a fold; selection and fold state persist; keyboard order equals visual order.
Nothing people use daily is nested. The Spaces column is a tree: All spaces, All projects, then
each space expanding to its active projects (decision 84). Items in one nav group share one gap.
