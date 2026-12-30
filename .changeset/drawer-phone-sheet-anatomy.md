---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": patch
---

🧩 Drawer: a phone sheet's ×, ‹ and actions on one circle, and Save or Done as a green ✓

- Below 640px a sheet's header is the phone app's: a 56px bar (new `--sheet-bar` token) whose × (and a `DrawerBack` ‹) is a 44px glass circle (new `--sheet-control` token, `surface-chrome`) 12px in from the side, with a 22px glyph; the whole circle is the touch. The × stays at the start, and the title stays centred: 20/26 semibold, up to three lines.
- A footer primary whose only text is "Save" or "Done" gives way to a green ✓ (`success`, grey glass while disabled) on the same circle at the header's end, unless the footer keeps another full-width button: one way to save, named by those words. Pressing it presses that button, so its `onClick`, a form's submit, `disabled` and `loading` (a spinner in the circle) hold. "Create", "Add", "Export" and other words stay in the footer, and so does every footer at 640px and up. A footer left with nothing to show goes.
- A Done drawn as a close (`DrawerClose render={<Button />}`) becomes the ✓ too and closes. A Save or Done that holds the focus as it goes (an `autoFocus` Done) hands it to the ✓, and Enter in a field still submits through the hidden Save. A line that shows in the footer (an error) brings the footer back.
- Everything about the controls follows `--sheet-control`: the edge inset, the title's room beside the × or ‹, the room an action leaves the ✓, and a 44px touch that a neighbouring button no longer trims on a touch screen. A `DrawerHeader` with a `DrawerBack` no longer needs `[--start:3.25rem]`. Icon actions draw in full ink at the ×'s glyph size.
- `ListToolbarSheetDone` takes its ✓'s name from its words, or a `label`.
- New `DrawerCheck`, the ✓ itself, for a head that draws its own Done. The list toolbar's sheet Done is one.
- In a phone header an icon action (`aria-label`, an icon) stands on the ×'s glass circle, and an action in words is a glass capsule of the same height with 16px words, never bare text.
- `AlertDialog` and `ConfirmDialog` below 640px centre their title and message: they have no × to stand beside.
- Docs: the Drawer and Responsive Dialog pages, three new Drawer previews (a person's drawer, a head action in words, a second page), and the `vegastack-ui`, `vegastack-pages` and `vegastack-screen-review` skills.
- On a phone the glass circles' glyphs are in full ink, a long title's third line is centred with its ellipsis, a face's name and email truncate on one line, the body stands 8px under the bar, and a ✓ that gives way back to its Save hands the Save its focus.
