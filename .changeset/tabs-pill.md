---
"@vegastack/ui": minor
---

🔧 One tab look everywhere: the current tab on a soft pill that hugs its words

- `TabsList` (default) and `ScopeTabs`: no track, underline or border. The current tab sits on a soft neutral pill (`rounded-capsule`, `foreground` at 7%, 10% in dark) that hugs its words and glides to the tab picked (none under reduced motion); the other tabs are plain muted words. A count sits inside the same pill in quieter ink. No tab is given a fixed or minimum width for a number: each is as wide as what it holds. Tabs are `flex-none` (upstream's `flex-1` stretched them across a `w-full` list). The current tab is medium weight and keeps the width it has in the regular weight, so picking a tab never nudges the others.
- `TabsLabel` (new export): a tab's words, as wide in either weight; an empty `aria-hidden` twin in medium holds the width, so the name is read once. `TabsTrigger` wraps a plain string label in it.
- `ScopeTabs`: `variant` is gone (`capsule`, `pill`, `track` and `line` all draw the one look); drop the prop. The folded row's trigger is the current tab's own pill with ▾. A `count` shows only above zero: `0` shows none, as `null` does.
- `TabsList variant="line"` stays as upstream's underline, for parity; no VegaStack tab bar uses it.
- `Inbox`'s filters, `ChangeReview`'s tabs (the count after the name, quieter, no `·`) and `FileViewer`'s sheet tabs take the one look. A binary setting choice (Light · Dark) is not a tab bar and keeps `ToggleGroup`.
