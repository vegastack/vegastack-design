---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Data grid**: a host group takes `totals`, each under its column on the group's line (after the name where no column is frozen), and `onAddRow` for its own New row.
- **Scope tabs**: `onReorder` moves a tab by dragging it, or with Alt, Shift and an arrow key; `canReorder` keeps some in place, and no tab moves past those.
- **Data grid** `page`: a group's chevron and New row stand under the checkboxes, their words on the names' line; `countText` shows a group's full count.
- **Activity feed** `ActivityEvent` `action`: one quiet action on an event, after its time; `ActivityEventGroup` `action` is the one for a line of several changes.
