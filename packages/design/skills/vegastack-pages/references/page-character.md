# Page character

One thing to remember each main page by, from one family, while the working area stays quiet. A
page's ground is `PageHeader` with `ground`, `tone` and one `art`. The table is a suggestion; the page
decides, as long as sidebar neighbours differ.

| Page                                    | Ground and header                                                                        | Drawing                                                           |
| --------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Home                                    | quiet header; the check-in card is the moment (`HeroSurface variant="aurora"`, moving)   | `checkin-*` in the card                                           |
| Inbox                                   | quiet header                                                                             | `sketch-inbox` empty, `sketch-done` cleared                       |
| Tasks                                   | quiet header                                                                             | `sketch-tasks` empty, `sketch-done` all done                      |
| Recordings                              | `ground="daylight" tone="pink"`                                                          | `sketch-recordings`                                               |
| Library                                 | `HeroBand` with `HeroBandInput` (lilac Aurora)                                           | built in                                                          |
| Spaces                                  | `ground="mesh" tone="green"`                                                             | `sketch-spaces`                                                   |
| Projects                                | `ground="dots" tone="blue"`                                                              | `sketch-projects`                                                 |
| Agents                                  | `ground="daylight" tone="purple"`                                                        | `sketch-agent`                                                    |
| Products                                | `ground="grain-soft"`                                                                    | `sketch-products`                                                 |
| Sales overview                          | `ground="dots" tone="orange"`                                                            | `sketch-sales`                                                    |
| Deals, companies, contacts, leads       | quiet header                                                                             | `sketch-sales` empty                                              |
| A record, Settings, Trash               | quiet header; a space or project may carry its `Cover`                                   | none                                                              |
| An agent's first run, voice             | `HeroSurface variant="conic"`, moving                                                    | the agent's face                                                  |
| Sign in, password, second step, connect | `SignedOutFrame`: one serif line with a passing light and a hairline; the plain ground   | none                                                              |
| Page missing, no access, error, offline | none                                                                                     | `sketch-lost`, `sketch-closed`, `sketch-broken`, `sketch-offline` |
| Invite email, morning brief email       | none                                                                                     | `sketch-invite`, `sketch-morning`                                 |

- One moment per page: a ground, a moving hero, or a row of `Cover`s that leads.
- A table, a board, the Inbox, a record and Settings take no ground.
- The line under the title is a fact ("Seven are running. Two are due this week."), not a description
  of the page.
