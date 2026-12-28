// @vegastack sortable-list@0.219.0 sha256-2DM8/95d1nISktUT47VObgWiEi5uQLvCmXv+S5ZkUDQ=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Ellipsis, GripVertical, X } from "lucide-react";
import { dragItemClasses } from "@/lib/drag-item";
import {
  tileColumnClasses,
  tileCornerClasses,
  tileGridClasses,
  tileGroupClass,
  tileOverlayButtonClasses,
} from "@/lib/tile-overlay";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
} from "@/components/ui/item";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  defaultActionsLabel,
  isRowActionItem,
  RowActionMenuItems,
  type RowAction,
} from "@/components/ui/data-table-parts";
import {
  edgeScroll,
  useDragReorder,
  usePointerDrag,
  type DragReorderMove,
  type PointerDragPoint,
} from "@/components/ui/use-drag-reorder";

/* ---
`SortableList` is the single-list consumer of `use-drag-reorder`: settings reordering,
ordered taxonomies, pipeline stages, ordered photos. It is CONTROLLED and presentational —
the ordered `items` come in, `onReorder` emits a requested move, and the host persists (or
refuses) the order. What is app-coupled is the PERSISTED order, which stays app-side; the
mechanism (pointer + touch + keyboard + announcements + drop indicators) is presentational
and belongs here — the G7 reading argued openly in the plan (§7.9) and reconciled on the
data-list docs page.

Three paths reach every order: a mouse or pen drags the handle (Pragmatic's native drag); a finger long-presses
the row or tile — `usePointerDrag`'s touch model, the one `Board` runs on: a 250ms hold that
moves less than 8px lifts it, `touchmove` is cancelled only while the drag is live, and the
long-press context menu is suppressed — then drops on the edge it is over; and the keyboard
lifts from the handle (Space, arrows, Escape), every step announced. A touch pointer turns the
native drag off until the next mouse or pen press, so the two engines never race. With
`handle="row"` there is no handle: the row is what you drag, and the keyboard moves it with Move up
and Move down in its ⋯ menu.

`footer` is the list's one non-item row — an "Add a value" field — laid on the rows' grid so its
content starts and ends where theirs do. `header` is the same kind of row above the list, full
width with no gutters, for an add field whose new item lands first. `flush` drops the rows' hover
wash and the side padding kept for it, for rows whose content is its own control (a field, a
borderless select in a popover).
`align="start"` pins the handle and the row's actions to the row's first line instead of its
middle, for tall rows — a card with a title line and an expandable body.

Row actions: `onRemove` gives each row a small × ("Remove {label}") in its trailing corner; a
host that needs more than remove passes `getItemActions` and gets the ⋯ menu instead — the
escape hatch. Both are there at rest, in the muted ink: a row never keeps room for a control that
can't be seen, and no control lies over what the row holds. List rows are DataList-dense: compact
padding, a subtle hover wash.

A LOCKED row (`item.disabled`) is still a row of the list, not a hole in it: its handle
becomes a same-size spacer so the column of handles stays aligned, it shows no ×, and its
`getItemActions` menu and `renderActions` still render. Other rows move past it freely — a
lock pins the row's own identity, not the positions around it.

`layout="grid"` wraps the same list into tiles (image galleries, ordered media): auto-fill
tracks at least `--spacing(28)` wide, or at most `columns` per row — fewer as the container
narrows, never below 8.5rem a tile, so `columns={4}` is four on a desktop, three on a tablet
and two on a phone (the `tile-overlay` recipe `AttachmentGroup` uses); `columns="cards"` is
`DataList`'s dense card grid instead, so sortable cards line up with the lists around them. The handle sits in the
tile's top-left overlay slot and the actions in its top-right one, inset from the corner on a
blurred scrim (`z-20`, above positioned tile content such as `Image` and an `Attachment`'s
full-tile open button); both show on hover or focus within the tile, always on a touch
screen. The hook runs on a horizontal axis so drops read left/right of a tile, and ↑/↓ in
move mode step a whole measured row. `tile="bare"` drops the tile's own border and padding so
its content — an `Attachment` — is the one frame. A drag starts only from the handle (or a
touch long-press), so a plain click or tap on the tile still reaches the tile: an
`Attachment` with a `file` opens its viewer.

`layout="settings"` is the list inside a `SettingsCard`: `renderItem` returns a `SettingsRow` and the
list adds only what a row can't know, so the card's insets, hover fill and dividers stay the row's
own. The row drags whole (as `handle="row"`), a row that opens something included: its opener is
marked `data-drag-surface`. The row's actions arrive as `renderItem`'s second argument, for the row's
control slot, and `footer` is one more `SettingsRow` ("Add field") under the same divider.

Deliberately NOT done here:
- No selection. Reordering and multi-select on one surface produce ambiguous drag
  intent — the constraint the reference implementation documents. Compose `DataList`
  (which owns selection) for selectable tables; do not add checkboxes to rows here.
- No persistence, no optimistic insertion. A promise-returning `onReorder` gets the
  hook's pending shimmer and rejection snap-back for free.
- No virtualization. Settings-scale lists; a thousand-row sortable table is data-grid
  territory.
- No motion on press: the handle and × stay still under the pointer.
--- */

/** One row in the list. */
export interface SortableListItem {
  /** Stable id — the identity `onReorder` moves. */
  id: string;
  /**
   * Accessible name for the row's handle and actions ("Reorder {label}",
   * "Remove {label}", "Actions for {label}"). Falls back to the id.
   * @default undefined
   */
  label?: string;
  /**
   * Lock this row in place: its handle becomes a same-size spacer and it shows no
   * remove button, while its `getItemActions` menu and `renderActions` stay. Other
   * rows can still move past it.
   * @default false
   */
  disabled?: boolean;
}

/** Props accepted by `SortableList`. */
export interface SortableListProps<
  T extends SortableListItem = SortableListItem,
> {
  /** Rows in display order — controlled; the host re-orders on `onReorder`. */
  items: readonly T[];
  /**
   * Apply a requested move. Return a promise for server-gated ordering — the
   * moved row shows the pending shimmer and a rejection announces + snaps back
   * (the host never applied it).
   */
  onReorder: (move: DragReorderMove) => void | Promise<void>;
  /**
   * Render a row's content (everything except the handle and actions). With `layout="settings"` it
   * is the row's `SettingsRow`, and the second argument is the row's actions (its ⋯): the row's
   * `children`.
   */
  renderItem: (item: T, actions: React.ReactNode) => React.ReactNode;
  /**
   * Remove a row. Each unlocked row gets a small, quiet × button ("Remove {label}") in its
   * trailing corner. Focus moves to the row that takes the removed row's place.
   * @default undefined
   */
  onRemove?: (item: T) => void;
  /**
   * Accessible name of a row's remove button, from the row's label.
   * @default (label) => `Remove ${label}`
   */
  removeLabel?: (label: string) => string;
  /**
   * Inline actions rendered before the row's remove button or menu — a rename
   * button, a visibility toggle. Rendered on locked rows too, and on every row
   * when the whole list is `disabled`. With `handle="row"` the second argument is the row's **Move
   * up** and **Move down** (empty for a row that can't move): put them in the row's own menu, the
   * keyboard's way to reorder.
   * @default undefined
   */
  renderActions?: (item: T, moves: RowAction[]) => React.ReactNode;
  /**
   * A row's own actions (rename, delete) in a ⋯ menu — the escape hatch for a host
   * that needs more than `onRemove`. One menu per row, as Board's `getItemActions`;
   * on a locked row it stays available. No actions, no menu.
   * @default undefined
   */
  getItemActions?: (item: T) => RowAction[];
  /**
   * Accessible name of a row's menu trigger, from the row's label.
   * @default (label) => `Actions for ${label}`
   */
  actionsLabel?: (label: string) => string;
  /**
   * Why locked rows cannot move — the accessible description of a locked row
   * ("Built-in values can't move").
   * @default undefined
   */
  lockedReason?: string;
  /**
   * `list` stacks rows. `grid` wraps them into tiles with the handle and actions
   * overlaid on the tile's top corners; drops read left/right of a tile, and ↑/↓
   * in move mode step a whole row. `settings` is a list inside a `SettingsCard`: each item is a
   * `SettingsRow`, dragged whole, with Move up and Move down in its ⋯.
   * @default "list"
   */
  layout?: "list" | "grid" | "settings";
  /**
   * Grid only: the most tiles a row holds — fewer as the container narrows, never
   * below 8.5rem a tile (`4` is four on a desktop, three on a tablet, two on a
   * phone). Without it the grid auto-fills tracks at least `--spacing(28)` wide.
   * `"cards"` is `DataList`'s dense grid of default-size cards, column for column: one a
   * row, two from a 32rem list, three from 48rem and four from 72rem, 12px apart — so
   * a sortable row of `MediaCard`s lines up with the `DataList` grids beside it.
   * @default undefined
   */
  columns?: 2 | 3 | 4 | 5 | 6 | "cards";
  /**
   * Grid with numeric `columns` only: the narrowest a tile goes before the row holds one fewer, in px
   * (a card with a name and a meta line needs more than a thumbnail's 8.5rem: `240` holds one
   * card a row on a phone and four on a desktop).
   * @default 136
   */
  minTileWidth?: number;
  /**
   * Grid only: `outline` frames each tile; `bare` drops the tile's border and
   * padding so its content — an `Attachment` — is the tile's one frame.
   * @default "outline"
   */
  tile?: "outline" | "bare";
  /**
   * The list can't be edited: rows render without handles, remove buttons or menus
   * (`renderActions` still renders). To stop only the reordering, use `orderLocked`.
   * @default false
   */
  disabled?: boolean;
  /**
   * The order can't change for now, and nothing else does: no handle, no drag and no Move up or
   * Move down, while each row keeps its × and its own `getItemActions`. For a list that shows a
   * slice of its order, as while a search is typed.
   * @default false
   */
  orderLocked?: boolean;
  /**
   * With `layout="settings"`, the card's last row: a `SettingsRow` that adds an item. Otherwise a
   * trailing row under the list (`layout="list"` only) laid on the rows' own grid: its content
   * starts where a row's content starts (after the handle gutter) and ends where it ends (before
   * the × gutter), so an "Add a value" field lines up with the values above it. It is not an item:
   * it never drags, and it renders when `items` is empty too. Controls from `renderActions` have
   * no fixed width, so the footer does not reserve room for them.
   * @default undefined
   */
  footer?: React.ReactNode;
  /**
   * A leading row above the list (`layout="list"` only), full width: no handle or × gutters, so
   * an "Add a value" field and its Add button span the rows' whole width. Put the add field here
   * when a new item is inserted first. It is not an item: it never drags, and it renders when
   * `items` is empty too.
   * @default undefined
   */
  header?: React.ReactNode;
  /**
   * List rows without the hover wash and the side padding reserved for it, so a row's content
   * (an editable `Input`, a borderless `Select`) runs the list's full width between the handle and
   * the ×. For rows whose content is its own control; plain-text rows keep the wash.
   * @default false
   */
  flush?: boolean;
  /**
   * Where the handle and the row's actions sit on a list row: `center` on its middle, `start` on
   * its first line, for rows taller than one line (a title row over an expandable body). The ×
   * keeps its centre on the handle's.
   * @default "center"
   */
  align?: "center" | "start";
  /**
   * When the drag handle (⠿) shows. `auto`: only while there is something to reorder — with fewer
   * than two movable rows there is no handle column at all, so a lone row starts where its list
   * does; the column appears with the second movable row. `always`: the column stays whatever the
   * count, for two lists whose rows line up with each other. `fine`: only on a mouse or pen —
   * on a touch screen there is no grip (it would sit over the content, a card's type icon) and a
   * long-press on the row or tile still lifts it. The handle stays in the tab order either way:
   * hidden visually on touch, it reappears while it has keyboard focus, so Space-to-move works
   * with a keyboard on any device.
   * `row` (list layout; `layout="settings"` is always this): no handle at all; the whole row is
   * what you drag, with a mouse, a pen or a long-press (a press on a control inside it stays the control's). **Move up** and **Move down**
   * join the row's ⋯ menu, which is the keyboard's way to move it; a host that draws its own menu
   * through `renderActions` takes them from its second argument. A row that can't move (locked, the
   * list's only row, or a `disabled` or `orderLocked` list) doesn't drag and offers no moves.
   * @default "auto"
   */
  handle?: "always" | "fine" | "auto" | "row";
  /**
   * Which end of a list row the handle stands at: `start`, before the row's words, or `end`,
   * after them and before the row's ×, for a list read as a set of choices more than an order.
   * The tab order follows what is seen. Lists only (`layout="list"`).
   * @default "start"
   */
  handleSide?: "start" | "end";
  /**
   * The two moves in a row's menu with `handle="row"`.
   * @default { up: "Move up", down: "Move down" }
   */
  moveLabels?: { up: string; down: string };
  /**
   * Accessible name for the list.
   * @default "Sortable list"
   */
  "aria-label"?: string;
  /** Extra classes for the list root.
   * @default undefined
   */
  className?: string;
  /**
   * Ref forwarded to the list root (`data-slot="sortable-list"`).

   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
}

const CONTAINER = "list";

// The nearest ancestor that scrolls vertically — a touch drag auto-scrolls it.
function scrollParent(element: HTMLElement): HTMLElement | null {
  let node = element.parentElement;
  while (node && node !== document.body) {
    const { overflowY } = getComputedStyle(node);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      node.scrollHeight > node.clientHeight
    )
      return node;
    node = node.parentElement;
  }
  return document.scrollingElement as HTMLElement | null;
}

/** A row menu with its moves in it: before the destructive actions, which stay last. */
function withMoves(actions: RowAction[], moves: RowAction[]) {
  const last = actions.findIndex((a) => isRowActionItem(a) && a.destructive);
  return last === -1
    ? [...actions, ...moves]
    : [...actions.slice(0, last), ...moves, ...actions.slice(last)];
}

/**
 * `layout="settings"`: the item is only the drag target around its `SettingsRow`, so it takes no
 * padding, border or wash of its own, and the drop line runs on the divider between two rows.
 */
const settingsItemClasses =
  "block rounded-none border-0 p-0 data-[drop-edge=bottom]:before:inset-x-5 data-[drop-edge=bottom]:before:-bottom-px data-[drop-edge=top]:before:inset-x-5 data-[drop-edge=top]:before:-top-px";

type TouchEdge = "top" | "bottom" | "left" | "right";

/**
 * `SortableList` — reorderable rows on `ItemGroup`/`Item`, driven by
 * `use-drag-reorder`: pointer drag on the handle with closest-edge drop indicators,
 * a touch long-press on the row, the keyboard move mode (Space on the handle,
 * arrows, Escape), and a polite announcement per step. Controlled: the host owns
 * the order and may refuse a move by rejecting the `onReorder` promise. `onRemove`
 * adds a × per row; `getItemActions` a ⋯ menu. A locked row cannot be moved itself;
 * other rows still move past it. `layout="grid"` wraps the rows into tiles.
 *
 * @example
 * const [stages, setStages] = React.useState(initialStages);
 * <SortableList
 *   aria-label="Pipeline stages"
 *   items={stages}
 *   renderItem={(stage) => <span>{stage.label}</span>}
 *   onRemove={(stage) => setStages((prev) => prev.filter((s) => s.id !== stage.id))}
 *   onReorder={({ id, to }) =>
 *     setStages((prev) => {
 *       const next = prev.filter((s) => s.id !== id);
 *       next.splice(to.index, 0, prev.find((s) => s.id === id)!);
 *       return next;
 *     })
 *   }
 * />
 * <SettingsCard>
 *   <SortableList
 *     layout="settings"
 *     aria-label="Custom fields"
 *     items={fields}
 *     onReorder={({ id, to }) => place(id, to.index)}
 *     getItemActions={(field) => [{ label: "Delete", destructive: true, onSelect: () => remove(field) }]}
 *     renderItem={(field, actions) => (
 *       <SettingsRow
 *         label={field.label}
 *         description={field.type}
 *         render={<button type="button" onClick={() => edit(field)} />}
 *         affordance="none"
 *       >
 *         {actions}
 *       </SettingsRow>
 *     )}
 *   />
 * </SettingsCard>
 */
export function SortableList<T extends SortableListItem = SortableListItem>({
  items,
  onReorder,
  renderItem,
  onRemove,
  removeLabel = (label) => `Remove ${label}`,
  renderActions,
  getItemActions,
  actionsLabel = defaultActionsLabel,
  lockedReason,
  layout = "list",
  columns,
  minTileWidth,
  tile = "outline",
  disabled = false,
  orderLocked = false,
  footer,
  header,
  flush = false,
  align = "center",
  handle = "auto",
  handleSide = "start",
  moveLabels = { up: "Move up", down: "Move down" },
  "aria-label": ariaLabel = "Sortable list",
  className,
  ref,
}: SortableListProps<T>) {
  const ids = React.useMemo(() => items.map((item) => item.id), [items]);
  const byId = React.useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );
  const grid = layout === "grid";
  const bare = grid && tile === "bare";
  // `handle="row"`: the row itself is the drag source. A lone row has nowhere to go.
  const settings = layout === "settings";
  const wholeRow = settings || (handle === "row" && !grid);
  // `handle="auto"`: the grip shows only while two or more rows can move. With no grip on any
  // row there is no handle column either, so the rows' content starts at the list's edge, and no
  // row drags: a row without a grip would drag by its whole self, its text fields included.
  const movableCount = items.filter((item) => item.disabled !== true).length;
  const noHandles = handle === "auto" && movableCount < 2;
  const still =
    disabled || orderLocked || noHandles || (wholeRow && items.length < 2);
  // A finger drives the long-press path below; the native drag stays off until a mouse or pen
  // presses again, so a long-press never starts both engines.
  const [touchInput, setTouchInput] = React.useState(false);
  const reorder = useDragReorder({
    lists: { [CONTAINER]: ids },
    onReorder,
    axis: grid ? "horizontal" : "vertical",
    columns: grid ? "auto" : undefined,
    pointerDisabled: touchInput,
    skipControls: wholeRow,
    disabled: still ? true : (id) => byId.get(id)?.disabled ?? false,
  });
  const reasonId = React.useId();
  const describeLocked =
    !disabled && lockedReason !== undefined && items.some((i) => i.disabled);

  // ---- touch long-press (usePointerDrag's touch model) ----------------------
  const groupRef = React.useRef<HTMLElement | null>(null);
  const idsRef = React.useRef(ids);
  idsRef.current = ids;
  const [touchDrag, setTouchDrag] = React.useState<{
    id: string;
    over: { id: string; edge: TouchEdge } | null;
  } | null>(null);
  const touchRef = React.useRef(touchDrag);
  touchRef.current = touchDrag;
  const scroller = React.useRef<HTMLElement | null>(null);
  // The drag as of `point` (also what it renders): a drop reads this, not the last render's state.
  const hitTest = React.useCallback(
    (point: PointerDragPoint) => {
      const current = touchRef.current;
      if (!current) return null;
      const hit = document
        .elementFromPoint(point.x, point.y)
        ?.closest<HTMLElement>("[data-drag-item]");
      const id = hit?.getAttribute("data-drag-item");
      let over: { id: string; edge: TouchEdge } | null = null;
      if (hit && id && id !== current.id && groupRef.current?.contains(hit)) {
        const rect = hit.getBoundingClientRect();
        const edge: TouchEdge = grid
          ? point.x < rect.left + rect.width / 2
            ? "left"
            : "right"
          : point.y < rect.top + rect.height / 2
            ? "top"
            : "bottom";
        over = { id, edge };
      }
      if (current.over?.id === over?.id && current.over?.edge === over?.edge)
        return current;
      const next = { id: current.id, over };
      touchRef.current = next;
      setTouchDrag(next);
      return next;
    },
    [grid],
  );
  const pointerDrag = usePointerDrag({
    disabled: still,
    onStart: (id, element, _point, pointerType) => {
      if (pointerType !== "touch" || byId.get(id)?.disabled) return false;
      scroller.current = scrollParent(element);
      setTouchDrag({ id, over: null });
    },
    onFrame: (point) => {
      if (scroller.current) edgeScroll(scroller.current, point, "y");
      hitTest(point);
    },
    onDrop: (point) => {
      const current = hitTest(point);
      setTouchDrag(null);
      const over = current?.over;
      if (!current || !over) return;
      const list = idsRef.current;
      const from = list.indexOf(current.id);
      const target = list.indexOf(over.id);
      if (from === -1 || target === -1) return;
      let index =
        over.edge === "bottom" || over.edge === "right" ? target + 1 : target;
      if (from < index) index -= 1;
      if (index === from) return;
      reorder.requestMove({
        id: current.id,
        from: { container: CONTAINER, index: from },
        to: { container: CONTAINER, index },
      });
    },
    onCancel: () => setTouchDrag(null),
  });

  const containerProps = reorder.getContainerProps(CONTAINER);
  const setGroupRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      groupRef.current = element;
      containerProps.ref(element);
    },
    // `containerProps.ref` is identity-stable per container.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [containerProps.ref],
  );

  const handleColumn = !wholeRow && !disabled && !orderLocked && !noHandles;
  /** `handle="row"`: the row's Move up and Move down; none where it can't move. */
  const movesOf = (item: T): RowAction[] => {
    if (!wholeRow || still || item.disabled) return [];
    const from = ids.indexOf(item.id);
    const move = (index: number) =>
      reorder.requestMove({
        id: item.id,
        from: { container: CONTAINER, index: from },
        to: { container: CONTAINER, index },
      });
    return [
      {
        label: moveLabels.up,
        disabled: from === 0,
        onSelect: () => move(from - 1),
      },
      {
        label: moveLabels.down,
        disabled: from === ids.length - 1,
        onSelect: () => move(from + 1),
      },
    ];
  };
  // A flush list with no rows: its footer stands alone (see the footer).
  const loneFooter = flush && items.length === 0;
  // The rows end in a ⋯: the host's actions, or a whole row's moves.
  const menuColumn =
    getItemActions !== undefined || (wholeRow && !still && !renderActions);

  return (
    <div
      ref={ref}
      data-slot="sortable-list"
      data-layout={layout}
      // A card grid's columns follow the list's own width, as DataList's do.
      className={cn(
        grid && columns === "cards" && "@container/sortable-list",
        className,
      )}
    >
      {header != null && layout === "list" ? (
        <div
          data-slot="sortable-list-header"
          className="mb-0.5 flex min-w-0 items-center gap-2 py-1"
        >
          {header}
        </div>
      ) : null}
      <ItemGroup
        aria-label={ariaLabel}
        ref={setGroupRef}
        data-drop-container={containerProps["data-drop-container"]}
        data-drop-over={containerProps["data-drop-over"]}
        style={
          grid && typeof columns === "number" && minTileWidth
            ? ({ "--tile-min": `${minTileWidth}px` } as React.CSSProperties)
            : undefined
        }
        // ItemGroup's own `has-data-[size=sm]:gap-2.5` and `has-data-[size=xs]:gap-2` are
        // replaced, not stacked: they match any small control inside an item (a size-`xs` chip in a
        // card's meta line), and would pull the gap in from under the layout's own.
        className={
          grid
            ? columns === "cards"
              ? // DataList's dense grid at its default card size, column for column.
                "grid grid-cols-1 gap-3 has-data-[size=sm]:gap-3 has-data-[size=xs]:gap-3 @lg/sortable-list:grid-cols-2 @3xl/sortable-list:grid-cols-3 @6xl/sortable-list:grid-cols-4"
              : columns
                ? cn(
                    tileColumnClasses[columns],
                    tileGridClasses,
                    "has-data-[size=sm]:gap-3 has-data-[size=xs]:gap-3",
                  )
                : "grid grid-cols-[repeat(auto-fill,minmax(--spacing(28),1fr))] gap-2 has-data-[size=sm]:gap-2 has-data-[size=xs]:gap-2"
            : settings
              ? "gap-0 has-data-[size=sm]:gap-0 has-data-[size=xs]:gap-0"
              : // Rows sit as close as a DataList's.
                "flex flex-col gap-0.5 has-data-[size=sm]:gap-0.5 has-data-[size=xs]:gap-0.5"
        }
      >
        {items.map((item) => {
          const itemProps = reorder.getItemProps(CONTAINER, item.id);
          const handleProps = reorder.getHandleProps(CONTAINER, item.id);
          const sourceProps = pointerDrag.getSourceProps(item.id);
          const label = item.label ?? item.id;
          const locked = !disabled && item.disabled === true;
          const moves = movesOf(item);
          const actions = renderActions?.(item, moves);
          const ownItems = disabled ? [] : (getItemActions?.(item) ?? []);
          // The moves join the row's menu, unless the host draws it (`renderActions`).
          const rowMenuItems =
            getItemActions || !renderActions
              ? withMoves(ownItems, moves)
              : ownItems;
          const removable = onRemove !== undefined && !disabled && !locked;
          const touchEdge =
            touchDrag?.over?.id === item.id ? touchDrag.over.edge : undefined;
          const hasActions =
            actions != null || removable || rowMenuItems.length > 0;
          const gripAtEnd = handleSide === "end" && layout === "list";
          const grip = !handleColumn ? null : locked ? (
            // Same footprint as the handle, so locked and movable rows align.
            grid ? null : (
              <span
                aria-hidden="true"
                data-slot="sortable-list-handle-spacer"
                className={cn(
                  flush
                    ? "h-7 w-6 shrink-0 pointer-coarse:w-9.25"
                    : "size-7 shrink-0",
                  handle === "fine" && "pointer-coarse:hidden",
                )}
              />
            )
          ) : (
            <Button
              variant="ghost"
              size={grid ? "icon-xs" : "icon-sm"}
              aria-label={`Reorder ${label}`}
              data-slot="sortable-list-handle"
              data-handle={handle}
              // A long-press on the handle lifts the row too.
              data-drag-surface=""
              ref={handleProps.ref as React.Ref<HTMLButtonElement>}
              onKeyDown={handleProps.onKeyDown}
              onBlur={handleProps.onBlur}
              aria-pressed={handleProps["aria-pressed"]}
              className={cn(
                "cursor-grab touch-none",
                !grid && "text-muted-foreground",
                // Flush: the 16px glyph's box is 24px, so its dots stand on a popover's text line.
                // On touch its 44px area has a column of its own: 8px of it before the box, the
                // rest after it, where the row's words begin. Nothing drawn grows.
                flush &&
                  !grid &&
                  "relative z-1 w-6 pointer-coarse:after:-inset-y-2.25 pointer-coarse:me-3.25 pointer-coarse:after:-start-2 pointer-coarse:after:-end-3.5",
                // The tile's top-left overlay slot, on the scrim.
                grid && cn(tileCornerClasses.start, tileOverlayButtonClasses),
                // `handle="fine"`: no grip on touch (a long-press lifts the row), back while
                // the handle has keyboard focus.
                handle === "fine" && "pointer-coarse:not-focus-visible:sr-only",
              )}
            >
              <GripVertical />
            </Button>
          );
          const controls = hasActions ? (
            <>
              {actions}
              {removable ? (
                <Button
                  variant="ghost"
                  // Beside a grip at the end, the handle's size, so the two grounds under the
                  // pointer match; otherwise the 24px × it has always been.
                  size={gripAtEnd ? "icon-sm" : "icon-xs"}
                  aria-label={removeLabel(label)}
                  data-slot="sortable-list-remove"
                  onClick={() => {
                    reorder.keepFocusAfter(CONTAINER, item.id);
                    onRemove(item);
                  }}
                  className={cn(
                    grid ? tileOverlayButtonClasses : "text-muted-foreground",
                    // On the first line, the 24px × takes the 28px handle's height, so it centres on it beside a ⋯ too.
                    !grid && !gripAtEnd && align === "start" && "my-0.5",
                  )}
                >
                  <X />
                </Button>
              ) : null}
              {rowMenuItems.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    data-slot="row-actions-menu-trigger"
                    render={
                      <Button
                        variant="ghost"
                        size={grid ? "icon-xs" : "icon-sm"}
                        aria-label={actionsLabel(label)}
                        className={
                          grid
                            ? tileOverlayButtonClasses
                            : "text-muted-foreground"
                        }
                      >
                        <Ellipsis />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end">
                    <RowActionMenuItems
                      actions={rowMenuItems}
                      onAction={() =>
                        reorder.keepFocusAfter(CONTAINER, item.id)
                      }
                    />
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </>
          ) : null;
          return (
            <Item
              key={item.id}
              size="sm"
              variant={grid && !bare ? "outline" : "default"}
              ref={itemProps.ref as React.Ref<HTMLDivElement>}
              data-drag-item={itemProps["data-drag-item"]}
              data-dragging={
                itemProps["data-dragging"] ??
                (touchDrag?.id === item.id ? "" : undefined)
              }
              data-drop-edge={itemProps["data-drop-edge"] ?? touchEdge}
              data-drag-pending={itemProps["data-drag-pending"]}
              data-locked={locked ? "" : undefined}
              data-divided={settings ? "" : undefined}
              data-slot="sortable-list-item"
              aria-describedby={locked && describeLocked ? reasonId : undefined}
              onPointerDown={(event: React.PointerEvent<HTMLElement>) => {
                const touch = event.pointerType === "touch";
                if (touch !== touchInput) setTouchInput(touch);
                if (touch) sourceProps.onPointerDown(event);
              }}
              onContextMenu={sourceProps.onContextMenu}
              // The ONE drag-item recipe, shared with Board.
              className={cn(
                dragItemClasses,
                // A row never wraps its actions under the handle; its content truncates instead.
                grid
                  ? cn(
                      tileGroupClass,
                      "flex-col flex-nowrap items-stretch gap-1",
                      // Bare: the Attachment fills the tile. The child path outranks its own
                      // `has-…:w-30`, which would otherwise hold it at 120px in a narrower tile,
                      // and `flex-nowrap` keeps its progress bar in the column instead of
                      // wrapping it into a second one beside the image.
                      bare
                        ? "border-0 p-0 [&>[data-slot=item-content]>[data-slot=attachment]]:w-full [&>[data-slot=item-content]>[data-slot=attachment]]:min-w-0 [&>[data-slot=item-content]>[data-slot=attachment]]:flex-nowrap"
                        : "p-1",
                    )
                  : settings
                    ? cn(
                        settingsItemClasses,
                        !still && !locked && "cursor-grab",
                      )
                    : cn(
                        flush
                          ? // Flush: the content runs edge to edge; no wash, no padding or border
                            // kept for one. The grip's own box is the gap to the content.
                            "flex-nowrap gap-0 border-0 px-0 py-1"
                          : // DataList's row: compact padding, a subtle wash on hover. The current
                            // page's shading is the whole row's, its handle too, not only the link's.
                            "flex-nowrap gap-2 px-1 py-1 state-layer has-aria-[current=page]:bg-state-selected has-aria-[current=page]:[&_[aria-current=page]]:bg-transparent",
                        // Start: the handle and actions keep to the first line of a tall row.
                        align === "start" && "items-start",
                        wholeRow && !still && !locked && "cursor-grab",
                      ),
              )}
            >
              {gripAtEnd ? null : grip}
              {/* In a tile column, Item's `flex-1` basis of 0% collapses the content to nothing. */}
              {settings ? (
                renderItem(item, controls)
              ) : (
                <ItemContent className={grid ? "flex-none" : "min-w-0"}>
                  {renderItem(item, null)}
                </ItemContent>
              )}
              {gripAtEnd ? grip : null}
              {settings ? null : hasActions ? (
                <ItemActions
                  data-slot="sortable-list-actions"
                  className={cn(
                    "gap-1",
                    flush && !grid && "ms-1",
                    grid && tileCornerClasses.end,
                  )}
                >
                  {controls}
                </ItemActions>
              ) : null}
            </Item>
          );
        })}
        {settings && footer != null ? (
          <Item
            size="sm"
            data-slot="sortable-list-footer"
            data-divided=""
            className={settingsItemClasses}
          >
            {footer}
          </Item>
        ) : null}
      </ItemGroup>
      {footer != null && layout === "list" ? (
        // The row recipe without the row: the same transparent border and padding, a handle-sized
        // gutter, and a gutter the width of the row's trailing control (× or ⋯) when rows have one.
        // A flush list with no rows has no grid to line up with: the footer is its first row, the
        // control at the list's edge with nothing above or beside it (a one-level GroupByPicker's
        // "+ Group by" in a menu sits on the menu's inset like the rows around it).
        <div
          data-slot="sortable-list-footer"
          className={cn(
            "flex items-center gap-2",
            loneFooter
              ? null
              : [
                  "mt-0.5 py-1",
                  flush ? "gap-0" : "border border-transparent px-1",
                ],
          )}
        >
          {!handleColumn || loneFooter || handleSide === "end" ? null : (
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0",
                flush ? "w-6 pointer-coarse:w-9.25" : "w-7",
                // No grip on touch, no room for one.
                handle === "fine" && "pointer-coarse:hidden",
              )}
            />
          )}
          <div className="flex min-w-0 flex-1 items-center gap-2">{footer}</div>
          {!handleColumn || loneFooter || handleSide !== "end" ? null : (
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0",
                flush ? "w-6 pointer-coarse:w-9.25" : "w-7",
                // No grip on touch, no room for one.
                handle === "fine" && "pointer-coarse:hidden",
              )}
            />
          )}
          {disabled ||
          loneFooter ||
          (onRemove === undefined && !menuColumn) ? null : (
            // The rows' `ItemActions` column: × (icon-xs; icon-sm beside a grip at the end) and ⋯
            // (icon-sm), `gap-1` between.
            <span
              aria-hidden="true"
              className={cn("flex shrink-0 gap-1", flush && "ms-1")}
            >
              {onRemove !== undefined ? (
                <span className={handleSide === "end" ? "w-7" : "w-6"} />
              ) : null}
              {menuColumn ? <span className="w-7" /> : null}
            </span>
          )}
        </div>
      ) : null}
      {describeLocked ? (
        // Referenced by `aria-describedby` on each locked row.
        <span id={reasonId} hidden>
          {lockedReason}
        </span>
      ) : null}
      <reorder.Announcer />
    </div>
  );
}
