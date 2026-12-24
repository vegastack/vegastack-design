# Templates and edge cases

## Empty states

- **First visit to a view:** a short title, one sentence of what the view is for, one primary
  "New {thing}".
- **A tab, panel or section:** one sentence of what will arrive and why nothing is fine, at most one
  action: "Nothing changed on what you follow." Not a bare "No updates".
- **Filtered:** "No {things} match" + "Clear filters", not "No results found".
- **Search:** "Nothing matches "halo"." + "Ask {Assistant}".
- **A record section** (Up next, Deals, People): "Nothing {state} · {Starter}" ("Nothing scheduled ·
  Plan a follow-up"), or the section folds away. No heading over "No {things}".
- A view that couldn't load is a failure, not empty.

## Failures

- **List or panel:** "Couldn't load {things}" + "Try again".
- **Toast:** the title names the object, never "that", "it" or "this"; the description is the reason as a
  sentence.
- **An expired or removed sign-in:** state "Needs sign-in", action "Sign in again". Any other broken
  connection: "Needs attention" with "Try again" or the fix it needs. A dropped live connection
  retries, so "Try again".
- **Field validation** says what is needed: "Enter an email address", "Use 40 characters or fewer".
- No "Something went wrong", "An error occurred", "Error:", status codes or stack words.

## Confirm and success

- "Delete Q3 plan?" · "It moves to Trash and deletes in {n} days." · Cancel, Delete.
- Say "can't be undone" only when that is true.
- Success is object first: "Invite sent to priya@acme.com". Undo stays for 10 seconds.

## Threads and agents

- **Working line:** a live step ("Updating Q-212"), a timer only after 5 s ("12s", then "1m 04s"), then
  "Read 2 records, updated 1 quote, drafted 1 email · 14s".
- **Questions:** each has Skip and Next; the last button is Send for one, Send all for several;
  "Something else" for a free answer.
- **Drafts:** Send · Always send from Outlook · Don't send, all in the open. Send approves exactly what is shown.
- **What only a person decides:** the change as the title ("Make Priya an Admin?"), Allow · Don't allow;
  settled as "Made Priya an Admin at 09:12" or "You didn't allow it".
- **Agents leaving:** Retire, Bring back, Retired. Spaces and projects keep Archived.

## Settings rows

Title: the thing ("Weekly summary"). Description: "A Monday email with what your agents did last week."
