---
"@vegastack/ui": patch
"@vegastack/design-tokens": minor
---

🐛 Every inline mention leads with one glyph box, centred on its label's cap height.

- **`inline-glyph`** (new utility): one square for every kind of glyph beside a label in running
  text — 14px at 12–13px text, 16px at 14–15px, 18px at 16px — centred on the label's cap height,
  4px to the label. Avatars, agent faces, tiles and site icons fill 87.5% of it, outline icons and
  status rings all of it, stage and presence dots 37.5%, centred. Avatar initials are half the box
  at weight 600. `inline-glyph-key` sets a record's key in mono at 0.88em, muted.
- **InlineChip** (and every chip built on it: `LinkChip`, `ResourcePill`, mentions in `MarkdownView`,
  `TextEdit` and `Comments`): avatars, agent faces, tiles and favicons no longer sit low, an agent's
  face no longer draws at 20px whatever the text, and a tile is never larger than an outline icon.
  Measured live at 12, 13, 14 and 16px, light and dark, in wrapped text, table cells and on their
  own: every glyph centre is within 0.01px of its label's cap-height centre.
- **InlineChip** `recordKey`: a record's key before its title (`#889 Measure lobby ceiling`).
- Docs: the Inline Chip page shows every kind side by side at each text size, and the phone rule.
- **`glyph-box`** splits from `inline-glyph`: the box and its fill rule alone, for chips that lay
  out as a flex row. **ChatChip**, **ComposerChip**, **FileChip**, **RecordChip**, **StatusChip**
  (and `RequestStatusChip`), **ToolCallChip** and **SourceMark** lead with it, so a FileChip's photo
  thumbnail (was 20px) and a RecordChip's face (was 20px) are no larger than an icon beside them,
  and ToolCallChip's icon steps with its text. SourceMark sits on the cap height of its text.
- **Comments**: the author's avatar stays level with the name when the badge and time wrap under it.
- **Badge** (ICO-10, operator "match the icon box"): a badge's icon, stage dot or avatar takes the
  glyph box (`glyph-lead`): an icon is 14px at the badge's 12px text (was a fixed 12px), a stage
  dot 37.5% of the box centred in its width, an avatar 87.5%.
- **StrengthBars** — breaking rename: the band `"Moderate"` is now `"Medium"` (`StrengthBand`,
  `strengthLevelFromBand`, the words), matching the app's `connectionBand`. No alias: pass `"Medium"`.
- **FormDialog** `finalFocus`: where focus goes when it closes (Base UI's `finalFocus`, forwarded
  through `ResponsiveDialogContent`), for a dialog opened without a trigger.
