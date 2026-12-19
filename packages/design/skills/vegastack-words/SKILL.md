---
name: vegastack-words
description: VegaStack's UI words — the glossary (one word per concept, generated from the product's copy.md with later decisions applied), the Never list and its contexts, you-voice, sentence case, verb + noun buttons, and the empty, error, confirm, success and status-line templates. Use when writing or reviewing any string a person sees (labels, buttons, tabs, toasts, empty and error states, dialogs, status lines, settings descriptions, docs preview copy, component defaults), when naming or renaming a UI concept, when a review flags copy, or when asked to "fix the copy", "rewrite this message" or "what do we call this". Not for page layout (vegastack-pages), judging screenshots (vegastack-screen-review) or end-user docs pages.
---

# Words

Every string a person reads speaks with one voice: **simple, calm, capable, a little warm**, the
voice of a young AI company that runs a business's work. It says what happened or what the person
can do, in the product's own words, and stops. Web and phone use the same words.

## The rules

1. **One word per concept.** Use the glossary's word and never a word from its Never column:
   [references/glossary.md](references/glossary.md). An agent's work is a **thread** ("New
   thread"); "chat" is never a noun on screen. A reply to a comment is a **reply**.
2. **You-voice, present, active.** "Your export is ready", never "we". The product never speaks in
   the first person.
3. **Calm.** No "!", "Oops", "Please", "successfully" or chattiness. Empty states may be a little
   fun (one short line), never a joke at the person's expense.
4. **Sentence case** everywhere; capitals only for names (VegaStack, Slack, Gmail).
5. **Punctuation.** Labels, titles, buttons and one-line states take no full stop; sentences do.
   `…` only when an action opens more input ("Rename…"), never to mean "working".
6. **Buttons are verb + noun**, one verb per job: **New {thing}** creates ("New task", "New
   thread"); **Add {thing}** attaches what exists; **Invite** asks someone new; a confirm button
   repeats its question's verb ("Delete page?" → "Delete").
7. **Fix buttons say what they do** (call 6): **Try again** when it retries (a run, a load, an
   upload, a transcription, a live connection); **Sign in again** only when a sign-in failed or
   access was removed. Never "Retry" or "Reconnect" as a label. When a re-run can't help, no button.
8. **Status is a word** in the meta line, never a badge: "**Needs you** · reason" (amber),
   "**Working** · the live step", "Blocked · waiting on #152", "Didn't finish". A message sent while
   an agent works reads "**Read at its next step** · Take back", never "Queued"; an upload or job
   state keeps its own word.
9. **Name the object.** "Couldn't save the page", not "Couldn't save that"; "Couldn't load tasks",
   not "Something went wrong".
10. **No internal words**: no table, enum, engine, vendor or ops terms (session, attempt, p99,
    metadata, sync as a noun). A model's name appears only where a person picks or sees a model;
    otherwise the agent that acted is named.
11. **Say each fact once.** Strings that sit together never repeat a name: the title is the
    content (what is asked or said), the source appears once, the meta line adds something new.
12. **Name whose things they are**: "People at {record}", "Deals with {record}"; people on a project
    from outside its space are **Also on this project**, each with their own team as the meta line
    (P1).
13. **AI guesses say "Suggested"** until the person keeps or changes them.
14. **Nothing personal is hard-coded**: check-in answers, suggestions and quick replies come from
    the agent and the person's data; copy shows how they vary.
15. **Settings descriptions** are one sentence of about 100 characters: what it changes for you.
16. **Short labels never truncate.** If one must, the label or the layout is wrong.

## The templates

| State               | Shape                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------- |
| Empty               | A short title + one line of what lands here + at most one action ("New {thing}")          |
| Empty, filtered     | "No {things} match" + "Clear filters"                                                     |
| Nothing needs you   | "Nothing needs you right now." (in a space: "Nothing here needs you right now.")          |
| Failed to load      | "Couldn't load {things}" + "Try again"                                                    |
| Error toast         | "Couldn't {verb} {object}" + the reason as a sentence + "Try again" when a retry can help |
| Confirm             | "{Verb} {name}?" + the consequence in one sentence + a button with the same verb          |
| Success toast       | Past-tense fact ("Task moved to Trash") + "Undo" when reversible                          |
| Agent working       | A plain live step in present tense ("Updating Q-212"), then a past-tense summary          |
| Trash and retention | "Deletes in {n} days" with {n} from the setting, never a literal 30                       |

Wording, edge cases and before/after pairs: [references/templates.md](references/templates.md).

## How to rewrite a string

1. Say what the string is (button, title, empty, error, confirm, success, status, description).
2. Apply its template, then the rules in order.
3. Replace every word the glossary's Never column or the Never list names; check the context
   column (a word banned as a button label may be right in a sentence).
4. Read it aloud as the person who sees it: does it say what happened or what they can do, in
   their words, and nothing else? Cut what doesn't.
5. When reviewing, report each change as `before → after · rule or glossary row`.

## Where the words live

- **The glossary** ([references/glossary.md](references/glossary.md)) is generated from the
  product's copy.md (kept in this skill's `source/copy.md`) plus `source/additions.md` (what later
  decisions add, each row citing its decision, and the Never list). It is never edited by hand: to
  change a word, update copy.md (or add a row with its decision to `additions.md`), then run the
  design system's gen-glossary (`--from <path to copy.md>` refreshes the stored copy first).
- **The guard:** the web app's `scripts/ui-copy-never.json` (rule `copy` of `pnpm check:ui-rules`)
  mirrors the Never list, with the same contexts. A new Never word goes into `additions.md` and the
  guard in the same change. The guard skips skills, their evals and negative examples, which quote
  banned words on purpose.
- Where a decision is newer than copy.md, the decision wins and the source is fixed.

Evals: [evals/evals.json](evals/evals.json).
