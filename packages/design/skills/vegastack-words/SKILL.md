---
name: vegastack-words
description: VegaStack's UI words — the glossary (one word per concept), the Never list, voice, and the templates for empty, error, confirm, success and status strings. Use when writing, reviewing or renaming any string a person sees in the product (labels, buttons, tabs, toasts, dialogs, status lines, settings descriptions, component defaults), or deciding what to call something. Not for page layout (vegastack-pages), judging screenshots (vegastack-screen-review) or end-user docs pages.
---

# Words

One voice on web and phone: simple, calm, capable, a little warm. A string says what happened or what
the person can do, in the product's words, and stops.

Look a word up in [references/glossary.md](references/glossary.md) before using it, by searching for
it; the file opens with the Never list. Wording for a whole state is in
[references/templates.md](references/templates.md); [references/examples.md](references/examples.md)
shows the templates applied, and isn't a list of strings to reuse.

## The rules

1. **One word per concept**, from the glossary. An agent's work is a **thread** ("New thread"); "chat"
   is never a noun on screen. An answer to a comment is a **reply**.
2. **You-voice**, present and active: "Your export is ready", never "we" or "our".
3. **Calm:** no "!", "Oops", "Please" or "successfully". An empty state may be a little fun in one short
   line, never at the person's expense.
4. **Sentence case**, with capitals only for names. The macOS menu bar and its icon menu use Title
   Case, as macOS does.
5. **Punctuation:** labels, titles, buttons and one-line states take no full stop; sentences do. `…`
   only when an action asks for more input ("Rename…"), never for "working".
6. **Buttons are verb + noun:** **New {thing}** creates, **Add {thing}** attaches what exists,
   **Invite** asks someone new. A confirm button repeats its question's verb.
7. **Fix buttons say what they do.** **Try again** when it retries (a run, a load, an upload, a live
   connection). **Sign in again** only when a sign-in failed or access was removed. No button when a
   re-run can't help.
8. **Status is a word in the meta line:** "**Needs you** · reason", "**Working** · the live step",
   "Blocked · waiting on #152", "Didn't finish". A message sent while an agent works reads "**Read at
   its next step** · Take back"; "Queued" stays right for an upload or a job.
9. **Name the object:** "Couldn't save the page", not "Couldn't save that".
10. **No internal words:** table, enum, engine, session, metadata, p99, a vendor. A model's name appears
    only where a person picks or sees a model; elsewhere name the agent that acted.
11. **Say each fact once** among strings that sit together. The title is what is asked or said, the
    source appears once, the meta line adds something new.
12. **Name whose things they are:** "People at {record}". People on a project from outside its space are
    **Also on this project**, each with their own team as the meta line, or their email if they have
    none.
13. **An AI guess says "Suggested"** until the person keeps or changes it.
14. **Nothing personal is hard-coded:** suggestions, check-in answers and quick replies come from the
    agent and the person's data.
15. **A settings description** is one sentence of about 100 characters: what it changes for you, not how
    it works.
16. **A short label never truncates.** If it must, the label or the layout is wrong.

## The templates

| State             | Shape                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Empty             | A short title, one line of what lands here, at most one action ("New {thing}")           |
| Empty, filtered   | "No {things} match" + "Clear filters"                                                    |
| Nothing needs you | "Nothing needs you right now." (in a space: "Nothing here needs you right now.")         |
| Failed to load    | "Couldn't load {things}" + "Try again"                                                   |
| Error toast       | "Couldn't {verb} {object}", the reason as a sentence, "Try again" when a retry can help  |
| Confirm           | "{Verb} {name}?", the consequence in one sentence, a button with the same verb, "Cancel" |
| Success toast     | A past-tense fact ("Task moved to Trash") + "Undo" when it can be reversed               |
| Agent working     | A plain live step in present tense ("Updating Q-212"), then a past-tense summary         |
| Trash             | "Deletes in {n} days", with {n} from the setting, never a literal 30                     |

When reviewing, report each change as `before → after · rule number or glossary row`.

A new or changed word goes to the design system's word sources, and a new Never word also to the web
app's copy guard (`scripts/ui-copy-never.json`), in the same piece of work.
