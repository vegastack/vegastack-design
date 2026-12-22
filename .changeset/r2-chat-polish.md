---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

**One row under every reply:** in `ReplyRow` every action is 28px with a 16px glyph, 4px apart, the first glyph is flush with the text, and `time` stands on the same line. `align="end"` is the row under your own bubble. An older reply's row now keeps its place in the flow instead of hanging below the message, so a list that clips its items no longer cuts it.

- **Your app:** remove any inset or wrapper you put round `ReplyRow` and pass it the time. Give a clipping item `-mx-1.5 px-1.5`, and an older reply's item `-mb-8.5` with the row last in it, so the row sits inside the 40px gap between turns.

**A quote reads as one:** `ComposerQuote` shows what the message quotes inside the card, above the text, behind a rule: three lines, the last fading, with a ✕ that puts the caret back in the text.

- **Your app:** replace `QuotedReplyChip` in `ComposerAttachments` with `<ComposerQuote author text onRemove />` as a direct part of `Composer`. The chip still works and is deprecated.

`ComposerMeta` takes `note`, a line at its start in line with the card's text, with the model at its end; `agent={null}` leaves the agent out. Both wrap when they can't fit.

The composer's text glides between the resting capsule and the open card on the same motion as the height, and the buttons hold the card's foot, where the text used to jump and Send used to vanish for a moment.

**The jump button is glass:** `ThreadJumpToLatest` and `MessageScrollerButton` read over any message in both themes, "↓ 3 new" with a `count` and the arrow alone without one. The button's default variant is `ghost`; one you pass with a fill of its own replaces the glass.

**Submenus in the `@` menu:** `TextEdit`'s `mentions.submenus` opens kinds from one row each before anything is typed ("Agents ›", "People ›"); typing is still one flat list. Escape goes back one level at a time. `SuggestionMenu` rows take `options`, with `activeSubIndex` and `suggestionMenuControls` for your own editor.

🔧 The @ button closes the menu it opened and never types a second "@".
