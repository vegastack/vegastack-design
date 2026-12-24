---
"@vegastack/ui": minor
---

🗑 **More old parts nothing uses are gone.** Neither the web app nor the desktop app uses any of them.

- `MiniCalendar`, `MiniThread` and `MiniRoute` (in `preview-card`): draw a card's preview with `MiniList`, `MiniChart`, `MiniDoc` or `MiniStages`.
- `EmptyHero`: use `<Empty tier="hero" art="sketch-tasks" title=… description=… action=… />`. `starters` and `drawIn` have no replacement.
- `TabsList overflow="menu"`: use `ScopeTabs`, which folds into a menu by itself. `scroll` (the default) and `visible` stay.
