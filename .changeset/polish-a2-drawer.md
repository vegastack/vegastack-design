---
"@vegastack/ui": minor
---

🔧 The side Drawer replaces the side Sheet for every panel over a page (L26, OVL-33), and `FormDialog` can open in it.

- **Side drawer**: a `left` or `right` [Drawer](/docs/components/drawer) floats 12px off the frame
  on the raised tone with the overlay shadow and edge; `DrawerContent` takes `size` (`sm` 24rem,
  `md` 32rem by default, `lg` 40rem), `showCloseButton` (a close × at the header's end, on for side
  drawers) and `closeLabel`, and opens onto the first field, never the ×.
- **Sticky header and footer, one scroll**: the new `DrawerBody` scrolls between them with an edge
  fade; `DrawerFooter` is a right-aligned row, Cancel first and the action last (OVL-31).
- **Phone**: below 640px a side drawer opens as a bottom drawer with the grab handle and the phone
  sheet's footer (Cancel a quiet line on top, the action full width last, clear of the home indicator); the
  form is held while it is open.
- **Grab handle**: the handle takes the new `drawer-handle` token (the foreground at 24%),
  gated by contrast-check at 1.5:1 as decoration on the drawer surface in both themes, in place
  of the faint `bg-muted`.
- **FormDialog** takes `layout="drawer"` to put the form in the side drawer
  ([Responsive Dialog](/docs/components/responsive-dialog)).
- **Sheet** keeps its API; its docs and JSDoc point side panels at the Drawer. Upstream's side-drawer
  width (75%, 24rem from `sm`) is replaced by `size`. No API is removed.
