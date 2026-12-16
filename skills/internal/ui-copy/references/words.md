# Canonical words and the Never list

Sources (web app): `scripts/ui-copy-never.json` (the guard's Never list), and the canonical-name files
`.vegastack/plans/catch-up/plan/01-canonical.md`, `.vegastack/plans/work-structure/plan/01-canonical.md`
(wins over catch-up where they differ) and `.vegastack/plans/agents-platform/phases/01-canonical.md`.
Those files are the authority for names; this page is the working subset. When they add a word, add
it here; when a word here is wrong against them, they win and this page is fixed.

## The Never list (enforced by the app's `check:ui-rules`, rule `copy`)

| Never                                    | Use                                             |
| ---------------------------------------- | ----------------------------------------------- |
| Retry                                    | Try again                                       |
| Something went wrong                     | Couldn't {verb} {object} + the reason           |
| New thread                               | New chat                                        |
| Create task                              | New task                                        |
| Create variant                           | New variant                                     |
| New attribute                            | New spec                                        |
| Product Master                           | Products                                        |
| Add Contributor, Add Contributors        | Add contributor (sentence case)                 |
| No Contributors                          | No contributors yet (sentence case)             |
| "we" voice (We're, we'll, we couldn't …) | You-voice: say what happened or what you can do |

## Chat, not thread (polish decision, 15-12-2026)

The UI says **chat** everywhere: "New chat", "Add to main chat", "Open chat", "Chats". "Thread" stays
an internal name (tables, code, routes). This overrides the catch-up file's older "Thread" row.
"Session", "attempt" and "run" (for a conversation) are never shown; "Runs" survives only as a count
in an agent's Activity ("Runs this month").

## Inbox

| Use                                                                           | Never                                         |
| ----------------------------------------------------------------------------- | --------------------------------------------- |
| Kinds: Approve · Answer · Confirm · Reminder · Fix · Assigned · Mention · FYI | category names (assigned, mentions, updates…) |
| Approve: someone or an agent asks for your go-ahead on an action              | Allow (that is a permission prompt's verb)    |
| Confirm · Dismiss: a proposed change (suggested tasks, field values)          | Approve, Reject, Skip, Discard                |
| Allow once · Always allow · Decline: an agent's permission prompt             | Don't allow, Reject                           |
| Respond (the row's one-tap answer)                                            | More, Other answers                           |

## Agents

| Use                                                 | Never                                                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Assistant (the person's own), agents                | Chief of staff, bot, AI helper                                                                                |
| Agents (every screen)                               | eve, engine, Debug                                                                                            |
| The agent's name, or "Your Assistant", as the actor | A model or vendor name as the actor or in errors (allowed only in the model picker, usage and model settings) |
| Maintainer, Can use                                 | Can edit (on an agent)                                                                                        |
| Queued · Working · Needs you · Done                 | any other agent state label                                                                                   |
| Allow once · Always allow · Decline                 | Don't allow, Reject (for a permission)                                                                        |
| Agent permissions; Allowed, Blocked; Always ask     | Never allow this, Revoke, the every-time list                                                                 |
| Files (an agent's tab), Analytics                   | Library (for that tab), Insights                                                                              |
| Reflections; This week's reflections                | Learn automatically, Learned this week                                                                        |

## Records and AI touches (Amendment 5)

| Use                                          | Never                                    |
| -------------------------------------------- | ---------------------------------------- |
| People at {record}; Deals with {record}      | Team, People (as a bare section title)   |
| Suggested (an AI guess not yet kept)         | AI-generated, Auto, Magic, a vendor name |
| Nothing scheduled · Plan a follow-up (shape) | A heading over "No {things}"             |

## Work

| Use                                   | Never                                      |
| ------------------------------------- | ------------------------------------------ |
| Project (a job with an end)           | Initiative                                 |
| Contributor; "added as a contributor" | delegate, hand off (for work on a task)    |
| Automation                            | routine, trigger, watch                    |
| Overdue; Blocked                      | late, delayed                              |
| Send reminder                         | nudge, follow up                           |
| Snooze, Unsnooze                      | Later                                      |
| For you · Updates · Done (Inbox tabs) | Needs you (as a tab), Activity (Inbox tab) |
| Check-in                              | Wrap up, Daily update, Your day            |
| Group (a list of people)              | Team                                       |
| Everyone (the team and its space)     | General                                    |
| My reports                            | My team                                    |
| Lead (a project's lead person)        | Owner (on a project)                       |
| Tag, Untag (an item with a project)   | Link to initiative, Contributes to         |
| Save to Library                       | Save as page                               |

## Sales

| Use                                             | Never                                       |
| ----------------------------------------------- | ------------------------------------------- |
| Sales (the module)                              | CRM                                         |
| Company                                         | Customer (as the record), Account           |
| Contact                                         | Person (as the record), People              |
| Lead · Qualify · Disqualify · Reopen            | Enquiry, Prospect                           |
| Deal · Stage · Won · Lost · Expected close date | Opportunity, Pipeline stage, Project (sale) |
| Activity · Log activity                         | Touchpoint, Interaction (tab), Engagement   |
| Connections · Strongest connection              | Relationship owners                         |
| Research · Refresh · Source                     | Enrich, Look up, Provenance, Citation       |
| Confirm · Dismiss (a proposed change)           | Skip, Discard, Reject, Approve              |
| Start project (from a deal)                     | Convert to project                          |

## Settings and data

| Use                                                   | Never                             |
| ----------------------------------------------------- | --------------------------------- |
| Fields · Statuses · Lists · Templates · Specs · Icons | Picklists, Attributes, Properties |
| Types (on companies and contacts)                     | Categories, Tags (for types)      |
| Capture (email and calendar)                          | Sync (as a noun), Metadata only   |
| Forwarding address                                    | BCC address, Dropbox              |
| Blocklist                                             | Exclusion list                    |
| Quiet hours                                           | Working hours, Away hours         |
| Speech, Research (usage lines)                        | Dictation minutes, Enrichment     |
| Library (a record's files tab)                        | Files (as a record tab)           |
