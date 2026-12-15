---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🐛 Popups keep an 8px gutter from the window, and lists, menus and tables fade softly where they run past, on their own.

- **Popup gutter** (OVL-29): every positioner (popover, dropdown and context menus, menubar,
  select, combobox, tooltip, hover card, navigation menu, anchored toast, comment margin, people
  picker) keeps `FLOATING.collisionPadding`, 8px, from the viewport edge.
- **Built-in fades** (LAY-28): `MessageScrollerViewport` fades both ends, and `ComboboxList` and
  `CommandList` fade where they run past, so call sites no longer add `scroll-fade-y`.
  `CommandList` stops its bottom fade above a sticky `CommandActions` footer.
- **Menus** (OVL-30): dropdown, context-menu and menubar content scroll in an inner area that
  fades, so a menu taller than the window keeps its border and shadow.
- **Select** (OVL-32): the popup drops its scroll-arrow bars; its list scrolls inside and fades
  where it runs past.
- **Tables** (LAY-29): `Table` fades at the edge it overflows, and `DataGrid` fades its trailing
  edge (summary row included) in place of its edge shade.
- **Slider** (LAY-30): a slider with its own `dir="rtl"` places its thumb on its fill and maps its
  arrow keys for RTL.
- **Edge fade** (MOT-17): `scroll-fade*`, `scroll-area-fade-*` and `sticky-fade-e` ramp on an
  eased curve, 10% of the box between 12px and 32px, and reach full size within 16px of scroll or
  half the overflow, whichever is less. New `--scroll-fade-b-inset` keeps a sticky footer solid.
