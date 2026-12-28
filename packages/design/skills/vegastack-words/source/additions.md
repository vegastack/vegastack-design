# Additions to copy.md

What decisions made after copy.md add to its glossary, and the Never list the web app's guard
mirrors. Each row cites its source. gen-glossary merges these rows into the copy.md section of the
same name (a new name becomes a new section). Edit here, never in references/glossary.md.

## Never list

Words the product never shows, mirrored by the web app's copy guard (`scripts/ui-copy-never.json`,
rule `copy` of `pnpm check:ui-rules`). Context says where a word is banned: outside it the word may
be right. This skill, its evals and its negative examples quote these words on purpose.

| Never                                    | Use                                                            | Context                                                                              |
| ---------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Needs input                              | Needs you                                                      | Everywhere (MANDATE, copy.md)                                                        |
| Added from outside                       | Also on this project                                           | Everywhere (P1)                                                                      |
| New chat                                 | New thread                                                     | Everywhere (copy.md conflict 11, decision 45)                                        |
| Queued                                   | Answering next                                                 | A message sent while an agent works (call 7); upload and job states keep their words |
| Retry                                    | Try again                                                      | A button or action label (call 6, conflict 9, P34)                                   |
| Reconnect                                | Sign in again when a sign-in failed; Try again when it retries | A button or action label (call 6, conflict 16)                                       |
| Something went wrong                     | Couldn't {verb} {object} + the reason                          | Everywhere (copy.md conflict 15)                                                     |
| Create task, Create variant              | New task, New variant                                          | Starting an empty one; text selected in a page becomes a task with **Create task**   |
| New attribute                            | New spec                                                       | Everywhere                                                                           |
| Product Master                           | Products                                                       | Everywhere                                                                           |
| Add Contributor, Add Contributors        | Add contributor                                                | Everywhere (sentence case)                                                           |
| No Contributors                          | No contributors yet                                            | Everywhere (sentence case)                                                           |
| "we" voice (We're, we'll, we couldn't …) | You-voice: say what happened or what you can do                | Everywhere                                                                           |

## Glossary additions

### Status and asks (all modules)

| Use this                                                                              | Never these                                  | Where                                                           |
| ------------------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| **Try again** (a retry: a run, a load, an upload, a transcription, a live connection) | Retry, Reconnect now, Try the original again | Every fix button (call 6, conflicts 9 and 15, P34)              |
| **Sign in again** (only when a sign-in failed or access was removed)                  | Reconnect, Re-authenticate, Log in again     | Connections, agent fixes, Inbox Fix cards (call 6, conflict 16) |

### Places and modules

| Use this                                                                                                                                                   | Never these                              | Where                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------- |
| **Also on this project** (people on a project who aren't in its space); each person's meta line is their own team, the space they share ("Anu · Purchase") | added from outside, From {space}, Guests | Project people (P1, decisions 86, 93)                                              |
| **Place** (one chip: a space, or a project inside a space)                                                                                                 | separate Space and Project pickers       | New task, every item (decision 83)                                                 |
| **Updates** (a project's tab: the weekly update with its health, the discussion under it)                                                                  | Comments (as a project tab)              | Projects (decision 92)                                                             |
| **Archive** (verb) · **Restore** (the way back) · **Archived** (status)                                                                                    | Retire, Bring back, Retired, Unarchive   | Agents, spaces, projects (decision 46; agents since the operator's Q7, 24-12-2026) |
| **Icons** (a product's icons, certifications and marks such as "Make in India" included)                                                                   | Certifications, Badges (for this step)   | Products, Settings, docs (P16)                                                     |

### Threads and agents

| Use this                                                     | Never these                      | Where                                         |
| ------------------------------------------------------------ | -------------------------------- | --------------------------------------------- |
| **Don't allow** · "Not allowed by {name}"                    | Deny, Decline, "Declined by …"   | Permission answers (24-12-2026)               |
| **helpers**                                                  | subagents, children, delegates   | Threads (24-12-2026)                          |
| No **Mute** on threads: what needs you still reaches For you | Mute, Mute thread                | Thread ⋯, row menu, phone swipe (decision 82) |
| **New temporary thread** (agent ⋯)                           | a temporary toggle in the header | Agent page (decision 19, P39)                 |

### Sales

| Use this                                                            | Never these                               | Where                                         |
| ------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------- |
| **Sales** (the module)                                              | CRM                                       | Nav, settings (carried from the earlier list) |
| **Company** · **Contact** (the records)                             | Customer, Account, Person (as the record) | Sales (carried)                               |
| **Lead** · **Qualify** · **Disqualify** · **Reopen**                | Prospect                                  | Leads (carried)                               |
| **Deal** · **Stage** · **Won** · **Lost** · **Expected close date** | Opportunity, Pipeline stage               | Deals (carried)                               |
| **Activity** · **Log activity**                                     | Touchpoint, Interaction, Engagement       | Sales records (carried, decision 41)          |
| **Start project** (from a won deal; asks only which space)          | Convert to project                        | Deals (decision 90)                           |
| **Research** · **Refresh**                                          | Enrich, Look up                           | Companies (carried)                           |

### Settings

| Use this                                                                      | Never these                       | Where                    |
| ----------------------------------------------------------------------------- | --------------------------------- | ------------------------ |
| **Fields** · **Statuses** · **Lists** · **Templates** · **Specs** · **Icons** | Picklists, Attributes, Properties | Settings (carried, P16)  |
| **Types** (on companies and contacts)                                         | Categories, Tags (for types)      | Sales settings (carried) |
| **Forwarding address**                                                        | BCC address                       | Capture (carried)        |
| **Blocklist**                                                                 | Exclusion list                    | Capture (carried)        |

### Work and records

| Use this                                         | Never these                                    | Where                                                               |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------- |
| **New task** · **New variant** · **New spec**    | Create task, Create variant, New attribute     | Everywhere (carried); Create task stays for text selected in a page |
| **Products**                                     | Product Master                                 | Everywhere (carried)                                                |
| **Contributor** · "Add contributor"              | delegate (for work on a task), Add Contributor | Tasks (carried)                                                     |
| **Send reminder**                                | nudge                                          | Tasks (carried)                                                     |
| **Save to Library**                              | Save as page                                   | Threads (carried)                                                   |
| **Suggested** (an AI guess not yet kept)         | AI-generated, Auto, Magic, a vendor name       | Forms, records (carried)                                            |
| **People at {record}** · **Deals with {record}** | Team, People (as a bare section title)         | Records (carried)                                                   |
