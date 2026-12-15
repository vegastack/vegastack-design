---
name: craft-review
description: Judge VegaStack UI from screenshots against the design language L1–L37, the micro-craft checklist and the two taste gates (the old-school test and screenshot-worthy in every state) — capture headless with Playwright (2× element crops per preview or region, open states verified to show their layer, 1440 and 390, light and dark), read every image, run the accessibility sweep alongside, and report one row per part with verdict, checks and defects (what · capture · source). Use for any screenshot or capture pass, a "Sonnet pass", a visual review of docs previews or app pages, a release gate on UI work, "check how this looks", "judge these captures" or "craft review", and before calling any UI change done.
---

# Craft review

A craft review answers one question per part: **would a designer with taste sign this off?** The
answer comes only from looking at the pixels, crop by crop, against the design language and the
checklist. Logs, status codes and test results are evidence of something else.

## The rules of the pass

1. **Read every image.** Open each capture with the Read tool before judging its part. A verdict from
   a file name, size, HTTP status, console log or a test result is not a verdict. "good" means every
   capture of that part was read; say how many.
2. **Crop to judge.** Judge element crops at 2× device scale, one per docs preview or app region.
   Full-page shots are for layout and overflow only — a 390 page 8,000–19,000px tall is illegible.
3. **Open states are proven, not assumed.** Trigger menus, popovers, dialogs, drawers, tooltips and
   toasts inside their own preview frame, wait for the layer, and check in the image that the layer
   is there. A shot that shows only the trigger is a failed capture: fix the selector and retake.
4. **Four combinations.** 1440×900 and 390×844, light and dark, for every part (and its open state).
5. **Run `pnpm a11y:sweep` alongside** (axe in real Chromium over every docs preview, both themes,
   layers opened). Its serious and critical findings go into the same report; contrast it reports is
   a defect even if the crop looked fine.
6. **Walk the flows in the app** (C27): docs previews prove a part in isolation; every part is also
   judged in real pages with seeded data, used as a person would. Steps in capture.md.
7. **Judge with realistic data** (long names, many items, one item, empty, overflow). A near-empty
   demo hides the defects that matter (check 19).

How to capture (Playwright setup, theme switching, element crops, open states, hiding docs chrome):
[references/capture.md](references/capture.md).

## What to judge against

- **The design language, condensed to review rules:** [references/language.md](references/language.md)
  (L1–L31: tone not lines, grain, type roles, layout, one component per job, motion, agents, empty
  states, copy, personality, designed cards, density, muscle memory, scroll, records, drawers,
  alerts, forms, honest data).
- **The micro-craft checklist** (C1–C19 on alignment, structure, honesty, type and shape, data, and
  the taste gates C20 old-school test and C21 screenshot-worthy in every state, C22 say it once, C28–C30 signals and list rhythm, C31 inline glyph alignment,
  C23–C27 surfaces and layers, and the operator rulings R1–R14, which override earlier rules):
  [references/checklist.md](references/checklist.md). Apply it to every crop, not just every page.
- **Copy** in any capture follows the `ui-copy` skill; a copy defect is a craft defect.

## Failure modes this program hit (do not repeat them)

| Failure                                    | What happened                                                                                                            | Rule                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Sampling instead of reading                | A pass read ~58 of 528 images and called parts "good"; the next pass found "New recording" clipped at 390 in one of them | Read every capture of a part before its verdict; report images read per part                          |
| Open state showed only the trigger         | The new-button and toast "open" shots showed the page with no menu or toast; the selector hit a plain button             | Scope the trigger to the preview frame, wait for the layer role, confirm it in the image, else retake |
| Full-page shots too tall to judge          | 390 pages of 8–19k px were read as thumbnails; spacing and clipping were invisible                                       | Element crops at 2× for judging; full pages only for layout and overflow                              |
| Shared scratch directory                   | Parallel capture agents wrote scripts with the same names into one folder and overwrote each other                       | One scratch folder per agent (or per run); unique script and output names                             |
| Sticky docs header covered element shots   | The docs banner and sticky header sat over a settings-row crop at 390                                                    | Hide the docs banner and sticky header (and the Next dev badge) before element shots                  |
| Scrolled sticky sidebar shifted full pages | 1440 full pages showed "egaStack" cut on the left                                                                        | Treat as a capture artifact; verify with a fresh viewport shot before filing                          |
| 1× crops                                   | Element crops at device scale 1 blurred hairlines, 1px rings and icon alignment                                          | `deviceScaleFactor: 2` on every context                                                               |

## The taste gates

Every part is judged twice: is it **correct** (C1–C19, the L rules), and is it **good** (C20, C21)?
A part that is correct but plain, uniform or forgettable **fails**. "Fine", "plain but correct" and
"nothing broken" are not passing verdicts; write `defect` with "fails old-school test" or "not
screenshot-worthy" and say what would give it life.

## The report

One row per part, written as you go (append after each part, so a crash loses nothing):

```
| part | verdict | images read | checks | taste | surfaces | defects (what · capture · source) |
| tabs | defect | 16/16 | L1, L17, C3, C16 | old-school: pass · screenshot-worthy: pass · say-once: pass | separation: pass | active thumb has an outline ring in dark · tabs-1-1440-dark-a.png · registry/ui/tabs.tsx (segmented thumb) ; last tab touches the edge with no fade at 390 · tabs-1-390-light-a.png · tabs.tsx overflow |
```

- **verdict:** `good` (every capture read, nothing found, both taste gates pass), `defect`, or `retake` (the capture cannot
  be judged: layer missing, covered, cropped wrong). A retake is never "good".
- **surfaces:** its own field on every row: `separation: pass|fail` for C23–C26 (can you see where
  each surface ends and which layer is on top, in this theme?), with the tone pair that fails.
- **checks:** the L rules, checklist numbers (C1–C31) and rulings (R1–R14) you applied. Where an
  earlier rule and an R ruling disagree, judge by the R ruling. Every row that contains a card,
  row or region with more than one line of text records `say-once: pass|fail` (C22) beside the taste
  gates, and a fail lists the repeating lines. C20 and C21 are recorded on
  every row as `old-school: pass|fail` and `screenshot-worthy: pass|fail`.
- **defects:** each is _what_ (the visible problem in plain words) · _capture_ (file name) · _source_
  (the DS part or app file most likely responsible). Most severe first in the summary.
- End with: captures taken, images read, a11y sweep result, defects by severity, retakes needed.
- A defect class found twice is a missing guard (L25): name the guard it needs.

Evals: [evals/evals.json](evals/evals.json) — real captures with known defects from the polish
program; a correct review finds each one.
