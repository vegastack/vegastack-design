---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🧩 Drawer is the one overlay for forms and record editing (OVL-33): from the side on desktop, from the bottom on a phone and a narrow window. `dirty` asks "Discard changes?" before Escape, a press outside, a swipe, the × or a `DrawerClose` loses unsaved changes, and `discard` changes the words; closing it yourself after a save never asks. New: `size="xl"` (64rem), `DrawerAction`, `DrawerSection` with its label and description, and `DrawerBody gap` (the body is now a column 16px apart). Any bottom drawer on a phone has the grab handle and the stacked footer, and sits above the keyboard with the field being typed in in view. `FormDialog` now opens in the Drawer by default and takes `dirty`; `layout="dialog"` keeps it centred. `Sheet` is deprecated and is Drawer underneath: a side sheet on a phone is now a bottom drawer, no longer a full screen, `default` is 24rem wide and `lg` 40rem, and `showOverlay` is ignored. Move over with `npx vegastack-design rename --map r2` (now the default map), which also moves `side` to the root as `swipeDirection` and lists what it can't read. The phone twin is `AppFormDrawer`.
