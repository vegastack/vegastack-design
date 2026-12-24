---
"@vegastack/ui": minor
---

🔧 A card's main button is its last, at the right edge, on screen and by keyboard: `RequestCard` and `ThreadRequestCard` (whatever order you pass the answers in), `DraftBlock`, `SetupCard`, `PlanCard`, `DeckPreview` and `ReviewBlock`, whose `footer` now stands before the buttons. In a narrow `QuestionCard` Skip and Next share the width, as a request's answers do.

`ReplyRow`'s actions are 24px squares with a 14px glyph and no gap; by touch each is 44px high and no wider than its square. ⚠ The row is 30px in all: an older reply's item gives back `-mb-7.5 pointer-coarse:-mb-10`, not `-mb-8.5`.

On a phone, `ShellTopBar`'s wash comes only once the page has scrolled under it, and eases to nothing with no edge. A page at rest shows its first line whole.
