# Client-side patterns and worked fixes

## Loading states

| Situation                     | Do                                                                                         | Don't                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------- |
| A list page loads             | Header renders at once; rows as skeleton rows of the real row height and count of a screen | A centred spinner; an empty page             |
| A record loads                | Title block, brief box and panel sections as sized skeletons                               | A skeleton that collapses to a shorter brief |
| A section's data arrives late | Its box is reserved; content crossfades in place                                           | Content pushing the sections below down      |
| More rows (keyset)            | `LoadMore` skeleton rows at the tail; "Try again" on failure                               | Page numbers; a total count query            |
| An image                      | Sized box (`aspect-ratio`) with a skeleton and an error fallback (`Image`)                 | An unsized `<img>` that pops the layout      |

## Mutations

| Action              | Optimistic behaviour                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Tick a task done    | Strike and remove now; toast "Task completed" + Undo; request in background                           |
| Rename inline       | Show the new name now (`EditableCell`/`AutoSaveInput`); status glyph pops in on save; rollback shakes |
| Move to Trash       | Remove now; toast + Undo; no confirm dialog for a reversible action                                   |
| Permanent delete    | `ConfirmDialog` (irreversible), then optimistic removal                                               |
| Send a message      | The message appears and lifts (`motion-send`) before the server answers                               |

## Lists

- Over ~100 rows: virtualise; keep rows a fixed height (comfortable 36–40px) or measure once.
- Filtering as you type: `useDeferredValue` on the query so typing stays at 60fps; results don't
  animate.
- Selection state lives outside the row components so toggling one row re-renders one row.

## Navigation

- Next `Link` prefetches in the viewport by default; keep it. For menus, the command palette and
  drawers that open often, preload on pointer-enter or focus.
- A route change shows the next page's skeleton within 100ms (a `loading` boundary or streamed
  section), never a frozen old page.
- Scroll position is restored on Back.

## Worked fixes

| Found                                                          | Fix                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| Spinner in the middle of the Tasks page for 1.2s               | Skeleton rows in the real shape; header renders immediately |
| Avatar images without size shift the row text by 4px           | Fixed avatar box; image fills it                            |
| Checking a task waits for the server before striking (400ms)   | Optimistic strike + Undo toast; rollback on failure         |
| 2,000-row product list renders all rows; typing in search lags | Virtualise; defer the filter value                          |
| A banner appears above the list after load, pushing it down    | Reserve its slot, or render it as an overlay toast          |
| Card hover runs a box-shadow and height transition             | Tone change only; transform/opacity for any motion          |
