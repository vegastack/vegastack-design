# The patterns in full

Jump to a section: Record pages · Lists · Inbox · Boards · Home · Agents · Forms · Suggestions ·
Empty states · Settings · Spaces column.

## Record pages

| Record kind                  | Tabs (every record with tabs opens on Overview)                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Contact, Lead, Deal, Company | Overview · Activity · Tasks · Library · Recordings. Activity is one stream with filters; comments are its Comments filter                      |
| Project                      | Overview · Tasks · Library · Recordings · Updates (the weekly update with its health, the discussion under it)                                 |
| Space                        | Overview · Tasks · Library · Recordings · Comments ("Include changes" is a filter). Its projects' items are included, each with a project chip |
| Task                         | No tabs: comments, changes and agent work in one stream under the description, filtered All · Comments · Changes                               |
| Page, File, Table row        | Comments in the side panel, anchored to the text; history in ⋯ › Version history                                                               |
| Recording                    | Opens on Summary; comments pinned to a moment beside the transcript; slides and series in ⋯                                                    |
| Agent                        | Side panel tabs Threads · About                                                                                                                |
| Product                      | No comments                                                                                                                                    |

There is no Chat, Threads, Files, Quotes or Changes tab. Quotes, contracts and other documents are
files in the record's Library.

**Header:** a title renamed in place, an optional id chip, one line (kind · place or the key fact), the
tabs. Contact ▾ is `ContactMenu`.

**Overview**, one column in the reading width:

1. **Brief:** two calm sentences from the record's activity, in sans at body size, "Updated 2h ago", regenerate, sources on
   hover.
2. **Up next** (`UpNext`): the next activity and open work as one short timeline.
3. **Related records** as cards with a small living preview (`Card media`), not field rows.
4. **People at {record}:** small cards with face, name, role, last touch and strength. A project lists
   its space's members, and others under **Also on this project** with their own team as the meta line.
5. **Recent:** three items and "See all activity".

**Details panel** (`RecordPanel`, `PropertyList`): the facts a person acts on are up front when filled:
owner, status, types, phones, emails, website, address, domains, tier, tax id, the custom fields people
fill, amounts, key dates, reference numbers, a deal's value and expected close. More details holds only
rarely read fields; when unsure, a field stays up front. Empty fields are hidden, not "—". A
multi-value field's kind (Work, Mobile) is a compact dropdown inside the input. Linked-record sections
fold, with a `+` in their header.

Usual failures: summary boxes, a counter strip and a Recent list saying the same thing three ways;
phone and website hidden under More details.

## Lists

- **Header:** `ScopeTabs` (Mine · Created · Shared · All, counts in tabular figures), then
  `ListToolbar`: search, sort, view, filters, the create button last. At phone width search becomes an
  icon and the primary a compact pill that is never clipped.
- **Body:** your items first, ranked for the person, then compact rows: mark or tile, the title as the
  content, one meta line, the trailing time that the ⋯ swaps into. A working agent sits beside the
  title, not in a column. Tasks show people as faces.
- **Default views:** Deals a list, Products by families, Spaces a grid.
- **Card grids:** 2–4 columns, one height per row, the time on the title line, one content order per
  card kind.
- **Rhythm:** times in one right-aligned column with tabular figures; leading slots keep the text
  column; two-letter initials.
- A new space, project or agent gets a suggested icon and colour from its name.
- Filtered to nothing: "No {things} match" with Clear filters. Failed: `ListError`.

## Inbox

- **Web:** a full page, the actual task, thread, run or deal in the right pane, not a header or a
  half-copy; J/K and arrows. No sheet beside the list. **Phone:** the list, swipe and quick actions; a
  record opens as a page.
- **Rows** start with who or what it's from (face, agent, app or company logo). The title is the ask
  itself, one line on web and two on phone; one meta line adds new information with the state word; the
  time swaps with the row's actions.
- **Act on the row**, with the button words under Suggestions; open the record only when that isn't
  enough.
- **Rank** by what needs the person: blocking and expiring first, then newest. Two asks from one source
  read differently.
- An empty For you reads "Nothing needs you right now." The check-in is never an Inbox row.

## Boards

Lanes are the workspace's statuses; a deal board has the open stages and Won, with Lost a link to the
filtered list. Suggested folds to a rail ("2 suggested"); Start moves a card into the first status lane,
Dismiss removes it. Needs you is not a lane: a card carries the amber word and one ask, with "+N more",
and the header's "Needs you · 2" chip dims the rest. Tasks and deals share `BoardCard`. Lanes are plain,
with no column slab.

## Home

The greeting line in serif, the day's sentence after it in sans. The check-in card has its kicker, the
time-of-day line, Start check-in (the one large CTA), Last check-in and the streak. Your work is plain
rows, not boxed. Your week shows closed tasks per day, framed positively. The thought for the day closes
the page as a muted serif quote. Ask is a floating capsule with a + that opens the Create menu; no
suggestion chips.

## Agents

A card shows the agent's face and character, a precomputed summary, and what it does, did and needs from
you; not its last message. Archived agents fold at the bottom, seen by maintainers, admins and the owner.
The agent page answers the same three questions with no prior knowledge.

## Forms

- Create and edit open in a drawer with a header and footer that stay (a bottom drawer on phones). A
  phone's sheet: × on its circle at the start, the title centred, Save or Done as the green ✓ at the
  end, a primary that says more ("Create") in the footer.
- Order: one line of why; **the fastest path first** (paste a URL or a spec, detect it, fill the rest);
  the type as choice tiles (`ChoiceCard`: icon, title, one line); fields, with an example in the
  placeholder; a **live preview** of the result; the footer, Cancel first and the primary last, with
  muted text beside them saying what happens next.
- **New task:** one row of chips under the title (Place, Assignee, Due date) with smart defaults; the
  rest under More, except required custom fields, which show as chips. One Place chip picks a space or a
  project inside it.
- Values an agent filled show as Suggested until kept or changed (`FillValue`).

## Suggestions

Show the thing proposed itself (the tasks with title, owner, due date and source; the field values; the
rows), not a header and a count. Then its own words: a suggestion **Start** · **Dismiss**; an agent's
review **Create {n} tasks** · **Discard**; a go-ahead **Approve**; a permission ask **Allow** ·
**Don't allow**. Nothing is created until the person acts.

## Empty states

- **hero, page:** its sketch, a short title, one sentence, one primary.
- **section:** one sentence of what will arrive and why nothing is fine ("Questions and approvals from
  agents are listed here"), not "No updates"; at most one action.
- **inline** (a field, a chip, a cell): hide it, or a muted one-liner.

## Settings

Say a meta line once for the group, or only on the card where it differs, and drop a heading that repeats
the one card under it. A single-row group is a capsule. Label and control share one measure; the ⋯ or
Remove takes the place of trailing meta. Advanced goes behind "More options". Connections show official
logos and descriptions.

## Spaces column

A tree: All spaces, All projects, then each space expanding to its active projects. Nothing people use
daily is nested.
