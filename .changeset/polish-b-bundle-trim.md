---
"@vegastack/ui": patch
---

⚡ **Menus and comments ship less code.** `shortcuts` gains a light half, `shortcut-keys.tsx` (`ShortcutKeys`, `shortcutTokens`, `useShortcutList`, `toShortcutGroups`), which `DropdownMenu`, `ContextMenu`, `Command` and `ShortcutOverlay` now import, so a page that draws a menu hint no longer ships the shortcut registry (`ShortcutProvider`, `ShortcutLayer`, `useShortcut`). `chat-composer` gains `composer-surface.ts` (`composerSurfaceVariants`), so `CommentComposer` no longer ships `ChatComposer`. Both old import paths still export everything; nothing changes on screen.
