---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🔧 **A page loads only the drawing it shows.** `Illustration`, and with it `Empty` and `PageHeader art`, used to bring all 33 drawings into every page that named one. Each is now a file of its own, loaded the first time it is drawn: in the HTML when the server renders it, and with its space kept until it arrives in the browser, so nothing moves. `illustrationArt(name)` now returns a promise of the drawing.

`Empty`'s description balances its lines; the base style of a paragraph was winning.

A `Drawer` opened from another dims the one behind it, as a dialog does. A side drawer or a dialog opens on its first field also when a control before it is switched off: focus used to fall back to the page.

The `status-pages-01` block matches the app's status pages: a lost page, a closed door and a torn page, drawn on once, "Couldn’t load this page", and `report` for a way to report the error.
