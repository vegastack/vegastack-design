---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": patch
---

🧩 Settings and system parts (R2 slice 2, DS-3.7 and DS-3.8). **SettingsRow** opens something with `href` or `render`: the whole row is the one link or button, with a hover fill 6px inside the card, `meta` before a chevron (`affordance` for a pick-list or an action) and `lead` for an icon, logo or avatar. `tone="destructive"` writes a red row, `layout="inline"` a muted 120px label with its value beside it. Rows and `SettingsMatrix` part by inset dividers that start at the text. `SettingsSection` takes a `footnote`, and `SettingsCardSkeleton` is the card while it loads. New: **SettingsCapsule**, **SettingsAccountCard**, **MeterRow**, **ChoiceCarousel** with `ThemePreview`, **DayToggleGroup** (ISO days, 1 to 7), **ConnectNotice**, **Marquee** and the block **download-01**, which replaces `get-app-01` (kept until `/download` moves). `TruncatedText position="middle"` keeps both ends of an address. **Illustration** gains `sketch-people`, `sketch-disconnected`, `sketch-expired` and `sketch-cancelled`, and `draw`, which lets a drawing draw itself on once.
