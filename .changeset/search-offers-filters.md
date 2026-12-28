---
"@vegastack/ui": minor
---

🔧 Search and filters

- `ListToolbar` `search.suggestion`: with several offers none is highlighted by itself, so Enter always searches; ↓ or a press picks one. An offer whose `isQuestion` says so is highlighted as before.
- `FilterValueList` `search`: values from the server, for the words typed, page by page.
- `DateValueEditor`: "Next N days" (`{ relative: "next_days", days }`).
- `DialogContent` `size="choice"`: 420px, for one question answered by a few two-line rows; an `ItemDescription` in it is 13px on 18px.
- `useContainerWidth`: over a server's page the first width no longer discards a part that is still hydrating (a board's cards turned into loading lanes and back).
