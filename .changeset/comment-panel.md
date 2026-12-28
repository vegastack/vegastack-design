---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🔧 **A page's comments can stand beside its text.** New looks for it; what you already use stays as it is.

- `CommentThread variant="panel"` fills a card of its own: every comment in one column with a 26px face and no lines, and a grey pill that says "Reply", with an @ button when the thread has `composer.mentions`. With a height limit only the comments scroll, so the reply box is always in sight, and so is a reply just posted.
- `CommentPopover variant="panel"` is 364px wide with 20px corners and a wide, soft shadow. With `side="inline-end"` it stands beside the words and moves up only as far as the window needs. `CommentPopoverHeader` is its head, and `sideOffset` the space to the text.
- `CommentComposer variant="quiet"` is a grey 40px pill at rest.
- `PopoverContent size="panel"` (392px), `PopoverTitle size="lg"` and `ScopeTabs variant="pill"` make the list of comments; `surface-chrome chrome-clear` is the glass of the button that opens it.

Commented words now lie on amber, the new `comment-mark` token, in light and dark. Those of the open thread (`activeAnnotationId`) are clearly stronger than the others and always in the page's ink.
