---
name: vegastack-screen-review
description: Judge VegaStack screens from captures — compare a part or page with the design file, the docs preview and the phone twin, apply the slop list, the micro-craft checklist and the taste gates, prove open states, and write one report row per part. Use for any screenshot or capture pass, a parity check, a release gate on UI work, "check how this looks" or "judge these captures". Not for laying out a page (vegastack-pages), wording (vegastack-words), auditing code (vegastack-audit) or picking parts and tokens (vegastack-ui).
---

# Screen review

The question per part: **would a senior designer sign this off?** The answer comes from the pixels,
judged against the design file, the register and the checklist. Logs, status codes and passing tests
don't answer it.

- [references/checklist.md](references/checklist.md): the slop list (S1–S11) and checklist (C1–C36).
  Read it before judging; every finding cites a number from it or a register ID.
- [references/capture.md](references/capture.md): how to take the captures, prove open states and walk
  a flow. Read it when you are the one capturing.

## What a pass covers

- **Every image is read.** Report how many. Sampling once passed a part whose primary was clipped in an
  unread capture.
- **Element crops at 2×.** Full-page shots are only for layout and overflow.
- **Both sizes, themes and accents:** 1440 × 900 and 390 × 844, plus the phone capture; light and dark;
  the default accent and teal. A part with a selected or active state (rail, nav tree, tabs, switcher,
  row, chip, animated icon) also needs the **accent × state matrix**: black, blue, violet, pink, orange,
  green and teal × rest, hover, active, active + hover and focus × light and dark. It catches a state
  that drops the accent (S7), like the teal rail icon that turned white on hover. Until those captures
  exist the part can't be `good`; the row says which are missing.
- **Open states are visible in the image.** A shot with only the trigger is a `retake`.
- **Realistic data:** long names, many items, one item, empty, overflow, failure, loading.
- **A real page too.** A docs preview alone never clears a part (C27): use the part in an app page with
  seeded data, as a person would.
- **The accessibility sweep** runs alongside; its serious and critical findings join the report.

## Comparing with the design

For a part or page the design file draws, put four things side by side and list every difference in
size, radius, colour, spacing, type step, state and motion:

1. **The design state.** The design file is `design-app/` in the project's plans folder, often only in
   the main checkout, not a worktree. `SLOT=ds sh design-app/build.sh`, then
   `node design-app/snap.mjs dist-ds <out> "s-<screen-id>,web|phone,light|dark,<State label>"`. It draws
   the default accent only, so judge teal by S7.
2. **The docs preview**, same size, themes and accents.
3. **The app page** on the dev environment with seeded data.
4. **The phone twin:** `fvm flutter test tool/ds_capture --plain-name <Widget>`.

Each difference ends as **fixed** or **recorded** with why the design is wrong.

## Two verdicts, and the fix

A part is judged for being **correct** (register, S1–S11, C1–C19, C22–C36) and for being **good**
(C20 old-school test, C21 screenshot-worthy in every state). "Fine" and "plain but correct" fail the
second: write `defect` with the gate and what would give it life (the focal point, a live signal, an
identity mark, a ranking).

Every defect carries its fix, so the builder doesn't guess:

- **Keep the approved layout.** An old-school page keeps it (Spaces a grid of tiles; Library Recent and
  Deals lists) and gets its life from content: place icons on tonal tiles instead of emoji (ICO-12), a
  live signal per tile, a ranking for the person.
- **Say-once (C22):** name the lines that repeat the fact, which one keeps it (the needs line carries
  the ask), and write the rewritten lines. A card that states each fact once passes, however busy.
- **Surfaces (C23–C26):** a larger tone step, the shadow BRD-3 allows or the edge BRD-14 names, not an
  ad hoc border.
- **Status:** the amber word with its reason in the meta line ("Needs you · reason", COL-25), not a dot.
- **Words** come from vegastack-words ("Start your first project", not "No projects yet").

## The report

One row per part, appended as you go so a crash loses nothing:

```
| part | verdict | images read | checks | taste | surfaces | defects (what · capture · source) |
| tabs | defect | 16/16 | S7, C3, C16, BRD-14 | old-school: pass · screenshot-worthy: pass · say-once: pass | separation: pass | active thumb drops the teal fill on hover in dark · tabs-1-1440-dark-teal.png · tabs (segmented thumb) |
```

- **verdict:** `good` (every capture read, nothing found, both gates pass), `defect`, or `retake` (the
  capture can't be judged: layer missing, covered by docs chrome, cropped wrong). In a retake, say how
  to take it again and don't invent defects in what isn't visible.
- **checks:** the register IDs and S and C numbers applied.
- **taste:** `old-school`, `screenshot-worthy`, and `say-once` where there is more than one line.
- **surfaces:** `separation: pass|fail`, with the tone pair that fails.
- **defects:** what, the capture file, the part or app file most likely responsible; most severe first.
  In a comparison each also says `fixed` or `recorded: <why>`.
- **End with** captures taken, images read, the sweep result, defects by severity and retakes. A defect
  class found twice is a missing guard: name the guard.
