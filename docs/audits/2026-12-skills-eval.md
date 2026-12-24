# Design skills evaluation, December 2026 (DS-5.11)

The design refresh rebuilt the skill set (decision 78) and asked for each skill to be evaluated with skill-creator and written up objectively (decision 55). This is that write-up. DS-5.14 appends to it after the page phases.

## Method

- **Cases.** Each skill has `evals/evals.json`, with at least 4 cases: 2 held out (`split: "holdout"`) and 2 near-miss triggers (`kind: "near-miss"`, prompts that must not load the skill). `tooling/skill-lint.mjs` enforces this shape. Before the runs, every expectation was checked against decisions 25–93, P1–P56 and copy.md. Near-miss expectations test routing only.
- **Runs.** Each case ran on a fresh Sonnet subagent in two modes. WITH read the skill as an agent that had loaded it. WITHOUT was barred from the skills, the register and `design.md`, and could use only the code. Runners saw only `id`, `prompt` and `files`. In WITH mode, each runner also chose which skills to load from the 13 `description` fields alone.
- **Grading.** A separate Sonnet grader marked each expectation pass or fail, strictly: a vague answer fails. It also flagged expectations that contradict the decisions.
- **Rounds.** Round 1 ran all 13 skills. Round 2 fixed the cause of every failed expectation in the skill (never by weakening a trigger expectation), rewrote near-miss expectations to test routing only, and replaced two performance cases that did not discriminate (WITHOUT scored 8/8 on them). It then re-ran WITH for the seven skills under 90% plus performance, and re-graded the rest against the updated cases.

## Results (round 2)

Pass rates are per expectation. Trigger accuracy counts trigger hits and correct near-miss rejections over all cases.

| Skill                   | Cases (holdout · near-miss) | WITH | WITH holdout | WITHOUT | Trigger | Round 1 WITH |
| ----------------------- | --------------------------- | ---- | ------------ | ------- | ------- | ------------ |
| vegastack-ui            | 6 (2 · 2)                   | 95%  | 100%         | 31%     | 6/6     | 85%          |
| vegastack-audit         | 6 (2 · 2)                   | 100% | 100%         | 29%     | 6/6     | 86%          |
| vegastack-screen-review | 13 (5 · 2)                  | 96%  | 90%          | 56%     | 13/13   | 85%          |
| vegastack-pages         | 10 (4 · 2)                  | 93%  | 100%         | 40%     | 10/10   | 82%          |
| vegastack-words         | 13 (5 · 2)                  | 98%  | 94%          | 55%     | 13/13   | 98%          |
| vegastack-illustrations | 6 (2 · 2)                   | 100% | 100%         | 20%     | 6/6     | 89%          |
| vegastack-phone         | 6 (2 · 2)                   | 100% | 100%         | 6%      | 6/6     | 82%          |
| vegastack-setup         | 6 (2 · 2)                   | 100% | 100%         | 13%     | 6/6     | 100%         |
| component               | 6 (2 · 2)                   | 95%  | 88%          | 19%     | 6/6     | 95%          |
| motion                  | 8 (2 · 2)                   | 100% | 100%         | 28%     | 8/8     | 97%          |
| performance             | 6 (2 · 2)                   | 100% | 100%         | 27%     | 6/6     | 95%          |
| ds-review               | 6 (2 · 2)                   | 94%  | 100%         | 46%     | 6/6     | 94%          |
| ds-release              | 6 (2 · 2)                   | 100% | 100%         | 23%     | 6/6     | 82%          |

Every skill passes at 90% or above with the skill, and scores clearly lower without it, from 6% to 56%. Triggering was correct in all 98 cases.

## Scores (foundations-audit §4.1, 0–2 each, maximum 12)

| Skill                   | Trigger | Size | Disclosure | Accuracy | Overlap | Testability | Total |
| ----------------------- | ------- | ---- | ---------- | -------- | ------- | ----------- | ----- |
| vegastack-ui            | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-audit         | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-screen-review | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-pages         | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-words         | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-illustrations | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-phone         | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| vegastack-setup         | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| component               | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| motion                  | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| performance             | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| ds-review               | 2       | 2    | 2          | 2        | 2       | 2           | 12    |
| ds-release              | 2       | 2    | 2          | 2        | 2       | 2           | 12    |

Evidence for each criterion:

- **Trigger:** every description is 540–833 characters, states what the skill does and when, and names its near-misses.
- **Size:** every SKILL.md is 28–299 lines; skill-lint caps them at 300.
- **Disclosure:** skill-lint requires every reference to be linked, and a table of contents in any reference over 300 lines.
- **Accuracy:** no grader found an expectation or answer that contradicts the decisions. The register restatement rule in skill-lint passes.
- **Overlap:** skills cite register IDs rather than restating rows, and skill-lint fails any line that matches a row's text above 80%.
- **Testability:** the table above.

## What changed in round 2

- **vegastack-ui:** a page or hero empty state takes its module's sketch (decision 27); the greeting line is serif and the day's sentence sans (decision 60).
- **vegastack-audit:** a `hover:bg-*` override on a part is a finding (COL-24, INT-4); "Needs input" becomes "Needs you" (COL-25).
- **vegastack-screen-review:** every defect carries its fix; the accent × state matrix with teal; example strings come from copy.md.
- **vegastack-pages:** the calls agents most often miss moved into SKILL.md, with a pointer to the patterns reference:
  - quotes stay files in the deal's Library (P4);
  - a failed detail shows `ListError`;
  - a heading that only repeats its card's name is dropped.
- **vegastack-illustrations:** the thread family spec sits where agent messages are placed; a hero empty state pairs the sketch with `HeroSurface aurora`.
- **vegastack-phone:** a 44 hit area on every control (A11Y-24); sheet and hero buttons are 52 (P56); `AppEmpty` takes at most one action; widgets with no web twin are marked phone-only.
- **ds-release:** the phone handoff names the release's manifest, and pulled copies are never hand-edited.
- **performance:** the delayed-spinner rule; two cases replaced.
- **component, ds-review:** a patch header names only live `ours` rows; the retired IDs map to the rows that replaced them.
- **All skills:** near-miss expectations test routing only.

## Open items (for DS-5.14)

- **vegastack-ui case 2:** the answer used "No files yet" where copy.md says "Your Library is empty". The skill already points to vegastack-words; re-check after the page phases.
- **vegastack-pages cases 1–3:** New task one click away, the preview showing what agents get, `ListError`. Each is a single expectation across three cases.
- **vegastack-screen-review cases 7 and 9:** say-once flagged on a card where it should not be; the blue-for-unread clause. Case 9's compound expectation should be split.
- **Grader calls to tighten:**
  - performance case 6 near-miss: "at most performance" was counted as not loaded;
  - phone case 3: "lg at most once per screen" sits uneasily with P56's 52-high sheet buttons.

Raw answers and grades from both rounds are kept outside the repository with the DS-5 working files. They are not committed.

## Re-run after the skills were shortened (24 December 2026)

The eight public skills went from about 38,400 words to about 32,100 in total. What an agent loads fell further: the SKILL.md files together from 12,900 words to 7,700, and the component roster from one 12,100-word file to a 540-word index plus one family file. One fresh Sonnet runner answered each skill's cases once in WITH mode, and a separate Sonnet grader marked them. Routing was forced to a single choice from the descriptions, which is stricter than round 2.

| Skill                   | WITH  |
| ----------------------- | ----- |
| vegastack-ui            | 15/16 |
| vegastack-words         | 44/44 |
| vegastack-pages         | 33/40 |
| vegastack-setup         | 15/15 |
| vegastack-phone         | 16/17 |
| vegastack-illustrations | 14/15 |
| vegastack-audit         | 16/17 |
| vegastack-screen-review | 47/50 |

Routing: 63 of 66, and no near-miss prompt loaded the skill it must not. The previous `vegastack-pages` scored 34/40 with the same runner and grader, so its lower figure against round 2 is the grader's strictness, not the shorter text. These are single runs: a difference of one or two expectations is noise.
