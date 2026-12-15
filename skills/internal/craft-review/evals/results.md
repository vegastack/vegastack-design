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
