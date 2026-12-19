---
name: vegastack-screen-review
description: Judge VegaStack screens from screenshots — compare a part or page against the design file, the design-system docs preview and the phone capture (light and dark, default accent and teal, the accent × state matrix), check the eleven slop patterns and the micro-craft checklist, prove open states, read every image, run the accessibility sweep, and write one report row per part (verdict · images read · checks · taste · defects as what · capture · source). Use for any screenshot or capture pass, a "Sonnet pass" or parity check, a release gate on UI work, "check how this looks", "compare with the design", "judge these captures", and before calling UI work done. Not for laying out a page (vegastack-pages), wording (vegastack-words), auditing code for off-system classes (vegastack-audit) or picking parts and tokens (vegastack-ui).
---

# Screen review

One question per part: **would a senior designer sign this off?** The answer comes only from the
pixels, crop by crop, against the design file, the rule register and the checklist. Logs, status
codes and passing tests are evidence of something else.

## The rules of the pass

1. **Read every image** before judging its part. A verdict from a file name, size, status code or
   test result is not a verdict. `good` means every capture of the part was read; say how many.
2. **Crop to judge.** Element crops at 2× device scale, one per preview frame or page region.
   Full-page shots are for layout and overflow only.
3. **Open states are proven.** Menus, popovers, dialogs, drawers, sheets, tooltips and toasts are
   opened inside their own frame, the layer is awaited, and the image shows it. A shot with only
   the trigger is a `retake`.
4. **Every combination.** Web at 1440×900 and 390×844, phone from the headless capture; light and
   dark; the **default accent and teal**. Parts with a selected or active state (rail, nav tree,
   tabs, switchers, animated icons) also get the **accent × state matrix**: all seven accents
   (black, blue, violet, pink, orange, green, teal) × rest, hover, active, active + hover, focus ×
   light and dark. A state that drops the accent (an icon turning white on hover) is slop 7.
5. **Realistic data**: long names, many items, one item, empty, overflow, failure, loading.
6. **Run the accessibility sweep alongside** (axe over the previews or pages, both themes, layers
   open). Its serious and critical findings go in the same report.
7. **Docs previews never clear a part alone.** Every part is also judged inside real pages with
   seeded data, used as a person would (C27).

Capture method, chrome hiding, open-state recipe, flow walk and before/after naming:
[references/capture.md](references/capture.md).

## The parity comparison (part tasks and release gates)

For a part or page that the design file draws:

1. **Design state.** Build the design file and capture the state it draws:
   `SLOT=ds sh design-app/build.sh`, then
   `node design-app/snap.mjs dist-ds <out> "s-<screen-id>,web|phone,light|dark,<State label>"`
   (the style reference page is hash `style`). The design file draws the default accent only.
2. **Web twin.** The part's docs preview (served by the design-system docs), same size, light and
   dark, default accent and teal; for pages, the app page on the dev environment with seeded data.
3. **Phone twin.** `fvm flutter test tool/ds_capture --plain-name <Widget>` (headless), light and
   dark, the same two accents.
4. **List every difference**: size, radius, colour, spacing, type step, state, motion where a frame
   shows it. Each is **fixed** by the builder or **recorded** with why the design is wrong. Teal is
   judged against the rule (slop 7), since the design file never draws it.

## What to judge against

- **The rule register**, cited by ID (never restated): surfaces and dividers BRD-1, BRD-3, BRD-14;
  corners BRD-9, BRD-12; type TYP-18, TYP-20, TYP-21, TYP-22; colour COL-20, COL-24, COL-25,
  COL-28, COL-31, COL-32, COL-33; motion MOT-8, MOT-13, MOT-16, MOT-19; layout LAY-20, LAY-27; hit
  areas A11Y-2, A11Y-24; icons and logos ICO-1, ICO-3, ICO-11, ICO-12.
- **The slop list** (S1–S11) and the **micro-craft checklist** (C1–C36), applied to every crop:
  [references/checklist.md](references/checklist.md).
- **Words** in any capture follow `vegastack-words`; a copy defect is a craft defect. Page anatomy
  follows `vegastack-pages`.

## Failure modes seen before (do not repeat them)

| Failure                            | What happened                                                                | Rule                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Sampling instead of reading        | ~58 of 528 images read; the next pass found a clipped primary in one of them | Read every capture of a part; report images read                      |
| Open state showed only the trigger | The selector hit a plain button outside the frame                            | Scope the trigger to the frame, await the layer, confirm in the image |
| Full-page shots too tall to judge  | 390 pages of 8–19k px read as thumbnails                                     | Element crops at 2×; full pages only for layout and overflow          |
| Shared scratch folder              | Parallel capture agents overwrote each other's scripts                       | One scratch folder per agent and run                                  |
| Docs chrome over element crops     | The banner and sticky header covered a settings-row crop                     | Hide sticky and fixed chrome before element shots                     |
| 1× crops                           | Hairlines, 1 px rings and icon alignment blurred                             | `deviceScaleFactor: 2` on every context                               |
| Default accent only                | A teal rail icon turned white on hover and nobody shot teal                  | Default and teal always; the full matrix for stateful nav parts       |

## The taste gates

Every part is judged twice: is it **correct** (register, slop list, C1–C19, C22–C36), and is it
**good** (C20 old-school test, C21 screenshot-worthy in every state)? "Fine", "plain but correct"
and "nothing broken" are fails: write `defect` with the gate it fails and what would give it life
(the focal point, the live signal, the identity mark, the ranking).

## Every defect carries its fix

A row that names a defect without the fix sends the builder back to guess. Write the fix the rules
give:

- **Missing combinations are the first defect.** A stateful part (tabs, rail, nav tree, switcher,
  row, chip) shot in the default accent only cannot be `good`: the row says teal and the accent ×
  state matrix are still to capture, and the verdict waits for them.
- **Fix inside the approved layout.** An old-school page keeps the layout a decision chose (Spaces a
  grid of tiles, decision 42; Library Recent a list, decision 33; Deals a list, decision 38) and gets
  its life from content: place icons on tonal tiles instead of emoji (ICO-12), a live signal per
  tile, a ranking for the person (recent activity, who or what is working, what needs them).
- **Say-once (C22):** name the lines that repeat the fact, say which one keeps it (the needs line
  carries the ask; the summary says something else), and write the rewritten lines. A card that
  states each fact once passes, however busy.
- **Surfaces (C23–C26):** the card's edge is judged against the canvas, never the preview frame's
  own outline. The fix is the register's: a larger tone step, the shadow BRD-3 allows, or the edge
  BRD-14 names, never an ad hoc border.
- **Signals:** a status is the amber word with its reason in the meta line ("Needs you · reason",
  COL-25), never a coloured dot; the blue dot means unread and nothing else.
- **Comparison:** every check names the design-file state it compared against and a real page with
  seeded data, beside the docs preview.
- **Words in a fix** come from copy.md through `vegastack-words` (an empty Projects list reads
  "Start your first project", never "No projects yet").

## The report

One row per part, appended as you go so a crash loses nothing:

```
| part | verdict | images read | checks | taste | surfaces | defects (what · capture · source) |
| tabs | defect | 16/16 | S7, C3, C16, BRD-14 | old-school: pass · screenshot-worthy: pass · say-once: pass | separation: pass | active thumb drops the teal fill on hover in dark · tabs-1-1440-dark-teal.png · tabs (segmented thumb) |
```

- **verdict:** `good` (every capture read, nothing found, both gates pass), `defect`, or `retake`
  (the capture cannot be judged: layer missing, covered, cropped wrong). A retake is never good.
- **checks:** the register IDs, slop numbers (S1–S11) and checklist numbers (C1–C36) applied.
- **taste:** `old-school`, `screenshot-worthy` and, for any card, row or region with more than one
  line, `say-once` (C22), each `pass|fail`.
- **surfaces:** `separation: pass|fail` (C23–C26), with the tone pair that fails.
- **defects:** _what_ (plain words) · _capture_ (file name) · _source_ (the part or app file most
  likely responsible), most severe first. In a parity pass each difference also says `fixed` or
  `recorded: <why the design is wrong>`.
- End with: captures taken, images read, the sweep result, defects by severity, retakes needed. A
  defect class found twice is a missing guard: name the guard it needs.

Evals: [evals/evals.json](evals/evals.json) — real and synthetic captures with known defects; a
correct review finds each one, and the near-miss prompts must not load this skill.
