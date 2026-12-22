---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🐛 **Text you type is never lost.** A reply being written stays through a newer update, a refetch and the Changes filter (`UpdateStream`, `CommentStream`, `CommentList`). `TextEdit` commits what you typed before its editor came in, even when you have already moved on. `ChangeReview` sends a value typed during a hold when the hold ends, and sends text that isn't a number too, so the review never shows a value your app doesn't have. `MilestoneList` `onRename` can return a promise: a refused name stays in its field.

**A form in a drawer closes only when you mean it.** A form that never says `dirty` closes on a swipe only from its handle or header, a row dragged with a finger no longer drags the drawer, and Android's Back on "Discard changes?" keeps the form. The question loads with the first change, so a page whose drawers never ask is 11 KB (gzip) lighter. `ResponsiveDialog` takes `dirty` and `discard` for its phone form, and the drawer `FormDialog` honours every root prop it takes.

`Shell` no longer fades the page when `routeKey` goes from `undefined` to its first value. `ChangeReview` stays on the tab you answered in. `SideChat` closes on the second Escape from its composer. `Board` names its `leading` lane in a phone's lane strip. `UpdateStream` says when earlier updates don't load, and a failed agent shows while replies are folded. A `SettingsRow` link keeps its `href`, `Dropzone` reads `error={false}` as no error, and a brand mark that failed to load loads again later.

`surface-mesh` and the wash on commented words are fainter, so muted text and links on them read at 4.5:1. `Card pattern="mesh"` wears the same.

**Parts hold their shape on a phone.** In a narrow list a milestone's or member's facts move under the name, an inline `SettingsRow` puts its field under the label, a small `MediaCard`'s title takes two lines with its menu on the image, and `DayToggleGroup` keeps seven days on one line. Long names and addresses wrap or show whole in a tooltip.

Server-rendered dates no longer cause a hydration error when the server is in another time zone or the day has changed (`RelativeTime`, `DateTime`, `DueLabel`, `BoardCard`). The new `useDueLabel` hook gives the same words and tone to a due chip of your own.

`HeroSurface` reads pale blue, as designed, and its conic variant is softer. Sketch illustrations draw unbroken lines on a 1x screen, single-colour brand icons follow the text colour in dark mode, `HealthPicker` keeps each status colour when chosen, and both meters share one set of colours. A focused scroll area shows a line at its edge.
