---
name: vegastack-pages
description: The page anatomy of VegaStack and the design-system parts each pattern is built from — record pages (tabs per record kind, overview, details panel), lists and overviews, the Inbox split, boards, settings, forms in drawers, the Create menu, confirmations, empty states, page character (which ground, header and drawing a main page takes), where every action goes, and which facts go up front. Use when designing, building, restructuring or reviewing any page, record, list, overview, board, settings page, form, drawer or empty state, when a page looks cluttered, bland or "old school", when deciding where a button, tab or fact goes, or when asked "how should this page be laid out". Not for judging screenshots (vegastack-screen-review), wording (vegastack-words), choosing one part's props or tokens (vegastack-ui) or phone-only widgets (vegastack-phone).
---

# Pages

A page answers **one question first**: a record, "where do we stand and what next?"; a list,
"what needs me?"; Home, "what matters today?". That answer is the focal point and everything else
is quieter. Build every region from a pattern below and name **the pattern and its parts** for
each region; a layout without the parts is incomplete. Only the skeleton is fixed (top bar line,
left sidebar, details panel frame); everything inside the page follows the approved design.

## The patterns

| Pattern                    | Anatomy (in order)                                                                                                                       | Parts                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Record page                | Title + one line + the record kind's tabs, opening on Overview → brief → Up next → related records → people → recent; the details panel  | `RecordLayout`, `RecordHeader`, `ScopeTabs`, `RecordPanel`, `PropertyList`, `Card` |
| List page                  | Title (+ one line) → scope switcher → toolbar (search, view, filters, the one primary) → your items with life → the rest as compact rows | `PageHeader`, `ScopeTabs`, `ListToolbar`, `Button`, `DataList`, `Item`             |
| Inbox                      | Web: one page, list left, the real record right, "3 of 12" stepper, "No item open"; rows start with who it's from; act on the row itself | `InboxSplit`, `InboxRow`, `InboxStepper`, `InboxDetailEmpty`, `AnswerBar`          |
| Board                      | Lanes are statuses (deal stages); Suggested is the first lane, foldable; a card needing you carries the amber word and its one ask       | `Board`, `BoardLane`, `BoardCard`, `SuggestedRail`, `NeedsChip`                    |
| Overview / Home            | One page scroll: serif greeting line → the check-in card (the one hero surface) → your work as plain rows → the end quote                | `HomeFrame`, `CheckInCard`, `Row`, `EndQuote`, `HeroSurface`                       |
| Directory (agents, spaces) | A grid of tiles or cards, each with its identity mark and a live line, ranked for the person                                             | `AgentCard`, `PlaceCard`, `PlaceIcon`, `Logo`                                      |
| Settings page              | Reading width; grouped cards with inset dividers; one line of why per group; a footnote where needed                                     | `SettingsCard`, `SettingsRow`, `SettingsSection`                                   |
| Form (create, edit)        | In a drawer: why-line → fastest path first → choice tiles → fields with smart defaults → live preview → footer, primary last             | `Drawer`, `ChoiceCard`, `Field`, `FieldGrid`, `Chip`, `FillValue`, `PlaceChip`     |
| Create anywhere            | The Create menu, from the rail's + and the + beside Ask; never a quick-actions row                                                       | the Create menu (`DropdownMenu`)                                                   |
| Confirmation               | "{Verb} {name}?" + the consequence + a button with the same verb                                                                         | `ConfirmDialog` only                                                               |
| Empty                      | One part, four tiers (hero, page, section, inline); a hand-drawn illustration only where the design draws one; one sentence; one action  | `Empty`, `Illustration`                                                            |
| Failed to load             | "Couldn't load {things}" + Try again; never a header over nothing                                                                        | `ListError`                                                                        |

Each pattern in full, with the rules that settle edge cases (tabs per record kind, the details
panel, the Inbox, boards, forms, empties): [references/patterns.md](references/patterns.md). Open
it before judging a record, an Inbox, a board or a settings page; these are the calls most often
missed:

- **Record tabs** are fixed per kind. Contact, lead, deal and company: Overview · Activity · Tasks ·
  Library · Recordings, with a company's comments as Activity's Comments filter, never a tab.
  Quotes, contracts and any other document stay files in the record's Library (P4), never a
  Quotes tab or Overview cards.
- **Details panel:** the handy facts up front (phones, website, address, value, expected close,
  reference numbers); More details holds only rare fields; empty fields are hidden, never "—".
- **Any detail or list that fails to load** shows `ListError` ("Couldn't load {things}" + Try
  again), never an empty body under its header.
- **Settings:** drop a section heading that only repeats the one card's name under it (no "Slack"
  over a Slack card), and say a meta line once for the group, or only on the card where it differs.

## Page character

One thing to remember each main page by, from one family; the working area stays quiet. A page's
ground is `PageHeader` with `ground`, `tone` and one `art`. This table is the suggestion; the page
decides, as long as sidebar neighbours differ.

| Page                                             | Ground and header                                                                          | Drawing                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Home                                             | quiet header; the check-in card is the moment (`HeroSurface`, `aurora`, moving)            | `checkin-*` in the card                                           |
| Inbox                                            | quiet header                                                                               | `sketch-inbox` when empty, `sketch-done` when cleared             |
| Tasks                                            | quiet header                                                                               | `sketch-tasks` when empty, `sketch-done` when all done            |
| Recordings                                       | `PageHeader ground="daylight" tone="pink"`                                                 | `sketch-recordings`                                               |
| Library                                          | `HeroPanel variant="aurora" tone="lilac"` with its search field, still while someone types | small tiles of the file kinds along the edge                      |
| Spaces                                           | `PageHeader ground="mesh" tone="green"`                                                    | `sketch-spaces`                                                   |
| Projects                                         | `PageHeader ground="dots" tone="blue"`                                                     | `sketch-projects`                                                 |
| Agents                                           | `PageHeader ground="daylight" tone="purple"`                                               | `sketch-agent`                                                    |
| Products                                         | `PageHeader ground="grain-soft"`                                                           | `sketch-products`                                                 |
| Sales overview                                   | `PageHeader ground="dots" tone="orange"`                                                   | `sketch-sales`                                                    |
| Deals, companies, contacts, leads, accessories   | quiet header                                                                               | `sketch-sales` when empty                                         |
| A record, Settings, Trash                        | quiet header; a space or project may carry its `Cover`                                     | none                                                              |
| An agent's first run, voice                      | `HeroSurface variant="conic"`, moving                                                      | the agent's face                                                  |
| Sign in, a password, a second step, a connection | `SignedOutFrame`: one still ground beside the panel                                        | `sketch-door`, `sketch-key`, `sketch-phone`, `sketch-connect`     |
| Page missing, no access, an error, offline       | no ground: the drawing is the moment                                                       | `sketch-lost`, `sketch-closed`, `sketch-broken`, `sketch-offline` |
| Invite email, morning brief email                | no ground                                                                                  | `sketch-invite`, `sketch-morning`                                 |

- **One moment per page**: a ground, a moving hero, or a row of `Cover`s that leads. Never two.
- **Quiet pages stay quiet**: a table, a board, the Inbox, a record and Settings take no ground.
- **The line under the title is a fact** ("Seven are running. Two are due this week."), never a
  description of the page.
- **Slop**: gradient text, glow behind everything, a purple-blue wash with no reason, a wall of equal
  cards, a border and a shadow and a fill at once.

## Rules that shape every pattern

- **Function before minimalism.** Never remove a function for looks. Every action a person needs
  on a record is one click away; the details panel shows the handy facts up front, and More
  details holds only rarely read fields. When in doubt, a field stays up front.
- **Say each fact once** per screen (a brief that states the last interaction means no "Last
  interaction" box; the owner in the panel is not repeated in the header).
- **No empty headings.** A section that can be empty shows one quiet line and one starter, or folds
  away.
- **Life, not inventory.** A list or overview leads with what is happening now (who and which
  agents are working, what changed, what needs the person), ranked for them. Faces only when they
  say something; never "+N" on every item; never the same label on every item.
- **Identity marks:** spaces and projects have a place icon on a tonal tile (a project's icon is its
  progress ring, decision 92); agents their faces; apps and companies their logos; file kinds their
  tiles. Emoji are never identity (ICO-12).
- **Serif only at the moments TYP-22 names** (decisions 60, 61): the greeting line, the check-in
  question, the end quote, sheet titles, Library document titles. Briefs, summaries, empty states
  and every UI label are sans.
- **Status is a word, not a badge** (slop 11): "Needs you · reason" in amber with a leading state
  glyph; a filled status pill is wrong.
- **Stable navigation.** Sidebar lists keep their order while visible and refresh on the next visit
  or once out of view; the item under the pointer never moves; selection, scroll and fold survive
  navigation; the current item is always visible; keyboard order matches visual order.

## Where actions go

- **One primary per page:** "New {thing}" last in the list toolbar, or the record's one title-row
  primary (Log activity on Sales records, Post an update on a project). The record's other daily
  actions (Contact ▾, New task) are ghost buttons beside it or in their section's header, never
  buried in ⋯. Never two filled buttons.
- **The page bar's fixed slots:** [members] [Share] [Watch] [☆] [⋯] [▥]. Share always lives there;
  the page-bar ⋯ holds the record's rare acts (Rename, Move, Copy link, Delete).
- **Section actions** sit in their section's header as a quiet `+` or text button.
- **Row actions:** a click opens the row; the ⋯ takes the place of the row's trailing fact (the
  time, a count, a dot) on hover or focus, in the same box, with no reserved slot (slop 1); on
  touch it lives in swipe or long-press. The row's fill is inset on both sides (LAY-20).
- **Suggested next actions** on a record: at most two quiet chips under the brief.

## Densities

Two, one per region: **comfortable** (lists, tables, Inbox: one-line rows on web) and **airy**
(Home, overviews, empty states, onboarding, settings landing). A region never mixes them.
Measures come from LAY-27.

## Before calling a page done

Check it against the patterns, then run `vegastack-screen-review` over captures of every state
(loaded, empty, one item, crowded, error, loading, phone, dark, default accent and teal). Words
follow `vegastack-words`; parts and tokens `vegastack-ui`; phone pages `vegastack-phone`.

Evals: [evals/evals.json](evals/evals.json).
