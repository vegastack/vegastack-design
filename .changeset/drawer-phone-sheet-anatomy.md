---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": patch
---

🧩 Drawer: a phone sheet's ×, ‹ and actions on one circle, and Save or Done as a green ✓

- Below 640px a sheet's × (and a `DrawerBack` ‹) is a 32px circle in the quiet fill, from the new `--sheet-control` token, with a 44px touch around it. The × stays at the start and the title stays centred.
- A footer primary whose only text is "Save" or "Done" gives way to a green ✓ on the same circle at the header's end, named by those words. Pressing it presses that button, so its `onClick`, a form's submit, `disabled` and `loading` (a spinner in the circle) hold. "Create", "Add", "Export" and other words stay in the footer, and so does every footer at 640px and up. A footer left with nothing to show goes.
- A Done drawn as a close (`DrawerClose render={<Button />}`) becomes the ✓ too and closes. A Save or Done that holds the focus as it goes (an `autoFocus` Done) hands it to the ✓, and Enter in a field still submits through the hidden Save. A line that shows in the footer (an error) brings the footer back.
- Everything about the controls follows `--sheet-control`: the edge inset, the title's room beside the × or ‹, the room an action leaves the ✓, and a 44px touch that a neighbouring button no longer trims on a touch screen. A `DrawerHeader` with a `DrawerBack` no longer needs `[--start:3.25rem]`. Icon actions draw in full ink at the ×'s glyph size.
- `ListToolbarSheetDone` takes its ✓'s name from its words, or a `label`.
- New `DrawerCheck`, the ✓ itself, for a head that draws its own Done. The list toolbar's sheet Done is one.
- In a phone header an icon action (`aria-label`, an icon) stands on the ×'s circle, and an action in words is a real button, a capsule of the same height, never bare text.
- Docs: the Drawer and Responsive Dialog pages, three new Drawer previews (a person's drawer, a head action in words, a second page), and the `vegastack-ui`, `vegastack-pages` and `vegastack-screen-review` skills.
