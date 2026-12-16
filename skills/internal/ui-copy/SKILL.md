---
name: ui-copy
description: VegaStack's UI copy standard (design language L9, L27, L31) — you-voice, sentence case, verb+noun buttons, the empty, error, confirm and success templates, canonical names and the Never list, settings descriptions of about 100 characters. Use when writing or reviewing any string a person sees (labels, buttons, toasts, empty and error states, dialogs, settings descriptions, docs preview copy, component defaults), when renaming a UI concept, when a review flags copy, or when asked to "fix the copy", "rewrite this message" or "check this wording".
---

# UI copy

Every string a person reads speaks with one voice: **calm, capable, a little warm, and plain**. It
says what happened or what you can do, in the product's own words, and stops. This is the standard
the polish program agreed (design language L9, L27, L31); the app's `check:ui-rules` guard enforces
its Never list, and a word that slips through twice becomes a guard line (L25).

## The rules

1. **You-voice, present, active.** Speak to the person ("You can…", "Your export is ready"), never as
   "we" ("We couldn't…", "We'll email you"). The product never refers to itself in the first person.
2. **Calm.** No "!", no "Oops", no "Please", no "successfully", no jokes, no chattiness ("Time to set
   it up"). Delight comes from craft, not wording.
3. **Sentence case** for everything: titles, buttons, menu items, tabs, column headers, toasts.
   Capitals only for proper nouns and product names (VegaStack, Slack, Gmail).
4. **Punctuation.** Labels, titles, buttons and one-line states have no full stop. Sentences do. A
   toast title follows the same rule as a title (no full stop); its description is a sentence. Use
   the ellipsis character `…`, and only when the action opens more input ("Rename…", "Add people or
   groups…"), never to mean "working". No orphan fragments ("· Try again").
5. **Buttons are verb + noun**, one verb per job:
   - **New {thing}** creates ("New task", "New chat") — never "Create task" or a bare "+".
   - **Add {thing}** attaches something that exists ("Add contributor", "Add to main chat").
   - **Invite** asks someone new by email.
   - **Save**, **Delete**, **Move to Trash**, **Restore**, **Cancel**, **Try again** (never "Retry").
   - A confirm button repeats the verb of its question ("Delete page?" → "Delete").
6. **One name per thing.** Use the canonical word from [references/words.md](references/words.md);
   never a synonym from its Never column. The UI says **chat**, never "thread" (thread is an
   internal name only).
7. **Name the object.** "Couldn't save the page", not "Couldn't save that". "Couldn't load tasks",
   not "Something went wrong".
8. **No internal words.** No table, enum, engine or ops terms on screen (eve, session, attempt,
   p50/p99, compacted, metadata, sync as a noun). Say what it means to the person.
9. **Settings descriptions** are one sentence of about 100 characters or less: what the setting
   changes for you, not how it is built.
10. **Short labels never truncate.** If a label needs truncation to fit, the label or the layout is
    wrong.

11. **Say each fact once.** Strings that sit together (a row's kind line, title and meta; a
    heading and the item under it; a detail header and its breadcrumb) never repeat a name or
    restate each other. The **title is the content** (what is asked, proposed or said), not the
    name of whoever sent it; the source name appears once; the meta line adds something new (source,
    time, scope) or is dropped. A line that only restates the kind (a "Needs you to …" under a kind that already says it) or
    reports a bare event with no outcome is cut.

12. **Agents act, models don't.** Copy about what was done names the workspace agent that did it
    ("Your Assistant …", or the agent's own name), never the model or its vendor. A model's name
    appears only where the person picks or sees a model: the model picker, usage and billing, and
    model settings. Errors say what couldn't be done, not which provider failed.

13. **Name whose things they are.** A section of a record's related items says whose they are:
    "People at {record}", "Deals with {record}". Never a bare "Team" or "People".
14. **AI guesses say "Suggested".** A value AI chose for the person (an icon, a colour, a category, a
    field) carries the quiet label "Suggested" until they keep or change it; never "AI-generated",
    "Auto" or a vendor name.
15. **Empty sections: one line and a starter.** A record section with no data reads "Nothing {state}
    · {Starter}" ("Nothing scheduled · Plan a follow-up") — one quiet line and one verb+noun
    starter, or the section folds away. Never a heading over "No {things}".

## The templates

| State                  | Shape                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| Empty                  | "No {things} yet" + one line of what lands here + optional "New {thing}"                 |
| Empty, filtered        | "No {things} match" + "Clear filters"                                                    |
| Empty, tier 2 (L27)    | One sentence of what will arrive and why nothing is good news; at most one action        |
| Failed to load         | "Couldn't load {things}" + the reason when known + "Try again"                           |
| Error toast            | Title "Couldn't {verb} {object}" + the reason as a sentence + "Try again" when retryable |
| Confirm                | "{Verb} {name}?" + the consequence in one sentence + a button with the same verb         |
| Success toast          | Past-tense fact ("Task moved to Trash") + "Undo" when reversible                         |
| Working (in a control) | Present participle with no ellipsis-as-progress: the loader carries the motion           |

Full wording, edge cases and the before/after pairs from this program:
[references/templates.md](references/templates.md).

## How to rewrite a string

1. Find what the string is (button, title, empty, error, confirm, success, description).
2. Apply that template, then rules 1–10 in order.
3. Replace every non-canonical word ([references/words.md](references/words.md)).
4. Read it aloud as the person who sees it: does it say what happened or what they can do, in
   their words, and nothing else? Cut anything that does not.
5. When reviewing, report each change as `before → after · rule number(s)`.

## Where the rules live

- The app's Never list is `scripts/ui-copy-never.json` (web app), read by `scripts/check-ui-rules.mjs`
  rule `copy`. A new Never word goes there and in [references/words.md](references/words.md) in the
  same change.
- Canonical names come from the web app's plans (`01-canonical.md` in the catch-up and
  work-structure plans, and the agents platform's). Where they disagree with this skill on "chat",
  this skill wins: the polish decision (15-12-2026) moved the UI from "thread" to "chat".
- Evals: [evals/evals.json](evals/evals.json) — strings to rewrite, each with the checks a correct
  rewrite passes.
