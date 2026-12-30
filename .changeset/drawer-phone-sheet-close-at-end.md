---
"@vegastack/ui": patch
---

🐛 Drawer: on a phone, a sheet's title starts at the left and its × stands at the top right

- Below 640px every bottom drawer (a side drawer's phone form, a `ResponsiveDialog`, a `FormDialog`) puts its title and description at the header's start and the close × at its end, as the phone app's sheet does. It was × first and the title centred. In a right-to-left page both mirror.
- A `DrawerAction` stands just before the ×, a `DrawerBack` ‹ before the title (the header makes its room, so `[--start:3.25rem]` is no longer needed), and an avatar or agent face before the title keeps the 16px edge.
- Unchanged: the grab handle, the footer's quiet Cancel or Close giving way to the × (one way out), large-text fallbacks, and the side drawer and centred dialog on wider screens.
