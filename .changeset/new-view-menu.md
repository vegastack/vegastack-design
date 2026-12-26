---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Scope tabs** `createKinds`: the + menu stands under `labels.create`; a kind takes a `description` and stands `apart` after a divider.
- **Board** `formatCount` and **Data list** `formatSectionCount`: a lane's or a section's count in the host's own form ("1,204" in place of "99+").
- **Sortable list** and **Board**: leaving move mode from the keyboard no longer sets state while rendering.
