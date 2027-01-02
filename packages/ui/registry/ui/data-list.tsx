// @vegastack data-list@0.249.0 sha256-cfoOSwwWSI0RmZx9JyX5Ty6wR+ExXNLupOmAzIQjyUI=

"use client";

import * as React from "react";
import { AppLink, useOpenLink } from "@/components/ui/link-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn, mergeRefs } from "@vegastack/design";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LoadMore, type LoadMoreProps } from "@/components/ui/load-more";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import {
  columnAlignOf,
  columnCellClass,
  DEFAULT_COLUMN_MIN_WIDTH,
  displayCount,
  EmptyRow,
  INTERACTIVE_SELECTOR,
  mergedValueClass,
  offscreenSortSummary,
  revealColumns,
  PEEK_ACTIVE_CARD_CLASS,
  PEEK_ACTIVE_ROW_CLASS,
  PHONE_EDGE_CLASS,
  PHONE_FILE_CLASS,
  PHONE_LINE_WRAP_CLASS,
  SELECTED_ROW_CLASS,
  SELECTION_COLUMN_WIDTH,
  SelectAllHead,
  SelectionActionBar,
  SelectionBarSpacer,
  SelectionCell,
  SkeletonRows,
  RowActionsMenu,
  SectionRow,
  SortableHead,
  useContainerWidth,
  useControlledState,
  useRowSelection,
  useTouchRowSelect,
  type DataTableColumnLayout,
  type GroupState,
  type DataTableColumnMobile,
  type SortDirection,
  type RowAction,
  type RowActionItem,
  type RowActionSeparator,
  type RowOpenDetails,
  ROW_FILL_INSET_CLASS,
} from "@/components/ui/data-table-parts";
import {
  TruncatedText,
  TruncationFocusProvider,
} from "@/components/ui/truncated-text";
import {
  Board,
  type BoardColumn,
  type BoardHiddenColumn,
} from "@/components/ui/board";
import {
  ListToolbar,
  type ListToolbarLayoutValue,
  type ListToolbarProps,
} from "@/components/ui/list-toolbar";
import {
  DisplayMenu,
  type DisplayMenuProps,
} from "@/components/ui/display-menu";
import { MediaCard, RECORD_TITLE_CLASS } from "@/components/ui/media-card";
import { BoardCard, type BoardCardProps } from "@/components/ui/board-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Thumbnail, type ThumbnailHue } from "@/components/ui/thumbnail";
import {
  useDragInto,
  type DragIntoFileEntry,
  type DragIntoReorder,
  type DragReorderMove,
} from "@/components/ui/use-drag-reorder";
import { Checkbox } from "@/components/ui/checkbox";
import type { ActionBarProps } from "@/components/ui/action-bar";

export type {
  BoardHiddenColumn,
  RowOpenDetails,
  DataTableColumnMobile,
  RowAction,
  RowActionItem,
  RowActionSeparator,
  SortDirection,
};

/** How a `DataList` lays its rows out: a table, a card grid, or board lanes. */
export type DataListView = "list" | "grid" | "board";

/** A row density `DataList` can show its table in. */
export type DataListDensity = "comfortable" | "compact";

/** The active sort — which column and which direction. */
export interface SortState {
  /** `key` of the column being sorted. */
  key: string;
  /** Direction of the sort. */
  direction: SortDirection;
}

/**
 * Per-cell context passed as the optional third argument to a column `render`.
 * Existing two-argument render functions remain assignable unchanged.
 */
export interface DataListCellContext {
  /** Stable row id, as produced by `getRowId`. */
  rowId: string;
  /** The `key` of the column this cell belongs to. */
  columnKey: string;
  /** Whether the cell's row is currently selected. */
  selected: boolean;
  /**
   * The list's row density. `compact` rows are one line: a render with a second line (a meta
   * line over the title) leaves it out or puts it on the title's line — or wraps it in
   * `DataListSecondary`, which compact hides. Always set by `DataList`; optional so a host can
   * call a column's `render` itself.
   */
  density?: DataListDensity;
  /**
   * The row's place when the list nests rows (`getRowParentId`): `depth` 1 for a row shown under
   * its parent; for a parent, how many rows it holds, whether they show, and `setExpanded` to fold
   * or unfold them — the host renders that toggle where it fits (a sub-task count). Unset when
   * the list nests nothing.
   */
  nesting?: DataListRowNesting;
}

/** A row's place in a nesting list (`DataListCellContext.nesting`). */
export interface DataListRowNesting {
  /** 0 for a top-level row, 1 for a row shown under its parent. */
  depth: 0 | 1;
  /** How many rows show under this one when it is expanded (0 for a row with none). */
  children: number;
  /** Whether this row's nested rows show. */
  expanded: boolean;
  /** Fold (`false`) or unfold (`true`) this row's nested rows. */
  setExpanded: (expanded: boolean) => void;
}

const DataListDensityContext =
  React.createContext<DataListDensity>("comfortable");

/**
 * The density of the `DataList` around a cell — for a cell component deep in a `render` that
 * lays itself out differently on a compact (one-line) row. `comfortable` outside a list.
 *
 * @example
 * function TaskTitle({ task }: { task: Task }) {
 *   const density = useDataListDensity();
 *   return density === "compact" ? <span>{task.ref} {task.title}</span> : <TwoLines task={task} />;
 * }
 */
export function useDataListDensity(): DataListDensity {
  return React.useContext(DataListDensityContext);
}

/** Props accepted by `DataListSecondary`. */
export type DataListSecondaryProps = React.ComponentPropsWithRef<"span">;

/**
 * `DataListSecondary` — the second line of a custom cell (a meta line over a title, a sub line
 * under a name). It shows on a comfortable row and leaves on a compact one, so compact stays one
 * line per row.
 *
 * @example
 * render: (task) => (
 *   <div className="flex min-w-0 flex-col">
 *     <DataListSecondary className="text-xs text-muted-foreground">#{task.number} · {task.space}</DataListSecondary>
 *     <span className="truncate">{task.title}</span>
 *   </div>
 * )
 */
export function DataListSecondary({
  className,
  ...props
}: DataListSecondaryProps) {
  return (
    <span
      data-slot="data-list-secondary"
      className={cn("block min-w-0", className)}
      {...props}
    />
  );
}

/** A row's image for a `thumbnail` column: a URL, or the URL with its blur preview and srcset. */
export type DataListThumbnail =
  | string
  | {
      /** The image URL. */
      src: string | null | undefined;
      /** A tiny blurred preview as a data URL, shown until the image loads. */
      placeholder?: string;
      /** Candidate sources (`"a.webp 480w, b.webp 1280w"`). */
      srcSet?: string;
      /** Which `srcSet` width renders. */
      sizes?: string;
      /**
       * The tag hue of the row's type (a file's `FILE_KIND_HUE`): the thumbnail waits in a flat
       * fill of this hue with the type's `icon` until the image loads, and keeps it when there is
       * none (COL-33).
       */
      hue?: ThumbnailHue;
      /** The row's type icon on its `hue` fill, in place of the list's `thumbnailFallback`. */
      icon?: React.ReactNode;
    };

/** A `thumbnail` value as Thumbnail/MediaCard props, the row's own `icon` before the list's fallback. */
function thumbnailProps(
  value: DataListThumbnail | null | undefined,
  fallback: React.ReactNode,
): {
  src: string | null;
  placeholder?: string;
  srcSet?: string;
  sizes?: string;
  hue?: ThumbnailHue;
  fallback: React.ReactNode;
} {
  if (value == null || typeof value === "string")
    return { src: value ?? null, fallback };
  return {
    src: value.src ?? null,
    placeholder: value.placeholder,
    srcSet: value.srcSet,
    sizes: value.sizes,
    hue: value.hue,
    fallback: value.icon ?? fallback,
  };
}

/**
 * A single column definition for {@link DataList}. Generic over the row type `T`
 * so `render` receives a fully-typed row.
 */
export interface DataListColumn<T> extends DataTableColumnLayout {
  /** Header label. A string or any node for custom header layouts. */
  header: React.ReactNode;
  /**
   * Cell renderer. When omitted, the value at `row[key]` is rendered directly
   * (the column `key` is read as a property of the row). Provide `render` for
   * formatted, composed, or computed cells. Receives an optional third
   * {@link DataListCellContext} argument (row id, column key, selection state).
   *
   * Invoked as a **plain function inside `DataList`'s own render**, not mounted
   * as a component — hooks called directly in its body would become `DataList`'s
   * hooks and corrupt hook order when the loading/empty branch flips. Return a
   * component element (`<MyCell row={row} />`) when a cell needs hooks.
   */
  render?: (
    row: T,
    index: number,
    cell: DataListCellContext,
  ) => React.ReactNode;
  /**
   * Allow the user to sort by this column by clicking its header; the header shows a sort
   * indicator (↑/↓ while sorted; otherwise a ⇅ that fades in on hover or focus). The parent receives the next
   * {@link SortState} via `onSortChange`. With `sortMode="client"`, or a `compare` on the column,
   * `DataList` orders `data` itself; otherwise the parent re-orders `data`.
   * @default false
   */
  sortable?: boolean;
  /**
   * The comparator for this column, ascending. Setting it sorts client-side whatever `sortMode`
   * is; descending is its reverse. Without it, client sorting compares `row[key]` (numbers,
   * dates, then strings with a numeric-aware `localeCompare`), empty values last.
   * @default undefined
   */
  compare?: (a: T, b: T) => number;
  /**
   * The direction the first click sorts by — `"desc"` for dates and amounts where newest or
   * largest first is the useful order. The cycle is first → the other → none.
   * @default "asc"
   */
  sortFirst?: SortDirection;
  /**
   * What this column shows when a narrow container folds it into the first column's cell. A
   * value lifted out of its column loses the header above it, so a bare `4` reads as nothing:
   * return the value with its context instead (`4 to review`). Defaults to `render` (or the raw
   * value), with the header kept as a screen-reader-only prefix; when this is set the prefix is
   * dropped, because the value now carries its own.
   * @default undefined
   */
  mergedRender?: (
    row: T,
    index: number,
    cell: DataListCellContext,
  ) => React.ReactNode;
  /**
   * Show a 32px `Thumbnail` before this column's value (usually the first column), from the
   * row's image URL — or `{ src, placeholder?, srcSet?, sizes?, hue?, icon? }` for a blurred
   * preview until it loads, a srcset, or a type colour: `hue` and `icon` make the thumbnail wait
   * as a flat fill in the row's type hue with its type icon (COL-33). The grid view uses it as the
   * card's image. A row with no image shows its `icon`, else the list's `thumbnailFallback`.
   * @default undefined
   */
  thumbnail?: (row: T) => DataListThumbnail | null | undefined;
  /**
   * The first column's leading icon (a kind's or a place's 16px lucide icon, an avatar), before
   * the value. An icon sits on the first line, an avatar, a logo or a tile in the middle of the
   * first two, and every line after it (a `DataListSecondary`, the
   * values folded in from narrow columns) starts in one text column beside it, never under it.
   * Put the icon here rather than in `render`, which cannot reach the folded lines.
   * @default undefined
   */
  leading?: (row: T) => React.ReactNode;
  /**
   * Pixels this column takes, while loading and with its rows: its edges never move, and a longer
   * value ends in "…". It is the column's `minWidth` too. Give it to every column but the first,
   * which takes the rest and is the last to be cut (its own `width` is ignored). Without it a column
   * is as wide as its widest value, so its edges move when the rows arrive.
   * @default undefined
   */
  width?: number;
  /**
   * Pixels of this column's bar in a loading row, for a value much shorter than its column (a date).
   * @default 70% of `width` or `minWidth`, at most 160
   */
  loadingWidth?: number;
  /** Extra className applied to every body cell in this column. */
  className?: string;
  /**
   * Per-cell class hook, called for every body cell in this column and merged
   * after `className`. Use for value-dependent cell styling (a negative-amount
   * tint, a stale-row wash) without a custom `render`.
   * @default undefined
   */
  cellClassName?: (row: T, index: number) => string | undefined;
  /** Extra className applied to the header cell. */
  headerClassName?: string;
  /**
   * Marks this column's cells as containing their own interactive content
   * (a link, button, menu, …). When the **first** column is `interactive` and
   * `onRowClick` is set, `DataList` skips auto-injecting its first-cell row
   * activation button into that cell — so it never nests an interactive element
   * inside the row-activation control. Set this on the first column whenever its
   * `render` returns something focusable/clickable.
   * @default false
   */
  interactive?: boolean;
}

/**
 * What `rowProps` may put on a row: `data-*` attributes for the host's own styling or tests, a
 * class, and the `highlighted` state.
 */
export interface DataListRowProps {
  /**
   * Wash the row in the accent tint and mark it `data-highlighted` — a row the user just created
   * or that just changed. The wash eases in (instantly under reduced motion); clear the flag after
   * a moment to return the row to rest. Selection's wash, when both apply, wins.
   * @default false
   */
  highlighted?: boolean;
  /**
   * Extra classes merged onto the row.
   * @default undefined
   */
  className?: string;
  /** Any `data-*` attribute, passed through to the row. */
  [attribute: `data-${string}`]: string | number | boolean | undefined;
}

/** The shape of a real row, for `DataList`'s `loadingRow`. */
export interface DataListLoadingRow {
  /** The mark before the words: a face or a logo. @default undefined */
  mark?: "round" | "square";
  /** The mark's size in pixels. @default 32 */
  size?: number;
  /** How many lines the first cell has. @default 1 */
  lines?: 1 | 2;
}

/**
 * Props accepted by `DataList`. Extends upstream `Table`'s own props (minus `children`), so every
 * `<table>` attribute type-checks here and flows straight through.
 *
 * Batch 5 of the shadcn reset put `Table` back on upstream's file, which is a plain `<table>` in a
 * `data-slot="table-container"` overflow div and takes no props of its own. The pre-reset
 * spreadsheet voice (`grid`, `headerTone`, `density`) and container hooks (`scrollLabel`,
 * `containerProps`) are therefore gone; Batch 7 rebuilds this component on the reset primitives.
 */
export interface DataListProps<T> extends Omit<
  React.ComponentProps<typeof Table>,
  "children"
> {
  /** Column definitions, left to right. */
  columns: DataListColumn<T>[];
  /** Row data, in display order. Sorting is the parent's responsibility (see `sort`). */
  data: T[];
  /**
   * Extract a stable, unique id from a row. Used as the React key and as the
   * selection identity. Defaults to the row index — pass a real id whenever rows
   * can re-order or the dataset can change.
   * @default (_, index) => String(index)
   */
  getRowId?: (row: T, index: number) => string;
  /**
   * Render a leading checkbox column with per-row selection and a header
   * select-all checkbox (tri-state when partially selected). `selectionPlacement` can put the
   * boxes in the rows' lead instead.
   * @default false
   */
  selectable?: boolean;
  /**
   * List view: where a row's checkbox stands. `column` gives the boxes a column of their own,
   * always in sight. `lead` reserves nothing: the box takes the place of the first column's
   * `thumbnail` or `leading` under the pointer, at a keyboard's focus, and on every row once
   * anything is selected, when Select all joins the first header. A lead that is itself a control
   * (a status picker) keeps its place under the pointer, so start that list's selection with
   * `selecting`. Without a `thumbnail` or `leading` on the first column the boxes keep their column.
   * @default "column"
   */
  selectionPlacement?: "column" | "lead";
  /**
   * Show every row's box before anything is ticked: a "Select tasks" item in the list's menu. A
   * tap on a row then ticks it, on touch. Turning it on from outside the list moves focus to the
   * first box in view, unless the person is typing in a field, so Space and Escape work at once.
   * Escape, and clearing the selection, ask to leave it through `onSelectingChange`.
   * @default false
   */
  selecting?: boolean;
  /**
   * Called with `false` when Escape or a cleared selection ends `selecting`.
   * @default undefined
   */
  onSelectingChange?: (selecting: boolean) => void;
  /**
   * Whether a row can be selected. A row that can't shows no box, and Select all, a range and ⌘A
   * step over it. One already selected when this turns false keeps its box until it is cleared.
   * @default () => true
   */
  canSelectRow?: (row: T) => boolean;
  /**
   * Controlled set of selected row ids. Pair with `onSelectionChange`. Omit for
   * uncontrolled selection (the component tracks its own state).

   * @default undefined
   */
  selectedIds?: Set<string>;
  /**
   * Called whenever the selection changes, with the next set of selected row ids.

   * @default undefined
   */
  onSelectionChange?: (selectedIds: Set<string>) => void;
  /**
   * The actions for the current selection. When set, an `ActionBar` docks at the bottom of the
   * screen, centred over the list, while anything is selected: the count, these actions (compose
   * `ActionBarButton`), and "Clear selection". On a narrow screen the actions scroll sideways
   * instead of overflowing. `clear` empties the selection — call it after a bulk action. While
   * the bar is open the list ends with a spacer of the bar's height and gap plus
   * `--dock-inset-bottom` (a `GlobalAudioPlayer` under it), so the last row and the next page's skeleton stay
   * reachable.
   * @default undefined
   */
  selectionActions?: (
    selectedIds: ReadonlySet<string>,
    clear: () => void,
  ) => React.ReactNode;
  /**
   * The selection bar's status text.
   * @default (count) => `${count} selected`
   */
  selectionLabel?: (count: number) => string;
  /**
   * Secondary selection actions, passed to the bar's `ActionBar` — buttons on a wide screen, a ⋯
   * menu on a phone.
   * @default undefined
   */
  selectionSecondaryActions?: ActionBarProps["secondaryActions"];
  /**
   * The selection bar's ⋯ menu trigger name, passed to `ActionBar` as `moreLabel`.
   * @default "More actions"
   */
  selectionMoreLabel?: string;
  /**
   * The selection bar's clear button, as a screen reader hears it.
   * @default "Clear selection"
   */
  clearSelectionLabel?: string;
  /**
   * The selection bar's accessible name.
   * @default "Selection actions"
   */
  selectionBarLabel?: string;
  /**
   * Rows (list) and cards (grid) can be dragged onto drop targets — rows `canDropOnRow`
   * accepts, and any `BreadcrumbDropTarget` (or other `useDragInto`) in the same `dragScope`.
   * Dragging a selected row carries the whole selection. Called for a valid drop; return a
   * promise for a server-gated move. The keyboard path is the host's own "Move…" action.
   * @default undefined
   */
  onDropInto?: (move: DataListDropMove) => void | Promise<void>;
  /**
   * Whether a drop is allowed — a folder cannot go into itself or its own descendants. An
   * invalid target shows `data-drop-invalid` and refuses the drop. A row can never take a drag
   * that carries it.
   * @default undefined
   */
  canDropInto?: (move: DataListDropMove) => boolean;
  /**
   * Which rows are drop targets (a folder). Without it rows only drag, onto targets elsewhere. A
   * list row takes the drop in its middle half — its top and bottom quarters never nest, so a drag
   * aimed between two rows cannot land inside one — and a grid card anywhere on it.
   * @default undefined
   */
  canDropOnRow?: (row: T) => boolean;
  /**
   * List view: rows drag to a place between other rows — a hand-arranged order. A drop on a row's
   * top or bottom quarter (half, when the row takes no drop inside) lands the dragged rows before
   * or after it, and a 2px line in the drop-indicator blue marks the seam while the pointer is
   * there. A row's middle stays an `onDropInto` drop when `canDropOnRow` accepts it. Called for an
   * allowed drop; return a promise for a server-gated move. The keyboard path is the host's own
   * Move up / Move down. Not offered on the grid or board views.
   * @default undefined
   */
  onReorderRow?: (move: DataListReorderMove) => void | Promise<void>;
  /**
   * Whether a reorder is allowed (folders stay before files, say). A refused one shows no seam.
   * A row can never be placed beside itself.
   * @default undefined
   */
  canReorderRow?: (move: DataListReorderMove) => boolean;
  /**
   * Whether one row can move — a view-only record. A row answering `false` is no drag source
   * (rows and grid cards, so the pointer never picks it up), is left out of a dragged selection,
   * carries `data-move-locked`, and on the board view is a locked card (no pointer, touch or
   * Space pick-up, no "Draggable card" role description). It still opens, keeps its actions and
   * can still be a drop target.
   * @default undefined (every row can move)
   */
  canMoveItem?: (row: T) => boolean;
  /**
   * Desktop files dropped on a folder row or card (one `canDropOnRow` accepts): the row takes
   * them — the same wash as a row drag — and an outer `useFileDrop` surface does not. Folders
   * dropped keep their structure in each entry's `relativePath`. Works without `onDropInto`.
   * @default undefined
   */
  onDropFilesOnRow?: (rowId: string, entries: DragIntoFileEntry[]) => void;
  /**
   * Called with the folder row desktop files are over, and `null` when they leave it — to name
   * the destination in the host's drop hint.
   * @default undefined
   */
  onFilesOverRow?: (rowId: string | null) => void;
  /**
   * Share the drag with drop targets outside the list (`BreadcrumbDropTarget`, a tree using
   * `useDragInto`) that name the same scope.
   * @default undefined
   */
  dragScope?: string;
  /**
   * The drag image's label for a drag that carries several rows (and for a single table row
   * with no `getRowLabel`; a grid card's drag image is the card itself).
   * @default (count) => (count === 1 ? "1 item" : `${count} items`)
   */
  dragItemsLabel?: (count: number) => string;
  /**
   * Controlled active sort. Pair with `onSortChange`. Omit for uncontrolled
   * sorting (the component tracks which header is active, but you must still
   * order `data` yourself in `onSortChange`). Passed WITHOUT `onSortChange`, the
   * sort is owned elsewhere (a toolbar's Sort control): headers are not buttons,
   * and the sorted column shows a read-only ↑/↓ and `aria-sort`.

   * @default undefined
   */
  sort?: SortState | null;
  /**
   * Called when a sortable header is activated, with the next {@link SortState}
   * (or `null` when sorting is cleared). Cycles asc → desc → none per column.

   * @default undefined
   */
  onSortChange?: (sort: SortState | null) => void;
  /**
   * Show skeleton placeholder rows instead of data — the loading state.
   * @default false
   */
  loading?: boolean;
  /**
   * Number of skeleton rows to render while `loading`.
   * @default 5
   */
  loadingRows?: number;
  /**
   * What a real row's first cell looks like, so a loading row is as high as it: a `round` (a face) or
   * `square` (a logo) `mark` of `size` pixels before the words, and one or two `lines` (a name with
   * a `DataListSecondary` under it; compact rows keep one). Without it the first column's
   * `thumbnail` or `leading` icon is drawn, on one line.
   * @default undefined
   */
  loadingRow?: DataListLoadingRow;
  /**
   * The rows arrive one after another (`motion-stagger`, 20ms apart, capped at the eighth) the
   * first time the list shows them; a refresh, a sort or the next page shows at once (DS-2.31).
   * Reduced motion keeps the fade and drops the movement. @default false
   */
  stagger?: boolean;
  /**
   * The copy of the design-system `Empty` shown when `data` is empty, not `loading` and nothing
   * is filtered — in the table, the grid and each board lane ("Nothing here" by default).
   * Pass only the text or action this list needs. A section's own `empty`
   * wins for its lane.

   * @default undefined
   */
  empty?: DataListEmpty;
  /**
   * Replace the whole empty state with your own node (table and grid). Prefer `empty`, which
   * keeps the standard `Empty`; never hand-roll empty markup.

   * @default undefined
   */
  emptyState?: React.ReactNode;
  /**
   * Make rows activatable. When set, the row gets `data-clickable` and a
   * `cursor-pointer`, and a real, keyboard-focusable `<button>` is injected into
   * the **first** body cell as the accessible activation control — so the `<tr>`
   * keeps its native `role="row"` and the cells stay valid (no `role="button"`
   * on the row, which would break table semantics for assistive tech). Mouse
   * users get a row-wide `onClick`; keyboard / AT users tab to the first-cell
   * button and press Enter/Space. Activating a nested control (the selection
   * checkbox, a link, a button, …) is excluded — it keeps its own behaviour
   * without firing this. If the first column is `interactive` (its `render`
   * already returns a focusable control), set `column.interactive` on it so the
   * injected button is skipped for that cell — keyboard activation then comes
   * from a consumer-provided in-cell control. Purely *presentational*: the host
   * decides what activating a row does (navigate, open a drawer, …); `DataList`
   * still owns no data behaviour.

   * @default undefined
   */
  onRowClick?: (row: T, index: number) => void;
  /**
   * Open a row's record in place — a peek beside the list. The whole row opens it: a plain
   * click anywhere on it (or Enter on its first cell), in the list, the grid and the board. With
   * `getRowHref` the row stays a real link, so ⌘/Ctrl/Shift and middle clicks still open the full
   * page where the browser would; only a plain click (or Enter) is taken over. Receives the row's
   * id (`getRowId`) and its index in `data`, with the event that opened it (`null` from the
   * keyboard cursor). Wins over `onRowClick`. Pair with `activeRowId` and `actionsRef`'s
   * `getRowOrder()` to walk the rows from the peek.
   * @default undefined
   */
  onRowOpen?: (rowId: string, details: RowOpenDetails) => void;
  /**
   * The row whose record is open beside the list (a peek): it carries `data-peek-active`, takes
   * the accent wash (list rows, grid cards and board cards alike) and scrolls into view
   * (`block: "nearest"`) when it changes.
   * @default undefined
   */
  activeRowId?: string | null;
  /**
   * The list's imperative actions — `getRowOrder()`, the row ids in the order they read on
   * screen (sections in order, a collapsed section's rows left out in the list view), so a peek's
   * ↑/↓ walk the rows as shown.
   * @default undefined
   */
  actionsRef?: React.Ref<DataListActions>;
  /**
   * Make rows real links. The first cell's content becomes the link (`<a>`, or
   * `rowLinkRender`), so Enter, a middle click and every modifier click are the browser's own;
   * a click anywhere else on the row follows the same link, modifiers kept. Interactive cells
   * keep their own behaviour. A row without an href falls back to `onRowClick`.
   * @default undefined
   */
  getRowHref?: (row: T) => string | undefined;
  /**
   * The element a row link renders — a router link such as `<Link />`. It receives the `href`
   * and the cell content.
   * @default <a />
   */
  rowLinkRender?: React.ReactElement;
  /**
   * Per-row passthrough: `data-*` attributes, a class, and `highlighted` (flash a new row). The
   * list's own `data-slot`, `data-selected` and `data-clickable` always win over a passed one.
   * @default undefined
   */
  rowProps?: (row: T, index: number) => DataListRowProps | undefined;
  /**
   * A row's name, for its selection checkbox ("Select {label}").
   * @default (row, index) => `row ${index + 1}`
   */
  getRowLabel?: (row: T) => string;
  /**
   * Slot rendered above the table — a `ListToolbar` (its View options then take Layout and Row
   * height from `onViewChange` and `onDensityChange`), or any toolbar of the host's own.
   * Renders nothing when omitted (per the G7 split, the search/filter *logic* lives in the host;
   * this is just the mount point).

   * @default undefined
   */
  toolbar?: React.ReactNode;
  /**
   * Slot rendered below the table — where the host drops its own pagination,
   * load-more, or row-count footer (`DataListPager` is built for it). Renders
   * nothing when omitted (the paging *logic* lives in the host; this is just
   * the mount point).

   * @default undefined
   */
  footer?: React.ReactNode;
  /**
   * Keyset paging, loaded on scroll: the shared `LoadMore` tail below the table (above
   * `footer`) requests the next cursor page as the list nears its scroll container's edge, and
   * the table appends skeleton rows while `loading`. The table reports `aria-rowcount="-1"` while
   * `hasMore`, because the total is unknown. `loading` here is a next-batch fetch — the loaded
   * rows stay; the list-level `loading` prop is the first-load skeleton. A failed page shows its
   * `error` with Try again. `endLabel` is shown once `hasMore` is false (nothing by default).
   * @default undefined
   */
  loadMore?: DataListLoadMoreProps;
  /**
   * Split the rows into collapsible sections, in this order, under the one header. Each
   * non-empty section is its own `<tbody>` headed by a `SectionRow`; empty sections are
   * omitted. Needs `getRowSection`.
   * @default undefined
   */
  sections?: DataListSection[];
  /**
   * The section id a row belongs to. Rows whose id is not in `sections` follow the listed
   * sections, without a header.
   * @default undefined
   */
  getRowSection?: (row: T) => string;
  /**
   * List view: the id of the row's group in its section's `groups`. Rows with none, or with an id
   * that isn't listed, come first, without a label.
   * @default undefined
   */
  getRowGroup?: (row: T) => string | null | undefined;
  /**
   * Controlled collapsed/expanded state per section id. Pair with `onGroupStateChange`.
   * @default undefined
   */
  groupState?: GroupState;
  /**
   * Initial collapsed/expanded state per section id, when uncontrolled. Sections are
   * expanded unless listed as `"collapsed"`.
   * @default {}
   */
  defaultGroupState?: GroupState;
  /**
   * Called with the next state when a section is collapsed or expanded.
   * @default undefined
   */
  onGroupStateChange?: (state: GroupState) => void;
  /**
   * How values folded into the first column are laid out on a narrow container: `stack`, one
   * value per line, or `line`, one compact meta line under the primary value with the values
   * joined by a dot ("Today · High · Arjun Mehta"). A `line` is one text line that truncates:
   * avatars inside it are hidden, and a value that renders nothing, `""` or `"—"` is dropped with
   * its dot. It pairs well with `mergedRender` (return `null` to drop a value). At a phone's width a
   * comfortable list lets the line run to two before its ellipsis.
   * @default "stack"
   */
  mergedLayout?: "stack" | "line";
  /**
   * A section's count as a screen reader hears it.
   * @default (n) => `${n} rows`
   */
  sectionCountLabel?: (count: number) => string;
  /**
   * A section's or a lane's count as its header shows it.
   * @default the number, `"99+"` past 99
   */
  formatSectionCount?: (count: number) => string;
  /**
   * List view: nest a row under another — a sub-task under its task, one level deep. A row whose
   * parent is in `data` shows right after it (after its earlier siblings, in `data` order),
   * indented one step and in the parent's section whatever its own; a row whose parent is not in
   * `data` (filtered out, not loaded) stays where it is, top-level. A parent's rows fold with
   * `collapsedParents`; the host offers the toggle through the cell context's `nesting`. The
   * peek's order (`getRowOrder`) and shift-click ranges follow the rows as shown. The grid and
   * board views ignore it.
   * @default undefined
   */
  getRowParentId?: (row: T) => string | null | undefined;
  /**
   * The ids of the parents whose nested rows are folded, controlled. Pair with
   * `onCollapsedParentsChange`; without it every parent starts expanded.
   * @default undefined
   */
  collapsedParents?: readonly string[];
  /**
   * Called with the folded parents' ids when a parent folds or unfolds.
   * @default undefined
   */
  onCollapsedParentsChange?: (ids: string[]) => void;
  /**
   * Who orders the rows. `"manual"` only signals (`onSortChange`) and the parent sorts `data`;
   * `"client"` sorts `data` in place with each column's `compare` (or the default comparator).
   * A column with its own `compare` always sorts client-side.
   * @default "manual"
   */
  sortMode?: "manual" | "client";
  /**
   * The "no matches for these filters" state, used instead of `emptyState` while `data` is empty
   * because of a search or filter. `true` shows the standard one (the search sketch, "No matches",
   * a short description); pass an object to relabel it and wire "Clear filters" to the
   * `FilterRow`'s `onClear`.
   * @default undefined
   */
  noResults?: boolean | DataListNoResults;
  /**
   * The standard row-actions column: when set, a trailing column (always last) renders a 32px
   * ghost ⋯ menu per row, end-aligned, never activating the row. Return `[]` for no menu.
   * @default undefined
   */
  rowActions?: (row: T) => RowAction[];
  /**
   * The row's trailing fact (a time, a count), in the last cell (DS-2.33, API-66). With
   * `rowActions`, the fact and the ⋯ share that one cell: the ⋯ takes the fact's place on hover,
   * on focus within the row and while its menu is open, so no 48px column is reserved for it; on
   * touch the ⋯ shows in its place. The menu's actions (and who sees them) are `rowActions`' as
   * before.
   * @default undefined
   */
  trailing?: (row: T) => React.ReactNode;
  /**
   * The visible heading over `trailing` ("Updated"). Without it the heading is read by assistive
   * technology only. A column that also sorts or can be hidden is `trailingColumn()`.
   * @default undefined
   */
  trailingHeader?: React.ReactNode;
  /**
   * The column headers are read by assistive technology only: a list whose columns say what they
   * are. They show again while focus is in them, and a list sorted from its headers keeps them.
   * @default false
   */
  headerHidden?: boolean;
  /**
   * `sections`: a sectioned list whose section rows are plain text rows with their count, no
   * fill (Tasks' due groups). `default` keeps the section row's band.
   * @default "default"
   */
  variant?: "default" | "sections";
  /**
   * The ⋯ trigger's accessible name, from the row's label (`getRowLabel`).
   * @default (label) => `Actions for ${label}`
   */
  rowActionsLabel?: (label: string) => string;
  /**
   * Row ids to flash in the accent wash — rows that were just created or changed (the same
   * `highlighted` state `rowProps` sets). Clear an id after a moment to return its row to rest.
   * @default undefined
   */
  highlightedIds?: ReadonlySet<string>;
  /**
   * Keyboard row navigation for a page's main list. J or ↓ moves the row cursor down, K or ↑
   * moves it up, Enter opens the cursor row (its row link, or `onRowClick`), and Escape clears
   * it. The cursor is the keyboard-focus cue, the soft focus tint with no bar, and it
   * follows the mouse, so the keys carry on from the row under the pointer. The keys fire from
   * anywhere on the page except a text field, an open dialog or menu, or with ⌘/Ctrl/Alt held.
   * ↑/↓ act only from the page body or inside the list, so other widgets keep their arrows. When
   * several mounted lists turn it on, the one mounted last owns the keys. List view only.
   * @default false
   */
  keyboardNavigation?: boolean;
  /**
   * The cursor row's id, controlled: for a host that runs its own keys (or none) and still wants
   * the DataList's cursor cue and its mouse tracking. `null` shows no cursor. Pair it with
   * `onCursorChange`. Omit it to let the list keep its own.
   * @default undefined
   */
  cursorId?: string | null;
  /**
   * Called when the cursor moves, by a key or by the pointer moving onto a row, with that row's
   * id (`null` when Escape clears it). Setting it alone turns the mouse tracking on.
   * @default undefined
   */
  onCursorChange?: (id: string | null) => void;
  /**
   * The layout: `"list"` (the table), `"grid"` (a card per row, groups as headings over a
   * responsive grid) or `"board"` (sections as `Board` lanes). Items, groups, sort, filters,
   * paging, loading, empty and no-results states are the same in each. Controlled with
   * `onViewChange`.
   * @default "list"
   */
  view?: DataListView;
  /**
   * Row density of the list view: `comfortable` (the table's own row height) or `compact`
   * (tighter rows and a shorter header, for scanning long lists). Grid and board ignore it.
   * @default "comfortable"
   */
  density?: DataListDensity;
  /**
   * Called with the density the user picks. Setting it adds a Row height choice to the toolbar's
   * `DisplayMenu` (or mounts one) when `toolbar` is a `ListToolbar`. Controlled: store the choice
   * and pass it back as `density`.
   * @default undefined
   */
  onDensityChange?: (density: DataListDensity) => void;
  /**
   * The initial view when uncontrolled.
   * @default "list"
   */
  defaultView?: DataListView;
  /**
   * Called with the view the user picks. Setting it puts a Layout choice into a `ListToolbar`
   * toolbar's View options (its `DisplayMenu`, mounting one when there is none), as Row height is,
   * unless the host set the toolbar's `layout`; a `display` of the host's own that isn't a
   * `DisplayMenu` keeps the toolbar's Layout tool instead. The chosen view is remembered for the
   * browser session.
   * @default undefined
   */
  onViewChange?: (view: DataListView) => void;
  /**
   * The views View options' Layout offers, in order.
   * @default ["grid", "list"]
   */
  views?: readonly DataListView[];
  /**
   * The session-storage key the chosen view is remembered under.
   * @default `data-list-view:` + the path + the list's aria-label
   */
  viewStorageKey?: string;
  /**
   * The grid's card size: `default` (48px thumbnail, three columns on a wide container) or `lg`
   * (a 16:9 image on top).
   * @default "default"
   */
  gridSize?: "default" | "lg";
  /**
   * How many cards the grid fits by width. `dense` is a file browser's grid: at `gridSize="lg"`,
   * 1 column below a 20rem container, 2 from 20rem, 3 from 42rem, 4 from 64rem and 5 from 80rem
   * (`default` stops at 3); at the default size, 1, then 2 from 32rem, 3 from 48rem and 4 from
   * 72rem. The loading skeleton follows the same columns, and at `lg` each skeleton is the
   * `MediaCard lg` shape: a 16:9 block and two text lines.
   * @default "default"
   */
  gridDensity?: "default" | "dense";
  /**
   * Render a row as a card, for the grid and board views. The grid defaults to a `MediaCard`:
   * the first column is the title, the other columns join into its meta line, a `thumbnail`
   * column is its image, `getRowHref` its link and `rowActions` its ⋯ menu. The board defaults
   * to a `BoardCard` (see `boardCard`). On a board it is the card's content only — the board
   * owns the card surface, its link and its ⋯ menu.
   * @default undefined
   */
  renderCard?: (row: T, index: number) => React.ReactNode;
  /**
   * What a `thumbnail` column or a card shows for a row with no image — the app's brand mark.
   * @default <ImageIcon />
   */
  thumbnailFallback?: React.ReactNode;
  /**
   * Board view: a card was dragged (or moved from its menu) from one lane to another. Return a
   * promise for a server-gated move; a rejection snaps the card back. Without it the board is
   * read-only (its menus still work).
   * @default undefined
   */
  onMove?: (
    row: T,
    fromSection: string,
    toSection: string,
    move: DragReorderMove,
  ) => void | Promise<void>;
  /**
   * Board view: a row's `BoardCard` fields — `title`, `context`, `due`, `priority`, `assignee`,
   * `done`/`onDoneChange`, `source`. Without it the card's title is the first column and its
   * context line joins the other columns.
   * @default undefined
   */
  boardCard?: (
    row: T,
  ) => Omit<BoardCardProps, "surface" | "href" | "linkRender">;
  /**
   * Board view: show "+ Add" after each lane's last card and call this with the lane's section id, so the
   * host's create form opens with that status filled in.
   * @default undefined
   */
  onAddToSection?: (sectionId: string) => void;
  /**
   * Board view: the add button's label ("Add task").
   * @default "Add card"
   */
  addLabel?: string;
  /**
   * Board view: where each lane's add button sits — after its last card, or an icon button in
   * the lane header beside the ⋯ menu (`addLabel` is then its accessible name and tooltip).
   * @default "footer"
   */
  addPlacement?: "footer" | "header";
  /**
   * Board view: content after the last lane, inside the board's sideways scroller — a list of
   * hidden lanes, an "Add lane" button.
   * @default undefined
   */
  boardTrailing?: React.ReactNode;
  /**
   * Board view: lanes the host has hidden, listed under "Hidden columns" after the last lane;
   * choosing one calls `onShowSection`.
   * @default undefined
   */
  hiddenSections?: readonly BoardHiddenColumn[];
  /**
   * Board view: show a hidden lane again — the host puts its section back in `sections`.
   * @default undefined
   */
  onShowSection?: (id: string) => void;
  /**
   * Board view: hide a lane, from "Hide column" in the ⋯ menu of a section marked `hideable`.
   * @default undefined
   */
  onHideSection?: (id: string) => void;
  /**
   * Board view: the collapsed lanes' section ids, controlled. Without it each section's
   * `defaultCollapsed` seeds the board's own state.
   * @default undefined
   */
  collapsedSections?: readonly string[];
  /**
   * Board view: called with the collapsed lanes' ids when the user collapses or expands one.
   * @default undefined
   */
  onCollapsedSectionsChange?: (ids: string[]) => void;
  /**
   * Board view: the board's height — `"fill"` runs the lanes to the bottom of the viewport, with
   * cards scrolling inside each lane; `"auto"` or a CSS length otherwise.
   * @default "fill"
   */
  boardHeight?: "fill" | "auto" | (string & {});
}

/** What `actionsRef` exposes. */
export interface DataListActions {
  /** The row ids in the order they read on screen — what a peek's ↑/↓ walk. */
  getRowOrder: () => string[];
}

/** A drop of dragged rows onto a target — what `onDropInto` and `canDropInto` receive. */
export interface DataListDropMove {
  /** The dragged row ids — one row, or the whole selection when a selected row was dragged. */
  ids: string[];
  /** The target's id: a row's id (`getRowId`), or the key a `BreadcrumbDropTarget` names. */
  targetId: string;
}

/** A drop of dragged rows beside a row — what `onReorderRow` and `canReorderRow` receive. */
export interface DataListReorderMove extends DataListDropMove {
  /** Which side of the target row the rows land on. */
  edge: "before" | "after";
}

/** The copy of an empty list's design-system `Empty`. */
export interface DataListEmpty {
  /**
   * The icon.
   * @deprecated Not drawn: an empty state carries an illustration or nothing (DS-2.24).
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The title.
   * @default "Nothing here"
   */
  title?: React.ReactNode;
  /**
   * A short line under the title.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * An action under the text, e.g. a "New company" button.
   * @default undefined
   */
  action?: React.ReactNode;
}

/** A list's empty state on the one `Empty` (DS-2.24): a section-tier title, line and action. */
function ListEmpty({
  title = "Nothing here",
  description,
  action,
}: DataListEmpty) {
  return (
    <Empty
      tier="section"
      data-slot="data-list-empty"
      title={title}
      description={description}
      action={action}
    />
  );
}

/**
 * `DataListEmptyState` — the standard empty state of a list, grid or lane: the one `Empty` at
 * `section`, with a title ("Nothing here") and an optional line and action. `icon` is no longer
 * drawn (an empty state carries an illustration or nothing, DS-2.24).
 *
 * @deprecated Use `Empty` (`tier="section"`), or the list's `empty` prop. Retired in R2.
 * @example
 * <DataListEmptyState title="No companies yet" action={<Button>New company</Button>} />
 */
export function DataListEmptyState(props: DataListEmpty) {
  return <ListEmpty {...props} />;
}

/** The `noResults` state's copy and its "Clear filters" action. */
export interface DataListNoResults {
  /**
   * The title.
   * @default "No matches"
   */
  title?: React.ReactNode;
  /**
   * The short description.
   * @default "Try a different search or clear the filters."
   */
  description?: React.ReactNode;
  /**
   * Clears the search and filters — pass the `FilterRow`'s `onClear`. Omit for no button.
   * @default undefined
   */
  onClear?: () => void;
  /**
   * The button's label.
   * @default "Clear filters"
   */
  clearLabel?: string;
  /**
   * Reopens the filters to change them (the `+ Filter` popover with an AI prompt restored). Omit for
   * no button.
   * @default undefined
   */
  onEditFilters?: () => void;
  /**
   * The edit button's label.
   * @default "Edit filters"
   */
  editFiltersLabel?: string;
}

/** The "no matches" state on the one `Empty` (`preset="no-results"`): its sketch, words and buttons. */
function ListNoResults({
  title = "No matches",
  description = "Try a different search or clear the filters.",
  onClear,
  clearLabel = "Clear filters",
  onEditFilters,
  editFiltersLabel = "Edit filters",
}: DataListNoResults) {
  return (
    <Empty
      tier="section"
      preset="no-results"
      data-slot="data-list-no-results"
      title={title}
      description={description}
      action={
        onClear || onEditFilters ? (
          <div className="flex flex-wrap justify-center gap-2">
            {onEditFilters ? (
              <Button variant="outline" size="sm" onClick={onEditFilters}>
                {editFiltersLabel}
              </Button>
            ) : null}
            {onClear ? (
              <Button variant="outline" size="sm" onClick={onClear}>
                {clearLabel}
              </Button>
            ) : null}
          </div>
        ) : undefined
      }
    />
  );
}

/**
 * `NoResultsEmpty` — the standard "no matches" empty state, also usable outside a DataList (a
 * Board, a card grid).
 *
 * @deprecated Use `Empty` with `preset="no-results"`, or the list's `noResults` prop. Retired in R2.
 * @example
 * <NoResultsEmpty onClear={clearFilters} />
 */
export function NoResultsEmpty(props: DataListNoResults) {
  return <ListNoResults {...props} />;
}

/** The default client comparator: numbers, dates, booleans, then numeric-aware strings. */
function defaultCompare(a: unknown, b: unknown): number {
  const empty = (v: unknown) => v == null || v === "";
  if (empty(a) || empty(b)) return empty(a) ? (empty(b) ? 0 : 1) : -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "boolean" && typeof b === "boolean")
    return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/** Options accepted by `rowActionsColumn`. */
export interface RowActionsColumnOptions<T> {
  /** The row's name, for the menu trigger ("Actions for {label}"). */
  getRowLabel: (row: T) => string;
  /** The row's actions, in menu order. An empty list renders no menu. */
  actions: (row: T) => RowAction[];
  /**
   * The column key.
   * @default "actions"
   */
  key?: string;
  /**
   * The column's header, read by assistive tech only.
   * @default "Actions"
   */
  headerLabel?: string;
  /**
   * The trigger's accessible name, from the row's label.
   * @default (label) => `Actions for ${label}`
   */
  actionsLabel?: (label: string) => string;
  /**
   * Every row keeps the ⋯ menu, a row with one icon action included (`RowActionsMenu`'s
   * `alwaysMenu`).
   * @default false
   */
  alwaysMenu?: boolean;
}

/**
 * A trailing row-actions column for `DataList`: one `RowActionsMenu` per row, end-aligned,
 * always visible on narrow widths, and marked `interactive` so it never activates the row.
 *
 * @example
 * columns={[...columns, rowActionsColumn({ getRowLabel: (p) => p.name, actions: (p) => [...] })]}
 */
export function rowActionsColumn<T>({
  getRowLabel,
  actions,
  key = "actions",
  headerLabel = "Actions",
  actionsLabel,
  alwaysMenu,
}: RowActionsColumnOptions<T>): DataListColumn<T> {
  return {
    key,
    header: <span className="sr-only">{headerLabel}</span>,
    align: "end",
    minWidth: 48,
    mobile: "visible",
    interactive: true,
    render: (row) => (
      <RowActionsMenu
        label={getRowLabel(row)}
        actions={actions(row)}
        actionsLabel={actionsLabel}
        alwaysMenu={alwaysMenu}
      />
    ),
  };
}

/** Options for `trailingColumn`: every `DataListColumn` option but its cell, and the row's fact and actions. */
export interface TrailingColumnOptions<T> extends Partial<DataListColumn<T>> {
  /** Not taken: `trailing` and the actions draw the cell. */
  render?: never;
  /** The row's fact at rest: a time, an owner, a count. */
  trailing: (row: T) => React.ReactNode;
  /** The row's name, for the ⋯ ("Actions for Halo Hotels"). */
  getRowLabel: (row: T) => string;
  /** The ⋯ menu's actions; none, no ⋯. @default undefined */
  actions?: (row: T) => RowAction[];
  /**
   * One or two everyday actions before the ⋯, on a computer: ghost icon `Button`s, each with its
   * `aria-label`. On touch they are left to the ⋯, so put them in `actions` too.
   * @default undefined
   */
  quickActions?: (row: T) => React.ReactNode;
  /**
   * The ⋯ trigger's accessible name, from the row's label.
   * @default (label) => `Actions for ${label}`
   */
  actionsLabel?: (label: string) => string;
}

/**
 * The last column of a list (API-66): the row's fact, with its actions in the same box, shown in
 * the fact's place on hover, focus within the row or an open menu, so nothing is reserved for
 * them. It takes a header, a sort and a place in Display › Columns as any column does. Without a
 * `header` the ⋯ takes the fact's place on touch too; with one the fact stays beside it.
 *
 * `trailing` and `rowActions` on `DataList` draw this column with no header.
 *
 * @example
 * columns={[
 *   ...columns,
 *   trailingColumn({
 *     key: "last_touch",
 *     header: "Last touch",
 *     sortable: true,
 *     sortFirst: "desc",
 *     trailing: (c) => <RelativeTime date={c.lastTouch} />,
 *     getRowLabel: (c) => c.name,
 *     actions: companyMenu,
 *   }),
 * ]}
 */
export function trailingColumn<T>({
  trailing,
  getRowLabel,
  actions,
  quickActions,
  actionsLabel,
  header,
  ...column
}: TrailingColumnOptions<T>): DataListColumn<T> {
  const headed = header != null;
  return {
    key: "__row-trailing",
    align: "end",
    mobile: "visible",
    // A short date or count in small type.
    loadingWidth: 48,
    ...column,
    header: headed ? (
      header
    ) : (
      <span className="sr-only">{actions ? "Actions" : "Details"}</span>
    ),
    interactive: Boolean(actions ?? quickActions),
    render: (row) => {
      const menu = actions ? actions(row) : [];
      const quick = quickActions?.(row);
      const acts = menu.length > 0 || quick != null;
      const fact = (
        <span
          data-slot="data-list-trailing-fact"
          className={cn(
            "text-xs whitespace-nowrap text-muted-foreground tabular-nums transition-opacity duration-instant",
            acts &&
              "pointer-fine:group-hover/data-list-row:opacity-0 pointer-fine:group-focus-within/data-list-row:opacity-0 pointer-fine:group-has-data-popup-open/data-list-row:opacity-0",
            menu.length > 0 && !headed && "pointer-coarse:invisible",
          )}
        >
          {trailing(row)}
        </span>
      );
      if (!acts) return fact;
      return (
        <span
          data-slot="data-list-trailing"
          // The ⋯ floats over the fact, so it never makes the row taller than its line (the
          // Tasks list keeps 40px rows).
          className={cn(
            "relative flex min-h-5 items-center justify-end",
            // As wide as the actions, so they never cover the column before.
            quick != null && "pointer-fine:min-w-26",
          )}
        >
          {fact}
          <span
            className={cn(
              "absolute end-0 top-1/2 flex -translate-y-1/2 items-center opacity-0 transition-opacity duration-instant group-hover/data-list-row:opacity-100 group-focus-within/data-list-row:opacity-100 group-has-data-popup-open/data-list-row:opacity-100 pointer-coarse:opacity-100",
              headed &&
                "pointer-coarse:static pointer-coarse:-my-2 pointer-coarse:translate-y-0",
            )}
          >
            {quick != null ? (
              <span className="flex pointer-coarse:hidden">{quick}</span>
            ) : null}
            {menu.length > 0 ? (
              <RowActionsMenu
                label={getRowLabel(row)}
                actions={menu}
                actionsLabel={actionsLabel}
              />
            ) : null}
          </span>
        </span>
      );
    },
  };
}

/** One section of a sectioned `DataList`. */
export interface DataListSection {
  /** Matches what `getRowSection` returns for the section's rows. */
  id: string;
  /** The section header's text. */
  label: React.ReactNode;
  /**
   * List view: quiet groups inside the section, in order ("Overdue", "This week" in "Assigned to
   * you"): a small muted label over the titles, with no count and no fold. A group with no rows is
   * left out. Needs `getRowGroup`.
   * @default undefined
   */
  groups?: readonly { id: string; label: React.ReactNode }[];
  /**
   * Board view: an icon before the lane's title — a status lane's glyph.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Board view: the lane header's ⋯ menu items.
   * @default undefined
   */
  actions?: RowAction[];
  /**
   * The count shown in the header. Defaults to the rows loaded into the section; pass the
   * server's total when more exist than are loaded, or `null` for no count (it isn't known yet).
   * A board lane always counts its cards.
   * @default the loaded row count
   */
  count?: number | null;
  /**
   * Board view: this lane is loading its first batch (it shows skeleton cards).
   * @default the list's `loading`
   */
  loading?: boolean;
  /**
   * Board view: this lane's own keyset paging, loaded as the lane's foot scrolls into view.
   * @default undefined
   */
  loadMore?: DataListLoadMoreProps;
  /**
   * Board view: this lane's empty copy — the design-system `Empty` it shows at rest (while
   * dragging, it shows "Drop here").
   * @default the list's `empty` ("Nothing here")
   */
  empty?: DataListEmpty;
  /**
   * Board view: replace this lane's `Empty` with your own node. Prefer `empty`.
   * @default undefined
   */
  emptyState?: React.ReactNode;
  /**
   * Board view: start this lane collapsed to a slim strip. It expands read-only (a terminal lane).
   * @default false
   */
  defaultCollapsed?: boolean;
  /**
   * Board view: whether cards can be moved into this lane.
   * @default true
   */
  droppable?: boolean;
  /**
   * Board view: why this lane refuses cards — shown in the Move menu and the empty lane.
   * @default undefined
   */
  lockedReason?: string;
  /**
   * Board view: show the "+ Add" button after this lane's last card (with `onAddToSection`).
   * @default true
   */
  addable?: boolean;
  /**
   * Board view: offer "Hide column" in the lane's ⋯ menu (with `onHideSection`).
   * @default false
   */
  hideable?: boolean;
}

const EMPTY_GROUP_STATE: GroupState = {};

/**
 * What the column fit starts again from nothing for. The rows are not here: new words in a cell are
 * measured where they stand ({@link measureFolds}), so no cell is mounted again over them.
 */
interface FitInputs {
  containerWidth: number | null;
  /** The density, the merged values' layout and every column's {@link columnLayoutKey}. */
  layout: string;
  loading: boolean;
  selectable: boolean;
}

/**
 * What a node says, without mounting it: its strings and numbers, props included. For what the
 * table doesn't draw (a folded column's header, a hidden column's cells).
 */
function nodeWords(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(nodeWords).join(" ");
  if (React.isValidElement(node))
    return Object.values(node.props as object)
      .map(nodeWords)
      .join(" ");
  return "";
}

/** A column the measured fit folded away: what it took as a column, and what it has held since. */
interface FoldedColumn {
  /**
   * Its width as a column, of which `inset` is cell padding and `head` the least its header takes:
   * no end of it where the header is out of sight anyway, for that list folds whatever it holds.
   */
  width: number;
  inset: number;
  head: number;
  /**
   * Its widest folded value when the fit settled; null until it has. A hidden column's is its
   * longest value's length: nothing of it is drawn.
   */
  held: number | null;
  /** The width the fill column could have given up then. */
  room: number;
  /** The rows then. */
  rows: readonly unknown[];
}

/** What the folded values and the table need, measured where they stand. */
interface FoldMeasure {
  /** The widest value of each folded column. */
  held: Map<string, number>;
  /** The least width the table can take without them, when asked for. */
  least: number;
}

/**
 * Measures the folded values without moving them: for one layout, before paint, each takes its
 * natural width out of the flow, and with `least` the table its least width. The merged blocks keep
 * their height, so the page never gets shorter and no scroller moves.
 */
function measureFolds(
  table: HTMLTableElement,
  folds: ReadonlyMap<string, FoldedColumn>,
  least = false,
): FoldMeasure {
  const blocks = Array.from(
    table.querySelectorAll<HTMLElement>('[data-slot="data-list-merged"]'),
  ).filter((block) => block.closest("table") === table);
  const values = blocks.flatMap((block) =>
    Array.from(block.children as HTMLCollectionOf<HTMLElement>).filter(
      (value) => folds.has(value.dataset.column ?? ""),
    ),
  );
  const heights = blocks.map((block) => getComputedStyle(block).height);
  const touched = [...blocks, ...values];
  if (least) touched.push(table);
  const before = touched.map((element) => element.getAttribute("style"));
  const widthBefore = table.style.width;
  const squeezed = table.hasAttribute("data-squeezed");
  blocks.forEach((block, index) => {
    block.style.height = heights[index]!;
  });
  for (const value of values)
    Object.assign(value.style, {
      position: "absolute",
      width: "max-content",
      maxWidth: "none",
    });
  if (least) {
    // Asked for a pixel, a table takes the least its cells can. Without a transition: reduced
    // motion gives every property one, and a width in transition still reads as the old one.
    Object.assign(table.style, {
      transitionProperty: "none",
      width: "1px",
      minWidth: "0",
    });
    table.toggleAttribute("data-squeezed", true);
  }
  const held = new Map<string, number>();
  for (const value of values) {
    const key = value.dataset.column!;
    held.set(
      key,
      Math.max(held.get(key) ?? 0, value.getBoundingClientRect().width),
    );
  }
  const width = table.getBoundingClientRect().width;
  if (least) {
    // The table is back at its own width before its transitions are, so none starts.
    table.toggleAttribute("data-squeezed", squeezed);
    table.style.width = widthBefore;
    table.getBoundingClientRect();
  }
  touched.forEach((element, index) => {
    const style = before[index];
    if (style == null) element.removeAttribute("style");
    else element.setAttribute("style", style);
  });
  return { held, least: width };
}

/**
 * Whether a folded column may have come to fit: it holds less than when the fit settled, or there
 * is more room. What did not fit then would not fit now, and trying it would mount its values again
 * for nothing.
 */
function hasLoosened(
  key: string,
  fold: FoldedColumn,
  held: ReadonlyMap<string, number>,
  room: number,
  hidden: ReadonlyMap<string, number>,
  rows: readonly unknown[],
): boolean {
  if (room > fold.room + 1) return true;
  const now = held.get(key) ?? 0;
  const was = fold.held ?? 0;
  // A hidden column has nothing mounted to lose, and its words may not say it all (a `person`
  // prop): new rows are reason enough to try it.
  return hidden.has(key)
    ? now < was || !sameRows(rows, fold.rows)
    : now < was - 1;
}

/** How many folded columns fit in `room` again, the leftmost first: no later one shows without it. */
function foldsThatFit(
  folds: ReadonlyMap<string, FoldedColumn>,
  held: ReadonlyMap<string, number>,
  room: number,
  hidden: ReadonlyMap<string, number>,
  rows: readonly unknown[],
): number {
  let needed = 0;
  let fitting = 0;
  let loosened = false;
  for (const [key, fold] of Array.from(folds).reverse()) {
    const content = fold.width - fold.inset;
    const share = fold.held ? (held.get(key) ?? 0) / fold.held : 1;
    needed +=
      hidden.has(key) && !sameRows(rows, fold.rows)
        ? fold.head
        : Math.max(fold.head, fold.inset + content * share);
    if (needed > room + 1) break;
    fitting++;
    loosened ||= hasLoosened(key, fold, held, room, hidden, rows);
  }
  return loosened ? fitting : 0;
}

/** What marks the control of an open menu, picker or popover. */
const OPEN_POPUP = '[data-popup-open],[aria-haspopup][aria-expanded="true"]';

/**
 * What a column's width comes from, as one string. Never the column object or its functions: hosts
 * write them inline, so their identity changes on every render while the layout stays the same.
 */
function columnLayoutKey<T>(column: DataListColumn<T>): string {
  return [
    column.key,
    column.minWidth,
    column.width,
    column.mobile,
    column.align,
    column.mono,
    column.numeric,
    column.nowrap,
    column.sortable,
    column.className,
    column.headerClassName,
    nodeWords(column.header),
    column.leading != null,
    column.thumbnail != null,
  ].join(",");
}

/**
 * A column with a `width` of its own: every cell of it, the header's and a loading row's too, is
 * that wide, whatever it holds. Strained, the last rung, it gives the width up like any fit column.
 */
const FIXED_CELL_CLASS =
  "w-(--data-list-column) min-w-(--data-list-column) max-w-(--data-list-column) overflow-hidden text-ellipsis *:max-w-full in-data-strained:w-auto in-data-strained:min-w-0 in-data-strained:max-w-none";

function fixedCell<T>(
  column: DataListColumn<T>,
  index: number,
): { className?: string; style?: React.CSSProperties } {
  if (index === 0 || column.width == null) return {};
  return {
    className: FIXED_CELL_CLASS,
    style: { "--data-list-column": `${column.width}px` } as React.CSSProperties,
  };
}

/** Before the list has measured itself (the server's HTML), a phone's loading rows show what its real rows will. */
const UNMEASURED_FOLD_CLASS = "@max-[30rem]/data-list:hidden";

function sameFitInputs(a: FitInputs, b: FitInputs): boolean {
  return (
    a.containerWidth === b.containerWidth &&
    a.layout === b.layout &&
    a.loading === b.loading &&
    a.selectable === b.selectable
  );
}

/** Row by row, so `rows.filter(…)` written inline is the same list. */
function sameRows(a: readonly unknown[], b: readonly unknown[]): boolean {
  return (
    a === b ||
    (a.length === b.length && a.every((row, index) => row === b[index]))
  );
}

/**
 * A reorder seam on a list row (`onReorderRow`): `data-drop-edge` paints a 2px line in the
 * drop-indicator blue (`drag-item`'s `bg-info`) along the row's top or bottom edge, as a
 * `::before` on every cell — a table row can't position one of its own — above the next row's
 * cells. The line is the row's only cue: no hover, cursor or selection wash while it shows, so a
 * place between rows never reads as the "into this row" wash (the doubled attribute outranks
 * those washes' selectors without `!important`). The seam reuses the cells' `row-fill` `::before`,
 * so it drops that shape's inset, corners and fill while it shows.
 */
const DROP_EDGE_ROW_CLASS =
  "[&[data-drop-edge][data-drop-edge]]:[--row-fill-color:transparent] [&[data-drop-edge][data-drop-edge]]:[--row-fill-layer:none] [&[data-drop-edge][data-drop-edge]>td]:before:bg-none [&[data-drop-edge]>td]:before:rounded-none [&[data-drop-edge]>td]:before:z-10 [&[data-drop-edge]>td]:relative [&[data-drop-edge=top]>td]:before:absolute [&[data-drop-edge=top]>td]:before:inset-x-0 [&[data-drop-edge=top]>td]:before:-top-px [&[data-drop-edge=top]>td]:before:bottom-auto [&[data-drop-edge=top]>td]:before:h-0.5 [&[data-drop-edge=top]>td]:before:bg-info [&[data-drop-edge=top]>td]:before:content-[''] [&[data-drop-edge=bottom]>td]:before:absolute [&[data-drop-edge=bottom]>td]:before:inset-x-0 [&[data-drop-edge=bottom]>td]:before:top-auto [&[data-drop-edge=bottom]>td]:before:-bottom-px [&[data-drop-edge=bottom]>td]:before:h-0.5 [&[data-drop-edge=bottom]>td]:before:bg-info [&[data-drop-edge=bottom]>td]:before:content-['']";

/**
 * A row with keyboard focus inside it: the soft focus tint (`state-focus`) across the row's
 * `row-fill` band, in place of its hover wash. No ring, outline or start-edge bar (FOC-13; MK
 * 2026-12-14: rows take the tint alone). The tint is the one cue that differs by hue from the
 * neutral hover and selected washes, so a focused row still reads apart from a ticked one.
 */
const FOCUS_ROW_CLASS =
  "has-[:focus-visible]:[--row-fill-layer:linear-gradient(var(--state-focus),var(--state-focus))]";

/**
 * The keyboard cursor's row (`keyboardNavigation` / `cursorId`): the same cue as keyboard focus,
 * the soft focus tint and no bar. `data-cursor` is painted on the row imperatively, so a cursor
 * move (one per row the pointer crosses) re-renders nothing. Its value says who moved it: `key`
 * (the keys, or a controlled `cursorId`) draws the tint; `pointer` (the mouse following rows)
 * draws nothing beyond the row's own faint hover wash.
 */
const CURSOR_ROW_CLASS =
  "data-[cursor=key]:[--row-fill-layer:linear-gradient(var(--state-focus),var(--state-focus))]";

/** Lists with `keyboardNavigation` on, in mount order: only the last one answers the keys. */
const keyboardLists: object[] = [];

/** A key press that belongs to a field, a popup or a chord, never to the list's cursor. */
function keyBelongsElsewhere(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey)
    return true;
  const target = event.target instanceof HTMLElement ? event.target : null;
  if (
    target &&
    (target.isContentEditable ||
      target.closest(
        'input, textarea, select, [contenteditable="true"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]',
      ))
  )
    return true;
  // An open dialog or drawer owns the keyboard even when focus has fallen to the body.
  return (
    document.querySelector('[role="dialog"], [role="alertdialog"]') !== null
  );
}

/** Plain text wrappers whose only content may be the "—" placeholder. */
const PLACEHOLDER_WRAPPERS = new Set([
  "span",
  "div",
  "p",
  "small",
  "strong",
  "em",
  "b",
  "i",
  "code",
]);

/** `""` or the "—" placeholder, as text. */
function isPlaceholderText(value: unknown): boolean {
  return (
    typeof value === "string" && (value.trim() === "" || value.trim() === "—")
  );
}

/**
 * A merged value with nothing to show: nothing, an empty string, or the "—" placeholder — bare,
 * or as the literal text of a plain wrapper (`<span className="tabular-nums">—</span>`, how a
 * numeric column renders its placeholder). A wrapper that names itself (a label, a title, a
 * role) or holds anything but that text stays, and a component's output is never inspected.
 */
function isEmptyMergedValue(node: React.ReactNode): boolean {
  if (React.isValidElement<Record<string, unknown>>(node)) {
    if (typeof node.type !== "string" || !PLACEHOLDER_WRAPPERS.has(node.type))
      return false;
    const props = node.props;
    if (
      props["aria-label"] != null ||
      props["aria-labelledby"] != null ||
      props.title != null ||
      props.role != null ||
      props.dangerouslySetInnerHTML != null
    )
      return false;
    return isPlaceholderText(props.children);
  }
  return node == null || node === false || isPlaceholderText(node);
}

/** The `loadMore` prop: the paging state plus the footer's own labels. */
export type DataListLoadMoreProps = Omit<LoadMoreProps, "className" | "ref">;

/**
 * The list's phone posture (a touch screen, the list under 30rem): rows are a title and one meta
 * line, with no column header and no checkboxes in sight until a long press starts a selection;
 * both come back while anything is selected (Select all, and each row's tick). They are visually
 * hidden, not removed: a screen reader still reads the column names and reaches every checkbox,
 * and a keyboard tabs to them (focus shows the header or the checkbox's cell). Sorting stays the
 * toolbar's (a header that is the list's only sort control stays, `headerSorts`).
 */
const PHONE_HEADER_CLASS =
  "pointer-coarse:@max-[30rem]/data-list:[&>thead:not(:focus-within)]:sr-only";
/**
 * The checkboxes, likewise; a keyboard's focus on one shows its cell. A grey row's box cell is hidden
 * the same way, so it keeps its column: gone, the next page's grey rows would shift the rows above.
 */
const PHONE_BOXES_CLASS =
  "pointer-coarse:@max-[30rem]/data-list:[&_[data-slot=data-table-selection-cell]:not(:focus-within)]:sr-only pointer-coarse:@max-[30rem]/data-list:[&_[data-slot=data-list-skeleton-row]>td:first-child]:sr-only";
/** The hidden checkboxes' row starts at the next cell: on the page's edge, its fill rounded there. */
const PHONE_BOXES_EDGE_CLASS =
  "pointer-coarse:@max-[30rem]/data-list:[&_[data-slot=data-table-selection-cell]:not(:focus-within)+:is(td,th)]:ps-0 pointer-coarse:@max-[30rem]/data-list:[&_[data-slot=data-table-selection-cell]:not(:focus-within)+td]:before:rounded-s-item pointer-coarse:@max-[30rem]/data-list:[&_[data-slot=data-list-skeleton-row]>td:first-child+td]:ps-0";

/** A row's own box, in the list and on a card. */
const ROW_BOXES =
  ':is([data-slot="data-table-selection-cell"], [data-slot="data-list-lead"], [data-slot="data-list-card-select"]) [role="checkbox"]';
/** What the scrollers around `node` show of it, top and bottom, less what is stuck over them. */
function shownBand(node: HTMLElement): { top: number; bottom: number } {
  let top = 0;
  let bottom = window.innerHeight;
  const stuck: DOMRect[] = [];
  for (let el = node; el.parentElement; el = el.parentElement) {
    const parent = el.parentElement;
    // Something stuck over `node` stands beside one of its ancestors: it never leaves its parent.
    for (const beside of parent.children)
      if (beside !== el && getComputedStyle(beside).position === "sticky")
        stuck.push(beside.getBoundingClientRect());
    if (parent === document.body) break;
    if (getComputedStyle(parent).overflowY !== "visible") {
      const box = parent.getBoundingClientRect();
      const start = box.top + parent.clientTop;
      top = Math.max(top, start);
      bottom = Math.min(bottom, start + parent.clientHeight);
    }
  }
  // Nearest the edge first, so bars that stack add up. One in its own place further in hides nothing.
  for (const bar of [...stuck].sort((a, b) => a.top - b.top))
    if (bar.top <= top + 1) top = Math.max(top, bar.bottom);
  for (const bar of [...stuck].sort((a, b) => b.bottom - a.bottom))
    if (bar.bottom >= bottom - 1 && bar.top > top)
      bottom = Math.min(bottom, bar.top);
  return { top, bottom };
}

/** Where focus is never taken from: the person is typing, or choosing, there. */
const TYPING =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** A cell on a row of several lines holds the first of them (see the table's own classes). */
const FIRST_LINE_CELL =
  "group-has-[[data-slot=data-list-secondary],[data-slot=data-list-merged]]/data-list-row:align-top";

/** The box column's cell on a row that can't be selected: the column's width, no box. */
function NoBoxCell({ className }: { className?: string }) {
  return (
    <TableCell
      aria-hidden
      data-slot="data-table-selection-cell"
      className={cn("w-0", className)}
    />
  );
}

/** A lead holding a face, a logo or a tile: as tall as its text, up to two lines. */
const TALL_LEAD =
  "has-[[data-slot=avatar],[data-slot=logo],[data-slot$=-tile]]:max-h-[2lh] has-[[data-slot=avatar],[data-slot=logo],[data-slot$=-tile]]:self-stretch";

/**
 * A row's box in its lead's place (`selectionPlacement="lead"`): under the pointer, at a keyboard's
 * focus, and while the list is being selected. It is always there for a keyboard and a screen
 * reader. A lead that is a control gives way only while the list is being selected.
 */
function LeadBox({
  lead,
  picking,
  checked,
  onToggle,
  label,
  ...props
}: Omit<React.ComponentProps<"span">, "children" | "onToggle"> & {
  lead: React.ReactNode;
  picking: boolean;
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <span
      data-slot="data-list-lead"
      className={cn(
        "group/lead grid shrink-0 place-items-center *:col-start-1 *:row-start-1",
        TALL_LEAD,
      )}
      {...props}
    >
      <span
        data-slot="data-list-lead-mark"
        className={cn(
          "flex",
          picking
            ? "invisible"
            : "transition-opacity duration-instant ease-standard group-hover/data-list-row:opacity-0 group-has-[[data-slot=data-list-lead-mark]_:is(a,button)]/lead:opacity-100 group-has-[[role=checkbox]:focus-visible]/lead:opacity-0",
        )}
      >
        {lead}
      </span>
      <Checkbox
        checked={checked}
        onCheckedChange={onToggle}
        aria-label={label}
        className={cn(
          !picking &&
            "pointer-events-none opacity-0 group-hover/data-list-row:pointer-events-auto group-hover/data-list-row:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 group-has-[[data-slot=data-list-lead-mark]_:is(a,button)]/lead:not-focus-visible:pointer-events-none group-has-[[data-slot=data-list-lead-mark]_:is(a,button)]/lead:not-focus-visible:opacity-0",
        )}
      />
    </span>
  );
}

/** A quiet group's label among its section's rows (`DataListSection.groups`), over their titles. */
function GroupLabelRow({
  label,
  colSpan,
  boxColumn,
  lead,
}: {
  label: React.ReactNode;
  colSpan: number;
  boxColumn: boolean;
  /** The width the rows' lead takes, as a class; none when they have no lead. */
  lead: string | null;
}) {
  return (
    <TableRow
      data-slot="data-list-group-label"
      className="border-b-0 [&&&]:[--row-fill-color:transparent]"
    >
      {boxColumn ? <NoBoxCell /> : null}
      <TableHead
        scope="rowgroup"
        colSpan={colSpan}
        className="h-auto pt-3 pb-0.5 text-xs font-normal text-muted-foreground"
      >
        <span className="flex gap-3">
          {lead ? <span aria-hidden className={cn("shrink-0", lead)} /> : null}
          {label}
        </span>
      </TableHead>
    </TableRow>
  );
}

/**
 * True when a click event originated from an interactive descendant of the row
 * (a checkbox, nested button/link, form control, …) rather than the row itself.
 * Used to gate row activation so those controls keep their own behaviour without
 * also firing `onRowClick`. Robust at the root — works for any interactive
 * descendant, not just the selection checkbox.
 */
function isFromInteractiveDescendant(
  event: React.MouseEvent<HTMLElement>,
): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  // The row itself — a card that is a `role="button"` — and anything around it are not a
  // control in the row, so a press on its text still activates it. (A portalled menu's item is
  // outside the row's DOM yet inside it in React, so it is never ruled out by position.)
  const control = target.closest(INTERACTIVE_SELECTOR);
  return control != null && !control.contains(event.currentTarget);
}

/**
 * The first cell's link: `<a>` or the host's router link, carrying the row's href. Not
 * `useRender`: it lets the render element's own props win, and `rowLinkRender` is one template
 * shared by every row (`<Link href="" />` satisfies a router's required `href`), so the row's
 * href has to win over the template's instead. No focus tint of its own (nor on the injected row
 * button) in an unchecked row: the row carries the focus cue, so the global tint painted a second,
 * rounded box behind the first cell when focus returned to it (a drawer closing on that row). A
 * checked row keeps it: its wash already matches the focus wash, so the tint is the cue there.
 */
function RowLink({
  href,
  render,
  children,
}: {
  href: string;
  render?: React.ReactElement;
  children: React.ReactNode;
}) {
  const props = {
    href,
    "data-slot": "data-list-row-link",
    // `align-top`: on the baseline, the line's strut adds a descender under the box and the title
    // sits 1.5px above the row's centre, off its checkbox.
    className:
      "-mx-1 -my-0.5 inline-flex max-w-full items-center rounded-inline px-1 py-0.5 align-top text-start text-inherit no-underline hover:no-underline focus-visible:no-underline [tr:not([data-selected])_&]:focus-visible:bg-none",
    children,
  };
  if (render) {
    return React.cloneElement(
      render,
      mergeProps(render.props as object, props) as object,
    );
  }
  return <AppLink {...props} />;
}

/** A section's count as a screen reader hears it, by default (`sectionCountLabel`). */
const rowCount = (n: number) => `${n} ${n === 1 ? "row" : "rows"}`;

/*
 * `DataList`'s default `getRowId` and `dragItemsLabel`, kept at module level: an arrow function as
 * a destructuring default makes the React Compiler skip the whole component (BuildHIR
 * `lowerReorderableExpression`), so every parent render re-rendered every row.
 */
function indexRowId(_row: unknown, index: number): string {
  return String(index);
}
function itemsLabel(count: number): string {
  return count === 1 ? "1 item" : `${count} items`;
}

/**
 * `stagger` (DS-2.31): the row bodies wear `motion-stagger` the first time rows show; once the
 * entrance has played (eight steps of `duration-stagger-step` after `duration-quick`) they carry
 * `data-stagger-done`, so later renders — a refresh, a sort, the next page — show at once.
 */
function useStaggerOnce(active: boolean) {
  const [state, setState] = React.useState<"idle" | "playing" | "done">("idle");
  React.useEffect(() => {
    if (!active || state !== "idle") return;
    setState("playing");
  }, [active, state]);
  React.useEffect(() => {
    if (state !== "playing") return;
    const timer = window.setTimeout(() => setState("done"), 400);
    return () => window.clearTimeout(timer);
  }, [state]);
  if (state === "idle" && !active) return {};
  return {
    className: "motion-stagger",
    "data-stagger-done": state === "done" ? "" : undefined,
  };
}

/**
 * `DataList<T>` — a generic, typed data table with row selection, sortable
 * columns, a skeleton loading state, and an empty state. Built on
 * {@link Table} plus the shared `data-table-parts` chrome it has in common with
 * `DataGrid`; every visual value is a semantic token.
 *
 * Selection and sort are both controllable — pass `selectedIds`/`onSelectionChange`
 * and `sort`/`onSortChange` to lift the state, or omit them for the built-in
 * uncontrolled behaviour. Sorting only *signals* intent via `onSortChange`; the
 * parent re-orders `data` (so server-side and client-side sorting share one API).
 *
 * **It never forces horizontal scroll.** Every column carries a `minWidth`
 * budget (default 120) and a `mobile` posture (default `"merge"`), shared with
 * `DataGrid`: once the measured container is too narrow, overflow columns stack
 * into the primary (first) column's cell, `mobile: "hidden"` columns drop and
 * are counted in a visible hint the table is described by, and
 * `mobile: "visible"` columns never hide. **Fill and fit:** the primary (first)
 * column is the FILL column — it takes the width the others leave, its text
 * wraps anywhere, and a plain value clamps at two lines with the full value in
 * its tooltip. Every other column is a FIT column, sized to its content and kept
 * on one line, and a header never breaks. If the table still overflows once
 * revelation has run (a long unbroken value inside a custom render, a one-line
 * mono id), it is squeezed (`data-squeezed`): the fill cell, and the text a
 * custom `render` puts in it, may then break anywhere — a `truncate` span wraps,
 * a Badge grows taller. Controls and fixed-size content (a Button or any native
 * control, an Avatar, a Kbd, an icon) are left whole. If it STILL overflows, or
 * the fill column is left narrower than its own `minWidth`, one more column
 * merges into the primary cell, until it fits. Only when nothing is left to
 * merge (the primary and `mobile: "visible"` columns) and it still overflows is
 * it strained (`data-strained`): the fit cells release as well, and a header
 * wraps between its words — never inside one. A
 * merged value always wraps, whatever the primary column's own posture, so a
 * `mono` or end-aligned first column cannot pin the stack to one line. When the active sort's column is merged or
 * hidden, a "Sorted by …" line under the table (which describes it) keeps the
 * order discoverable. The server render shows every column (LAY-9's declared
 * answer); the client corrects the split before first paint.
 *
 * The table, those status lines and the optional `toolbar`/`footer` always
 * render inside one `data-slot="data-list-root"` stack, so nothing DataList
 * adds ever lands as a stray child of the host's own layout.
 *
 * For host composition it exposes presentational affordances — `onRowClick` (makes
 * rows activatable via click + Enter/Space), and the `toolbar` / `footer` slots
 * (mount points above/below the table for the host's own search bar / pagination).
 * These carry no data logic; the host still owns the query, filtering, and paging.
 *
 * **Scope (presentational core — G7 app-coupled split).** This is the *presentational*
 * data table: columns, render functions, row selection, sortable-header signalling,
 * skeleton loading, the empty state, activatable rows (`onRowClick`), and the
 * `toolbar`/`footer` composition slots. It deliberately does **not** own data-fetching
 * or app-coupled data-management behaviour. The platform's richer data surface is
 * either **composed by the host app** around this primitive (search/filtering,
 * pagination, view persistence — it owns the query, the URL/persisted view state, and
 * the filtered/paged `data` it passes in) or **shipped as sibling components**:
 * `SortableList` (reordering), `Board` (Kanban), and `DataGrid` (grouping, inline
 * editing, multi-key sort, virtualization). Drop the host's own search/filter controls into `toolbar`
 * and its pagination into `footer`; pass `DataList` the already-filtered, already-paged rows.
 *
 * @example
 * // Minimal, read-only
 * <DataList
 *   columns={[
 *     { key: 'name', header: 'Name' },
 *     { key: 'role', header: 'Role' },
 *   ]}
 *   data={users}
 *   getRowId={(u) => u.id}
 * />
 *
 * @example
 * // Selectable + sortable, controlled
 * const [selected, setSelected] = React.useState<Set<string>>(new Set());
 * const [sort, setSort] = React.useState<SortState | null>(null);
 * <DataList
 *   columns={[
 *     { key: 'name', header: 'Name', sortable: true },
 *     { key: 'email', header: 'Email' },
 *     { key: 'amount', header: 'Amount', align: 'end', sortable: true,
 *       className: 'tabular-nums' },
 *     { key: 'ref', header: 'Reference', mono: true },
 *   ]}
 *   data={sortRows(rows, sort)}
 *   getRowId={(r) => r.id}
 *   selectable
 *   selectedIds={selected}
 *   onSelectionChange={setSelected}
 *   sort={sort}
 *   onSortChange={setSort}
 * />
 *
 * @example
 * // Activatable rows + host-owned toolbar/footer slots
 * <DataList
 *   columns={columns}
 *   data={pageRows}
 *   getRowId={(r) => r.id}
 *   onRowClick={(row) => router.push(`/users/${row.id}`)}
 *   toolbar={<SearchInput value={q} onValueChange={setQ} />}
 *   footer={<DataListPager page={page} pageSize={25} total={total} onPageChange={setPage} />}
 * />
 */
export function DataList<T>({
  columns,
  data: rawData,
  getRowId = indexRowId,
  selectable = false,
  selectionPlacement = "column",
  selecting: selectingProp = false,
  onSelectingChange,
  canSelectRow,
  selectedIds,
  onSelectionChange,
  selectionActions,
  selectionLabel,
  selectionSecondaryActions,
  selectionMoreLabel,
  clearSelectionLabel,
  selectionBarLabel,
  onDropInto,
  canDropInto,
  onReorderRow,
  canReorderRow,
  canDropOnRow,
  onDropFilesOnRow,
  onFilesOverRow,
  dragScope,
  canMoveItem,
  dragItemsLabel = itemsLabel,
  sort,
  onSortChange,
  loading = false,
  loadingRows = 5,
  loadingRow,
  stagger = false,
  empty,
  emptyState,
  onRowClick: onRowClickProp,
  onRowOpen,
  activeRowId,
  actionsRef,
  getRowHref,
  rowLinkRender,
  rowProps,
  mergedLayout = "stack",
  getRowLabel,
  toolbar,
  footer,
  loadMore,
  sections,
  getRowSection,
  getRowGroup,
  groupState,
  defaultGroupState,
  onGroupStateChange,
  sectionCountLabel,
  formatSectionCount = displayCount,
  getRowParentId,
  collapsedParents: collapsedParentsProp,
  onCollapsedParentsChange,
  sortMode = "manual",
  noResults,
  highlightedIds,
  keyboardNavigation = false,
  cursorId,
  onCursorChange,
  rowActions,
  rowActionsLabel,
  trailing,
  trailingHeader,
  headerHidden = false,
  variant = "default",
  view,
  density = "comfortable",
  onDensityChange,
  defaultView = "list",
  onViewChange,
  views = ["grid", "list"],
  viewStorageKey,
  gridSize = "default",
  gridDensity = "default",
  renderCard,
  thumbnailFallback,
  onMove,
  boardCard,
  onAddToSection,
  addLabel,
  addPlacement,
  boardTrailing,
  hiddenSections,
  onShowSection,
  onHideSection,
  collapsedSections,
  onCollapsedSectionsChange,
  boardHeight,
  className,
  "aria-busy": ariaBusy,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...tableProps
}: DataListProps<T>) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const staggerProps = useStaggerOnce(
    stagger && !loading && rawData.length > 0,
  );
  // Compact density is ONE line per row: merged values join the primary value's line.
  const compactLine = density === "compact";
  const firstLine = !compactLine && FIRST_LINE_CELL;
  const lineLayout = compactLine ? "line" : mergedLayout;
  // On a phone a `line` list's folded values are running text; a compact row is one line by definition.
  const phoneLine = lineLayout === "line" && !compactLine;
  // The boxes take the first column's lead, or a column of their own.
  const leadBoxes =
    selectable &&
    selectionPlacement === "lead" &&
    (columns[0]?.thumbnail != null || columns[0]?.leading != null);
  const boxColumn = selectable && !leadBoxes;
  const loadingStatusId = React.useId();
  const hiddenHintId = React.useId();
  const sortHintId = React.useId();

  // ---- responsive column revelation (shared with DataGrid) ----------------
  // Upstream's `Table` owns its `table-container` overflow div and forwards
  // nothing to it, so the table's ref reaches it through `parentElement`. That
  // div is `w-full` and clips its own overflow, so its width is the width the
  // columns must fit, independent of how wide the table currently renders.
  // The standard row-actions column, always last.
  const shownColumns = React.useMemo(
    () =>
      trailing
        ? [
            ...columns,
            trailingColumn<T>({
              trailing,
              header: trailingHeader,
              getRowLabel: (row) => getRowLabel?.(row) ?? "row",
              actions: rowActions,
              actionsLabel: rowActionsLabel,
            }),
          ]
        : rowActions
          ? [
              ...columns,
              rowActionsColumn<T>({
                getRowLabel: (row) => getRowLabel?.(row) ?? "row",
                actions: rowActions,
                actionsLabel: rowActionsLabel,
                key: "__row-actions",
              }),
            ]
          : columns,
    [
      columns,
      rowActions,
      rowActionsLabel,
      getRowLabel,
      trailing,
      trailingHeader,
    ],
  );
  // A column's own width is the room it needs, too.
  const allColumns = React.useMemo(
    () =>
      shownColumns.some((col, index) => index > 0 && col.width != null)
        ? shownColumns.map((col, index) =>
            index > 0 && col.width != null
              ? { ...col, minWidth: col.width }
              : col,
          )
        : shownColumns,
    [shownColumns],
  );

  const [measureRef, containerWidth] = useContainerWidth();
  const tableNode = React.useRef<HTMLTableElement | null>(null);
  const measureContainer = React.useCallback(
    (node: HTMLTableElement | null) => {
      tableNode.current = node;
      measureRef(node?.parentElement ?? null);
    },
    [measureRef],
  );
  const tableRef = React.useMemo(
    () => mergeRefs(measureContainer, ref),
    [measureContainer, ref],
  );
  // The last rungs. Revelation budgets columns by `minWidth`, but a value can still be wider
  // than its budget — a long unbroken name, a one-line mono identifier in the first column, a
  // fit column whose one-line values outgrow theirs. Measured in a layout effect, so each lands
  // before paint:
  //  1. SQUEEZE — the table overflows its container: the FILL (primary) cell, and the text a
  //     custom render puts in it, releases its one-line posture and may break anywhere. Fit
  //     cells and headers never do — they would break short labels mid-word.
  //  2. MERGE — it still overflows, or the fill column is left narrower than its own budget:
  //     one more column merges into the primary cell (`extraOverflow`), repeated until it fits
  //     or only the primary and `visible` columns are left.
  //  3. STRAIN — still overflowing with nothing left to merge (several `visible` columns of
  //     unbreakable content): the fit cells release too, and headers wrap between words.
  // The verdict starts from nothing only when the width, the columns, the density or loading change
  // (`sameFitInputs`), so a host that writes its columns inline keeps it across renders. Every render
  // still measures, so a value that grows past its column advances it at once.
  // Going back needs no word from the host. A folded value moves to a cell of its own by being
  // mounted again, which costs it what it holds (a half-typed field, an open menu, a loaded photo),
  // so it moves only when it fits: once the folded values, measured where they stand, are narrower
  // than when the fit settled, or there is more room (`foldsThatFit`). And never under someone: while
  // focus or an open popup is in the table the move waits until it leaves (`waitUntilUnused`).
  const [groups, commitGroups] = useControlledState<GroupState>(
    groupState,
    defaultGroupState ?? EMPTY_GROUP_STATE,
    onGroupStateChange,
  );
  const fitKey: FitInputs = {
    containerWidth,
    layout: [density, lineLayout, ...allColumns.map(columnLayoutKey)].join("|"),
    loading,
    selectable: boxColumn,
  };
  const [fitState, setFitState] = React.useState<{
    key: FitInputs;
    squeezed: boolean;
    extra: number;
    strained: boolean;
  } | null>(null);
  const fit =
    fitState && sameFitInputs(fitState.key, fitKey)
      ? fitState
      : { key: fitKey, squeezed: false, extra: 0, strained: false };
  const { squeezed, strained } = fit;
  const settledFit = React.useRef<{
    key: FitInputs;
    fit: typeof fitState;
    /** What the cells said, for a table that is folded or squeezed. */
    said: string;
    rows: readonly unknown[];
  } | null>(null);
  // Each measured fold by column key, the rightmost first.
  const folds = React.useRef(new Map<string, FoldedColumn>());
  const headerShown = React.useRef(true);
  // The last element focused in the table's React tree, a popup's included.
  const focused = React.useRef<Element | null>(null);
  const stopWaiting = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stopWaiting.current?.(), []);
  const [, refit] = React.useReducer((count: number) => count + 1, 0);
  const { visibleColumns, mergedColumns, hiddenColumns } = React.useMemo(
    () =>
      revealColumns(
        allColumns,
        containerWidth,
        boxColumn ? SELECTION_COLUMN_WIDTH : 0,
        fit.extra,
      ),
    [allColumns, containerWidth, boxColumn, fit.extra],
  );
  React.useLayoutEffect(() => {
    if (containerWidth == null) return;
    const table = tableNode.current;
    const container = table?.parentElement;
    if (!table || !container) return;
    // An empty list hides its header and has no cells: nothing to fit until rows come.
    if (!loading && rawData.length === 0) return;
    const overflowing = container.scrollWidth > container.clientWidth + 1;
    // Whether the header takes its place in the table: out of sight, its cells are 1px wide.
    const headShown =
      table.tHead != null &&
      getComputedStyle(table.tHead).position !== "absolute";
    // The columns' widths come from a row; from the header only while there is none.
    const cells =
      table.querySelector<HTMLTableRowElement>('[data-slot="data-list-row"]')
        ?.cells ?? (headShown ? table.tHead?.rows[0]?.cells : undefined);
    const widthOf = (index: number) =>
      cells?.[index + (boxColumn ? 1 : 0)]?.getBoundingClientRect().width ?? 0;
    const fillBudget = Math.min(
      allColumns[0]?.minWidth ?? DEFAULT_COLUMN_MIN_WIDTH,
      containerWidth - (boxColumn ? SELECTION_COLUMN_WIDTH : 0),
    );
    const fillWidth = widthOf(0);
    // Starved: the table already spans its container and the fit columns still leave the fill
    // column less than its budget. A table narrower than its container is never starved — its
    // fill value is simply short.
    const starved =
      cells != null &&
      visibleColumns.length > 1 &&
      table.getBoundingClientRect().width + 1 >= container.clientWidth &&
      fillWidth + 1 < fillBudget;
    if (fit.extra === 0) {
      folds.current.clear();
      headerShown.current = headShown;
    }
    const settledHere =
      settledFit.current != null &&
      sameFitInputs(settledFit.current.key, fit.key);

    /** Whether someone is in the table: focus or an open popup, in the columns at `from` and on. */
    const inUse = (from = 0): boolean => {
      const active = table.ownerDocument.activeElement;
      const parts = Array.from(table.querySelectorAll(OPEN_POPUP));
      if (active && table.contains(active)) parts.push(active);
      // Focus in a popup drawn elsewhere: whose it is can't be told, so it counts for every column.
      else if (active && active === focused.current) return true;
      return parts.some((part) => {
        const cell = part.closest<HTMLTableCellElement>("td, th");
        return !cell || cell.cellIndex >= from;
      });
    };
    /** Measures again once nobody is in the table. */
    const waitUntilUnused = () => {
      if (stopWaiting.current) return;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const look = () => {
        clearTimeout(timer);
        // After the event: focus is nowhere between leaving one control and reaching the next.
        timer = setTimeout(() => {
          if (table.isConnected && inUse()) return;
          stopWaiting.current?.();
          refit();
        });
      };
      const page = table.ownerDocument;
      const popups = new MutationObserver(look);
      popups.observe(table, {
        subtree: true,
        attributeFilter: ["data-popup-open", "aria-expanded"],
      });
      page.addEventListener("focusout", look);
      page.addEventListener("focusin", look);
      stopWaiting.current = () => {
        clearTimeout(timer);
        popups.disconnect();
        page.removeEventListener("focusout", look);
        page.removeEventListener("focusin", look);
        stopWaiting.current = null;
      };
    };
    /** The table stands as it is, unless its cells now hold less than when it last did. */
    const settle = () => {
      const last = settledFit.current;
      const hidden = new Map(
        hiddenColumns
          .filter((column) => folds.current.has(column.key))
          .map((column) => [
            column.key,
            Math.max(
              ...rawData.map(
                (row, index) =>
                  nodeWords(
                    renderCell(column, row, index, getRowId(row, index), false),
                  ).length,
              ),
            ),
          ]),
      );
      // Digits are one width, near enough, so a running time ("12s") says nothing new.
      const said =
        folds.current.size > 0 || fit.squeezed || fit.strained
          ? `${table.textContent.replace(/\d/g, "0")}|${table.getElementsByTagName("*").length}|${Math.round(widthOf(0))}|${Array.from(hidden.values()).join()}`
          : "";
      const changed = last?.fit !== fit || last.said !== said;
      // The squeeze and the strain only restyle: nothing is mounted again by trying without them.
      if (
        changed &&
        last?.fit === fit &&
        (fit.strained || (fit.squeezed && fit.extra === 0))
      ) {
        setFitState({ ...fit, squeezed: false, strained: false });
        return;
      }
      if (
        folds.current.size > 0 &&
        (changed || !sameRows(last.rows, rawData))
      ) {
        const fresh = Array.from(folds.current.values()).some(
          (fold) => fold.held == null,
        );
        // What the fill column can give up: all above its budget, or above what its own cells need.
        const spare =
          container.clientWidth -
          (table.getBoundingClientRect().width - widthOf(0)) -
          fillBudget;
        let measured = measureFolds(table, folds.current, fresh);
        for (const [key, length] of hidden) measured.held.set(key, length);
        const { held } = measured;
        const loosened =
          fresh ||
          Array.from(folds.current).some(
            ([key, fold]) =>
              hasLoosened(key, fold, held, fold.room, hidden, rawData) ||
              spare > fold.room + 1,
          );
        // The table's least width takes two layouts of every row, so only once something loosened.
        if (loosened && !fresh)
          measured = measureFolds(table, folds.current, true);
        const room = Math.min(spare, container.clientWidth - measured.least);
        if (fresh) {
          for (const [key, fold] of folds.current) {
            fold.held ??= held.get(key) ?? 0;
            fold.room = room;
            fold.rows = rawData;
          }
        } else if (loosened) {
          const back = foldsThatFit(folds.current, held, room, hidden, rawData);
          if (back > 0 && inUse()) {
            waitUntilUnused();
            return;
          }
          if (back > 0) {
            for (const key of Array.from(folds.current.keys()).slice(-back))
              folds.current.delete(key);
            setFitState({
              key: fit.key,
              squeezed: false,
              strained: false,
              extra: fit.extra - back,
            });
            return;
          }
        }
      }
      settledFit.current = { key: fit.key, fit, said, rows: rawData };
    };

    if (!overflowing && !starved) {
      settle();
      return;
    }
    if (overflowing && !fit.squeezed) {
      setFitState({ ...fit, squeezed: true });
      return;
    }
    // Merge as many columns as the measured deficit needs in ONE step, from the right — one per
    // render would take a synchronous update per column and could hit React's nested-update limit.
    const heads = Array.from(table.tHead?.rows[0]?.cells ?? []).slice(
      boxColumn ? 1 : 0,
    );
    const deficit = Math.max(
      container.scrollWidth - container.clientWidth,
      starved ? fillBudget - fillWidth : 0,
    );
    const taken: number[] = [];
    let freed = 0;
    for (let index = visibleColumns.length - 1; index > 0; index--) {
      if (visibleColumns[index]!.mobile === "visible") continue;
      taken.push(index);
      freed += widthOf(index);
      if (freed >= deficit) break;
    }
    if (taken.length > 0) {
      // A value that grew in a table already standing: folding it now would take the field being
      // typed in with it. A new width or new columns can't wait.
      if (settledHere && inUse(taken.at(-1)! + (boxColumn ? 1 : 0))) {
        waitUntilUnused();
        return;
      }
      for (const index of taken) {
        const head = heads[index];
        if (!head) continue;
        const style = getComputedStyle(head);
        const inset =
          parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        const words = table.ownerDocument.createRange();
        words.selectNodeContents(head);
        folds.current.set(visibleColumns[index]!.key, {
          width: widthOf(index),
          inset,
          head: headerShown.current
            ? inset + words.getBoundingClientRect().width
            : Infinity,
          held: null,
          room: 0,
          rows: rawData,
        });
      }
      setFitState({ ...fit, extra: fit.extra + taken.length });
    }
    // 3. STRAIN — nothing is left to merge and it still overflows: the fit cells release too.
    else if (overflowing && !fit.strained)
      setFitState({ ...fit, strained: true });
    else settle();
  });

  // Sort state — controlled when `sort` is provided (even as null), else internal.
  const [activeSort, commitSort] = useControlledState<SortState | null>(
    sort,
    null,
    onSortChange,
  );
  // A controlled sort with no `onSortChange` is set elsewhere (a toolbar): the headers show it
  // read-only — the glyph and `aria-sort` — and never sort on a click.
  const sortLocked = sort !== undefined && onSortChange === undefined;
  const handleSort = React.useCallback(
    (key: string) => {
      // One key at a time: DataList only SIGNALS intent, and a presentational
      // table that asked its host to honour a priority list would be pretending
      // to own ordering it does not own.
      const first =
        allColumns.find((col) => col.key === key)?.sortFirst ?? "asc";
      if (activeSort?.key !== key) {
        commitSort({ key, direction: first });
        return;
      }
      // first → the other → none
      commitSort(
        activeSort.direction === first
          ? { key, direction: first === "asc" ? "desc" : "asc" }
          : null,
      );
    },
    [activeSort, commitSort, allColumns],
  );

  // Client-side ordering: `sortMode="client"`, or a column that brings its own `compare`.
  const sortedData = React.useMemo(() => {
    if (!activeSort) return rawData;
    const col = allColumns.find((c) => c.key === activeSort.key);
    if (!col || (sortMode !== "client" && !col.compare)) return rawData;
    const cmp =
      col.compare ??
      ((a: T, b: T) =>
        defaultCompare(
          (a as Record<string, unknown>)[col.key],
          (b as Record<string, unknown>)[col.key],
        ));
    const sign = activeSort.direction === "desc" ? -1 : 1;
    return [...rawData].sort((a, b) => sign * cmp(a, b));
  }, [rawData, activeSort, allColumns, sortMode]);
  const data = sortedData;

  // ---- view (list | grid | board), remembered for the session ------------
  const [activeView, commitView] = useControlledState<DataListView>(
    view,
    defaultView,
    onViewChange,
  );
  const listLabel = (tableProps as { "aria-label"?: string })["aria-label"];
  const storageKeyFor = React.useCallback(
    () =>
      viewStorageKey ??
      `data-list-view:${typeof window === "undefined" ? "" : window.location.pathname}:${listLabel ?? ""}`,
    [viewStorageKey, listLabel],
  );
  const restoredView = React.useRef(false);
  React.useEffect(() => {
    if (!onViewChange || restoredView.current) return;
    restoredView.current = true;
    try {
      const stored = window.sessionStorage.getItem(storageKeyFor());
      if (
        stored &&
        stored !== activeView &&
        (views as readonly string[]).includes(stored)
      )
        commitView(stored as DataListView);
    } catch {
      // Storage can be unavailable (private mode, blocked site data); the view just isn't remembered.
    }
  }, [onViewChange, storageKeyFor, activeView, views, commitView]);
  const changeView = React.useCallback(
    (next: DataListView) => {
      try {
        window.sessionStorage.setItem(storageKeyFor(), next);
      } catch {
        // See above.
      }
      commitView(next);
    },
    [commitView, storageKeyFor],
  );

  const rowIds = React.useMemo(
    () => data.map((row, i) => getRowId(row, i)),
    [data, getRowId],
  );

  // ---- nested rows (`getRowParentId`, list view only) ------------------------------------------
  // `parentOf`: a nested row's index → its parent's; `childrenOf`: a parent's nested rows in
  // `data` order. One level: a row whose parent is itself nested stays top-level.
  const nesting = React.useMemo(() => {
    if (!getRowParentId || activeView !== "list") return null;
    const indexById = new Map(rowIds.map((id, index) => [id, index]));
    const parentIndex = (index: number) => {
      const id = getRowParentId(data[index]!);
      const at = id == null ? undefined : indexById.get(id);
      return at === index ? undefined : at;
    };
    const parentOf = new Map<number, number>();
    const childrenOf = new Map<number, number[]>();
    data.forEach((_, index) => {
      const parent = parentIndex(index);
      if (parent === undefined || parentIndex(parent) !== undefined) return;
      parentOf.set(index, parent);
      const siblings = childrenOf.get(parent);
      if (siblings) siblings.push(index);
      else childrenOf.set(parent, [index]);
    });
    return parentOf.size > 0 ? { parentOf, childrenOf } : null;
  }, [getRowParentId, activeView, rowIds, data]);
  const [collapsedParents, commitCollapsedParents] = useControlledState<
    readonly string[]
  >(
    collapsedParentsProp,
    [],
    onCollapsedParentsChange as ((ids: readonly string[]) => void) | undefined,
  );
  const folded = React.useMemo(
    () => new Set(collapsedParents),
    [collapsedParents],
  );
  /** Top-level rows of `indexes`, each followed by its nested rows unless it is folded. */
  const withNested = React.useCallback(
    (indexes: readonly number[]): number[] =>
      nesting
        ? indexes
            .filter((index) => !nesting.parentOf.has(index))
            .flatMap((index) =>
              folded.has(rowIds[index]!)
                ? [index]
                : [index, ...(nesting.childrenOf.get(index) ?? [])],
            )
        : [...indexes],
    [nesting, folded, rowIds],
  );
  /** How many rows `indexes` hold with their nested rows, folded or not (a section's count). */
  const nestedCount = (indexes: readonly number[]) =>
    indexes.reduce(
      (n, index) => n + 1 + (nesting?.childrenOf.get(index)?.length ?? 0),
      0,
    );
  const nestingOf = (index: number): DataListRowNesting | undefined => {
    if (!nesting) return undefined;
    const id = rowIds[index]!;
    const expanded = !folded.has(id);
    return {
      depth: nesting.parentOf.has(index) ? 1 : 0,
      children: nesting.childrenOf.get(index)?.length ?? 0,
      expanded,
      setExpanded: (next) => {
        if (next === expanded) return;
        commitCollapsedParents(
          next
            ? collapsedParents.filter((parent) => parent !== id)
            : [...collapsedParents, id],
        );
      },
    };
  };

  // A row's activation: `onRowOpen` (the peek) when set, else `onRowClick`.
  const onRowClick = React.useMemo(
    () =>
      onRowOpen || onRowClickProp
        ? (
            row: T,
            index: number,
            event: React.SyntheticEvent | null = null,
          ) => {
            if (onRowOpen) onRowOpen(rowIds[index]!, { event, index });
            else onRowClickProp!(row, index);
          }
        : undefined,
    [onRowOpen, onRowClickProp, rowIds],
  );
  /**
   * A row link that opens the peek: a plain click (or Enter) is taken over by `onRowOpen`; a
   * ⌘/Ctrl/Shift or middle click stays the link's own. The template's own `onClick` runs first.
   */
  const openingLink = (
    template: React.ReactElement | undefined,
    row: T,
    index: number,
  ): React.ReactElement | undefined => {
    if (!onRowOpen) return template;
    const base = template ?? <AppLink />;
    const own = (base.props as { onClick?: React.MouseEventHandler }).onClick;
    const id = rowIds[index]!;
    return React.cloneElement(base, {
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        own?.(event);
        if (event.defaultPrevented) return;
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        onRowOpen(id, { event, index });
      },
    } as object);
  };

  const selectableIds = React.useMemo(
    () =>
      canSelectRow
        ? rowIds.filter((_, index) => canSelectRow(data[index]!))
        : rowIds,
    [rowIds, data, canSelectRow],
  );
  const canSelectIds = React.useMemo(
    () => new Set(selectableIds),
    [selectableIds],
  );
  const {
    selected,
    allSelected,
    indeterminate,
    toggleAll,
    toggleRow,
    setSelected,
  } = useRowSelection({
    rowIds,
    selectableIds: canSelectRow ? canSelectIds : undefined,
    selectedIds,
    onSelectionChange,
  });
  // Every row shows its box: something is ticked, or the host asked for it.
  const picking = selectable && (selected.size > 0 || selectingProp);
  // A row that stops being selectable while it is ticked keeps its box, so it can be cleared.
  const isSelectable = (id: string) => canSelectIds.has(id) || selected.has(id);
  const noneSelectable = selectableIds.length === 0 && !allSelected;

  // Selecting begun outside the list (a menu, a button) brings the keyboard in, where Space and
  // Escape are heard. The page never scrolls for it.
  const wasSelecting = React.useRef(selectingProp);
  React.useEffect(() => {
    const started = selectingProp && !wasSelecting.current;
    wasSelecting.current = selectingProp;
    const root = rootRef.current;
    const from = document.activeElement;
    if (!started || !root || root.contains(from) || from?.matches(TYPING))
      return;
    const boxes = [...root.querySelectorAll<HTMLElement>(ROW_BOXES)];
    const band = shownBand(root);
    const inView = boxes.find((node) => {
      const box = node.getBoundingClientRect();
      return box.top >= band.top - 1 && box.bottom <= band.bottom + 1;
    });
    (inView ?? boxes[0])?.focus({ preventScroll: true });
  }, [selectingProp]);

  // One cell's content: `column.render` invoked as a plain function (see its
  // JSDoc), or the raw `row[key]`. Shared by a column's own cell and by the
  // primary cell's merged stack, so a merged value reads exactly as it would
  // in its own column.
  const renderCell = (
    col: DataListColumn<T>,
    row: T,
    index: number,
    rowId: string,
    isSelected: boolean,
  ): React.ReactNode =>
    col.render
      ? col.render(row, index, {
          rowId,
          columnKey: col.key,
          selected: isSelected,
          density,
          nesting: nestingOf(index),
        })
      : ((row as Record<string, React.ReactNode>)[col.key] ?? null);

  // Mouse-pointer convenience: clicking anywhere in the row activates it. A
  // `<tr>` may carry an `onClick` without an ARIA role (it keeps `role="row"`),
  // so this does NOT break table semantics. Keyboard / AT activation comes from
  // the real `<button>` injected into the first cell (below), not from the row.
  // Guarded so a click that originated from an interactive descendant (the
  // selection checkbox, a nested button/link, a form control, AND the injected
  // first-cell button itself) does NOT *also* fire — that control owns its
  // behaviour, preventing double-activation. The checkbox cell's
  // stopPropagation below is kept as defence in depth.
  const handleRowClick = React.useCallback(
    (event: React.MouseEvent<HTMLTableRowElement>, row: T, index: number) => {
      if (isFromInteractiveDescendant(event)) return;
      const link = event.currentTarget.querySelector<HTMLElement>(
        '[data-slot="data-list-row-link"]',
      );
      if (link) {
        // Forward the click to the row's real link with its modifiers, so ⌘/Ctrl/Shift and the
        // middle button open it where the browser would.
        link.dispatchEvent(
          new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            button: event.button,
            ctrlKey: event.ctrlKey,
            metaKey: event.metaKey,
            shiftKey: event.shiftKey,
            altKey: event.altKey,
          }),
        );
        return;
      }
      onRowClick?.(row, index, event);
    },
    [onRowClick],
  );

  // The active sort's column may have been merged or hidden, taking its header
  // (arrow and `aria-sort`) with it. Say what the order is instead.
  // An empty or no-results list has no columns to speak of: it never says some are hidden, or
  // how its (absent) rows are ordered.
  const sortSummary =
    activeSort && data.length > 0
      ? offscreenSortSummary([activeSort], allColumns, visibleColumns)
      : null;

  const colSpan = visibleColumns.length + (boxColumn ? 1 : 0);
  const columnsHidden = data.length > 0 && hiddenColumns.length > 0;
  const tableDescribedBy =
    [
      ariaDescribedBy,
      loading ? loadingStatusId : null,
      columnsHidden ? hiddenHintId : null,
      sortSummary ? sortHintId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const loadingStatus = loading ? (
    <div
      id={loadingStatusId}
      role="status"
      aria-live="polite"
      className="sr-only"
    >
      Loading rows
    </div>
  ) : null;

  // Revelation dropped something, or moved the sorted column out of the header
  // row. Saying so is the whole point: a column that vanishes with no
  // affordance is silent data loss, and a sort with no header is an order
  // nobody can read. The table is described by each line, so assistive
  // technology hears them with the table. They render AFTER the table inside
  // the root stack, so their appearing never moves the table in the tree (a
  // remount would drop focus inside it).
  // Hidden columns are said to assistive technology only (T13): on screen the dropped columns'
  // values already sit under each row's title, and a visible count read as noise.
  const statusLines =
    columnsHidden || sortSummary ? (
      <div
        data-slot="data-list-status"
        className={cn(
          "flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground",
          !sortSummary && "sr-only",
        )}
      >
        {columnsHidden ? (
          <p
            id={hiddenHintId}
            data-slot="data-list-hidden-hint"
            className="sr-only"
          >
            {hiddenColumns.length} column
            {hiddenColumns.length === 1 ? "" : "s"} hidden
          </p>
        ) : null}
        {sortSummary ? (
          <p id={sortHintId} data-slot="data-list-sort-hint">
            {sortSummary}
          </p>
        ) : null}
      </div>
    ) : null;

  // Quiet group labels stand over the titles, so every lead keeps one width.
  const fixedLead =
    leadBoxes ||
    (getRowGroup != null && (sections ?? []).some((s) => s.groups?.length));
  // A loading row holds the place of what its real row draws: the first column's media, and the
  // values folded under its title (a compact row keeps them on the title's own line).
  const loadingLines = compactLine ? 1 : (loadingRow?.lines ?? 1);
  const skeletonLead = loadingRow?.mark ? (
    <span
      className={cn(
        "flex shrink-0 items-center",
        // Beside two lines it stands in their middle, as the real mark does.
        loadingLines > 1 && "max-h-[2lh] self-stretch",
      )}
    >
      <Skeleton
        className={
          loadingRow.mark === "round" ? "rounded-full" : "rounded-tile"
        }
        style={{
          width: `calc(var(--spacing) * ${(loadingRow.size ?? 32) / 4})`,
          height: `calc(var(--spacing) * ${(loadingRow.size ?? 32) / 4})`,
        }}
      />
    </span>
  ) : columns[0]?.thumbnail ? (
    <Skeleton
      className={cn("shrink-0 rounded-tile", compactLine ? "size-6" : "size-8")}
    />
  ) : columns[0]?.leading ? (
    <span
      className={cn(
        "flex h-5 shrink-0 items-center",
        fixedLead && "min-w-5 justify-center",
      )}
    >
      <Skeleton className="size-4 rounded-mark" />
    </span>
  ) : undefined;
  const skeletonLines = compactLine
    ? 0
    : lineLayout === "line"
      ? Math.min(1, mergedColumns.length)
      : mergedColumns.length;

  const unmeasured = loading && containerWidth == null;
  const foldsUnmeasured = (column: DataListColumn<T>, index: number) =>
    unmeasured && index > 0 && column.mobile !== "visible"
      ? UNMEASURED_FOLD_CLASS
      : undefined;
  const skeletonCell = (_: unknown, index: number) => {
    const column = visibleColumns[index]!;
    const fixed = fixedCell(column, index);
    return {
      className: cn(
        fixed.className,
        column.className,
        foldsUnmeasured(column, index),
      ),
      style: fixed.style,
      barWidth: column.loadingWidth,
    };
  };

  const renderRow = (row: T, index: number) => {
    const id = rowIds[index]!;
    const isSelected = selected.has(id);
    const canSelect = selectable && isSelectable(id);
    const selectLabel = getRowLabel
      ? `Select ${getRowLabel(row)}`
      : `Select row ${index + 1}`;
    const href = getRowHref?.(row);
    const clickable = !!onRowClick || href !== undefined;
    const linkFirstCell =
      href !== undefined && visibleColumns[0]?.interactive !== true;
    // Inject the accessible row-activation button into the first cell —
    // but never when that first column is `interactive` (it already
    // renders its own focusable control, so wrapping would nest one
    // interactive element inside another).
    const injectRowButton =
      !!onRowClick &&
      href === undefined &&
      visibleColumns[0]?.interactive !== true;
    const {
      highlighted: highlightedProp,
      className: rowClassName,
      ...rowAttributes
    } = rowProps?.(row, index) ?? {};
    const highlighted =
      highlightedProp === undefined
        ? (highlightedIds?.has(id) ?? false)
        : highlightedProp;
    const drag = dragProps(id, row);
    return (
      <TableRow
        key={id}
        {...rowAttributes}
        {...drag}
        data-row-id={id}
        data-depth={nesting?.parentOf.has(index) ? 1 : undefined}
        data-highlighted={highlighted ? "" : undefined}
        data-slot="data-list-row"
        data-selected={isSelected ? "" : undefined}
        data-clickable={clickable ? "" : undefined}
        data-peek-active={activeRowId === id ? "" : undefined}
        onClick={clickable ? (e) => handleRowClick(e, row, index) : undefined}
        onAuxClick={
          href !== undefined
            ? (e) => {
                if (e.button === 1) handleRowClick(e, row, index);
              }
            : undefined
        }
        className={cn(
          "group/data-list-row [content-visibility:auto] [contain-intrinsic-size:auto_2.75rem]",
          // Hover is a faint wash only (the row-state ladder in `data-table-parts`): `TableRow`
          // already carries its `row-fill` (`ROW_HOVER_CLASS`), so the row does not repeat it.
          clickable &&
            "cursor-pointer [&_a]:no-underline [&_a:focus-visible]:no-underline [&_a:hover]:no-underline",
          // A highlighted row (`rowProps` → `highlighted`) eases into the selected wash: the cells'
          // `row-fill` shapes transition their colour; reduced motion drops the ease (global reset).
          highlighted &&
            "[--row-fill-color:var(--state-selected)] *:before:transition-colors *:before:duration-layout",
          // Keyboard focus anywhere in the row (FOC-13: a background tint, never a ring or a
          // bar): the row takes the soft focus tint in place of its hover wash.
          FOCUS_ROW_CLASS,
          tracksCursor && CURSOR_ROW_CLASS,
          // Drag into: the carried rows dim, and a target washes in the primary tint (in the
          // destructive tint when it refuses the drop) — `FolderTree`'s own drop vocabulary.
          drag &&
            "data-dragging:opacity-50 data-drop-invalid:[--row-fill-color:color-mix(in_oklab,var(--destructive)_10%,transparent)] data-drop-over:[--row-fill-color:color-mix(in_oklab,var(--primary)_10%,transparent)]",
          // Reorder: the seam is a 2px line in the drop-indicator blue across the row's top or
          // bottom edge, painted by every cell (a table row can't hold a positioned `::before`).
          drag && reorderable && DROP_EDGE_ROW_CLASS,
          // The row whose record is open beside the list (`activeRowId`): the accent wash.
          PEEK_ACTIVE_ROW_CLASS,
          rowClassName,
          // A checked row keeps a persistent half-`muted` wash through hover and press
          // (SP-06), light enough that a `secondary` Badge in it stays visible — see
          // `SELECTED_ROW_CLASS`. The checkbox is the authoritative selection cue, and its wash
          // comes last so neither `highlighted` nor a `rowProps` class can remove it.
          isSelected && SELECTED_ROW_CLASS,
        )}
      >
        {!boxColumn ? null : canSelect ? (
          <SelectionCell
            {...readShift}
            checked={isSelected}
            onToggle={() => toggleFromCheckbox(id)}
            label={selectLabel}
            className={firstLine || undefined}
          />
        ) : (
          <NoBoxCell className={firstLine || undefined} />
        )}
        {visibleColumns.map((col, colIdx) => {
          const raw = renderCell(col, row, index, id, isSelected);
          // The fill (primary) cell clamps a plain value at two lines. The full value is the
          // clipped text's tooltip (and its tap-toggle on touch) — except inside the row's own
          // link or button, where a second control would nest and a tap would also open the row:
          // there the clamp carries a `title`, and the record the row opens shows it whole. A
          // custom render owns its own.
          const plain =
            colIdx === 0 &&
            (typeof raw === "string" || typeof raw === "number");
          const value = !plain ? (
            raw
          ) : linkFirstCell || injectRowButton ? (
            <span
              className={compactLine ? "line-clamp-1" : "line-clamp-2"}
              title={String(raw)}
            >
              {raw}
            </span>
          ) : (
            <TruncatedText lines={compactLine ? 1 : 2} className="min-h-0">
              {raw}
            </TruncatedText>
          );
          // The first column's media (a thumbnail or a leading icon) leads the whole cell, so the
          // folded lines below the value share its text column (micro-craft 2).
          const leadsCell =
            colIdx === 0 && (col.thumbnail != null || col.leading != null);
          const content =
            col.thumbnail && !leadsCell ? (
              <span
                data-slot="data-list-thumbnail-cell"
                className="flex min-w-0 items-center gap-3"
              >
                <Thumbnail
                  size="sm"
                  {...thumbnailProps(col.thumbnail(row), thumbnailFallback)}
                  alt=""
                  // Compact rows are 32px: the thumbnail steps down to 24px to fit their line.
                  className={compactLine ? "size-6" : undefined}
                />
                <span className="min-w-0">{value}</span>
              </span>
            ) : (
              value
            );
          // First cell + activatable + not an interactive column → wrap
          // the content in a real <button>. It lives INSIDE the <td>, so
          // the cell keeps its `role="cell"` and the row its `role="row"`;
          // this is the focusable, Enter/Space-activatable control for
          // keyboard / AT users. The `data-list-row-action` button is
          // matched by INTERACTIVE_SELECTOR, so the row's mouse onClick
          // guard skips it — no double-activation.
          const isActionCell = injectRowButton && colIdx === 0;
          const primaryCell =
            colIdx === 0 && linkFirstCell ? (
              <RowLink
                href={href!}
                render={openingLink(cardLinkRender, row, index)}
              >
                {content}
              </RowLink>
            ) : isActionCell ? (
              <button
                type="button"
                data-slot="data-list-row-action"
                onClick={(event) => onRowClick?.(row, index, event)}
                className="-mx-1 -my-0.5 inline-flex max-w-full appearance-none items-center rounded-inline bg-transparent px-1 py-0.5 align-top text-start text-inherit [tr:not([data-selected])_&]:focus-visible:bg-none"
              >
                {content}
              </button>
            ) : (
              content
            );
          // The folded values, each rendered once. An empty one (nothing, "", or the "—"
          // placeholder) drops with its dot, so a line never reads "· —" and a stacked block never
          // holds a lone dash; a row whose values are all empty folds nothing.
          const mergedValues =
            colIdx === 0
              ? mergedColumns
                  .map((merged) => ({
                    merged,
                    node: merged.mergedRender
                      ? merged.mergedRender(row, index, {
                          rowId: id,
                          columnKey: merged.key,
                          selected: isSelected,
                          nesting: nestingOf(index),
                          density,
                        })
                      : renderCell(merged, row, index, id, isSelected),
                  }))
                  .filter(({ node }) => !isEmptyMergedValue(node))
              : [];
          const mergedCell =
            mergedValues.length > 0 ? (
              // Overflow columns stack under the primary value. Each keeps its header as
              // an sr-only prefix: a value lifted out of its column loses the header a
              // screen reader would otherwise announce with it.
              // `mt-1`, not `mt-0.5`: the injected row-action button is 24px tall inside a
              // 20px line box (`-my-0.5`), so it overhangs the line by 2px. Stacking the
              // merged block any closer would cover the bottom of its pointer target.
              <span
                data-slot="data-list-merged"
                data-layout={lineLayout}
                className={cn(
                  // `font-normal`: the merged values are meta, not the title's weight.
                  "flex min-w-0 text-xs font-normal text-muted-foreground",
                  // Compact: beside the primary value on its one line, in the line's second half
                  // (its contained inline size gives it no width of its own, so it takes a fixed
                  // share): the values start at one x on every row and truncate there, and the
                  // title truncates in the first half.
                  compactLine
                    ? "shrink-0 basis-1/2 @max-xs/compact:basis-full"
                    : "mt-1",
                  lineLayout === "line"
                    ? // `line`: ONE text line that truncates — never a second or third line,
                      // never an avatar (a picture in a meta line breaks its rhythm). Its
                      // values share one centre line, so a chip, a time's 24px tooltip target
                      // and plain text sit level with the dots between them. It contains its inline
                      // size: the cell's width decides the line's, never the line the cell's (a
                      // nowrap line's full width would squeeze the table, and a squeezed table
                      // releases text — the line is kept out of that release, `SQUEEZE_CLASS`).
                      "flex-row flex-nowrap items-center gap-x-1 overflow-hidden whitespace-nowrap contain-inline-size [&_[data-slot=avatar]]:hidden"
                    : "flex-col gap-0.5",
                  phoneLine && PHONE_LINE_WRAP_CLASS,
                )}
              >
                {mergedValues.map(({ merged, node }, mergedIdx) => (
                  // Each value wears its own column's face, whatever the primary cell's
                  // `nowrap`/mono posture is (`mergedValueClass`); stacked, it wraps.
                  <span
                    key={merged.key}
                    data-column={merged.key}
                    data-sorted={
                      activeSort?.key === merged.key
                        ? activeSort.direction
                        : undefined
                    }
                    className={cn(
                      mergedValueClass(merged),
                      // `line`: each value is a centred row of its dot and ONE content box,
                      // so a render that is itself a flex row (a person: avatar and name)
                      // stays on the line instead of breaking under its dot.
                      lineLayout === "line" &&
                        "flex shrink items-center overflow-hidden whitespace-nowrap wrap-normal",
                      // A chip gives up its width last: the text values beside it take most of
                      // the squeeze ("Engi… · Acti… · $1,280", never "Ac…"). A status is one short
                      // word and keeps all of it, like a figure ("En… · ✓ Active · $1,280").
                      lineLayout === "line" &&
                        "has-[>span>[data-slot=badge]]:shrink-[0.2] has-[>span>[data-slot=status-chip]]:shrink-0",
                      // A figure (an end-aligned, mono or numeric column: a size, a count, an
                      // id, a date) keeps its whole width on a tight line; the text values
                      // beside it truncate first ("Produ… · 1w ago · K Manoj… · 25 MB", never
                      // "25 M…" or "w ag").
                      lineLayout === "line" &&
                        (columnAlignOf(merged) === "end" ||
                          merged.mono ||
                          merged.numeric) &&
                        "shrink-0",
                    )}
                  >
                    {lineLayout === "line" && mergedIdx > 0 ? (
                      // `line`: a decorative dot before every value but the first.
                      <span
                        aria-hidden="true"
                        className={cn(
                          "me-1 shrink-0",
                          // In running text it holds to the value before it; a line breaks after it.
                          phoneLine &&
                            "@max-[30rem]/data-list:me-0 @max-[30rem]/data-list:ms-1 @max-[30rem]/data-list:after:content-['_']",
                        )}
                      >
                        ·
                      </span>
                    ) : null}
                    {!merged.mergedRender &&
                    typeof merged.header === "string" ? (
                      <span className="sr-only">{merged.header}: </span>
                    ) : null}
                    {lineLayout !== "line" ? (
                      node
                    ) : React.isValidElement(node) &&
                      node.type !== React.Fragment ? (
                      // One element (a chip, a time's 24px target, a person row): centred
                      // as a flex item rather than sat on a baseline, and ellipsized. A Badge
                      // is a flex box, which never draws an ellipsis: on this line it is a
                      // shrinking block (`py-px` keeps its 16px line centred in its 20px box), so
                      // a tight line reads "Suspen…", never a hard cut; a choice's 22px tag takes that
                      // box too, and a grid's 20px value line the tag's height. A status takes the meta
                      // line's size (its small face: 12px words, the 14px glyph), not the cell's.
                      <span className="flex min-w-0 items-center [&>*]:min-w-0 [&>*]:overflow-hidden [&>*]:text-ellipsis [&>*]:whitespace-nowrap [&>[data-slot=badge]]:block [&>[data-slot=badge]]:shrink [&>[data-slot=badge]]:h-5 [&>[data-slot=badge]]:py-px [&>[data-slot=field-cell-display][data-variant=cell]]:h-5.5 [&>[data-slot=status-chip]]:gap-1 [&>[data-slot=status-chip]]:text-xs [&>[data-slot=status-chip]_[data-slot=workflow-icon]]:size-3.5">
                        {node}
                      </span>
                    ) : (
                      // Text, a fragment or a list: inline in one truncating box, so its
                      // spaces survive and it ends in an ellipsis.
                      <span className="min-w-0 truncate">{node}</span>
                    )}
                  </span>
                ))}
              </span>
            ) : null;
          const text =
            compactLine && mergedCell != null ? (
              // Compact: one line — the primary value, then its merged values on the same line.
              <span
                data-slot="data-list-compact-line"
                // A cell narrower than 20rem has no half to spare: the merged values take their
                // own line under the title instead of collapsing to one-glyph slivers beside it.
                className="@container/compact flex min-w-0 flex-wrap items-center gap-x-2"
              >
                <span className="flex min-w-0 flex-1 items-center">
                  {primaryCell}
                </span>
                {mergedCell}
              </span>
            ) : (
              <>
                {primaryCell}
                {mergedCell}
              </>
            );
          const media = !leadsCell ? null : col.thumbnail ? (
            <Thumbnail
              size="sm"
              {...thumbnailProps(col.thumbnail(row), thumbnailFallback)}
              alt=""
              // Compact rows are 32px: the thumbnail steps down to 24px to fit their line.
              className={compactLine ? "size-6" : undefined}
            />
          ) : (
            // The first line's height, so an icon centres on that line. A face, a logo or a tile gets
            // the first two lines (LAY-27): in their middle, and at the top beside three.
            <span
              data-slot="data-list-leading"
              className={cn(
                "flex min-h-5 shrink-0 items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
                TALL_LEAD,
                // One width for every row's lead, so a box or a group's label lines up with it.
                fixedLead && "min-w-5 justify-center",
              )}
            >
              {col.leading!(row)}
            </span>
          );
          const fixed = fixedCell(col, colIdx);
          return (
            <TableCell
              key={col.key}
              className={cn(
                columnCellClass(col, { fill: colIdx === 0 }),
                firstLine,
                // The first column is the record's title: the grid card's title weight, so a
                // name reads the same in the list and the grid (`RECORD_TITLE_CLASS`).
                colIdx === 0 && RECORD_TITLE_CLASS,
                // A nested row's title steps in under its parent's (`getRowParentId`).
                colIdx === 0 && nesting?.parentOf.has(index) && "ps-9",
                fixed.className,
                col.className,
                col.cellClassName?.(row, index),
              )}
              style={fixed.style}
            >
              {media ? (
                <span
                  data-slot="data-list-media-cell"
                  className={cn(
                    "flex min-w-0 gap-3",
                    // A thumbnail centres on a one-line row; with folded lines it tops the text.
                    col.thumbnail && mergedColumns.length === 0
                      ? "items-center"
                      : "items-start",
                  )}
                >
                  {leadBoxes && canSelect ? (
                    <LeadBox
                      {...readShift}
                      lead={media}
                      picking={picking}
                      checked={isSelected}
                      onToggle={() => toggleFromCheckbox(id)}
                      label={selectLabel}
                    />
                  ) : (
                    media
                  )}
                  {/* One line beside a taller face stands in its middle. */}
                  <span className="my-auto flex min-w-0 flex-1 flex-col">
                    {text}
                  </span>
                </span>
              ) : (
                text
              )}
            </TableCell>
          );
        })}
      </TableRow>
    );
  };

  // Sections: one <tbody> per non-empty section, in the order the host lists them; rows whose
  // section is not listed follow in a headerless body so nothing silently disappears.
  const sectionGroups = React.useMemo(() => {
    if (!sections || !getRowSection) return null;
    /** A section's rows in its groups' order, those in no group first. */
    const inGroups = (indexes: number[], quiet: DataListSection["groups"]) => {
      if (!quiet?.length || !getRowGroup || activeView !== "list")
        return { indexes, labels: undefined };
      const groupOf = (index: number) =>
        quiet.findIndex((group) => group.id === getRowGroup(data[index]!));
      const labels = new Map<number, React.ReactNode>();
      const ordered = indexes.filter((index) => groupOf(index) < 0);
      quiet.forEach((group, at) => {
        const own = indexes.filter((index) => groupOf(index) === at);
        if (own.length === 0) return;
        labels.set(own[0]!, group.label);
        ordered.push(...own);
      });
      return { indexes: ordered, labels };
    };
    const byId = new Map<string, number[]>();
    data.forEach((row, index) => {
      // A nested row shows under its parent, in the parent's section.
      if (nesting?.parentOf.has(index)) return;
      const key = getRowSection(row);
      const list = byId.get(key);
      if (list) list.push(index);
      else byId.set(key, [index]);
    });
    const out: {
      id: string;
      label: React.ReactNode | null;
      count?: number | null;
      indexes: number[];
      /** The quiet group label that stands before a row, by the row's index. */
      labels?: ReadonlyMap<number, React.ReactNode>;
    }[] = [];
    for (const section of sections) {
      const held = byId.get(section.id);
      byId.delete(section.id);
      if (!held || held.length === 0) continue;
      const { indexes, labels } = inGroups(held, section.groups);
      out.push({
        id: section.id,
        label: section.label,
        // Every row the section holds, nested ones folded away included.
        count:
          section.count === undefined ? nestedCount(indexes) : section.count,
        indexes: withNested(indexes),
        labels,
      });
    }
    const rest = [...byId.values()].flat().sort((a, b) => a - b);
    if (rest.length > 0)
      out.push({
        id: "__unsectioned",
        label: null,
        indexes: withNested(rest),
      });
    return out;
  }, [
    data,
    getRowSection,
    getRowGroup,
    sections,
    nesting,
    withNested,
    activeView,
  ]);

  // ---- selection: ranges, keyboard, the bar -----------------------------------------------
  // The rows as they read, top to bottom — a shift-click range runs over these. A collapsed
  // section's rows are not on screen in the list, so a range steps over them.
  // The board's collapsed lanes, kept here (controlled or not) so the order a peek walks skips
  // the cards a collapsed lane folds away. Seeded from each section's `defaultCollapsed`.
  const [lanesCollapsed, commitLanesCollapsed] = useControlledState<
    readonly string[]
  >(
    collapsedSections,
    // Read on the first render only, as `Board`'s own seed was.
    (sections ?? [])
      .filter((section) => section.defaultCollapsed)
      .map((section) => section.id),
    onCollapsedSectionsChange as ((ids: readonly string[]) => void) | undefined,
  );
  const displayOrder = React.useMemo(() => {
    // A board shows only the listed sections, as lanes (a hidden lane's rows are not on it), and
    // a collapsed lane's cards are folded away — the single "All" lane's too.
    if (activeView === "board") {
      if (!sectionGroups) return lanesCollapsed.includes("__all") ? [] : rowIds;
      return sectionGroups.flatMap((group) =>
        group.label == null || lanesCollapsed.includes(group.id)
          ? []
          : group.indexes.map((index) => rowIds[index]!),
      );
    }
    if (!sectionGroups)
      return withNested(rowIds.map((_, index) => index)).map(
        (index) => rowIds[index]!,
      );
    return sectionGroups.flatMap((group) =>
      activeView === "list" &&
      group.label != null &&
      groups[group.id] === "collapsed"
        ? []
        : group.indexes.map((index) => rowIds[index]!),
    );
  }, [sectionGroups, rowIds, activeView, groups, lanesCollapsed, withNested]);

  // ---- the open row (`activeRowId`) and the order a peek walks (`actionsRef`) ----------------
  const latestOrder = React.useRef(displayOrder);
  React.useLayoutEffect(() => {
    latestOrder.current = displayOrder;
  });
  React.useImperativeHandle(
    actionsRef,
    () => ({ getRowOrder: () => [...latestOrder.current] }),
    [],
  );
  React.useEffect(() => {
    if (activeRowId == null) return;
    rootRef.current
      ?.querySelector<HTMLElement>("[data-peek-active]")
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [activeRowId]);

  // ---- the keyboard cursor (`keyboardNavigation`, `cursorId`) -------------------------------
  // Kept in a ref and painted as `data-cursor` straight onto the row, so following the mouse
  // re-renders nothing; a controlled `cursorId` is painted the same way after each render.
  const tracksCursor =
    activeView === "list" &&
    (keyboardNavigation ||
      cursorId !== undefined ||
      onCursorChange !== undefined);
  const cursorRef = React.useRef<string | null>(null);
  const cursorModeRef = React.useRef<"key" | "pointer">("key");
  const rowElement = React.useCallback(
    (id: string) =>
      rootRef.current?.querySelector<HTMLElement>(
        `[data-slot="data-list-row"][data-row-id="${CSS.escape(id)}"]`,
      ) ?? null,
    [],
  );
  const paintCursor = React.useCallback(
    (id: string | null) => {
      const root = rootRef.current;
      if (!root) return;
      for (const el of root.querySelectorAll("[data-cursor]"))
        if (el.getAttribute("data-row-id") !== id)
          el.removeAttribute("data-cursor");
      if (id)
        rowElement(id)?.setAttribute("data-cursor", cursorModeRef.current);
    },
    [rowElement],
  );
  const moveCursor = React.useCallback(
    (id: string | null, mode: "key" | "pointer" = "key") => {
      if (cursorRef.current === id && cursorModeRef.current === mode) return;
      const moved = cursorRef.current !== id;
      cursorRef.current = id;
      cursorModeRef.current = mode;
      paintCursor(id);
      if (!moved) return;
      onCursorChange?.(id);
    },
    [paintCursor, onCursorChange],
  );
  // Every render: take a controlled value, drop a cursor whose row left, repaint remounted rows.
  React.useLayoutEffect(() => {
    if (cursorId !== undefined && cursorId !== cursorRef.current) {
      cursorRef.current = cursorId;
      cursorModeRef.current = "key";
    }
    if (cursorRef.current !== null && !rowIds.includes(cursorRef.current))
      cursorRef.current = null;
    paintCursor(tracksCursor ? cursorRef.current : null);
  });
  const followPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-slot="data-list-row"]',
    );
    const id = row?.getAttribute("data-row-id");
    if (id && rootRef.current?.contains(row!)) moveCursor(id, "pointer");
  };
  // The cursor row's activation: its link (so the router and `target` apply), its injected
  // row button, `onRowClick`, or a plain navigation to its href.
  const openLink = useOpenLink();
  const activateRow = React.useCallback(
    (id: string) => {
      const el = rowElement(id);
      const control = el?.querySelector<HTMLElement>(
        '[data-slot="data-list-row-link"], [data-slot="data-list-row-action"]',
      );
      if (control) {
        control.click();
        return;
      }
      const index = rowIds.indexOf(id);
      const row = data[index];
      if (row === undefined) return;
      if (onRowClick) onRowClick(row, index);
      else {
        const href = getRowHref?.(row);
        if (href !== undefined) openLink(href);
      }
    },
    [rowElement, rowIds, data, onRowClick, getRowHref, openLink],
  );
  const keyState = React.useRef({ displayOrder, moveCursor, activateRow });
  React.useLayoutEffect(() => {
    keyState.current = { displayOrder, moveCursor, activateRow };
  });
  const keysOn = keyboardNavigation && activeView === "list";
  React.useEffect(() => {
    if (!keysOn) return;
    const token = {};
    keyboardLists.push(token);
    const onKey = (event: KeyboardEvent) => {
      if (keyboardLists[keyboardLists.length - 1] !== token) return;
      if (event.shiftKey || keyBelongsElsewhere(event)) return;
      const root = rootRef.current;
      const {
        displayOrder: order,
        moveCursor: move,
        activateRow: activate,
      } = keyState.current;
      if (!root || order.length === 0) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const fromPage =
        !target || target === document.body || root.contains(target);
      const cursor = cursorRef.current;
      const at = cursor === null ? -1 : order.indexOf(cursor);
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const down = key === "j" || key === "ArrowDown";
      const up = key === "k" || key === "ArrowUp";
      if (down || up) {
        // Arrows stay with whatever widget has focus (tabs, a toolbar); J/K work from anywhere.
        if (key.startsWith("Arrow") && !fromPage) return;
        event.preventDefault();
        const next =
          at < 0
            ? down
              ? 0
              : order.length - 1
            : Math.min(order.length - 1, Math.max(0, at + (down ? 1 : -1)));
        const id = order[next]!;
        move(id);
        rowElement(id)?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (at < 0) return;
      if (key === "Enter") {
        // Enter on a focused control keeps its own meaning.
        if (
          target &&
          target !== document.body &&
          target.closest('a, button, [role="button"], [role="tab"], summary')
        )
          return;
        event.preventDefault();
        activate(order[at]!);
      } else if (key === "Escape") {
        move(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      keyboardLists.splice(keyboardLists.indexOf(token), 1);
    };
  }, [keysOn, rowElement]);

  // The last row toggled one at a time: a shift-toggle selects (or clears) everything from it.
  const anchorId = React.useRef<string | null>(null);
  // The selection that toggle left. A page that changes the selection itself (a new filter, sort
  // or search empties it) leaves another: then the anchor is forgotten, and a shift-toggle never
  // reaches back to a row from before.
  const anchorLeft = React.useRef<ReadonlySet<string> | null>(null);
  const setAnchor = (id: string, left?: ReadonlySet<string>) => {
    anchorId.current = id;
    if (left) anchorLeft.current = left;
    else {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      anchorLeft.current = next;
    }
  };
  const anchorHolds = () => {
    const left = anchorLeft.current;
    if (anchorId.current === null || !left || left.size !== selected.size)
      return false;
    for (const id of left) if (!selected.has(id)) return false;
    return true;
  };
  // Whether Shift was down on the gesture that is toggling a checkbox. Base UI toggles through
  // its hidden input's change event, which carries no modifiers, so the pointer or key press
  // that started it is read in the capture phase.
  const shiftHeld = React.useRef(false);
  const readShift = {
    onPointerDownCapture: (event: React.PointerEvent) => {
      shiftHeld.current = event.shiftKey;
    },
    onKeyDownCapture: (event: React.KeyboardEvent) => {
      shiftHeld.current = event.shiftKey;
    },
  };
  const toggleFromCheckbox = (id: string) => {
    // This tick is the row's last: its box goes with it, so focus passes to the row's own link.
    if (!canSelectIds.has(id))
      rowElement(id)
        ?.querySelector<HTMLElement>(
          '[data-slot="data-list-row-link"], [data-slot="data-list-row-action"], [data-slot="media-card-link"]',
        )
        ?.focus();
    const range = shiftHeld.current;
    shiftHeld.current = false;
    const anchor = anchorHolds() ? anchorId.current : null;
    const from = anchor === null ? -1 : displayOrder.indexOf(anchor);
    const to = displayOrder.indexOf(id);
    if (!range || from < 0 || to < 0 || from === to) {
      setAnchor(id);
      toggleRow(id);
      return;
    }
    const on = !selected.has(id);
    const next = new Set(selected);
    const between = displayOrder.slice(
      Math.min(from, to),
      Math.max(from, to) + 1,
    );
    for (const rangeId of between) {
      if (!on) next.delete(rangeId);
      else if (canSelectIds.has(rangeId)) next.add(rangeId);
    }
    setAnchor(id, next);
    setSelected(next);
  };
  const clearSelection = React.useCallback(() => {
    anchorId.current = null;
    setSelected(new Set());
    if (selectingProp) onSelectingChange?.(false);
  }, [setSelected, selectingProp, onSelectingChange]);
  const touchSelect = useTouchRowSelect({
    row: "data-list-row",
    opens: ["data-list-row-link", "data-list-row-action"],
    enabled: selectable && activeView === "list",
    selecting: picking,
    toggle: (id) => {
      if (!isSelectable(id)) return;
      setAnchor(id);
      toggleRow(id);
    },
  });
  // ⌘/Ctrl+A selects every row, Escape clears, and Space on a row's own link toggles that row —
  // while focus is in the list, never from a text field, and never from a popup (a row's ⋯ menu
  // portals out of the list, so its keys bubble here through React but not through the DOM).
  const handleSelectionKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!selectable || event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    if (!event.currentTarget.contains(target)) return;
    if (target.closest('input, textarea, select, [contenteditable="true"]'))
      return;
    const key = event.key.toLowerCase();
    if (key === "a" && (event.metaKey || event.ctrlKey) && !event.altKey) {
      if (selectableIds.length === 0) return;
      event.preventDefault();
      const next = new Set(selected);
      for (const id of selectableIds) next.add(id);
      setSelected(next);
    } else if (key === "escape" && picking) {
      event.preventDefault();
      clearSelection();
    } else if (
      event.key === " " &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      target.matches(
        '[data-slot="data-list-row-link"], [data-slot="media-card-link"]',
      )
    ) {
      const id = target
        .closest<HTMLElement>("[data-row-id]")
        ?.getAttribute("data-row-id");
      if (id == null || !isSelectable(id)) return;
      event.preventDefault();
      setAnchor(id);
      toggleRow(id);
    }
  };

  // ---- drag rows INTO targets ---------------------------------------------------------------
  const draggable = onDropInto !== undefined;
  // Reordering is a list's: a grid wraps and a board has its own lanes.
  const reorderable = onReorderRow !== undefined && activeView === "list";
  const reorderMove = (move: DragIntoReorder): DataListReorderMove => ({
    ids: move.ids,
    targetId: move.targetKey,
    edge: move.edge === "top" ? "before" : "after",
  });
  const rowMovable = (row: T) => canMoveItem?.(row) ?? true;
  const labelOfId = (id: string) => {
    const index = rowIds.indexOf(id);
    return index >= 0 && getRowLabel ? getRowLabel(data[index]!) : undefined;
  };
  const fileDrops = onDropFilesOnRow !== undefined;
  const into = useDragInto({
    disabled: !draggable && !fileDrops && !reorderable,
    scope: dragScope,
    // A dragged selection carries only its movable rows (`canMoveItem`).
    getDragIds: (id) =>
      selectable && selected.has(id)
        ? [
            ...rowIds.filter(
              (rowId, index) => selected.has(rowId) && rowMovable(data[index]!),
            ),
            ...[...selected].filter((rowId) => !rowIds.includes(rowId)),
          ]
        : [id],
    // Several rows are named ("3 items"); one table row is named too, since a copy of a `<tr>`
    // outside its table loses its layout. One grid card drags as itself.
    getDragPreviewLabel: (ids) =>
      ids.length > 1
        ? dragItemsLabel(ids.length)
        : activeView === "grid"
          ? undefined
          : (labelOfId(ids[0]!) ?? dragItemsLabel(1)),
    canDrop: ({ ids, targetKey }) =>
      canDropInto?.({ ids, targetId: targetKey }) ?? true,
    onDrop: ({ ids, targetKey }) => {
      void onDropInto?.({ ids, targetId: targetKey });
    },
    onDropFiles: fileDrops
      ? ({ targetKey, entries }) => onDropFilesOnRow?.(targetKey, entries)
      : undefined,
    onFilesOver: onFilesOverRow,
    onReorder: reorderable
      ? (move) => void onReorderRow?.(reorderMove(move))
      : undefined,
    canReorder: reorderable
      ? (move) => canReorderRow?.(reorderMove(move)) ?? true
      : undefined,
  });
  const dragProps = (id: string, row: T, card = false) => {
    if (!draggable && !fileDrops && !reorderable) return undefined;
    const movable = rowMovable(row);
    return {
      ...into.getItemProps(id, {
        drag: (draggable || reorderable) && movable,
        // Rows go into a target only with `onDropInto`; desktop files only with `onDropFilesOnRow`.
        // A list row takes a drop in its middle half only, so a drag aimed between two rows never
        // lands inside one — the outer quarters are reorder seams (`onReorderRow`) or nothing. A
        // grid card is a target across its whole box.
        drop:
          draggable && canDropOnRow?.(row)
            ? card
              ? "whole"
              : "middle"
            : false,
        reorder: reorderable,
        files: fileDrops && canDropOnRow?.(row) ? "whole" : false,
      }),
      "data-move-locked":
        (draggable || reorderable) && !movable ? ("" as const) : undefined,
    };
  };
  // A row link's own native drag (its URL) would win over the row's.
  const cardLinkRender =
    draggable || reorderable
      ? React.cloneElement(rowLinkRender ?? <AppLink />, { draggable: false })
      : rowLinkRender;

  // The header is the only way to sort: sortable columns it sorts, and no ListToolbar with a Sort
  // tool beside them (any other toolbar may carry none).
  const toolbarSorts =
    React.isValidElement<ListToolbarProps>(toolbar) &&
    toolbar.type === ListToolbar &&
    toolbar.props.sort != null;
  const headerSorts =
    !sortLocked && visibleColumns.some((col) => col.sortable) && !toolbarSorts;
  // Folded down to one column with a header of its own (an end column's sr-only header, a
  // chevron's, does not count): a header over a single list is desktop furniture on a phone
  // (micro-craft 7), so it leaves the view and stays for screen readers.
  const singleColumn =
    mergedColumns.length + hiddenColumns.length > 0 &&
    visibleColumns.filter((col) => typeof col.header === "string").length <= 1;
  const table = (
    // DS-68: a list owns its keyboard model — a row link or a row click, not one tab stop per
    // clipped value or timestamp — so truncated text and RelativeTime in the cells are not tab
    // stops. A cell can opt back in with its own `focusable`.
    <DataListDensityContext.Provider value={density}>
      <TruncationFocusProvider focusable={false}>
        {loadingStatus}
        <Table
          ref={tableRef}
          data-slot="data-list"
          data-variant={variant}
          className={cn(
            variant === "sections" &&
              "[&_[data-slot=section-row]]:[--row-fill-color:transparent]",
            // The list density scale (`LIST_ROW_HEIGHT_CLASS`; DataGrid's medium row): rows are at
            // least 40px (comfortable, the header's height) or 32px (compact: 4px cell padding on
            // the block axis and a 32px header row). Content that needs more grows the row.
            density === "compact"
              ? "[&_[data-slot=table-cell]]:py-1 [&_[data-slot=table-head]]:h-8 [&_[data-slot=data-list-row]]:h-8 [&_[data-slot=data-list-skeleton-row]]:h-8 [&_[data-slot=data-list-secondary]]:hidden"
              : "[&_[data-slot=data-list-row]]:h-10 [&_[data-slot=data-list-skeleton-row]]:h-10",
            // The phone posture: no header in sight (unless it is the only way to sort), and no
            // checkboxes until a long press selects a row.
            !picking && !headerSorts && PHONE_HEADER_CLASS,
            !picking &&
              !headerSorts &&
              (singleColumn || headerHidden) &&
              "[&>thead:not(:focus-within)]:sr-only",
            // A row of several lines (a secondary line, folded values) holds every cell on its
            // first line: a chevron or a count aligns with the title, never centres on the block
            // (micro-craft 3), and a bare 16px icon steps 2px down to centre on its 20px line.
            // One-line rows stay centred. The checkbox's cell joins them, its 16px box 2px down
            // on the same 20px line, level with the title's icon; a ⋯'s 32px button reaches 6px past
            // the line both ways, its dots on it.
            density !== "compact" &&
              "[&_[data-slot=data-list-row]:has([data-slot=data-list-secondary],[data-slot=data-list-merged])>[data-slot=table-cell]>svg]:mt-0.5 [&_[data-slot=data-list-row]:has([data-slot=data-list-secondary],[data-slot=data-list-merged])>[data-slot=data-table-selection-cell]>.peer]:mt-0.5 [&_[data-slot=data-list-row]:has([data-slot=data-list-secondary],[data-slot=data-list-merged])>[data-slot=table-cell]>:is([data-slot=row-actions-menu-trigger],[data-slot=row-actions-menu-action])[aria-label]]:-my-1.5 [&_[data-slot=data-list-row]:has([data-slot=data-list-secondary],[data-slot=data-list-merged])>[data-slot=table-cell]>:is([data-slot=row-actions-menu-trigger],[data-slot=row-actions-menu-action])[aria-label]]:align-top",
            // Folded to one column it reads as a list: rows part by space, not hairlines (L1). The
            // plain sections list (Tasks) has no hairlines either. Without hairlines the row fill
            // is inset with the item corner (`ROW_FILL_INSET_CLASS`).
            (singleColumn || variant === "sections") && [
              "[&_[data-slot=data-list-row]]:border-b-0 [&_[data-slot=data-list-skeleton-row]]:border-b-0",
              ROW_FILL_INSET_CLASS,
              !compactLine && PHONE_EDGE_CLASS,
              singleColumn && PHONE_FILE_CLASS,
              // Shown checkboxes stand 8px inside the row's fill, not on its corner.
              !compactLine &&
                boxColumn &&
                "@max-[30rem]/data-list:[&_tr>:first-child]:ps-2",
            ],
            boxColumn && !picking && PHONE_BOXES_CLASS,
            // The first cell after the hidden checkbox is the row's start then.
            boxColumn &&
              !picking &&
              (singleColumn || variant === "sections") &&
              !compactLine &&
              PHONE_BOXES_EDGE_CLASS,
            // With the header and the checkboxes gone, a section's label gives up the checkbox
            // column's inset too, so it starts where its rows do.
            boxColumn &&
              !picking &&
              !headerSorts &&
              ((singleColumn || variant === "sections") && !compactLine
                ? "pointer-coarse:@max-[30rem]/data-list:[&_tr[data-slot=section-row]>th:first-child]:ps-0"
                : "pointer-coarse:@max-[30rem]/data-list:[&_tr[data-slot=section-row]>th:first-child]:ps-2"),
            // A long press selects: no text selection or link callout under the finger.
            selectable &&
              "pointer-coarse:[&_[data-slot=data-list-row]]:[-webkit-touch-callout:none] pointer-coarse:[&_[data-slot=data-list-row]]:select-none",
            className,
          )}
          aria-busy={loading ? true : ariaBusy}
          aria-describedby={tableDescribedBy}
          aria-rowcount={loadMore?.hasMore ? -1 : undefined}
          data-squeezed={squeezed ? "" : undefined}
          data-strained={strained ? "" : undefined}
          data-density={density}
          {...tableProps}
          onFocusCapture={(event) => {
            focused.current = event.target;
            tableProps.onFocusCapture?.(event);
          }}
        >
          {/* An empty list keeps its toolbar but drops the column header over nothing. */}
          <TableHeader hidden={(!loading && data.length === 0) || undefined}>
            <TableRow>
              {boxColumn && (
                <SelectAllHead
                  checked={allSelected}
                  indeterminate={indeterminate}
                  onToggle={toggleAll}
                  disabled={loading || noneSelectable}
                />
              )}
              {visibleColumns.map((col, colIdx) => (
                <SortableHead
                  key={col.key}
                  data-slot="data-list-head"
                  column={col}
                  className={cn(
                    fixedCell(col, colIdx).className,
                    foldsUnmeasured(col, colIdx),
                  )}
                  style={fixedCell(col, colIdx).style}
                  fill={colIdx === 0}
                  direction={
                    activeSort?.key === col.key ? activeSort.direction : null
                  }
                  onSort={sortLocked ? undefined : () => handleSort(col.key)}
                  before={
                    leadBoxes && colIdx === 0 ? (
                      <Checkbox
                        data-slot="data-table-select-all"
                        checked={allSelected}
                        indeterminate={indeterminate}
                        onCheckedChange={toggleAll}
                        disabled={loading || noneSelectable}
                        aria-label="Select all rows"
                        className={cn(
                          "inline-flex align-middle",
                          // Over the rows' boxes, the name over their titles.
                          col.thumbnail && !compactLine
                            ? "ms-2 me-5"
                            : col.thumbnail
                              ? "ms-1 me-4"
                              : "ms-0.5 me-3.5",
                          !picking && "not-focus-visible:sr-only",
                        )}
                      />
                    ) : undefined
                  }
                />
              ))}
            </TableRow>
          </TableHeader>

          {loading ? (
            <TableBody>
              <SkeletonRows
                columns={visibleColumns}
                rows={loadingRows}
                selectable={boxColumn}
                slot="data-list-skeleton-row"
                lead={skeletonLead}
                foldedLines={skeletonLines}
                rowButton={visibleColumns.some((col) => col.interactive)}
                lines={loadingLines}
                cell={skeletonCell}
              />
            </TableBody>
          ) : data.length === 0 ? (
            <TableBody>
              <EmptyRow colSpan={colSpan} slot="data-list-empty-row">
                {noResults ? (
                  <ListNoResults {...(noResults === true ? {} : noResults)} />
                ) : (
                  (emptyState ?? <ListEmpty {...empty} />)
                )}
              </EmptyRow>
            </TableBody>
          ) : sectionGroups ? (
            sectionGroups.map((group) => {
              const expanded = groups[group.id] !== "collapsed";
              return (
                <TableBody
                  key={group.id}
                  {...staggerProps}
                  data-slot="data-list-section"
                  data-section={group.id}
                  data-collapsed={expanded ? undefined : ""}
                >
                  {group.label != null ? (
                    <SectionRow
                      id={group.id}
                      label={group.label}
                      count={group.count}
                      countText={
                        group.count == null
                          ? undefined
                          : formatSectionCount(group.count)
                      }
                      colSpan={colSpan}
                      expanded={expanded}
                      onExpandedChange={(next) =>
                        commitGroups({
                          ...groups,
                          [group.id]: next ? "expanded" : "collapsed",
                        })
                      }
                      countLabel={sectionCountLabel}
                      look={variant === "sections" ? "plain" : "band"}
                    />
                  ) : null}
                  {expanded
                    ? group.indexes.map((index) => (
                        <React.Fragment key={rowIds[index]}>
                          {group.labels?.has(index) ? (
                            <GroupLabelRow
                              label={group.labels.get(index)}
                              colSpan={visibleColumns.length}
                              boxColumn={boxColumn}
                              lead={
                                columns[0]?.thumbnail
                                  ? compactLine
                                    ? "w-6"
                                    : "w-8"
                                  : columns[0]?.leading
                                    ? "w-5"
                                    : null
                              }
                            />
                          ) : null}
                          {renderRow(data[index]!, index)}
                        </React.Fragment>
                      ))
                    : null}
                </TableBody>
              );
            })
          ) : (
            <TableBody {...staggerProps}>
              {withNested(data.map((_, index) => index)).map((index) =>
                renderRow(data[index]!, index),
              )}
            </TableBody>
          )}
          {/* The next page loading: skeleton rows the height of real ones, appended in place. */}
          {!loading &&
          data.length > 0 &&
          loadMore?.hasMore &&
          loadMore.loading ? (
            <TableBody data-slot="data-list-more">
              <SkeletonRows
                columns={visibleColumns}
                rows={3}
                selectable={boxColumn}
                slot="data-list-skeleton-row"
                lead={skeletonLead}
                foldedLines={skeletonLines}
                rowButton={visibleColumns.some((col) => col.interactive)}
                lines={loadingLines}
                cell={skeletonCell}
                fit
              />
            </TableBody>
          ) : null}
        </Table>
        {statusLines}
      </TruncationFocusProvider>
    </DataListDensityContext.Provider>
  );

  // ONE root in every configuration. The status lines (and the sr-only loading
  // status) are DataList's own nodes; returned as a fragment they became extra
  // children of the HOST's container — a stray item in its grid or flex row.
  // `w-full min-w-0` keeps the width the bare `table-container` had (it is
  // `w-full`), so a host layout sees one full-width block either way. `ref` and
  // `className` still reach the `<table>`.
  // ---- grid and board ------------------------------------------------------
  const thumbnailColumn = columns.find((col) => col.thumbnail);
  const metaColumns = columns.slice(1);
  const cardMeta = (row: T, index: number) => {
    const id = rowIds[index]!;
    const isSelected = selected.has(id);
    const parts = metaColumns
      .map((col) =>
        col.mergedRender
          ? col.mergedRender(row, index, {
              rowId: id,
              columnKey: col.key,
              selected: isSelected,
              density,
            })
          : renderCell(col, row, index, id, isSelected),
      )
      .filter((part) => part != null && part !== "" && part !== false);
    if (parts.length === 0) return undefined;
    return parts.map((part, i) => (
      <React.Fragment key={i}>
        {i > 0 ? " · " : null}
        {part}
      </React.Fragment>
    ));
  };
  /** Whether a card renders controls of its own: row actions, or an `interactive` column. */
  const cardHasControls = (onBoard: boolean) =>
    (!onBoard && Boolean(rowActions)) ||
    columns.some((column) => column.interactive === true);
  const defaultCard = (row: T, index: number, onBoard: boolean) => {
    const first = columns[0];
    const id = rowIds[index]!;
    const title = first
      ? renderCell(first, row, index, id, selected.has(id))
      : null;
    if (onBoard)
      return boardCard ? (
        <BoardCard surface={false} {...boardCard(row)} />
      ) : (
        <BoardCard surface={false} title={title} quiet={cardMeta(row, index)} />
      );
    // As in the list: an `interactive` first column renders its own control, so the card is
    // never a link around it (a link or button inside a link) — `onRowClick` still activates it.
    const href = first?.interactive ? undefined : getRowHref?.(row);
    const thumb = thumbnailColumn
      ? thumbnailProps(thumbnailColumn.thumbnail!(row), thumbnailFallback)
      : undefined;
    return (
      <MediaCard
        size={onBoard ? "default" : gridSize}
        surface={!onBoard}
        // A selectable default-size card keeps a gutter for its checkbox, so the checkbox never
        // covers the title or thumbnail; a `lg` card's checkbox sits on its image instead.
        className={cn(
          !onBoard && selectable && gridSize !== "lg" && "ps-9",
          // The card whose record is open beside the grid (`activeRowId`).
          !onBoard && PEEK_ACTIVE_CARD_CLASS,
        )}
        // A card that wraps its own controls (the row-actions menu, or an `interactive` column's
        // button or link) cannot be a `button` — that nests interactive content (axe
        // `nested-interactive`). It stays a keyboard-reachable, labelled group that Enter/Space
        // still activates.
        role={
          !href && onRowClick
            ? cardHasControls(onBoard)
              ? "group"
              : "button"
            : undefined
        }
        aria-label={
          !href && onRowClick && cardHasControls(onBoard)
            ? getRowLabel?.(row)
            : undefined
        }
        tabIndex={!href && onRowClick ? 0 : undefined}
        onClick={(event) => {
          if (!href && !isFromInteractiveDescendant(event))
            onRowClick?.(row, index, event);
        }}
        onKeyDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !href &&
            onRowClick &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            onRowClick(row, index, event);
          }
        }}
        data-peek-active={!onBoard && activeRowId === id ? "" : undefined}
        href={href}
        linkRender={
          onBoard ? rowLinkRender : openingLink(cardLinkRender, row, index)
        }
        image={thumb ? thumb.src : undefined}
        imagePlaceholder={thumb?.placeholder}
        imageSrcSet={thumb?.srcSet}
        imageSizes={thumb?.sizes}
        hue={thumb?.hue}
        fallback={thumb?.fallback}
        title={title}
        meta={cardMeta(row, index)}
        actions={
          !onBoard && rowActions ? (
            <RowActionsMenu
              label={getRowLabel?.(row) ?? "row"}
              actions={rowActions(row)}
              actionsLabel={rowActionsLabel}
            />
          ) : undefined
        }
      />
    );
  };
  const gridClass = cn(
    "grid grid-cols-1 gap-3",
    gridDensity === "dense"
      ? gridSize === "lg"
        ? "grid-cols-1 @xs/data-list:grid-cols-2 @2xl/data-list:grid-cols-3 @5xl/data-list:grid-cols-4 @7xl/data-list:grid-cols-5"
        : "@lg/data-list:grid-cols-2 @3xl/data-list:grid-cols-3 @6xl/data-list:grid-cols-4"
      : gridSize === "lg"
        ? "@xl/data-list:grid-cols-2 @5xl/data-list:grid-cols-3"
        : "@xl/data-list:grid-cols-2 @4xl/data-list:grid-cols-3",
  );
  const selecting =
    selectable &&
    (selectingProp || displayOrder.some((id) => selected.has(id)));
  const gridCards = (indexes: number[]) => (
    <div role="list" data-slot="data-list-grid" className={gridClass}>
      {indexes.map((index) => {
        const row = data[index]!;
        const id = rowIds[index]!;
        const isSelected = selectable && selected.has(id);
        const drag = dragProps(id, row, true);
        return (
          <div
            role="listitem"
            key={id}
            {...drag}
            data-row-id={id}
            data-slot="data-list-grid-item"
            data-selected={isSelected ? "" : undefined}
            className={cn(
              // Cards in one row share its height, whatever their meta wraps to.
              "group/data-list-card relative min-w-0 rounded-card *:data-[slot=media-card]:h-full",
              // A selected card keeps the list's selected wash over its own surface.
              isSelected && "*:data-[slot=media-card]:layer-selected",
              // Drag into — the list rows' vocabulary, laid over the card so any `renderCard`
              // shows it.
              drag &&
                "data-dragging:opacity-50 data-drop-invalid:after:pointer-events-none data-drop-invalid:after:absolute data-drop-invalid:after:inset-0 data-drop-invalid:after:rounded-card data-drop-invalid:after:bg-destructive/10 data-drop-invalid:after:content-[''] data-drop-over:after:pointer-events-none data-drop-over:after:absolute data-drop-over:after:inset-0 data-drop-over:after:rounded-card data-drop-over:after:bg-primary/10 data-drop-over:after:content-['']",
            )}
          >
            {renderCard
              ? renderCard(row, index)
              : defaultCard(row, index, false)}
            {selectable && isSelectable(id) ? (
              // The card's checkbox: above its stretched link, shown on hover or focus and
              // always once anything is selected (or on a touch screen, which has no hover).
              <span
                {...readShift}
                data-slot="data-list-card-select"
                className={cn(
                  "absolute z-20 flex rounded-inline transition-opacity",
                  // Centred in the default card's gutter; on an image (`lg`) or a host's own
                  // card, in the top corner.
                  !renderCard && gridSize !== "lg"
                    ? "start-2.5 top-1/2 -translate-y-1/2"
                    : // Over an image, a backing keeps the box readable.
                      "start-2 top-2 bg-background p-0.5",
                  isSelected || selecting
                    ? "opacity-100"
                    : "opacity-0 group-hover/data-list-card:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100",
                )}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleFromCheckbox(id)}
                  aria-label={
                    getRowLabel
                      ? `Select ${getRowLabel(row)}`
                      : `Select row ${index + 1}`
                  }
                />
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
  const emptyContent = noResults ? (
    <ListNoResults {...(noResults === true ? {} : noResults)} />
  ) : (
    (emptyState ?? <ListEmpty {...empty} />)
  );
  const allIndexes = () => data.map((_, index) => index);
  const renderGrid = () => (
    <div
      data-slot="data-list-grid-root"
      aria-label={listLabel}
      aria-busy={loading || undefined}
      className="flex min-w-0 flex-col gap-6"
    >
      {loadingStatus}
      {loading ? (
        <div className={gridClass} data-slot="data-list-grid-skeleton">
          {Array.from({ length: loadingRows }, (_, i) =>
            gridSize === "lg" ? (
              // The `MediaCard lg` shape — a 16:9 image and two text lines — so nothing jumps
              // when the cards arrive.
              <div
                data-surface=""
                key={i}
                data-slot="data-list-grid-skeleton-card"
                className="flex min-w-0 flex-col overflow-hidden rounded-card bg-card"
              >
                <Skeleton className="aspect-video w-full rounded-none" />
                <div className="flex flex-col gap-1 p-3">
                  <Skeleton className="my-0.5 h-4 w-3/4" />
                  <Skeleton className="my-0.5 h-3 w-1/2" />
                </div>
              </div>
            ) : (
              <Skeleton key={i} className="h-16 rounded-card" />
            ),
          )}
        </div>
      ) : data.length === 0 ? (
        emptyContent
      ) : sectionGroups ? (
        sectionGroups.map((group) => (
          <section
            key={group.id}
            data-slot="data-list-grid-section"
            data-section={group.id}
            aria-label={
              typeof group.label === "string" ? group.label : undefined
            }
            className="flex min-w-0 flex-col gap-3"
          >
            {group.label != null ? (
              <h3 className="text-sm font-medium">
                {group.label}
                {group.count === null ? null : (
                  <>
                    <span
                      aria-hidden="true"
                      className="font-normal text-muted-foreground"
                    >
                      {" · "}
                      <span className="tabular-nums">
                        {formatSectionCount(
                          group.count ?? group.indexes.length,
                        )}
                      </span>
                    </span>
                    <span className="sr-only">
                      ,{" "}
                      {(sectionCountLabel ?? rowCount)(
                        group.count ?? group.indexes.length,
                      )}
                    </span>
                  </>
                )}
              </h3>
            ) : null}
            {gridCards(group.indexes)}
          </section>
        ))
      ) : (
        gridCards(allIndexes())
      )}
    </div>
  );

  const rowIndex = new Map<T, number>();
  data.forEach((row, index) => rowIndex.set(row, index));
  // Lanes need both the sections and the accessor; otherwise one lane holds every row.
  const sectionOf = sections ? getRowSection : undefined;
  const laneSections: readonly DataListSection[] =
    sections && sectionOf ? sections : [{ id: "__all", label: "All" }];
  const boardLanes: BoardColumn<T>[] = laneSections.map((section) => ({
    id: section.id,
    title: section.label,
    icon: section.icon,
    label: typeof section.label === "string" ? section.label : undefined,
    items: sectionOf
      ? data.filter((row) => sectionOf(row) === section.id)
      : data,
    count: section.count ?? undefined,
    loading: section.loading ?? loading,
    loadMore: section.loadMore,
    empty: section.empty ?? empty,
    emptyState: section.emptyState,
    defaultCollapsed: section.defaultCollapsed,
    droppable: section.droppable,
    lockedReason: section.lockedReason,
    addable: section.addable,
    hideable: section.hideable,
  }));
  const renderBoard = () =>
    !loading && data.length === 0 && noResults ? (
      emptyContent
    ) : (
      <Board<T>
        aria-label={listLabel}
        columns={boardLanes}
        getItemId={(row) => rowIds[rowIndex.get(row) ?? 0]!}
        getItemLabel={getRowLabel}
        getItemHref={getRowHref}
        itemLinkRender={rowLinkRender}
        getItemActions={rowActions}
        actionsLabel={rowActionsLabel}
        countLabel={sectionCountLabel}
        formatCount={formatSectionCount}
        // `onRowOpen` opens every card in place, a link card's plain click included; the legacy
        // `onRowClick` still activates only the cards without an href (their links navigate).
        onCardOpen={
          onRowOpen
            ? (row, event) => onRowClick?.(row, rowIndex.get(row) ?? 0, event)
            : undefined
        }
        onCardActivate={
          onRowClick
            ? (row, event) => onRowClick(row, rowIndex.get(row) ?? 0, event)
            : undefined
        }
        activeItemId={activeRowId}
        hiddenColumns={hiddenSections}
        onShowColumn={onShowSection}
        onHideColumn={onHideSection}
        readOnly={!onMove}
        canMoveItem={canMoveItem}
        onAdd={onAddToSection}
        addLabel={addLabel}
        addPlacement={addPlacement}
        trailing={boardTrailing}
        getColumnActions={
          laneSections.some((section) => section.actions?.length)
            ? (column) =>
                laneSections.find((section) => section.id === column.id)
                  ?.actions ?? []
            : undefined
        }
        collapsedColumns={lanesCollapsed}
        onCollapsedChange={(ids) => commitLanesCollapsed(ids)}
        height={boardHeight}
        onMove={(move) => {
          const index = rowIds.indexOf(move.id);
          if (index < 0 || !onMove) return;
          return onMove(
            data[index]!,
            move.from.container,
            move.to.container,
            move,
          );
        }}
        renderCard={(row) => {
          const index = rowIndex.get(row) ?? 0;
          return renderCard
            ? renderCard(row, index)
            : defaultCard(row, index, true);
        }}
      />
    );

  // A ListToolbar takes the views as View options' Layout (as the density is its Row height), not
  // as a tool of their own, unless the host already set them. A display of the host's own that
  // isn't a `DisplayMenu` can't hold them: the views then stay the toolbar's Layout tool. Any other
  // toolbar renders as it is.
  const listToolbar =
    React.isValidElement<ListToolbarProps>(toolbar) &&
    toolbar.type === ListToolbar
      ? toolbar
      : null;
  const densityOptions = [
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ] as const;
  const rowHeight =
    onDensityChange && activeView === "list"
      ? {
          value: density,
          options: densityOptions,
          onValueChange: (next: string) => {
            if (next === "compact" || next === "comfortable")
              onDensityChange(next);
          },
        }
      : undefined;
  const viewLayout =
    onViewChange && listToolbar?.props.layout == null && views.length > 1
      ? {
          value: activeView,
          options: views,
          // View options offer only `views`, so a pick is always a DataListView.
          onValueChange: (next: ListToolbarLayoutValue) =>
            changeView(next as DataListView),
        }
      : undefined;
  const hostDisplay = listToolbar?.props.display;
  const displayMenu =
    React.isValidElement<DisplayMenuProps>(hostDisplay) &&
    hostDisplay.type === DisplayMenu
      ? hostDisplay
      : null;
  /** Layout goes into View options wherever there is one to hold it (or none at all yet). */
  const layoutInDisplay =
    viewLayout != null && (hostDisplay == null || displayMenu != null);
  const injectDisplay = (display: React.ReactNode): React.ReactNode => {
    const layout =
      layoutInDisplay && displayMenu?.props.layout == null
        ? viewLayout
        : undefined;
    const height = displayMenu?.props.rowHeight == null ? rowHeight : undefined;
    if (layout == null && height == null) return display;
    if (display == null)
      return <DisplayMenu layout={layout} rowHeight={height} />;
    if (displayMenu)
      return React.cloneElement(displayMenu, {
        ...(layout ? { layout } : {}),
        ...(height ? { rowHeight: height } : {}),
      });
    return display;
  };
  const toolbarWithLayout = listToolbar
    ? React.cloneElement(listToolbar, {
        layout:
          listToolbar.props.layout ??
          (viewLayout != null && !layoutInDisplay ? viewLayout : undefined),
        display: injectDisplay(hostDisplay),
      })
    : null;
  const toolbarNode = toolbarWithLayout ?? toolbar;

  const selectionCount = selected.size;
  const selectionBar =
    selectable && selectionActions ? (
      <SelectionActionBar
        slot="data-list-selection-bar"
        selected={selected}
        onClear={clearSelection}
        actions={selectionActions}
        containerRef={rootRef}
        label={selectionLabel}
        secondaryActions={selectionSecondaryActions}
        moreLabel={selectionMoreLabel}
        clearLabel={clearSelectionLabel}
        barLabel={selectionBarLabel}
      />
    ) : null;

  return (
    // The keydown handler is the list's selection shortcuts (⌘/Ctrl+A, Escape, Space on a row
    // link); the list's own controls stay the interactive elements, so no role is claimed here.
    <div
      ref={rootRef}
      data-slot="data-list-root"
      data-view={activeView}
      data-selecting={picking ? "" : undefined}
      {...touchSelect}
      onKeyDown={selectable ? handleSelectionKeys : undefined}
      onPointerMove={
        tracksCursor || touchSelect.onPointerMove
          ? (event: React.PointerEvent<HTMLDivElement>) => {
              touchSelect.onPointerMove?.(event);
              if (tracksCursor) followPointer(event);
            }
          : undefined
      }
      className="@container/data-list flex w-full min-w-0 flex-col gap-3"
    >
      {toolbarNode != null ? (
        <div data-slot="data-list-toolbar">{toolbarNode}</div>
      ) : null}
      {activeView === "grid"
        ? renderGrid()
        : activeView === "board"
          ? renderBoard()
          : table}
      {loadMore ? (
        <LoadMore
          {...loadMore}
          // The table appends its own skeleton rows; the grid and board take the default bars.
          {...(activeView === "list" ? { skeleton: null } : {})}
        />
      ) : null}
      {footer != null ? <div data-slot="data-list-footer">{footer}</div> : null}
      {selectionBar && selectionCount > 0 ? (
        <SelectionBarSpacer slot="data-list-selection-spacer" />
      ) : null}
      {selectionBar}
    </div>
  );
}

DataList.displayName = "DataList";
