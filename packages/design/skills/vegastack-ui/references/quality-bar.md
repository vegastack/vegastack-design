# The quality bar

Read before designing or rebuilding a screen. Two parts: the principles that decide a call no rule
covers, and the slop list every screen is checked against before it ships. Rules are cited by
register ID; read the row for its exact wording. Screen review itself (captures, accents, the
accent × state matrix) is the vegastack-screen-review skill.

## Contents

- [Principles](#principles)
- [The visual language, by register ID](#the-visual-language-by-register-id)
- [The slop list](#the-slop-list)
- [Done means](#done-means)

## Principles

1. **Taste over rule-following.** Rules keep things consistent; they don't outrank a better screen.
   When a rule makes a screen worse, change the rule in the register and record why. Rules that
   protect correctness, security or privacy are never traded.
2. **Simple, familiar, then delightful.** Standard patterns first: grouped settings, pull-down
   menus, bottom sheets, a floating search, a drawer, swipe actions. Delight goes on top of a
   working base — a pop of colour, a hand-drawn illustration, a serif moment, a moving gradient —
   never instead of function.
3. **Real data, never reconstructed.** Open the actual record, never a half-copy. Nothing personal
   is hard-coded: options, suggestions and example prompts come from the agent and the person's
   data. Data the design needs but the backend lacks is written down, not faked in the client.
4. **One part per job.** Two parts doing one job merge into the better one. An app override on a
   DS part means the system lacks a variant: fix it there. Unused parts are deleted.
5. **Edge cases are the design.** Long names and titles, many assignees, zero, one and a thousand
   items, slow loads, failures, offline, dark mode, all seven accents. A layout is done when its
   worst case looks right.

A screen is calm and aligned, with one emphasis per area; a first-time user understands it without
help, and a daily user acts on it fast. Every element earns its space.

## The visual language, by register ID

| Area                  | Where the rule lives                                                                  |
| --------------------- | ------------------------------------------------------------------------------------- |
| Hit areas             | A11Y-2, A11Y-24 — visual size is free, the hit area is 44 on a coarse pointer          |
| Shape by role         | BRD-12; concentric corners BRD-9 (decision 70 for chips in round fields)              |
| Borders vs dividers   | BRD-1, BRD-14                                                                         |
| Interaction states    | COL-24; accents COL-27                                                                |
| Status                | COL-25, COL-30; "Needs you" is amber, unread is blue                                  |
| Colour with intent    | COL-20 (file, hero and pattern vocabularies), COL-28 hero surfaces, COL-31 patterns   |
| Your bubble           | COL-35                                                                                |
| Icons and logos       | ICO-1, ICO-3, ICO-11, ICO-12; illustrations: vegastack-illustrations                  |
| Type                  | TYP-18 (13 and 15 px are tokens), TYP-20, TYP-21, TYP-22 (serif reach)                 |
| Motion                | MOT-5, MOT-8, MOT-13, MOT-16, MOT-18, MOT-20                                          |
| Rows and layout       | LAY-3, LAY-20, LAY-27; thread rhythm LAY-33                                           |
| Naming                | API-64                                                                                |

## The slop list

Each pattern names the part or utility that prevents it. A screen that shows one is not done.

1. **Reserved hover space.** An empty slot waits for a ⋯ that appears only on hover. The ⋯ takes
   the place of a fact already there (time, count, dot) in the same box: `ItemTrailing swap`, the
   row parts' trailing slot. No dead gutters; on touch it lives in swipe or long-press.
2. **Hover fills touching edges.** A row's fill runs into one edge and leaves a gap on the other.
   Every row wears `row-surface` (LAY-20): the same inset both sides, its own radius.
3. **Big buttons.** Default actions are compact: 28–32 px on web, 32–36 on phone; the hit area comes
   from `hit-slop`. One hero CTA per screen may be large. Permission asks in a thread are small
   Allow and Deny pills.
4. **Mismatched radii.** A sharp chip in a round field. Inside a round field, children follow its
   curve through `corner-scope` (BRD-9).
5. **Chrome that says nothing.** An "Assistant" tag above the composer. The current agent is
   preselected in the @ picker (`Composer target`); agent, model and scope sit in `ComposerMeta`.
6. **Cards with a fill behind content.** Email, draft, preview and question cards are transparent
   with a hairline or no edge (`Card surface="plain"`, `ThreadBlock`); the text is the focus.
7. **Theme-blind states.** Hover, active and animated icons fall back to white or lose their fill.
   A state keeps the accent through hover, active and animation (COL-24), checked in every accent,
   light and dark.
8. **Uneven gaps in a group.** One item sits a section gap away from its siblings. Items in one nav
   group share one gap; an untitled `NavTreeSection` adds no gap.
9. **Jitter on layout change.** Maximising, opening a panel or switching pages jumps or reloads.
   Size and position animate (View Transition or a FLIP); the shell stays still; a thread keeps its
   scroll anchor.
10. **Static placeholders where a hint helps.** A hero input cycles personal example prompts with a
    typing animation (`typePlaceholder examples`, MOT-18); reduced motion shows the first, still.
11. **Badges for status.** A filled pill per row. Status is a word in its colour in the meta line,
    with a state icon at the leading edge (`MetaLine`, `StatusGlyph`; COL-25).

Also checked on every screen:

- No ASCII or dot-matrix art; empty states use the hand-drawn set or no art (decision 27).
- Serif only at the display moments TYP-22 lists; never a label.
- Glass only on floating chrome; content fades under a floating header, never a hard line.
- A pattern never sits under more than two lines of text; one hero surface per screen.
- Words follow vegastack-words ("Needs you", "Try again", "Sign in again", thread, never "chat").

## Done means

- Every state is designed: default, hover, focus, loading (the part's skeleton, in the real layout),
  empty, error, success, disabled, offline.
- Web and phone are one product: the same words, behaviour and data, shaped for each device.
- Light and dark, default accent and one other (teal), reduced motion: each looks intended.
- Nothing in the app overrides a DS part's styling.
