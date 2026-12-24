---
name: vegastack-pages
description: VegaStack's page anatomy and the parts each pattern is built from — records, lists, overviews, the Inbox, boards, settings, forms in drawers, confirmations and empty states, where every action and fact goes, and the ground and drawing a main page takes. Use when designing, restructuring or reviewing a page's layout, or when a page looks cluttered, bland or dated. Not for writing one region's code (vegastack-ui), judging screenshots (vegastack-screen-review), wording (vegastack-words) or phone-only widgets (vegastack-phone).
---

# Pages

A page answers one question first: a record, "where do we stand and what next?"; a list, "what needs
me?"; Home, "what matters today?". That answer is the focal point and the rest is quieter. Only the
skeleton is fixed (top bar, left sidebar, details panel frame); inside it, follow the approved design,
then these patterns. When you propose a layout, name the pattern and its parts for each region.

## The patterns

| Pattern             | Anatomy, in order                                                                                                                           | Parts                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Record page         | Title, one line, tabs opening on Overview (brief, Up next, related records, people, recent); the details panel                              | `RecordLayout`, `RecordHeader`, `ScopeTabs`, `RecordPanel`, `PropertyList` |
| List page           | Title, scope switcher, toolbar with the one primary last, your items with what is happening, then the rest as compact rows                  | `PageHeader`, `ScopeTabs`, `ListToolbar`, `DataList`, `Item`               |
| Inbox (web)         | List left, the real record right, "3 of 12" stepper, "No item open"                                                                         | `InboxSplit`, `InboxRow`, `InboxStepper`, `InboxDetailEmpty`, `AnswerBar`  |
| Board               | Lanes are statuses; Suggested is the first lane and folds; a card that needs you carries its one ask                                        | `Board`, `BoardLane`, `BoardCard`, `SuggestedRail`, `NeedsChip`            |
| Home                | One scroll: greeting, the check-in card (the one hero surface), your work as plain rows, the end quote                                      | `HomeFrame`, `CheckInCard`, `EndQuote`                                     |
| Agents, spaces      | A grid of cards, each with its identity mark and a live line, ranked for the person                                                         | `AgentCard`, `PlaceCard`                                                   |
| Settings            | Reading width, grouped cards with inset dividers, a muted label above a group, a footnote where needed                                      | `SettingsSection`, `SettingsCard`, `SettingsRow`, `Logo`                   |
| Form (create, edit) | In a drawer: why, the fastest path, choice tiles, fields with smart defaults, a live preview, a footer with muted text on what happens next | `Drawer`, `ChoiceCard`, `Field`, `FieldGrid`, `FillValue`, `PlaceChip`     |
| Create anywhere     | The Create menu, from the rail's + and the + beside Ask; no quick-actions row                                                               | `DropdownMenu`                                                             |
| Confirmation        | A short question, its consequence, a button with the same verb                                                                              | `ConfirmDialog`                                                            |
| Empty, failed       | One sentence of what will arrive and why nothing is fine (not "No updates"), one action; a failure is "Couldn't load {things}" + Try again  | `Empty`, `ListError`                                                       |

Open the section you need in [references/patterns.md](references/patterns.md) for the tabs of each
record kind, the details panel, the Inbox, boards, forms and suggestions. For a main page's ground,
header and drawing, open [references/page-character.md](references/page-character.md).

## Rules for every page

- **Function before minimalism.** Never remove a function for looks. Everything a person does daily on
  a record is one click away, not inside ⋯.
- **Say each fact once** per screen: a brief that states the last interaction means no "Last
  interaction" box.
- **No empty headings.** A section or pane that can be empty is an `Empty` with one line and one action,
  or folds away; one that can fail has its `ListError`. A header's `+` and an empty state's button are the
  same action, so show one.
- **Life, not inventory.** Lead with what is happening now: who and which agents are working, what
  changed, what needs the person. No "+N" faces or same label on every item.
- **Identity marks:** spaces a place icon, projects their progress ring, agents their faces, companies
  and apps their logos, files their tiles. Not emoji.
- **Serif** only at the moments TYP-22 names: the greeting, the check-in question, the end quote, sheet
  titles, Library document titles. A brief or summary is sans at body size.
- **Status is a word**, "Needs you · reason" in amber with a leading state icon, not a filled pill.
- **Stable navigation.** A sidebar list keeps its order while it is visible and reorders on the next
  visit or once out of view, so nothing moves under the pointer. The current item stays visible;
  selection, scroll and fold survive navigation.
- **Two densities**, one per region: comfortable (lists, tables, Inbox) and airy (Home, overviews,
  empty states, settings landing).

## Where actions go

- **One filled primary per page:** "New {thing}" last in the list toolbar, or the record's main act in
  its title row (Log activity on Sales records, Post an update on a project). The record's other daily
  actions (Contact ▾, New task) are ghost buttons beside it or in their section's header.
- **The page bar has fixed slots:** members, Share, Watch, ☆, ⋯, the panel toggle. Its ⋯ holds the rare
  acts: Rename, Move, Copy link, Delete.
- **A section's action** is a quiet `+` or text button in its header.
- **A row's click** opens it. Its ⋯ takes the place of the trailing fact on hover or focus; on touch it
  lives in swipe or long-press.
- **Suggested next actions:** at most two quiet chips under the brief.
