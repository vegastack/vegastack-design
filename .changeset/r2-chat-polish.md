---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🔧 **One row under every reply:** in `ReplyRow` every action is 28px with a 16px glyph, 4px apart, the first glyph is flush with the text, and `time` stands on the same line. `align="end"` is the row under your own bubble. An older reply's row now keeps its place in the flow instead of hanging below the message, so a list that clips its items no longer cuts it.

- **Your app:** remove any inset or wrapper you put round `ReplyRow` and pass it the time. Give a clipping item `-mx-1.5 px-1.5`, and an older reply's item `-mb-8.5` with the row last in it, so the row sits inside the 40px gap between turns.

**A quote reads as one:** `ComposerQuote` shows what the message quotes inside the card, above the text, behind a rule: three lines, the last fading, with a ✕ that puts the caret back in the text.

- **Your app:** replace `QuotedReplyChip` in `ComposerAttachments` with `<ComposerQuote author text onRemove />` as a direct part of `Composer`. The chip still works and is deprecated.

`ComposerMeta` takes `note`, a line at its start in line with the card's text, with the model at its end; `agent={null}` leaves the agent out. On a narrow card the note keeps its words and the model's name shortens first, on one line.

The composer's text glides between the resting capsule and the open card on the same motion as the height, and the buttons hold the card's foot, where the text used to jump and Send used to vanish for a moment.

**Speaking keeps the composer's shape:** while `ComposerMic` listens, + becomes ✕, a line of dots and bars moves with the voice, the mic becomes a stop square and Send stays bright; with words it is the open card. ✕ takes back what was said and keeps what was typed, stop keeps the words, and Send stops the mic, waits for the last words and sends once. The red pulsing button is gone.

- **Your app:** pass `onCancel` to `ComposerMic` and let go of the microphone there; without it ✕ calls `onToggle`. As a dictation ends, call `clearInterim({ finished: !error })` on the composer's handle, just before `state` goes `idle`: Send calls `onToggle` and then sends only on `finished: true`, since a message that ended any other way may be cut off (its text stays in the box). Your own submit must no longer stop the mic or collect its words. `TextEdit`'s handle gains `beginDictation` and `discardDictation`; `Composer` calls them for you.

**The composer floats on a phone:** under 640px, and in a panel under 24rem, the chat composer is glass over its conversation, which fades out behind it. `ComposerDock` stands it at the scroller's foot at every width, keeps a reader at the end there while it grows, and carries the ↓ button 8px above it.

- **Your app:** put `<ThreadJumpToLatest count />` and `<Composer>` in `<ComposerDock className="px-2 pb-2">`, inside `MessageScrollerViewport` straight after `MessageScrollerContent`, and drop your own sticky wrapper. Its padding is the gap round the card. The content leaves 24px above it by itself, whatever `p-*`, `py-*` or `pb-*` it has.

**The jump button is glass:** `ThreadJumpToLatest` and `MessageScrollerButton` read over any message in both themes, "↓ 3 new" with a `count` and the arrow alone without one. The button's default variant is `ghost`; one you pass with a solid fill (`default`, `secondary`) replaces the glass and keeps its own ink.

**Submenus in the `@` menu:** `TextEdit`'s `mentions.submenus` opens kinds from one row each before anything is typed ("Agents ›", "People ›"); typing is still one flat list. Escape goes back one level at a time. `SuggestionMenu` rows take `options`, with `activeSubIndex` and `suggestionMenuControls` for your own editor.

The @ button closes the menu it opened and never types a second "@".

Send with nothing to send is a quiet fill with no outline.

**On a phone the web composer is the phone app's:** in a window under 640px the card stands alone, its circles filled, and `ComposerMeta`'s `model` is a pill beside + while the card is open. From 640px the note and the model stay on the line under the card.

- **Your app:** pass the model menu once, as `ComposerMeta`'s `model`, with `ComposerActionsStart` in the card and `agent={null}`. The note is not drawn on a phone: put it under the last reply there, with `sm:hidden`.

`ReplyRow` takes `usage` ("1 min · 2.4M tokens"), after the time on the action row; where it has no room it is in ⋯, which always says it.

- **Your app:** pass `usage` to the last reply's row and drop your own line under the thread.

`FeedbackChoices` is 28px with a 16px glyph, and `pressed` keeps it on. `useStickToBottom` returns `scrollElement`, what scrolls: the attached viewport or, with `scroller: "page"`, the page's own scroller.
