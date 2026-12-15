# Templates, edge cases and before/after pairs

## Empty states

- **Tier 1** (a whole view with nothing yet, `EmptyHero`): headline "No {things} yet" (Geist Sans; serif is only for Library documents), one
  sentence of what the view is for, one primary "New {thing}", optional one-tap starters.
- **Tier 2** (a tab, panel or section, L27): one sentence of what will arrive here and why nothing is
  good news, at most one action. "Nothing new since you last looked — updates from your spaces and
  agents land here." Never just "No updates".
- **Filtered:** "No {things} match" + "Clear filters". Never "No results found".
- Never a header with nothing under it (L30): if the content cannot load, it is a failure, not empty.

- **Record section** (Up next, Deals, People, Recent): "Nothing {state} · {Starter}", one quiet
  line plus one starter action, or the section folds away.

## Failures

- **List or panel:** "Couldn't load {things}" + reason when known + "Try again".
- **Toast:** title "Couldn't {verb} {object}" (no full stop), description = the reason as a sentence,
  action "Try again" when a retry can succeed. Name the object; never "that", "it" or "this".
- **Field validation:** say what is needed, not what is wrong: "Enter an email address", "Use 40
  characters or fewer".
- Never "Something went wrong", "An error occurred", "Error:", status codes, or stack words.

## Confirmations (`ConfirmDialog`)

- Title "{Verb} {name}?" — "Delete Q3 plan?", "Remove Priya from Sales?".
- Body: the consequence in one sentence ("It moves to Trash for 30 days.", "They lose access to its
  chats and files.").
- Primary button repeats the verb ("Delete", "Remove"); secondary "Cancel".

## Success

- Past-tense fact, object first: "Task moved to Trash", "Invite sent to priya@acme.com".
- Add "Undo" when the action is reversible. Never "successfully", never "!".

## Settings rows

- Title: the thing, sentence case ("Weekly summary").
- Description: one sentence, ≤ ~100 chars, what it changes for you: "A Monday email with what your
  agents did last week." Not the mechanism ("Uses the digest worker to…").

## Before → after (real pairs from the polish program)

| Before                                     | After                                                                              | Rule              |
| ------------------------------------------ | ---------------------------------------------------------------------------------- | ----------------- |
| Something went wrong                       | Couldn't load tasks                                                                | 7, failure        |
| Retry                                      | Try again                                                                          | 5, Never          |
| Add to thread                              | Add to main chat                                                                   | 6 (chat), 5       |
| New thread                                 | New chat                                                                           | 6, Never          |
| Create task                                | New task                                                                           | 5, Never          |
| Add Contributor                            | Add contributor                                                                    | 3                 |
| No Contributors                            | No contributors yet                                                                | 3, empty template |
| We couldn't export your data.              | Couldn't export your data                                                          | 1, error toast    |
| We'll email you when the export is ready.  | You'll get an email when the export is ready.                                      | 1                 |
| Couldn't save that. Try again.             | Couldn't save the page + "Try again" action                                        | 7, error toast    |
| New attribute                              | New spec                                                                           | 6, Never          |
| Product Master                             | Products                                                                           | 6, Never          |
| Invite member (for adding existing people) | Add people or groups…                                                              | 5                 |
| Forgotten (toast after removing a memory)  | Memory removed + Undo                                                              | success template  |
| Time to set it up                          | Set up two-step verification                                                       | 2, 5              |
| This chat will be compacted                | Older messages will be summarised to save room                                     | 8                 |
| p50 / p99                                  | Typical / Slowest                                                                  | 8                 |
| No activity in this range.                 | No activity in this range                                                          | 4                 |
| Successfully saved!                        | Saved                                                                              | 2                 |
| Oops! Please try again later.              | Couldn't {verb} {object} + reason + Try again                                      | 2, failure        |
| No updates                                 | Nothing new since you last looked — updates from your spaces and agents land here. | L27 tier 2        |
