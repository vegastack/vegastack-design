---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🔧 `FormDialog` takes `error`: why a save failed, one line above the buttons, in view however far the form is scrolled. Its submit button spins in place while `pending`, and a form opened from inside another form submits only itself.

**Email kit:** a white card with the app's type and spacing, long names and addresses that break instead of widening the mail, and `art`, one drawing above the heading.

A focused `InputGroup` draws one shadow. The field inside it used to draw a second one across the group's border.

A drawer with unsaved changes can still be closed with no connection: if its question can't load, the browser asks instead. `ChangeReview` sends text that isn't a number once, not after every check. On a phone, a cut title in an `ActivityItem` that opens is no longer a button inside the row's button.

A stat card names its basis ("Written by the agent") only when it differs from the chart's, which stands by the title. In a chart's table, long words wrap, so the numbers beside them stay in view on a phone.

**The clip timeline holds still:** ⌘ or Ctrl scroll zooms around the pointer wherever the playhead is, a dragged edge stays within the recording and never lands on the other one, Escape ends a drag that is scrolling, and a key steps the range that shows, also after the page has set another.

`OneTimeCodeInput` calls `onComplete` for a corrected code pasted or autofilled over a full one, once each time it is filled in. A pasted whole code replaces what was there. `MediaDock`'s "Try again" loads a lazy source again when its URL is the same. `login-01` submits with `method="post"`, so a password never lands in the address before the page is ready.

`TabsList variant="line"` (and `RouteTabs`) stands its tabs at the start, as wide as their words, over the full-width line: drop your own `flex-none`. A pressed patterned `Card` keeps the hover fill, so its muted words stay readable, and `HeroBandSkeleton` is as tall as the band when its title wraps. The design audit no longer reports `section-header`, which the registry ships.

A drawer with no footer leaves room under its last field.
