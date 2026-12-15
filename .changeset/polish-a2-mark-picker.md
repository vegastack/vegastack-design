---
"@vegastack/ui": minor
---

🗑 **`IconPicker` becomes `IdentityMarkPicker`, icons only** (L33, operator 15-12-2026: "Map to icons"). The one identity picker now picks an icon and a hue, never an emoji: a `kind` prop (space, project, team) sets the default mark, `name` labels a live preview of the resulting `IdentityMark` at 40, 24 and 16px, and a stored emoji shows as its mapped icon. Removed, with no aliases: the `icon-picker` registry item and its `IconPicker`/`IconPickerProps` exports (install `identity-mark-picker`), the `IconPickerMode` type, the `modes` prop and the Emoji tab, and emoji values from `onValueChange` (it emits `{ kind: "icon", name }` only); the colour group is named "Colour". `PickerPanel` gains type-ahead: a printable key in the grid types into the search. `EmojiPicker` stays for emoji as content (reactions, text).
