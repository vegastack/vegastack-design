---
"@vegastack/ui": minor
---

🗑 `shortcut-keys` is its own item: Command, ContextMenu, DropdownMenu and ShortcutOverlay depend on it, so an app that binds its own keys never installs `shortcuts.tsx`. AskCard, ChatUserBubble, DigestGroup, ToolPermissionList and RequestStatusChip have no user left; they ship one more release and retire in R2.
