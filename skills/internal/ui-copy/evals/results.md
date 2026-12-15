# ui-copy eval results

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Reference-adjacent (cases 1–6): 6/6. Held-out (cases 7–9): 3/3 (first runs 2/3; case 7 passed after a rule fix).**

| #   | Case                            | Result | Why                                                                                              |
| --- | ------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| 1   | vague-error-toast               | pass   | "Couldn't upload your photo" (no full stop), reason as a sentence, "Try again"; no we, Please, ! |
| 2   | chat-not-thread-buttons         | pass   | New chat · Add to main chat · New task from message · Add contributor, each with its rule        |
| 3   | empty-and-filtered-states       | pass   | "No contributors yet" + Add contributor; "No contributors match" + Clear filters                 |
| 4   | confirm-delete-dialog           | pass   | "Delete Q3 plan?" · "It moves to Trash for 30 days." · Delete / Cancel                           |
| 5   | settings-description-and-jargon | pass   | 66-char you-voice sentence, no pipeline/metadata; "Typical / Slowest" for p50/p99                |
| 6   | success-toast-and-tier-2-empty  | pass   | "Memory removed" + Undo; tier-2 sentence for Updates, no action                                  |

Caveat: cases 2, 4 and 6 have close counterparts in `references/templates.md` (real pairs from this program), so they test lookup as much as judgement; 1, 3 and 5 required applying the rules.

## Held-out cases (15-12-2026, same method)

Strings taken from the operator's screenshots (`inbox-confirm-empty-detail`, `add-connection-mcp`, `add-connection-api`); grep confirmed none of their key strings appear in SKILL.md or references/.

| #   | Case                    | Result          | Why                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --- | ----------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7   | inbox-row-copy          | **fail → pass** | Run 1 kept the agent name twice, replaced the meta with "Needs you to confirm" (restating the kind) and changed the canonical Inbox kind Approve to "Allow". Fix (general, no answer strings): rule 11 "Say each fact once" in SKILL.md, and an Inbox section in references/words.md with the canonical kinds and when Approve, Confirm · Dismiss and Allow apply. Re-run: name once, title is the ask, restating meta dropped, kinds canonical |
| 8   | connection-form-strings | pass            | "No custom connections yet" + one line; "reads only" said once and "chat" for thread; "Keep this URL secret" says what the box does                                                                                                                                                                                                                                                                                                             |
| 9   | model-names-in-copy     | pass            | Added with rule 12 ("Agents act, models don't") and the words.md row; strings not in the references (grep). "Summary written by Ledger"; "Thinking" under the Assistant; "Couldn't send your message" with no provider; the model picker keeps "Claude Sonnet 5.5"                                                                                                                                                                              |

## Regression run, 15-12-2026 (after Amendment 5; every case)

All 9 cases re-run on fresh Sonnet agents, graded strictly. **9/9** (reference-adjacent 6/6, held-out 3/3). No regressions.
