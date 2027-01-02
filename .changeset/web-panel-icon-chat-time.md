---
"@vegastack/ui": patch
---

🐛 Record Layout, Message parts, Comments: the web's side-panel icon is back, and messages say how long ago

- `RecordPanelToggle` shows the panel-right icon again. Panel-top-open is the phone app's icon, for its details sheet; the phone app is unchanged.
- `MessageTime`, a comment's time, "Last reply" and "Resolved by" read "3h ago" again, as their pages say. They had taken the list form ("3h", "Mon", "15 Dec") when `RelativeTime`'s default changed.
- So do the agent edit banner, the agent panel's one-line run, a contact's connections and who viewed a shared link. Lists, cards and table columns keep the list form.
