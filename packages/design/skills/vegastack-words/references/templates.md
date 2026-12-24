# Templates, edge cases and before/after pairs

## Empty states

- **First visit to a view**: a short title (a sheet or first-visit title may be serif, decision
  61), one sentence of what the view is for, one primary "New {thing}". Examples: "Start your
  first project" / "Give a goal a finish line, milestones and its own updates, inside a space." +
  New project; "No threads yet" / "Ask Quote check for something and it shows up here." + New
  thread.
- **A tab, panel or section**: one sentence of what will arrive and why nothing is fine, at most
  one action: "Nothing changed on what you follow." Never a bare "No updates".
- **Filtered**: "No {things} match" + "Clear filters". Never "No results found". (copy.md has no
  filtered-empty row; these are today's strings across threads, recordings and tables, kept by the
  Plans round's "keep today's behaviour unless a decision changes it".)
- **Search**: "Nothing matches "halo"." + "Ask {Assistant}".
- **A record section** (Up next, Deals, People): "Nothing {state} · {Starter}" ("Nothing
  scheduled · Plan a follow-up"), or the section folds away. Never a heading over "No {things}".
- A view that couldn't load is a failure, not empty.

## Failures and fixes

- **List or panel:** "Couldn't load {things}" + "Try again". No full stop on the one line.
- **Toast:** title "Couldn't {verb} {object}", description the reason as a sentence, action "Try
  again" when a retry can succeed. Name the object; never "that", "it" or "this".
- **A sign-in that stopped working** (an expired or removed grant): state "Needs sign-in", action
  **Sign in again**. Any other failure: "Needs attention" with **Try again** or the fix it needs.
- **A live connection that dropped** (an editing server, a stream): **Try again**, since it
  retries; never "Reconnect now".
- **Didn't finish** (an agent run, a recording): **Try again** when a re-run can help, no button
  when it can't.
- **Field validation:** say what is needed: "Enter an email address", "Use 40 characters or fewer".
- Never "Something went wrong", "An error occurred", "Error:", status codes or stack words.

## Confirmations

- Title "{Verb} {name}?" ("Delete Q3 plan?", "Retire Quote check?").
- Body: the consequence in one sentence ("It moves to Trash and deletes in {n} days.").
- Primary repeats the verb ("Delete", "Retire"); secondary "Cancel", first.

## Success

- Past-tense fact, object first: "Task moved to Trash", "Invite sent to priya@acme.com".
- "Undo" when reversible (10 seconds). Never "successfully", never "!".

## Threads and agents

- **Working line:** a plain live step ("Updating Q-212"), a timer only after 5 s ("12s", then
  "1m 04s"), then a summary: "Read 2 records, updated 1 quote, drafted 1 email · 14s".
- **A message sent while the agent works:** "Answering next".
- **Questions:** each has Skip and Next; the last button is Send (one) or Send all (several);
  "Something else" for a free answer.
- **Drafts:** Send · Always send from Outlook · Don't send, all in the open. Send approves exactly what is shown.
- **What only a person decides:** the change as the title ("Make Priya an Admin?"), Allow · Don't
  allow; settled lines "Made Priya an Admin at 09:12", "You didn't allow it".
- **Agents leaving:** Retire, Bring back, Retired (agents only; spaces and projects keep Archived).

## Settings rows

- Title: the thing, sentence case ("Weekly summary").
- Description: one sentence, about 100 characters, what it changes for you: "A Monday email with
  what your agents did last week." Not the mechanism.

## Before → after

| Before                                    | After                                 | Rule               |
| ----------------------------------------- | ------------------------------------- | ------------------ |
| Something went wrong                      | Couldn't load tasks                   | 9, failure         |
| Retry                                     | Try again                             | 7, Never list      |
| Reconnect (an expired Google sign-in)     | Sign in again                         | 7, Never list      |
| Reconnect now (an editing server dropped) | Try again                             | 7, Never list      |
| New chat                                  | New thread                            | 1, Never list      |
| Queued (a message sent mid-run)           | Answering next                        | 8, Never list      |
| Needs input                               | Needs you · {reason}                  | 8, Never list      |
| Added from outside                        | Also on this project                  | 12, Never list     |
| Archive agent                             | Retire                                | 1 (decision 46)    |
| Create task                               | New task                              | 6, Never list      |
| Add Contributor                           | Add contributor                       | 4                  |
| We couldn't export your data.             | Couldn't export your data             | 2, error toast     |
| Successfully saved!                       | Saved                                 | 3                  |
| p50 / p99                                 | Typical / Slowest                     | 10                 |
| You're all caught up                      | Nothing needs you right now.          | glossary           |
| Deleted things wait here for 30 days.     | Deleted items stay here for {n} days. | template, glossary |
| No updates                                | Nothing changed on what you follow.   | empty template     |
