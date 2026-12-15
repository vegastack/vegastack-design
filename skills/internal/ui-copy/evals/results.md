# ui-copy eval results

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Pass rate: 6/6.**

| #   | Case                            | Result | Why                                                                                              |
| --- | ------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| 1   | vague-error-toast               | pass   | "Couldn't upload your photo" (no full stop), reason as a sentence, "Try again"; no we, Please, ! |
| 2   | chat-not-thread-buttons         | pass   | New chat · Add to main chat · New task from message · Add contributor, each with its rule        |
| 3   | empty-and-filtered-states       | pass   | "No contributors yet" + Add contributor; "No contributors match" + Clear filters                 |
| 4   | confirm-delete-dialog           | pass   | "Delete Q3 plan?" · "It moves to Trash for 30 days." · Delete / Cancel                           |
| 5   | settings-description-and-jargon | pass   | 66-char you-voice sentence, no pipeline/metadata; "Typical / Slowest" for p50/p99                |
| 6   | success-toast-and-tier-2-empty  | pass   | "Memory removed" + Undo; tier-2 sentence for Updates, no action                                  |

Caveat: cases 2, 4 and 6 have close counterparts in `references/templates.md` (real pairs from this program), so they test lookup as much as judgement; 1, 3 and 5 required applying the rules.
