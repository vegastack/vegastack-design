---
name: page-patterns
description: The page anatomy of VegaStack (design language L12–L15, L19–L22, L26–L30, L32–L35) and the design-system parts each pattern is built from — record pages (brief, up next, essentials panel, More details), list and overview pages (ListPageHeader, ScopeTabs, NewButton, living cards for your items, compact rows for the rest), where actions go, form anatomy, empty-state tiers, the two densities, identity marks and stable navigation. Use when designing, building, restructuring or reviewing any page, record, list, overview, settings page, form, drawer or empty state, when a page looks cluttered, bland or "old school", when deciding where a button or fact goes, or when asked "how should this page be laid out".
---

# Page patterns

A page answers **one question first** (L20): a record, "where do we stand and what next?"; a list,
"what needs me?"; Home, "what matters today?". The answer is the focal point; everything else is
quieter. Build every page from the patterns below and the DS parts they name — never a one-off
layout (L5). The boards say which facts and actions exist; this skill says where they go (L19).

## The patterns

| Pattern                         | Anatomy (in order)                                                                                                                                                                                                                                                                                    | DS parts                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Record page                     | Title + one line + ≤4 tabs, with Log activity as the title-row primary and Contact ▾ and New task one click away (Share stays in the page bar) → Brief (sans) → Up next → related cards → People at {record} → Recent; details panel with the handy facts up front, More details only for rare fields | `RecordLayout`, `RecordHeader`, `ScopeTabs`, `RecordAside`, `PropertyList`, `PreviewCard`, `ContactMenu`, `ActivityFeed` |
| List page                       | Title (+ one line) → scope tabs → toolbar with search, view, filters and the one primary → your items as living cards → the rest as compact rows                                                                                                                                                      | `ListPageHeader`, `ScopeTabs`, `ListToolbar`, `NewButton`, `PreviewCard` + minis, `DataList`                             |
| Request list (Inbox, approvals) | One row per ask: identity mark, the ask as the title, one meta line of new information, kind once, time on the first line; ranked by what needs the person                                                                                                                                            | `Inbox`, `DataList`                                                                                                      |
| Overview / Home                 | Greeting in sans → what matters today ranked for the person → living cards aligned in rows (one height, time on the title line, fixed order per kind) → recent                                                                                                                                        | `PreviewCard`, `MiniCalendar`, `MiniList`, `MiniFaces`, `RecentStrip`, `WorkList`                                        |
| Settings page                   | 720 wide; grouped sections (title, one line, rows); an overview of cards by area                                                                                                                                                                                                                      | `SettingsRow` sections, `PreviewCard` overview                                                                           |
| Form (create / edit)            | In a `Drawer`: why-line → fastest path first → choice tiles → fields → live preview → sticky footer                                                                                                                                                                                                   | `Drawer`, `ChoiceCard`, `Field`, `FieldGrid`, `SuggestionChip`                                                           |
| Proposed change                 | The proposed item itself (the task, the field values, the rows) with its source, then **Confirm** (primary) · **Dismiss**; nothing is created until confirmed                                                                                                                                         | `PreviewCard`, `PropertyList`                                                                                            |
| Confirmation                    | "{Verb} {name}?" + consequence + same-verb button                                                                                                                                                                                                                                                     | `ConfirmDialog` only                                                                                                     |
| Create anywhere                 | The global ⊕ opens one labelled Create sheet: every kind, icon, one line, plus "Ask an agent"                                                                                                                                                                                                         | `CreateSheet`                                                                                                            |
| Empty, tier 1                   | Grain canvas, dot-matrix mark, sans headline, one sentence, one primary, optional starters                                                                                                                                                                                                            | `EmptyHero`                                                                                                              |
| Empty, tier 2                   | Small pixel mark, one sentence of what arrives and why nothing is good news, ≤1 action                                                                                                                                                                                                                | `Empty`                                                                                                                  |
| Failed to load                  | "Couldn't load {things}" + Try again; never a header over nothing (L30)                                                                                                                                                                                                                               | `ListError`                                                                                                              |

When you judge or design a page, name the pattern you apply **and its DS parts** for every region;
a recommendation without the part is incomplete. Each pattern in full, with the rules that decide
edge cases:
[references/patterns.md](references/patterns.md).

## Words in patterns

Tab, section and action names are canonical (`ui-copy`): a record's files tab is **Library**, never
"Files"; a proposed change is decided with **Confirm** and **Dismiss**, never Reject, Skip, Discard
or "Create …"; creating is "New {thing}". **Approve** stays the Inbox kind for a request for your
go-ahead; it is a different kind from Confirm, not a wrong word for it.

## Operator rulings that shape every pattern (Amendment 5)

- **Function before minimalism (R5).** Never remove a function for the sake of design. Every action
  a person needs on a record is one click away. The details panel shows every handy fact up front
  (the R5 list, including tax id, and the facts people act on for that record kind); "More details"
  holds only rarely read fields; when in doubt, a field stays up front.
- **AI text in sans (R3).** Briefs, summaries, greetings and empty states use Geist Sans at body
  size. Serif only for Library documents.
- **No empty headings (R4).** A section that can be empty shows one quiet line and one starter
  action, or folds away.
- **Borders are chosen (R1)**; **line tabs keep their line (R9)**; **only the skeleton is fixed (R2): top bar line, left sidebar, details panel frame**.
- **People are a team (R6)**; **overview cards align (R7)**; **AI guesses show as Suggested (R13)**.

## Where actions go (L14)

- **One primary per page**, "New {thing}", rightmost in the list toolbar, or the record's single
  title-row primary (Log activity, Join). Never two filled buttons — but the record's other needed
  actions (Contact ▾, New task) stay **one click away** (R5) as ghost buttons beside the primary or
  in their section's header, never buried in ⋯.
- **The page bar has a fixed slot order (P1):** [members] [Share] [Watch] [☆] [⋯] [▥]. **Share
  always lives there**, never in the title row and never in ⋯. Page-bar ⋯ holds the record's rare
  acts (Rename, Move, Copy link, Delete…).
- **Section-header actions** belong to their section (Add contact on the Contacts section), as a
  quiet `+` or text button in the section's header row — never floating below the section.
- **Row actions**: click opens the row; ⋯ on the right (`RecordMenu`), revealed on hover or focus and
  always visible on touch; select with the checkbox column; swipe on phones.
- **Suggested next actions** on a record: at most two quiet chips under the brief (L20).

## Densities (L13)

Two only, one per region: **comfortable** (lists, tables, Inbox: 36–40px rows, 14px) and **airy**
(Home, overviews, empty states, onboarding, settings landing: 24–32px section gaps, 16px body,
cards). A page never mixes them in one region.

## Say it once (C9, L21)

Every pattern says each fact once on a screen. Check for the three common repeats:

- **Row repeats**: a row's kind line, title and meta naming the same thing. The title is the content
  (what is asked, proposed or said); the source appears once; the meta adds new information or goes.
- **Heading repeats**: a section or group heading over a single item that carries the same name
  (a provider heading over its only connection, a group of one). Drop the heading or merge the
  group so the item's own name and mark identify it.
- **Label repeats**: the same meta line or badge on every item ("Connected", a default access
  level, a shared status). Show it only on the items where it differs.

## Identity, life and stability (L32–L34)

- **Identity marks:** spaces and projects get an icon from the VegaStack set on a tonal tile in the
  item's hue; agents their faces; connections their brand logo. Never emoji.
- **Life, not inventory:** a list or overview leads with what is happening now (who and which agents
  are working, what changed, what needs the person), ranked for them. Faces only when they say
  something (who is here now); never "+N" on every item; never the same label on every item.
- **Stable navigation:** sidebar lists (Recent, Favourites, spaces, chats) keep their order while
  visible and refresh on the next visit or once out of view; a newly visited item never moves the
  one under the pointer; pinned items never move; selection, scroll and fold state survive
  navigation; the current item is always visible; keyboard order matches visual order.

## Before calling a page done

Check it against the patterns, then run the `craft-review` skill over captures of every state
(loaded, empty, one item, crowded, error, loading, phone, dark). It must pass the old-school test
and be screenshot-worthy in every state (L32, L35). Copy follows `ui-copy`; motion `motion-craft`;
speed `performance`.

Evals: [evals/evals.json](evals/evals.json).
