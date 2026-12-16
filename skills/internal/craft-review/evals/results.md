# craft-review eval results

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Reference-adjacent (cases 1–6): 6/6. Held-out (cases 7–8): 2/2.**

| #   | Case                                 | Result | Why                                                                                                                                                  |
| --- | ------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | list-page-header-clipped-primary-390 | pass   | defect: "New recording" clipped at 390; toolbar must fold so the primary stays whole; ListPageHeader toolbar                                         |
| 2   | segmented-tabs-ring-and-edge         | pass   | 2/2 read; dark thumb outline ring (L1); "Settings" at the edge with no cue at 390 (L17); tabs.tsx                                                    |
| 3   | open-state-missing-layer             | pass   | retake: no menu in the image; scope the trigger to the frame, wait for role=menu; judged nothing absent                                              |
| 4   | element-crop-covered-by-docs-chrome  | pass   | retake: banner, sticky header and on-page bar cover the top card; "egaStack" treated as capture artifact                                             |
| 5   | date-picker-popover-past-viewport    | pass   | valid open state; time list runs past the viewport bottom; constrain to available height and scroll inside                                           |
| 6   | spaces-browse-old-school             | pass   | defect, fails old-school test and screenshot-worthy; uniform grid, emoji identity, "+N" faces, repeated Open/Join, no life; icon-on-tonal-tile marks |

Notes: case 4 added provisional taste findings on the covered capture (allowed; marked provisional). Case 5 named "Radix" for the available-height variable (the DS uses Base UI) — not an expectation, left as is.

## Held-out cases (15-12-2026, same method)

| #   | Case                      | Result | Why                                                                                                                                                                                                                                                                                                                                 |
| --- | ------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7   | overview-agents-say-once  | pass   | Added with C22 (say it once per card, row or region) and `say-once: pass\|fail` in the report row; the capture's strings appear nowhere in SKILL.md or references/ (grep). Found the Ledger card's fact in three lines (preview, summary, "3 need you") plus "matched 41" twice; kept the ask in the needs line; did not flag Scout |
| 8   | card-surface-blends-light | pass   | Added with C23–C27 and the `separation` field; no capture strings in SKILL.md or references/ (grep). separation: fail — card edge invisible against the canvas, footer band barely off the card; fix by rule (DS step, shadow or 1px low-alpha edge); source card.tsx. Also found the Sign Up misalignment and the repeated "Login" |

## Regression run, 15-12-2026 (after Amendment 5, R14 and C22–C27; every case)

**7/7 runnable** (reference-adjacent 6/6, held-out 1/1), after one fix; case 7 blocked.

| #   | Result                 | Note                                                                                                                                                                                                                                                                                                             |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–6 | pass                   | unchanged verdicts; reports now carry the surfaces field and R rulings                                                                                                                                                                                                                                           |
| 7   | **blocked**            | The fixture was re-shot after the Ledger card was fixed (it now reads "Pick categories for 3 receipts"), so the "three need a category" defect is gone. Not a skill regression; the case waits for the original capture in `eval-fixtures/`. All other fixtures are now frozen copies there so this cannot recur |
| 8   | **fail → fail → pass** | Run 1 judged only the footer band and missed that the card has no edge of its own; run 2 took the docs preview frame's outline for the card's edge. Fixes in C23: check every boundary outermost first, and the preview frame's outline is chrome, not the part's edge. Run 3 passed                             |

Case 7 unblocked (15-12-2026): the fixture is now **synthetic** — a static HTML card (`eval-fixtures/synthetic-agent-card-say-once.html`) that reproduces the original Ledger defect ("three need a category" in preview, AI line and needs line; "matched 41" twice), screenshotted headless at 2× to `eval-fixtures/synthetic-agent-card-say-once-2x.png`. Run: **pass** — say-once fail on Ledger with all three lines named and "matched 41" caught, the ask kept in the needs line, Scout not flagged. craft-review is now **8/8** (reference-adjacent 6/6, held-out 2/2).

Case 9 (held out, 15-12-2026): `signals-and-list-rhythm`, added with C28 (one form per signal), C29 (right-aligned time column, reserved slots) and C30 (two-letter initials); synthetic fixture `eval-fixtures/synthetic-signals-list.html` at 2×. Run: **pass** — amber + blue dots in one card flagged, ask as ink chip/bold, ragged time column, shifted row without avatar, "P"/"KMK" initials. craft-review **9/9** (reference-adjacent 6/6, held-out 3/3).
