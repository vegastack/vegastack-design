---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **FilterBuilder**, **SortBuilder**: a field may bring its own `icon`, shown before its name in the field pickers.
- **BreadcrumbDropTarget**: `onDropFiles` takes files from the computer, as a folder's row does.
- **AvatarPicker**: the dialog has a visible button to choose a photo; only the picture itself could be pressed, and nothing said so.
- **DisplayMenu**: the Group by choices start in line with the menu's labels; they stood 6 px out.
- **MarkdownView**, **TextEdit**: the bar beside a marked section stays straight at a list.
- **DocumentLayoutFloatingButton**: on a phone it moves above the editor's format bar instead of under it.
- **Item**, **SettingsRow**: a tile, a picture or a face beside a title and a description is centred on those two lines; a third line leaves it at the top. It stood 4 to 6 px too high or too low. A bare icon stays on the first line.
- **InboxRow**, **InboxUpdateGroup**, **InboxUpdateLine**: the tile or face stands in the middle of the row's two lines; it stood 5 to 9 px too high.
- **FileTile**: a document keeps its glyph; its first page at 40 px was an almost empty square. Images and videos still show their picture.
- Numbered lists of 100 items or more get room for their numbers (up to four digits); a scroller cut the first one off.
- **DataList**: an avatar, a logo or a tile as `leading` follows the same rule: the middle of the first two lines; a single line stands in the middle of a taller face. A lead moved by hand (`translate-y-*`) drops that class.
