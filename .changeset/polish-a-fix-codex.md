---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 Review fixes for the Phase A foundations.

- **CommentComposer**: a guest's Send turns the editor read-only while the host asks for a name,
  and posts the editor's text once the name is given, so nothing typed meanwhile is cleared unsent.
- **ShortcutLayer**: when nested layers mount together, the deepest active one takes the keyboard;
  the parent's shortcuts no longer fire over the inner dialog.
- **RecordFiles**: two sections removing the same file keep separate pending removals, so undoing
  one never drops the other's commit when the page is hidden.
- **FileViewer**: a PDF's page scroller is a named tab stop once the document loads, so a keyboard
  can scroll pages that hold nothing focusable.
- **Design tokens**: `type.dart`, `surfaces.dart` and `motion.dart` are exported subpaths, as
  `charts.dart` is.
- **SheetBody, DialogBody** (and `ResponsiveDialogBody` through them): a body of text that
  overflows is a tab stop with a focus outline, so a keyboard can scroll it; a body with fields
  gains no extra stop. New hook `useScrollTabStop` in `use-overflow`.
