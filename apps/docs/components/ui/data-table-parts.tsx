// @vegastack data-table-parts@0.219.0 sha256-TrKKQAZH/9uVHv20lB2jz42npktRZU/FuXCgiocZ0Cg=

"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Ellipsis,
  Sigma,
  X,
} from "lucide-react";
import { cn } from "@vegastack/design";
import {
  ActionBar,
  ActionBarButton,
  ActionBarSeparator,
  type ActionBarProps,
} from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Empty } from "@/components/ui/empty";
import { PanelActions } from "@/components/ui/panel-search";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { disclosureTriggerClasses } from "@/lib/disclosure-trigger";
import {
  defaultActionsLabel,
  isRowActionItem,
  pickShortcut,
  RowActionMenuItems,
  type RowAction,
} from "@/components/ui/row-actions";

export {
  defaultActionsLabel,
  isRowActionItem,
  pickShortcut,
  RowActionMenuItems,
  type RowAction,
  type RowActionItem,
  type RowActionSeparator,
} from "@/components/ui/row-actions";

/* ---
The parts BOTH table renderers are built from. `DataList` (presentational) and
`DataGrid` (engine-backed) had independently grown the same sort header, the same
select-all/per-row selection arithmetic, the same skeleton rows and the same empty
row — four recipes, twice each, drifting apart one fix at a time.

The doctrinal split is unchanged and is the reason this file holds parts rather
than a third table component: DataList stays presentational, DataGrid keeps its
engines (TanStack row model + windowing). What they share is chrome and set maths,
neither of which is anybody's differentiator.

Nothing here owns data. `useRowSelection` is controlled-optional set arithmetic;
every other export is a rendered part driven entirely by its props.
--- */

/** Sort direction for a sortable column. */
export type SortDirection = "asc" | "desc";

/**
 * What a column does once its container is too narrow to show it: `visible`
 * never hides, `merge` stacks the value into the primary (first) column's cell,
 * `hidden` drops it and is counted so the loss is reported.
 */
export type DataTableColumnMobile = "visible" | "hidden" | "merge";

/**
 * The layout facts every table column carries, whichever renderer owns it.
 * `DataListColumn` and `DataGridColumn` both extend this, so the alignment and
 * wrapping rules are decided once.
 */
export interface DataTableColumnLayout {
  /** Stable identifier — the React key, the sort key, the visibility key. */
  key: string;
  /**
   * Horizontal alignment of the header and cells.
   * @default "start"
   */
  align?: "start" | "center" | "end";
  /**
   * Render this column's BODY cells in the mono face (`font-mono text-sm` + `tabular-nums`) — for
   * codes and identifiers (SKUs, ticket ids, hashes). Numbers are not codes: a count, an amount
   * or a date column uses `align: "end"` and the regular face with `tabular-nums`. The header
   * cell stays in the sans face either way.
   * @default false
   */
  mono?: boolean;
  /**
   * Set this column's BODY values in tabular figures, in the regular face — for a count, an amount,
   * a size or a date, so their digits line up down the column (`mono` already does for codes).
   * On a DataList's `line` meta line a numeric value is a figure: it keeps its whole width and the
   * text values beside it truncate first.
   * @default false
   */
  numeric?: boolean;
  /**
   * Keep this column's cells on one line instead of wrapping. The primary
   * (first) column is the FILL column: it takes the width the others leave and
   * its text wraps (anywhere, so one unbroken value never widens the table).
   * Every other column is a FIT column: sized to its content and kept on one
   * line, so a short value or label never breaks. `false` on a fit column lets
   * it wrap between words instead (never inside one); `true` on the primary
   * column keeps a code or figure on one line until the table is squeezed.
   * @default true, except for the primary column, which wraps unless it is `align="end"` or `mono`
   */
  nowrap?: boolean;
  /**
   * Pixels this column needs before the responsive revelation shows it.
   * Columns that no longer fit hide right-to-left; `mobile` overrides.
   * @default 120
   */
  minWidth?: number;
  /**
   * Responsive posture when the column no longer fits: `visible` never hides;
   * `merge` stacks the value into the primary (first) column's cell; `hidden`
   * drops it, which is counted and reported so the loss is never silent.
   * `merge` is the default because narrowing a viewport must never lose data
   * silently.
   * @default "merge"
   */
  mobile?: DataTableColumnMobile;
}

/**
 * A column's alignment as every part draws it: its own `align`, else `end` for a `numeric`
 * column (a count, an amount, a date lines its figures up — and its header — at the end), else
 * `start`. `DataList`, `DataGrid` and every shared part read alignment through this one rule.
 */
export function columnAlignOf(
  column: Pick<DataTableColumnLayout, "align" | "numeric">,
): NonNullable<DataTableColumnLayout["align"]> {
  return column.align ?? (column.numeric ? "end" : "start");
}

/**
 * Text alignment utility for a column. Exported because header cells, body
 * cells and skeleton cells must all agree.
 */
export function alignClass(align: DataTableColumnLayout["align"]): string {
  return align === "end"
    ? "text-end"
    : align === "center"
      ? "text-center"
      : "text-start";
}

/**
 * Whether a column's cells stay on one line. A FIT column (every column but the
 * primary) says nothing and stays on one line. The FILL column (the primary)
 * wraps, EXCEPT in the two shapes that are unreadable when broken: end-aligned
 * figures and mono values. An explicit `nowrap` wins either way.
 */
export function isNowrapColumn(
  column: DataTableColumnLayout,
  fill = false,
): boolean {
  return (
    column.nowrap ??
    (!fill || columnAlignOf(column) === "end" || column.mono === true)
  );
}

/** Which of the two column roles a cell plays (`columnCellClass`, `headerCellClass`). */
export interface DataTableColumnRole {
  /**
   * The FILL column — the primary (first) column, which takes the width the
   * fit columns leave. Every other column is a FIT column.
   * @default false
   */
  fill?: boolean;
}

/**
 * What the FILL cell becomes inside a `data-squeezed` table — the attribute a
 * renderer sets on its `<table>` when, AFTER revelation, the table still
 * overflows its container (the last rung of "never forces a horizontal
 * scroll"). Only `DataList` sets it; `DataGrid`'s container is allowed to
 * scroll. Squeezed, the fill cell is wrapping and breakable anywhere, because
 * the alternative is overflowing. `wrap-anywhere` is the value that lowers
 * min-content width, which is what an auto-layout table sizes each column from.
 *
 * Only the fill (primary) cell is released. Fit cells and every header keep
 * their one-line posture: releasing them broke short labels mid-word ("Prod" /
 * "ucts", "Un" / "it") the moment ONE long value overflowed. If the table still
 * overflows with the fill cell released, the renderer merges another column
 * instead (`revealColumns`' `extraOverflow`).
 *
 * The release reaches every DESCENDANT too (`**:`), because a cell's own
 * `whitespace` does not reach inside a custom render: a `truncate` span, a
 * `whitespace-nowrap` row or a Badge each pin their own min-content, and
 * `truncate` cannot shrink inside an auto-layout cell anyway, so its ellipsis
 * was never available there.
 *
 * A released `truncate` element still keeps its promise of ONE line (RS-04): it is clamped to a
 * single line (`line-clamp-1`) rather than wrapped — except inside a Tag, a Chip or a Badge, whose
 * label wraps and whose box grows with it (below), as it always has. Its text may break anywhere, so it adds next
 * to nothing to the cell's min-content, and the clamp ends the visible line with the ellipsis the
 * author asked for. Wrapping it instead spilled the text out of a fixed-height line (a meta line's
 * `h-5`) and over the title under it on phone rows.
 *
 * What the release SKIPS (the `KEEP` list, below) is a control and fixed-size
 * content, and everything inside one. Each has a fixed height or a fixed box,
 * so a label wrapped inside it spills out of it — a squeezed `sm` Button
 * measured 45px of text in a 26px box. Skipping is enough for a control that
 * states its own one-line posture (every Button, Toggle and trigger does). The
 * fixed-size content that states none — `Avatar`, `Kbd`, a stepper node — is
 * also put back on one line (`whitespace-nowrap`), because the cell's
 * `whitespace` and `overflow-wrap` INHERIT into it: a Kbd broke `⌘K` in two
 * inside its 20px box (review round 4). It is kept from shrinking too
 * (`shrink-0`): Kbd's own `min-w-5` replaces a flex item's min-content floor,
 * so a squeezed flex row pressed `Ctrl K` into 20px. An unstyled `button` or `role=button`
 * span is not put back: it has no fixed box, so it wraps with its cell. The
 * text around a kept control breaks instead, and the row grows taller. The list is keyed on what reaches the DOM whatever
 * element carries it:
 *
 * - a native `button`/`input`/`select`/`textarea` and the control roles —
 *   `button`, `checkbox`, `combobox`, `radio`, `slider`, `spinbutton`,
 *   `switch`, `tab`;
 * - the CLASS OUTPUT of every exported variant helper with a fixed height —
 *   `buttonVariants` (`group/button`), `toggleVariants` (`group/toggle`),
 *   `navigationMenuTriggerStyle`, `tabsListVariants` and
 *   `stepperNodeVariants` — so `<a className={buttonVariants()}>`, the
 *   documented link-as-button, is kept exactly like a `Button`. A `data-slot`
 *   or a role is not enough: the helper's output lands on foreign elements that
 *   carry neither (review round 4). `data-table-parts.test.tsx` fails when an
 *   exported helper with a fixed height is missing from this list;
 * - `Avatar` and `Kbd`;
 * - DataList's merged `line` (`data-list-merged`, `data-layout="line"`) and everything in it: it
 *   is ONE line that truncates, and it adds nothing to the cell's min-content (it contains its
 *   inline size), so releasing it only broke its values mid-word ("Produc" / "t", "25" / "MB")
 *   inside a squeezed phone row instead of ellipsizing them.
 *
 * One kept control still gives up width: a `FileChip`'s name stays on one line and ends in an
 * ellipsis before its extension, but may be cut at any character, so a long file name no longer
 * sets the table's width (a nowrap name's min-content is all of it). Its icon stays whole.
 *
 * Four things look like controls but are TEXT, and stay released:
 *
 * - DataList's own row-action wrapper (`data-list-row-action`) and the sort
 *   header (`data-table-sort`, itself a `Button`) — buttons that hold wrapping
 *   text;
 * - a link-variant Button or `buttonVariants({ variant: "link" })` (its class
 *   output carries `hover:underline`, which no other button variant does): it
 *   reads as text, so it wraps and its fixed height gives way (`h-auto`, with a
 *   24px floor for the pointer target);
 * - `EditableCell`'s display state (`editable-cell-display`), a value you can
 *   click: it wraps, and its `min-h-8` box grows with it;
 * - a Badge — `Badge`, `badgeVariants()` on an anchor, `ToolCallChip` — keyed
 *   on its class output `group/badge`: its fixed `h-5` gives way (`h-auto`) so
 *   a wrapped label stays inside it. (A `Chip` needs nothing: its height is a
 *   `min-h`.)
 *
 * The one list appears six times (three per rung), identically, because Tailwind can only see
 * a literal class.
 */
const SQUEEZE_CLASS =
  "in-data-squeezed:whitespace-normal in-data-squeezed:wrap-anywhere cell-squeeze in-data-squeezed:[&_[data-slot=file-chip-stem]]:line-clamp-1 in-data-squeezed:[&_[data-slot=file-chip-stem]]:break-all in-data-squeezed:[&_[data-slot=file-chip-stem]]:whitespace-normal";

/**
 * The LAST rung, for fit cells only: `data-strained`, which a renderer sets once the fill cell is
 * released, nothing is left to merge (every remaining column is the primary or
 * `mobile: "visible"`) and the table STILL overflows. Only then does a fit cell give up its one
 * line, with the squeeze's release (its keep list less DataList's merged `line`, which only a
 * fill cell holds), so a control still never wraps.
 * It is reached by configuration, never by one long value: several `visible` columns of
 * unbreakable content in a phone-width container. A header still never breaks inside a word.
 * The list is the squeeze's, spelled out again, because Tailwind can only see a literal class.
 */
const STRAIN_CLASS =
  "in-data-strained:whitespace-normal in-data-strained:wrap-anywhere cell-strain";

/**
 * The full class contract for one column's cells — alignment, the fill/fit
 * posture, and the mono numeral face. Used for body and skeleton cells alike.
 *
 * - The FILL column (`fill: true`, the primary) carries no width, so an
 *   auto-layout table hands it every pixel the fit columns leave. It wraps
 *   anywhere, so one unbroken value lowers its min-content instead of widening
 *   the table, and only it is released by the squeeze.
 * - A FIT column is content-sized: `w-0` (the "width: 1%" technique — a
 *   specified width below the content resolves to the content's min-content)
 *   plus `whitespace-nowrap`, so its min-content IS its one-line width. A fit
 *   column that opts out (`nowrap: false`) wraps between words only and shares
 *   the leftover width instead.
 *
 * @example
 * <TableCell className={columnCellClass(column, { fill: index === 0 })} />
 */
export function columnCellClass(
  column: DataTableColumnLayout,
  { fill = false }: DataTableColumnRole = {},
): string {
  const nowrap = isNowrapColumn(column, fill);
  return cn(
    alignClass(columnAlignOf(column)),
    // Both directions are spelled out, not just the nowrap one. Batch 5 of the shadcn reset put
    // `Table` back on upstream's file, whose `TableCell` is `whitespace-nowrap` by default
    // (base-nova), so a column that wants to wrap has to say so or `cn`'s
    // merge leaves upstream's class standing.
    fill
      ? cn(
          nowrap ? "whitespace-nowrap" : "whitespace-normal wrap-anywhere",
          SQUEEZE_CLASS,
        )
      : cn(
          // Strained, a fit column gives up its content-sizing too: released text at `w-0` would
          // collapse to one character per line instead of sharing the width.
          nowrap
            ? "w-0 whitespace-nowrap in-data-strained:w-auto"
            : "whitespace-normal",
          STRAIN_CLASS,
        ),
    // Upstream's `TableCell` drops the end padding of a cell holding a checkbox (`pe-0`), and a
    // Checkbox, Switch or Radio reaches 12px past its box for its 24px pointer target
    // (`after:-inset-x-3`). In the LAST cell of a row that pseudo-element poked past the table and
    // scrolled the container 10px (a Switch, in upstream's `p-2`, 3px) once a squeeze had shrunk
    // the cell to the control (review round 4). The last cell keeps the target's 12px instead.
    "last:has-[[role=checkbox],[role=switch],[role=radio]]:pe-3",
    column.mono && "font-mono text-sm tabular-nums",
    column.numeric && "tabular-nums",
  );
}

/**
 * The class contract for ONE value in the primary cell's merged stack.
 *
 * A merged value lives inside the primary column's cell, so without a rule of
 * its own it inherits that cell's posture — and a `mono` or `align: "end"`
 * primary column is `whitespace-nowrap` with the mono face. Every value stacked
 * under it was then pinned to one line too, which widened the primary cell
 * past its budget and scrolled the table sideways: the one thing the
 * revelation exists to prevent (a mono first column measured 390px in a 320px
 * container). So each merged value states its own posture:
 *
 * - it WRAPS, whatever its own column's `nowrap` says. `wrap-anywhere` (not
 *   `wrap-break-word`) is the one that lowers the value's min-content width,
 *   which is what an auto-layout table sizes the column from; a figure only
 *   breaks when the cell is genuinely narrower than it, the alternative to
 *   which is overflowing the table.
 * - it wears ITS OWN column's face: the mono numeral face for a `mono` column,
 *   and `font-sans` otherwise, so a prose value under a mono primary is not
 *   rendered in mono.
 *
 * Shared by `DataList` and `DataGrid` so the two stacks cannot drift again.
 */
export function mergedValueClass(column: DataTableColumnLayout): string {
  return cn(
    "block min-w-0 whitespace-normal wrap-anywhere",
    column.mono ? "font-mono tabular-nums" : "font-sans",
    column.numeric && "tabular-nums",
  );
}

/**
 * The fill of a SELECTED body row, in rest, hover and press alike (SP-06: the
 * selection never flickers under the cursor).
 *
 * Half the `muted` wash, not the full `accent`. `--accent`, `--muted` and
 * `--secondary` share one value (Colors, "The neutral surfaces"), so a full
 * `bg-accent` row painted exactly the fill of a `secondary` Badge and the badge
 * vanished into its own row. Half the wash keeps the row between the page and
 * the badge fill in both themes — the badge stays distinguishable, and
 * `text-muted-foreground` stays above 4.5:1 on it (4.87:1 light, 6.84:1 dark),
 * which a darker tint fails in light (a `primary` tint reaches the badge fill
 * at 5% and drops muted text under AA by 8%). The checkbox remains the
 * authoritative selection cue. The wash is the row's `row-fill` colour (the square band its cells
 * paint), never a fill on the `<tr>`.
 */
export const SELECTED_ROW_CLASS =
  "[--row-fill-color:var(--state-selected)] hover:not-focus-visible:[--row-fill-layer:none]";

/**
 * The ONE list density scale (RS-15), shared by `DataList` and `DataGrid` so a list and a grid
 * side by side have the same rhythm: `compact` rows are 32px and `comfortable` rows 40px — the
 * header row's own height. A row is never shorter than its step; content that needs more (a
 * second line, a thumbnail) grows it. `DataGrid`'s `medium` row is the comfortable step; its
 * `short` row is the grid's own 36px and `tall` its own 80px.
 */
export const LIST_ROW_HEIGHT_PX = { compact: 32, comfortable: 40 } as const;

/** The classes that hold each step of the list density scale (`h-8` = 32px, `h-10` = 40px). */
export const LIST_ROW_HEIGHT_CLASS = {
  compact: "h-8",
  comfortable: "h-10",
} as const;

/**
 * The ONE row-state ladder, shared by `DataList` and `DataGrid` so a list and a grid answer the
 * same way (web app POL-01):
 *
 * - hover — `ROW_HOVER_CLASS`, the `row-fill` hover/press steps (COL-24) and nothing else, drawn
 *   as one square band across the row's cells, edge to edge (BRD-12, amended 2026-11-19);
 * - selected (ticked) — `SELECTED_ROW_CLASS`, the `state-selected` wash, held through hover (the
 *   hover layer stands down on it, so secondary text keeps AA);
 * - open (`activeRowId`) — `PEEK_ACTIVE_ROW_CLASS`, the same `state-selected` wash and nothing
 *   else: no bar down the start edge. The checkbox tells a ticked row from the open one; keyboard
 *   focus and DataList's keyboard cursor take the soft focus tint.
 */
export const ROW_HOVER_CLASS = "row-fill";

/**
 * A list with no hairlines between its rows (DataList `variant="sections"`, or folded to one
 * column) insets the same fill by `--row-inset` on both sides and rounds it with the item corner,
 * as menus and nav trees do (BRD-12's divider-less case; the design's Tasks list, DS-2.33). The
 * first and last cells' `row-fill` slices move in, and their content keeps 12px inside the fill (the
 * row's start and end padding, the header's too; a sort control brings 6px of its own); a bordered table keeps the square band. Worn
 * by the table (it reaches every body row).
 */
export const ROW_FILL_INSET_CLASS =
  "[&_tr>:first-child]:ps-5 [&_tr>:last-child]:pe-5 [&_th:first-child:has(>[data-slot=data-table-sort])]:ps-3.5 [&_th:last-child:has(>[data-slot=data-table-sort])]:pe-3.5 [&_tbody>tr>:first-child]:before:start-(--row-inset) [&_tbody>tr>:first-child]:before:rounded-s-item [&_tbody>tr>:last-child]:before:end-(--row-inset) [&_tbody>tr>:last-child]:before:rounded-e-item";

/**
 * The same list at a phone's width: the rows start on the page's edge, under the search field, and
 * the last control (the ⋯) ends on it, with or without checkboxes. The fill spans the row, since the content no longer sits 12px inside it. The last
 * cell clips its control's touch target at that edge, which would otherwise scroll the list by it.
 */
export const PHONE_EDGE_CLASS =
  "@max-[30rem]/data-list:[&_tr>:first-child]:ps-0 @max-[30rem]/data-list:[&_tr>:last-child]:overflow-x-clip @max-[30rem]/data-list:[&_tr>:last-child]:pe-0 @max-[30rem]/data-list:[&_tbody>tr>:first-child]:before:start-0 @max-[30rem]/data-list:[&_tbody>tr>:last-child]:before:end-0";

/**
 * A file there never sets the table's width: its cell takes what the checkbox and the ⋯ leave, and the
 * name shortens inside it, down to its extension at 200% text.
 */
export const PHONE_FILE_CLASS =
  "@max-[30rem]/data-list:[&_td:has([data-slot=file-chip])]:w-full @max-[30rem]/data-list:[&_td:has([data-slot=file-chip])]:max-w-0";

/**
 * A comfortable list's folded `line` there: up to two lines of running text, then an ellipsis. On one line four
 * values left each other a letter or two ("Y… · 1…"). A chip stays whole inside the text.
 */
export const PHONE_LINE_WRAP_CLASS =
  "@max-[30rem]/data-list:line-clamp-2 @max-[30rem]/data-list:whitespace-normal @max-[30rem]/data-list:wrap-anywhere @max-[30rem]/data-list:[&>span]:inline @max-[30rem]/data-list:[&>span>span:not(.sr-only)]:inline @max-[30rem]/data-list:[&_*:not([data-slot=badge],.sr-only)]:whitespace-normal @max-[30rem]/data-list:[&>span>span>[data-slot=badge]]:inline-block @max-[30rem]/data-list:[&>span>span>[data-slot=badge]]:align-middle";

/**
 * The row whose record is open beside the list or grid (a peek, `activeRowId`): it carries
 * `data-peek-active` and takes the `state-selected` tint alone, through the row's `row-fill` colour.
 * One class weight (`:where`), so a drop target's or a selected row's own wash still wins.
 */
export const PEEK_ACTIVE_ROW_CLASS =
  "[&:where([data-peek-active])]:[--row-fill-color:var(--state-selected)]";

/** The card whose record is open beside a card grid: the same selected step as a layer over the
 * card's own fill. */
export const PEEK_ACTIVE_CARD_CLASS = "data-peek-active:layer-selected";

/** What a row-open callback (`onRowOpen`) receives beside the row id. */
export interface RowOpenDetails {
  /** The event that opened the row — `null` when it came from the keyboard cursor or the host. */
  event: React.SyntheticEvent | null;
  /** The row's index in `data` (`DataList`) or among the loaded rows in display order (`DataGrid`). */
  index: number;
}

/** The `minWidth` a column that declares none is budgeted at. */
export const DEFAULT_COLUMN_MIN_WIDTH = 120;

/** The width budgeted for the leading selection column during revelation. */
export const SELECTION_COLUMN_WIDTH = 40;

/** The three-way split `revealColumns` returns. */
export interface ColumnRevelation<C extends DataTableColumnLayout> {
  /** Columns that keep their own header and cells, in order. */
  visibleColumns: C[];
  /** Overflow columns (`mobile: "merge"`) stacked into the primary cell. */
  mergedColumns: C[];
  /** Overflow columns (`mobile: "hidden"`) dropped — report their count. */
  hiddenColumns: C[];
}

/**
 * The responsive column revelation both renderers share. Walk the columns in
 * order, keep the ones whose cumulative `minWidth` fits `containerWidth`;
 * the primary (first) column and `mobile: "visible"` columns always stay,
 * `merge` overflow stacks into the primary cell, and only an explicit `hidden`
 * disappears — where it is COUNTED, so the host can say so. Data is never
 * silently lost.
 *
 * Hiding is right-to-left: once one hideable column no longer fits, every
 * hideable column after it overflows too — a narrow late column must not
 * survive a wide earlier one (no holes).
 *
 * `containerWidth: null` is the server (and pre-measurement) answer, and it is
 * a declared one (LAY-9): every column is shown, because a table that has not
 * been measured has no evidence that anything overflows.
 *
 * `extraOverflow` is the measured rung on top of the budget: a renderer whose
 * table still overflows once its fill cell is released (or whose fill column is
 * left narrower than its budget) asks for that many MORE columns to overflow.
 * They are taken right-to-left from the hideable shown columns, so the no-holes
 * rule holds; the primary and `visible` columns are never taken.
 *
 * @example
 * const { visibleColumns, mergedColumns, hiddenColumns } = revealColumns(
 *   columns,
 *   containerWidth,
 *   selectable ? SELECTION_COLUMN_WIDTH : 0,
 * );
 */
export function revealColumns<C extends DataTableColumnLayout>(
  columns: readonly C[],
  containerWidth: number | null,
  reservedWidth = 0,
  extraOverflow = 0,
): ColumnRevelation<C> {
  if (containerWidth == null)
    return {
      visibleColumns: [...columns],
      mergedColumns: [],
      hiddenColumns: [],
    };
  const needOf = (column: C) => column.minWidth ?? DEFAULT_COLUMN_MIN_WIDTH;
  const alwaysShown = (column: C, index: number) =>
    index === 0 || column.mobile === "visible";
  // The first column and every `visible` column stay whatever the width, so their budgets are
  // reserved BEFORE the walk: a trailing Status or ⋯ column must not be discovered only after an
  // earlier merge column has already claimed its room (and left the row squeezed).
  let used = columns.reduce(
    (sum, column, index) =>
      alwaysShown(column, index) ? sum + needOf(column) : sum,
    reservedWidth,
  );
  const shown: C[] = [];
  const overflow: C[] = [];
  let exhausted = false;
  for (const [index, column] of columns.entries()) {
    const need = needOf(column);
    if (alwaysShown(column, index)) {
      shown.push(column);
    } else if (!exhausted && used + need <= containerWidth) {
      used += need;
      shown.push(column);
    } else {
      exhausted = true;
      overflow.push(column);
    }
  }
  // The measured rung: the last `extraOverflow` hideable shown columns overflow too.
  const taken = new Set<C>();
  for (
    let index = shown.length - 1;
    index > 0 && taken.size < extraOverflow;
    index--
  ) {
    const column = shown[index]!;
    if (column !== columns[0] && column.mobile !== "visible") taken.add(column);
  }
  if (taken.size > 0) {
    const kept = shown.filter((column) => !taken.has(column));
    const spilled = columns.filter(
      (column) => taken.has(column) || overflow.includes(column),
    );
    shown.length = 0;
    shown.push(...kept);
    overflow.length = 0;
    overflow.push(...spilled);
  }
  return {
    visibleColumns: shown,
    mergedColumns: overflow.filter(
      (column) => (column.mobile ?? "merge") === "merge",
    ),
    hiddenColumns: overflow.filter((column) => column.mobile === "hidden"),
  };
}

const NEVER_CHANGES = () => () => {};

/**
 * `useContainerWidth` — measure an element's width and follow it with a
 * `ResizeObserver`. Returns a STABLE callback ref (attach it, or call it with
 * the element to measure) and the width, which is `null` until the first
 * measurement — the server answer `revealColumns` expects.
 *
 * Measured as the element mounts, so a client render corrects the column split
 * before first paint rather than flashing a horizontally-scrolling table. Over
 * a server's page the first width is a transition instead (nothing flashes: the
 * page is painted), so it never discards a part that is still hydrating.
 * By default it is the integer `clientWidth`, quantized to 1px: hiding or
 * showing a column changes the table's own width and re-fires the observer,
 * and sub-pixel oscillation must not re-render the table in a loop. With
 * `exact`, it is the fractional layout width and every change is reported.
 *
 * @example
 * const [measureRef, containerWidth] = useContainerWidth();
 * <div ref={measureRef}>…</div>
 */
export function useContainerWidth(
  options: {
    /**
     * Report every change, to the fractional pixel, instead of quantizing to
     * 1px. For a consumer whose verdict is re-taken on each change and can
     * only move one way per change (DataListPager's fit), so a sub-pixel
     * change can never feed back into itself.
     * @default false
     */
    exact?: boolean;
  } = {},
): [(element: HTMLElement | null) => void, number | null] {
  const exact = options.exact ?? false;
  const [width, setWidth] = React.useState<number | null>(null);
  const fromServer = React.useRef(false);
  React.useSyncExternalStore(
    NEVER_CHANGES,
    () => null,
    // Asked only by the server and a hydrating render: how this mount knows it is one.
    () => {
      fromServer.current = true;
      return null;
    },
  );
  const measureRef = React.useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      const update = () =>
        setWidth((prev) => {
          if (exact) {
            // The used width, fractional and unaffected by transforms.
            const used = parseFloat(getComputedStyle(element).width);
            return Number.isFinite(used) ? used : element.clientWidth;
          }
          const next = element.clientWidth;
          return prev !== null && Math.abs(prev - next) <= 1 ? prev : next;
        });
      // A page the server drew is on screen already. An urgent update now would throw away every
      // part of it whose code is still on its way, and show that part's loading shape instead.
      let quiet = fromServer.current;
      fromServer.current = false;
      if (quiet) React.startTransition(update);
      else update();
      // The observer reports once by itself as it starts: that report is still the first width.
      const observer = new ResizeObserver(() => {
        if (quiet) React.startTransition(update);
        else update();
        quiet = false;
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
    [exact],
  );
  return [measureRef, width];
}

/** Props for `SortHeaderButton`. */
export interface SortHeaderButtonProps {
  /** The header label. */
  children: React.ReactNode;
  /**
   * Direction this column is currently sorted in, or `null` when it is not part
   * of the active sort.
   * @default null
   */
  direction?: SortDirection | null;
  /**
   * 1-based priority of this column within a MULTI-key sort. Omit for a
   * single-key sort — an ordinal on the only sort key is noise.
   * @default undefined
   */
  order?: number;
  /** Activate the sort. The event carries `shiftKey` for additive multi-sort. */
  onSort: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * The column's alignment. In an `end` column the direction glyph LEADS the
   * label, so the label's end lines up with the values' end.
   * @default "start"
   */
  align?: "start" | "center" | "end";
  /**
   * The column name the accessible label is built from ("Sort by <label>"). Defaults to
   * `children` when that is a string or number; a node header without it keeps its own
   * text content as the button's name.
   * @default undefined
   */
  label?: string;
  /**
   * The button's tab stop. A grid that roves focus over its header cells passes `-1`, so the
   * header row stays one stop and the cell (not the button) takes the keyboard.
   * @default undefined
   */
  tabIndex?: number;
  /**
   * Extra classes for the button.
   * @default undefined
   */
  className?: string;
}

/**
 * `SortHeaderButton` — the control inside a sortable header cell. A ghost
 * `Button` sized to sit inside the 32px header row, so its hover wash and its
 * focus outline are upstream's rather than restated here.
 *
 * The LABEL lines up with its column's values: 8px in from the cell's edge,
 * exactly where upstream `TableCell`'s `p-2` puts a value and `TableHead`'s
 * `px-2` puts a plain header. `SortableHead` narrows its own cell padding to
 * `px-0.5` and the button adds its 1px border and `px-1.25` (2 + 1 + 5 = 8), so
 * the hover wash still has room while the button's box never leaves its cell.
 * A negative margin here once bled 8px into the neighbouring cell and stole the
 * leading selection checkbox's 24px hit area — the geometry lane's obstruction
 * probe caught it (`docs/ledger/bugs.md`, 2026-09-09).
 *
 * The direction glyph trails the label in a start or center column. In an END
 * column it leads, so the label's end is the values' end — but it is taken out
 * of flow (absolutely placed in a start padding reserved for it) rather than
 * put first: an icon-first flex row makes the icon the baseline-defining first
 * item, and its baseline synthesizes from the svg box bottom — lifting the
 * label ~2px against its sibling headers. The label stays the only in-flow
 * child, so it defines the baseline in every alignment.
 *
 * The indicator follows the standard sort-header pattern. The ACTIVE column's
 * arrow always shows, at foreground strength. An inactive column's ⇅ is always
 * rendered (so the label never shifts) but transparent; it fades in muted while
 * a fine pointer hovers the header (`group/sort-head` on `SortableHead`, or the
 * button itself standalone) or while the button has keyboard focus. A coarse
 * pointer never hovers, so on touch only the active arrow shows; tapping still
 * sorts. The fade is opacity only — no movement — and is dropped under reduced
 * motion.
 *
 * @example
 * <SortHeaderButton direction="asc" onSort={(e) => sortBy("name", e.shiftKey)}>
 *   Name
 * </SortHeaderButton>
 */
export function SortHeaderButton({
  children,
  direction = null,
  order,
  onSort,
  align = "start",
  label,
  tabIndex,
  className,
}: SortHeaderButtonProps) {
  const leading = align === "end";
  const name =
    label ??
    (typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      data-slot="data-table-sort"
      aria-label={name != null ? `Sort by ${name}` : undefined}
      {...(tabIndex !== undefined && { tabIndex })}
      onClick={onSort}
      className={cn(
        // The label carries upstream `TableHead`'s own type and ink (`text-sm font-medium`,
        // `text-foreground` inherited from the cell), NOT the `sm` Button's `text-xs` or a muted
        // ink: a sortable header and a plain one sit in the same row and must read as one
        // treatment. Measured before: sortable 12px muted beside plain 14px foreground.
        "group/sort h-7 gap-1 px-1.25 text-sm font-medium select-none",
        // An end column reserves the glyph's room at the START: 5px + the 14px glyph + a 4px
        // gap, and a one-digit multi-sort ordinal (2px gap + ~7px) when there is one.
        leading && (order != null ? "ps-8" : "ps-5.75"),
        // A header label never breaks inside a word: the squeeze releases the fill cell only, and
        // the last rung (`data-strained`) lets a label wrap between its words.
        "in-data-strained:h-auto in-data-strained:min-h-7 in-data-strained:text-start in-data-strained:whitespace-normal",
        className,
      )}
    >
      {children}
      <span
        aria-hidden
        data-slot="data-table-sort-glyph"
        className={cn(
          "inline-flex items-center gap-0.5",
          leading && "absolute start-1.25 top-1/2 -translate-y-1/2",
          direction
            ? "text-foreground"
            : // Inactive: reserved but invisible; a fine-pointer hover on the header (or the
              // button) or keyboard focus fades it in muted. Touch never hovers, so it stays hidden.
              "text-muted-foreground opacity-0 transition-opacity duration-quick ease-standard pointer-fine:group-hover/sort:opacity-100 pointer-fine:group-hover/sort-head:opacity-100 group-focus-visible/sort:opacity-100",
        )}
      >
        {direction ? (
          <>
            {direction === "asc" ? (
              <ArrowUp className="size-3.5" />
            ) : (
              <ArrowDown className="size-3.5" />
            )}
            {order != null ? <span className="text-xs">{order}</span> : null}
          </>
        ) : (
          <ChevronsUpDown className="size-3.5" />
        )}
      </span>
    </Button>
  );
}

/** The column facts a header cell needs, on top of the shared layout. */
export interface DataTableHeaderColumn extends DataTableColumnLayout {
  /** Header label. A string or any node for custom header layouts. */
  header: React.ReactNode;
  /**
   * Clicking the header sorts by this column.
   * @default false
   */
  sortable?: boolean;
  /**
   * Extra className applied to the header cell.
   * @default undefined
   */
  headerClassName?: string;
}

/**
 * The sentence that keeps a sort discoverable once its column has left the
 * header row, or `null` when every sorted column still has its own header.
 *
 * Revelation can merge or hide the very column the table is sorted by — a
 * narrow container, or a sort set by the host on a late column. Its header,
 * and with it the arrow and `aria-sort`, is then gone, and nothing on screen
 * or in the accessibility tree says what order the rows are in. Both
 * renderers print this line beside their hidden-columns count and describe
 * the table by it, rather than force the sorted column visible (which would
 * re-open the horizontal scroll the revelation exists to prevent).
 *
 * @example
 * offscreenSortSummary([{ key: "email", direction: "asc" }], columns, visibleColumns);
 * // "Sorted by Email, ascending"
 */
export function offscreenSortSummary(
  sort: readonly { key: string; direction: SortDirection }[],
  columns: readonly DataTableHeaderColumn[],
  visibleColumns: readonly Pick<DataTableColumnLayout, "key">[],
): string | null {
  const shown = new Set(visibleColumns.map((column) => column.key));
  // Multi-key: once any key is off screen the whole order is stated, because a
  // secondary key only means something after its primary.
  if (sort.every((entry) => shown.has(entry.key))) return null;
  const label = (key: string) => {
    const header = columns.find((candidate) => candidate.key === key)?.header;
    return typeof header === "string" && header ? header : null;
  };
  // An order by something the table never names (its own default) says nothing a reader can use.
  if (sort.some((entry) => label(entry.key) === null)) return null;
  return `Sorted by ${sort
    .map(
      (entry) =>
        `${label(entry.key)}, ${entry.direction === "asc" ? "ascending" : "descending"}`,
    )
    .join(", then ")}`;
}

/** Props for `SortableHead`. */
export interface SortableHeadProps extends Omit<
  React.ComponentProps<"th">,
  "children"
> {
  /** The column this header cell describes. */
  column: DataTableHeaderColumn;
  /**
   * Direction this column is currently sorted in, or `null` when it is not part
   * of the active sort.
   * @default null
   */
  direction?: SortDirection | null;
  /**
   * 1-based priority within a multi-key sort. Omit for a single-key sort.
   * @default undefined
   */
  order?: number;
  /**
   * Activate the sort. Omitted (or with `column.sortable` false) the header
   * renders as static text — still with a read-only direction glyph and
   * `aria-sort` when `direction` is set (a sort chosen elsewhere, a toolbar).
   * @default undefined
   */
  onSort?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * This header heads the FILL column (the primary), which takes the leftover width; every
   * other header is content-sized with its fit column.
   * @default false
   */
  fill?: boolean;
  /**
   * A control before the header's label: a list's Select all, when its boxes stand in the rows'
   * lead.
   * @default undefined
   */
  before?: React.ReactNode;
}

/**
 * The class contract for one column's HEADER cell (DS-01): the same alignment and fill/fit width
 * as its body cells, but always on ONE line — a header never breaks, inside a word or between
 * words, and the squeeze never reaches it (it once read "Prod" / "ucts") — and always in the sans
 * face: a header is a label, not a value. A `mono` column's header keeps `tabular-nums` only, so
 * a numeric header's digits (a year, a unit count) still align with the column.
 *
 * @example
 * <TableHead className={headerCellClass(column, { fill: index === 0 })}>{column.header}</TableHead>
 */
export function headerCellClass(
  column: DataTableColumnLayout,
  { fill = false }: DataTableColumnRole = {},
): string {
  return cn(
    alignClass(columnAlignOf(column)),
    !fill && isNowrapColumn(column) && "w-0 in-data-strained:w-auto",
    // On the last rung a header may wrap BETWEEN words, never inside one.
    "whitespace-nowrap in-data-strained:whitespace-normal",
    column.mono && "tabular-nums",
  );
}

/**
 * `SortableHead` — one header cell, with the sort affordance and the ARIA the
 * sort state owes assistive technology (`aria-sort`, plus the `data-sortable` /
 * `data-sorted` hooks consumers style against).
 *
 * `aria-sort` is emitted on EVERY sortable column, `"none"` included: a table
 * that only marks the active column tells a screen-reader user which column is
 * sorted but never which ones they could sort.
 *
 * @example
 * <SortableHead column={col} direction="asc" onSort={(e) => sortBy(col.key, e.shiftKey)} />
 */
export function SortableHead({
  column,
  direction = null,
  order,
  onSort,
  fill = false,
  before,
  className,
  ...props
}: SortableHeadProps) {
  const sortable = column.sortable === true && onSort != null;
  return (
    <TableHead
      data-sortable={sortable ? "" : undefined}
      data-sorted={direction ?? undefined}
      aria-sort={
        sortable || direction
          ? direction === "asc"
            ? "ascending"
            : direction === "desc"
              ? "descending"
              : "none"
          : undefined
      }
      className={cn(
        headerCellClass(column, { fill }),
        // The sort control carries the cell's inline padding so its box stays
        // inside the cell: 2px here + the button's 1px border and 5px padding
        // put the label 8px in — on its values' edge, like a plain header.
        sortable && "group/sort-head px-0.5",
        column.headerClassName,
        className,
      )}
      {...props}
    >
      {before}
      {sortable ? (
        <SortHeaderButton
          direction={direction}
          order={order}
          onSort={onSort}
          align={columnAlignOf(column)}
          label={typeof column.header === "string" ? column.header : undefined}
        >
          {column.header}
        </SortHeaderButton>
      ) : direction ? (
        // Sorted, but not from this header (a toolbar owns the sort): the label with a read-only
        // glyph, in the same place `SortHeaderButton` draws it — trailing, or leading in an end
        // column so the label's end stays on the values' end.
        // Inline, not flex: the label's own text keeps the baseline (an icon-first flex row takes
        // its baseline from the svg and lifts the label — the SortHeaderButton regression).
        <span data-slot="data-table-sort-indicator">
          {columnAlignOf(column) === "end" ? (
            <SortGlyph direction={direction} order={order} className="me-1" />
          ) : null}
          {column.header}
          {columnAlignOf(column) === "end" ? null : (
            <SortGlyph direction={direction} order={order} className="ms-1" />
          )}
        </span>
      ) : (
        column.header
      )}
    </TableHead>
  );
}

/** The active sort's glyph — ↑ or ↓, with a multi-sort ordinal — drawn read-only. */
function SortGlyph({
  direction,
  order,
  className,
}: {
  direction: SortDirection;
  order: number | undefined;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-slot="data-table-sort-glyph"
      className={cn(
        "inline-flex items-center gap-0.5 align-middle text-foreground",
        className,
      )}
    >
      {direction === "asc" ? (
        <ArrowUp className="size-3.5" />
      ) : (
        <ArrowDown className="size-3.5" />
      )}
      {order != null ? <span className="text-xs">{order}</span> : null}
    </span>
  );
}

/** Props for `SelectAllHead`. */
export interface SelectAllHeadProps extends Omit<
  React.ComponentProps<"th">,
  "children"
> {
  /** Every row in the current view is selected. */
  checked: boolean;
  /** Some but not all rows in the current view are selected. */
  indeterminate: boolean;
  /** Toggle every row in the current view. */
  onToggle: () => void;
  /**
   * Disable the control (no rows, or rows still loading).
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible name for the checkbox.
   * @default "Select all rows"
   */
  label?: string;
  /**
   * The checkbox's tab stop; a grid that roves focus over its header passes `0` or `-1`.
   * @default undefined
   */
  controlTabIndex?: number;
  /**
   * Ref to the checkbox — the focus target a roving grid moves to.
   * @default undefined
   */
  controlRef?: React.Ref<HTMLElement>;
}

/**
 * `SelectAllHead` — the leading header cell holding the tri-state select-all
 * checkbox. Shrink-to-fit, so it opts out of the wrapping floor the other
 * columns take.
 *
 * @example
 * <SelectAllHead checked={allSelected} indeterminate={indeterminate} onToggle={toggleAll} />
 */
export function SelectAllHead({
  checked,
  indeterminate,
  onToggle,
  disabled = false,
  label = "Select all rows",
  controlTabIndex,
  controlRef,
  className,
  ...props
}: SelectAllHeadProps) {
  return (
    <TableHead
      data-slot="data-table-select-all"
      // `pe-2!` reinstates the trailing padding upstream's `TableHead` removes with
      // `[&:has([role=checkbox])]:pe-0`. Since Batch 5 put `Table` back on upstream's file the head
      // is `h-10 px-2`, which is tighter than the pre-reset cell, and with no trailing padding the
      // checkbox's centred 24px pointer target crossed into the next column and was taken by the
      // sort-header Button (A11Y-2, measured by the geometry lane). Eight pixels of inline-end
      // padding keep the square inside this cell without moving the checkbox.
      className={cn("w-0 pe-2!", className)}
      {...props}
    >
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        onCheckedChange={onToggle}
        disabled={disabled}
        aria-label={label}
        {...(controlTabIndex !== undefined && { tabIndex: controlTabIndex })}
        ref={controlRef}
      />
    </TableHead>
  );
}

/** Props for `SelectionCell`. */
export interface SelectionCellProps extends Omit<
  React.ComponentProps<"td">,
  "children"
> {
  /** This row is selected. */
  checked: boolean;
  /** Toggle this row. */
  onToggle: () => void;
  /** Accessible name for the checkbox — name the row, not the column. */
  label: string;
  /**
   * The checkbox's tab stop; a grid that roves focus over its cells passes `0` or `-1`.
   * @default undefined
   */
  controlTabIndex?: number;
  /**
   * Ref to the checkbox — the focus target a roving grid moves to.
   * @default undefined
   */
  controlRef?: React.Ref<HTMLElement>;
}

/**
 * `SelectionCell` — the leading body cell holding one row's selection checkbox.
 *
 * It stops mouse propagation as defence in depth: a clickable row already
 * ignores clicks that originate on an interactive descendant, but toggling
 * selection must never also activate the row even if that guard is bypassed.
 *
 * @example
 * <SelectionCell checked={isSelected} onToggle={() => toggleRow(id)} label={`Select row ${index + 1}`} />
 */
export function SelectionCell({
  checked,
  onToggle,
  label,
  controlTabIndex,
  controlRef,
  className,
  onClick,
  ...props
}: SelectionCellProps) {
  return (
    <TableCell
      data-slot="data-table-selection-cell"
      // Same as `SelectAllHead`: upstream's `[&:has([role=checkbox])]:pe-0` would let the
      // checkbox's 24px pointer target spill into the next column (A11Y-2).
      className={cn("w-0 pe-2!", className)}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      {...props}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={onToggle}
        aria-label={label}
        {...(controlTabIndex !== undefined && { tabIndex: controlTabIndex })}
        ref={controlRef}
      />
    </TableCell>
  );
}

/** Props for `SkeletonRows`. */
export interface SkeletonRowsProps {
  /** The columns being rendered, so the placeholder matches the real geometry. */
  columns: DataTableColumnLayout[];
  /**
   * How many placeholder rows to draw.
   * @default 5
   */
  rows?: number;
  /**
   * Draw the leading selection column's placeholder.
   * @default false
   */
  selectable?: boolean;
  /**
   * `data-slot` for each placeholder row, so each renderer keeps its own
   * selector surface.
   * @default "data-table-skeleton-row"
   */
  slot?: string;
  /**
   * The placeholder of the first column's leading media, before its bar.
   * @default undefined
   */
  lead?: React.ReactNode;
  /**
   * How many lines fold under the first column's value, each a short bar of its own.
   * @default 0
   */
  foldedLines?: number;
  /**
   * A narrow column holds the row's ⋯: its placeholder keeps the button's 32px, so the row is as tall
   * as the loaded one.
   * @default false
   */
  rowButton?: boolean;
  /**
   * How many lines the first column's value has: 2 draws a second, shorter bar under the first.
   * @default 1
   */
  lines?: 1 | 2;
  /**
   * What a column's placeholder cell wears besides the shared posture (its own `className`, a fixed
   * width), and its bar's width in pixels when the budget says too much.
   * @default undefined
   */
  cell?: (
    column: DataTableColumnLayout,
    index: number,
  ) => {
    className?: string;
    style?: React.CSSProperties;
    barWidth?: number;
  };
  /**
   * Loaded rows above already set the columns' widths (the next page loading): each bar fills its
   * cell up to its length and never widens a column, so nothing above moves.
   * @default false
   */
  fit?: boolean;
}

/** The widest placeholder bar, in spacing steps (10rem): a phone's primary column always fits it. */
const SKELETON_BAR_MAX_STEPS = 40;

/** Bars of uneven length, as the values they stand for: each row's share of the full bar. */
const SKELETON_BAR_SHARES = [1, 0.7, 0.88, 0.6, 0.8];
export const skeletonBarShare = (row: number, column: number) =>
  SKELETON_BAR_SHARES[(row + column) % SKELETON_BAR_SHARES.length]!;

/** A column of one icon or button (a row's ⋯). */
export const isNarrowColumn = (column: DataTableColumnLayout) =>
  (column.minWidth ?? DEFAULT_COLUMN_MIN_WIDTH) <= 48;

/**
 * A placeholder's shape: a bar about 70% of the column's `minWidth` budget (the width its real
 * values are sized for, capped at 10rem), so a loading table's columns settle where the loaded
 * table's do; a narrow icon column (a row's ⋯ menu) gets an icon-sized square. In spacing steps,
 * never pixels.
 */
export function skeletonBar(
  column: DataTableColumnLayout,
  { share = 1, width }: { share?: number; width?: number } = {},
): {
  className: string;
  style?: React.CSSProperties;
} {
  if (isNarrowColumn(column)) return { className: "size-6" };
  const budget = column.minWidth ?? DEFAULT_COLUMN_MIN_WIDTH;
  const steps = Math.round(
    share *
      Math.min(SKELETON_BAR_MAX_STEPS, Math.round((width ?? budget * 0.7) / 4)),
  );
  return {
    className: "h-4 max-w-full",
    style: { width: `calc(var(--spacing) * ${steps})` },
  };
}

/**
 * `SkeletonRows` — the loading state. Rows are `aria-hidden`: the announcement
 * belongs to the table's own busy/live wiring, not to a wall of placeholders.
 *
 * @example
 * <TableBody><SkeletonRows columns={columns} rows={5} selectable /></TableBody>
 */
export function SkeletonRows({
  columns,
  rows = 5,
  selectable = false,
  slot = "data-table-skeleton-row",
  lead,
  foldedLines = 0,
  rowButton = false,
  lines = 1,
  cell,
  fit = false,
}: SkeletonRowsProps) {
  // A percentage width adds nothing to a cell's intrinsic width: the bar takes the column's room.
  const sized = (style?: React.CSSProperties) =>
    fit && style?.width != null
      ? { width: "100%", maxWidth: style.width }
      : style;
  // A row of several lines holds every cell on its first line, as the loaded row does.
  const folded = foldedLines > 0 || lines > 1;
  const onFirstLine = (placeholder: React.ReactNode) =>
    folded ? (
      <span className="flex h-5 items-center">{placeholder}</span>
    ) : (
      placeholder
    );
  return (
    <>
      {Array.from({ length: Math.max(1, rows) }, (_, rowIndex) => (
        <TableRow
          key={`skeleton-${rowIndex}`}
          data-slot={slot}
          aria-hidden="true"
        >
          {selectable ? (
            <TableCell className={cn("w-0", folded && "align-top")}>
              {onFirstLine(<Skeleton className="size-4 rounded-mark" />)}
            </TableCell>
          ) : null}
          {columns.map((column, index) => {
            const own = cell?.(column, index);
            const share = skeletonBarShare(rowIndex, index);
            const bar = skeletonBar(column, { share, width: own?.barWidth });
            const bone = (
              <Skeleton
                className={cn(
                  // An icon column may be narrower than the square: it shrinks to the icon's room.
                  fit && isNarrowColumn(column)
                    ? "aspect-square w-full max-w-6"
                    : bar.className,
                  columnAlignOf(column) === "end"
                    ? "ms-auto"
                    : columnAlignOf(column) === "center" && "mx-auto",
                )}
                style={sized(bar.style)}
              />
            );
            const placeholder =
              rowButton && !folded && isNarrowColumn(column) ? (
                <span className="flex h-8 items-center">{bone}</span>
              ) : (
                onFirstLine(bone)
              );
            return (
              <TableCell
                key={column.key}
                className={cn(
                  columnCellClass(column, { fill: index === 0 }),
                  folded && "align-top",
                  own?.className,
                )}
                style={own?.style}
              >
                {index === 0 && (lead != null || folded) ? (
                  <span
                    className={cn(
                      "flex min-w-0 gap-3",
                      folded ? "items-start" : "items-center",
                    )}
                  >
                    {lead}
                    <span className="min-w-0 flex-1">
                      {placeholder}
                      {lines > 1 ? (
                        <span className="flex h-4 items-center">
                          <Skeleton
                            className="h-3 max-w-full"
                            style={sized(
                              skeletonBar(column, { share: share * 0.7 }).style,
                            )}
                          />
                        </span>
                      ) : null}
                      {foldedLines > 0 ? (
                        <span className="mt-1 flex flex-col gap-0.5 text-xs">
                          {Array.from({ length: foldedLines }, (_, line) => (
                            <span key={line} className="flex h-lh items-center">
                              <Skeleton className="h-3 w-2/5" />
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>
                  </span>
                ) : (
                  placeholder
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

/** Props for `EmptyRow`. */
export interface EmptyRowProps {
  /** How many columns the empty state spans. */
  colSpan: number;
  /**
   * A custom empty state. Omit for the built-in `Empty` composition.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * `data-slot` for the row, so each renderer keeps its own selector surface.
   * @default "data-table-empty-row"
   */
  slot?: string;
  /**
   * The scroll viewport's width, for a table that can be wider than it (`DataGrid`'s fixed
   * layout): the state is held to the viewport — sticky at its start, as wide as it — so it is
   * centred where the reader looks and never clipped by columns scrolled out of view.
   * @default undefined
   */
  viewportWidth?: number;
}

/**
 * `EmptyRow` — the "no records" state, rendered as a real full-width row so the
 * table keeps valid semantics instead of collapsing to a bare div. Its default is the one `Empty`.
 *
 * @deprecated As a public export: put an `Empty` in the list's `emptyState`. Retired in R2.
 * @example
 * <TableBody><EmptyRow colSpan={columns.length + 1} /></TableBody>
 */
export function EmptyRow({
  colSpan,
  children,
  slot = "data-table-empty-row",
  viewportWidth,
}: EmptyRowProps) {
  const content = children ?? <Empty tier="section" title="Nothing here" />;
  return (
    <TableRow data-slot={slot} data-row-static="">
      {/* `p-2`: a custom empty node never touches the header row above it. */}
      <TableCell colSpan={colSpan} className="min-w-0 p-2">
        {viewportWidth != null ? (
          <div
            data-slot="data-table-empty-viewport"
            // The cell's own `p-2` is inside the viewport too: the box is the viewport less it.
            className="sticky start-2 max-w-full"
            style={{ width: Math.max(0, viewportWidth - 16) }}
          >
            {content}
          </div>
        ) : (
          content
        )}
      </TableCell>
    </TableRow>
  );
}

/** Props accepted by `RowActionsMenu`. */
export interface RowActionsMenuProps {
  /** The row's name, used in the trigger's accessible name. */
  label: string;
  /** The actions, in menu order. Renders nothing when empty. */
  actions: RowAction[];
  /**
   * The trigger's accessible name, from the row's label.
   * @default (label) => `Actions for ${label}`
   */
  actionsLabel?: (label: string) => string;
  /**
   * Keep the ⋯ menu for a single action with an icon, instead of showing that action as an icon
   * button. The action keeps its icon inside the menu. For a column whose rows have one action
   * or several, so every row ends in the same ⋯.
   * @default false
   */
  alwaysMenu?: boolean;
}

/**
 * `RowActionsMenu` — one ⋯ menu per row, named for the row ("Actions for Aria"). A row with a
 * single icon action gets that action as an icon button with a tooltip instead, unless
 * `alwaysMenu` keeps the ⋯.
 *
 * @example
 * <RowActionsMenu
 *   label={product.name}
 *   actions={[
 *     { label: "Edit", onSelect: () => edit(product) },
 *     { label: "Delete", destructive: true, disabled: inUse, disabledReason: "In use by 3 lists" },
 *   ]}
 * />
 */
export function RowActionsMenu({
  label,
  actions,
  actionsLabel = defaultActionsLabel,
  alwaysMenu = false,
}: RowActionsMenuProps) {
  const reasonId = React.useId();
  const items = actions.filter(isRowActionItem);
  if (items.length === 0) return null;
  const only = items.length === 1 && !alwaysMenu ? items[0]! : null;
  if (only && only.icon != null && !only.items && !only.submenu) {
    const name = `${only.label} ${label}`;
    // A tooltip is not a description: a disabled icon action says why through a hidden element.
    const reason = only.disabled ? only.disabledReason : undefined;
    return (
      <>
        {reason ? (
          <span id={reasonId} hidden>
            {reason}
          </span>
        ) : null}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                data-slot="row-actions-menu-action"
                aria-label={name}
                aria-describedby={reason ? reasonId : undefined}
                disabled={only.disabled}
                render={only.render}
                nativeButton={only.render == null}
                onClick={only.disabled ? undefined : only.onSelect}
                className={cn(only.destructive && "text-destructive-text")}
              >
                {only.icon}
              </Button>
            }
          />
          <TooltipContent>{reason ?? only.label}</TooltipContent>
        </Tooltip>
      </>
    );
  }
  return <LazyRowMenu label={actionsLabel(label)} actions={actions} />;
}

/**
 * An on-demand menu's keyboard opening: Enter, Space and ↓ open on the first item, ↑ on the last,
 * exactly as the real trigger does — so the key is handed to the real trigger once it is mounted,
 * and the menu's own list navigation takes it from there.
 */
export function openFromKey(
  event: React.KeyboardEvent,
  arm: () => void,
  triggerRef: React.RefObject<HTMLElement | null>,
  /** Open on the first item whatever the key (a shortcut such as Board's M). */
  force = false,
) {
  const key =
    event.key === "ArrowUp" && !force
      ? "ArrowUp"
      : force ||
          event.key === "ArrowDown" ||
          event.key === "Enter" ||
          event.key === " "
        ? "ArrowDown"
        : null;
  if (!key) return;
  event.preventDefault();
  event.stopPropagation();
  arm();
  triggerRef.current?.focus();
  // Outside this key's own dispatch, once the real trigger's handlers are wired.
  requestAnimationFrame(() => {
    const real = triggerRef.current;
    if (!real?.isConnected) return;
    real.focus();
    real.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
  });
}

/**
 * The ⋯ menu's machinery mounts on demand (PF-09): until the trigger is pointed at or pressed, a
 * row holds one plain `Button` — no Base UI menu root, floating tree or popup state. A folder of a
 * hundred rows mounted a hundred menus, and their setup was most of the open's script time. The
 * pointer arms it synchronously, so the real trigger is in place before the press that follows;
 * a press with no pointer before it (the keyboard, a switch device) arms it and opens it at once.
 */
function LazyRowMenu({
  label,
  actions,
}: {
  label: string;
  actions: RowAction[];
}) {
  const [armed, setArmed] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  // Synchronously, so the real trigger is in place before the press that follows.
  const arm = () => {
    if (!armed) flushSync(() => setArmed(true));
  };
  const trigger = (
    <Button
      ref={triggerRef}
      variant="ghost"
      size="icon"
      data-slot="row-actions-menu-trigger"
      aria-label={label}
    >
      <Ellipsis />
    </Button>
  );
  if (!armed)
    return React.cloneElement(trigger, {
      "aria-haspopup": "menu",
      "aria-expanded": false,
      onPointerEnter: arm,
      // No pointer before the press (a scripted click, a switch device): open it outright.
      onClick: () => {
        setArmed(true);
        setMenuOpen(true);
      },
      onKeyDown: (event: React.KeyboardEvent) =>
        openFromKey(event, arm, triggerRef),
    } as React.ComponentProps<typeof Button>);
  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        align="end"
        data-slot="row-actions-menu-content"
        className="max-w-72 whitespace-nowrap"
        onKeyDown={pickShortcut}
      >
        <RowActionMenuItems actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Collapsed or expanded, per section (DataList) or group (DataGrid) id. */
export type GroupState = Record<string, "expanded" | "collapsed">;

/** Props accepted by `SectionToggle`. */
export interface SectionToggleProps {
  /** The section's name. */
  label: React.ReactNode;
  /**
   * How many rows the section holds. Shown muted, in tabular numerals, after the label; `null` or
   * unset shows none.
   * @default undefined
   */
  count?: number | null;
  /** Whether the section's rows are shown. */
  expanded: boolean;
  /** Called with the next expanded state when the toggle is activated. */
  onExpandedChange: (expanded: boolean) => void;
  /**
   * The count as a screen reader hears it.
   * @default (n) => `${n} rows` ("1 row" for one)
   */
  countLabel?: (count: number) => string;
  /**
   * The toggle's tab stop. A grid that roves focus over its rows passes `0` or `-1`.
   * @default undefined
   */
  tabIndex?: number;
  /**
   * Ref to the toggle button — the focus target a roving grid moves to.
   * @default undefined
   */
  ref?: React.Ref<HTMLButtonElement>;
  /**
   * `band`: a small muted group label, chevron first, on the section row's band. `plain`: the
   * label at body size and weight with "· count" muted and the chevron after it, no band (the
   * Tasks list's group labels; DataList `variant="sections"`). `grid`: a whole-page grid's group:
   * the chevron under the checkboxes, the label on the names' own line, at their size.
   * @default "band"
   */
  look?: "band" | "plain" | "grid";
  /**
   * With `look="grid"`, the kind of cell its words line up with: an edited cell sets its text
   * further in than a read one. Left out where no cell stands under it (a phone's list).
   * @default undefined
   */
  over?: "read" | "edited";
  /**
   * The count as shown, in place of the number capped at 99 ("1,204").
   * @default undefined
   */
  countText?: string;
}

const defaultCountLabel = (n: number) => `${n} ${n === 1 ? "row" : "rows"}`;

/**
 * A count as a section or lane header shows it: the number up to 99, then `"99+"` — the cap the
 * notification bell and the Inbox use. Pair it with the count's spoken label, which keeps the
 * number the host passed (a host that counts only up to 100 says "more than 99" there).
 *
 * @example
 * displayCount(14) // "14"
 * displayCount(250) // "99+"
 */
export function displayCount(n: number): string {
  return n > 99 ? "99+" : String(n);
}

/**
 * `SectionToggle` — the disclosure button a section or group header carries: a chevron, the
 * label, and a muted tabular count. DataGrid's group row and `SectionRow` both render it.
 *
 * @example
 * <SectionToggle label="Overdue" count={3} expanded={open} onExpandedChange={setOpen} />
 */
export function SectionToggle({
  label,
  count,
  expanded,
  onExpandedChange,
  countLabel = defaultCountLabel,
  tabIndex,
  ref,
  look = "band",
  over,
  countText,
}: SectionToggleProps) {
  const plain = look === "plain";
  const inGrid = look === "grid";
  const chevron = expanded ? (
    <ChevronDown />
  ) : (
    <ChevronRight className="rtl:rotate-180" />
  );
  return (
    <Button
      data-disclosure=""
      ref={ref}
      variant="ghost"
      size="xs"
      data-slot="section-toggle"
      {...(tabIndex !== undefined && { tabIndex })}
      aria-expanded={expanded}
      onClick={() => onExpandedChange(!expanded)}
      // `aria-expanded` here means "this SECTION is expanded", not "a popup is open":
      // `disclosureTriggerClasses` clears the ghost fill, `data-disclosure` keeps the hover layer,
      // and the header keeps its muted ink.
      data-look={look}
      className={cn(
        // A long name is cut inside its line, never drawn over what follows.
        "-mx-2 max-w-[calc(100%+1rem)] min-w-0 shrink justify-start font-medium",
        disclosureTriggerClasses,
        plain
          ? // The Tasks list's group label: body size, foreground, "· 2" muted, chevron last.
            "gap-1 text-sm text-foreground aria-expanded:text-foreground [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5"
          : inGrid
            ? // The chevron's 16px on the checkboxes, then the gap to the names' text.
              "text-sm text-foreground aria-expanded:text-foreground [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
            : // design.md "Headings": a table section row is a group label.
              "text-xs text-muted-foreground aria-expanded:text-muted-foreground [&_svg:not([class*='size-'])]:size-3",
        // Over a grid's columns its name stands on theirs; on its own, a group label's gap.
        inGrid && (over === "edited" ? "gap-7" : over ? "gap-4.5" : "gap-2"),
      )}
    >
      {plain ? null : chevron}
      <span className="min-w-0 truncate">{label}</span>
      {count != null ? (
        <>
          <span
            aria-hidden="true"
            data-slot="section-row-count"
            className={cn(
              "text-muted-foreground tabular-nums",
              (plain || inGrid) && "font-normal",
              // 8px after the words, whatever stands before them.
              inGrid && over && (over === "edited" ? "-ms-5" : "-ms-2.5"),
            )}
          >
            {plain ? "· " : null}
            {countText ?? displayCount(count)}
          </span>
          <span className="sr-only">, {countLabel(count)}</span>
        </>
      ) : null}
      {plain ? chevron : null}
    </Button>
  );
}

/** Props accepted by `SectionRow`. */
export interface SectionRowProps extends SectionToggleProps {
  /** The section's id (reflected as `data-section`). */
  id: string;
  /** How many columns the header spans. */
  colSpan: number;
}

/**
 * `SectionRow` — a section's header row: one `th scope="rowgroup"` spanning the table, holding
 * a `SectionToggle`. Put it first in the section's own `<tbody>`, so the header names every row
 * below it.
 *
 * @example
 * <TableBody>
 *   <SectionRow id="overdue" label="Overdue" count={3} colSpan={4} expanded onExpandedChange={toggle} />
 *   {rows}
 * </TableBody>
 */
export function SectionRow({ id, colSpan, ...toggle }: SectionRowProps) {
  const plain = toggle.look === "plain";
  return (
    <TableRow
      data-slot="section-row"
      data-section={id}
      className={
        plain
          ? // No band and no rule: the label stands on the page, 20px above (4px for the first).
            "border-b-0 [--row-fill-color:transparent]"
          : "[--row-fill-color:var(--muted)]"
      }
    >
      <TableHead
        scope="rowgroup"
        colSpan={colSpan}
        className={cn(
          "h-auto",
          plain ? "pt-5 pb-1 [tbody:first-of-type>tr>&]:pt-1" : "py-1",
        )}
      >
        <SectionToggle {...toggle} />
      </TableHead>
    </TableRow>
  );
}

/**
 * The next sort state after activating `key`.
 *
 * One cycle serves both renderers: `asc → desc → cleared`, so a third click on a
 * header removes that key rather than trapping the user in a sort they cannot
 * undo. `additive` (shift-click) keeps the existing keys and appends, capped at
 * `maxKeys` by dropping the OLDEST — a cap that dropped the newest would make
 * the last click do nothing.
 */
export function cycleSort(
  active: readonly { key: string; direction: SortDirection }[],
  key: string,
  {
    additive = false,
    maxKeys = 1,
  }: { additive?: boolean; maxKeys?: number } = {},
): { key: string; direction: SortDirection }[] {
  const existing = active.find((entry) => entry.key === key);
  if (!existing) {
    const base = additive ? active : [];
    return [...base, { key, direction: "asc" as const }].slice(-maxKeys);
  }
  if (existing.direction === "asc")
    return active.map((entry) =>
      entry.key === key ? { key, direction: "desc" as const } : entry,
    );
  return active.filter((entry) => entry.key !== key);
}

/**
 * The house controlled-optional state idiom, once. `controlled !== undefined`
 * means the host owns the value (including a deliberate `null`); otherwise the
 * hook keeps its own and still reports every change.
 */
export function useControlledState<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [internal, setInternal] = React.useState<T>(initial);
  const isControlled = controlled !== undefined;
  const value = isControlled ? controlled : internal;
  const commit = React.useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [value, commit];
}

/** Options accepted by `useRowSelection`. */
export interface UseRowSelectionOptions {
  /** Row ids in the CURRENT view, in display order. */
  rowIds: string[];
  /**
   * The rows that can be selected, where some can't. A row left out is never added by `toggleAll`;
   * one already selected stays until it is cleared.
   * @default undefined
   */
  selectableIds?: ReadonlySet<string>;
  /**
   * Controlled selection. Omit for uncontrolled (the hook keeps its own set).
   * @default undefined
   */
  selectedIds?: Set<string>;
  /**
   * Fired with the next selection.
   * @default undefined
   */
  onSelectionChange?: (selectedIds: Set<string>) => void;
}

/** What `useRowSelection` returns. */
export interface UseRowSelectionResult {
  /** The effective selection (controlled set, or the hook's own). */
  selected: Set<string>;
  /** Every row in the current view is selected. */
  allSelected: boolean;
  /** At least one row in the current view is selected. */
  someSelected: boolean;
  /** Some but not all — the tri-state checkbox's middle position. */
  indeterminate: boolean;
  /** Select or clear every row in the current view. */
  toggleAll: () => void;
  /** Toggle one row. */
  toggleRow: (id: string) => void;
  /** Replace the whole selection — a range, select-all from the keyboard, or clear. */
  setSelected: (next: Set<string>) => void;
}

/**
 * Interactive descendants that own their own click/keyboard activation. A click
 * or key press landing on one of these inside a clickable row must NOT also
 * activate the row (e.g. toggling the selection checkbox should not navigate).
 */
export const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [role="checkbox"], [role="menuitem"], [role="link"]';

/** How long a touch holds still on a row before it selects (the platforms' long press). */
const LONG_PRESS_MS = 500;
/** How far (px) a held touch may drift and still count as a press, not a scroll. */
const LONG_PRESS_SLOP = 10;

/**
 * `useTouchRowSelect` — touch selection for a selectable list: a long press on a row selects it (the
 * phone posture shows no checkboxes until then), and while anything is selected a tap on a row toggles it instead of
 * opening it, as a phone's own lists do. A press that moves is a scroll; the click a long press may
 * end in is swallowed; the platform's long-press menu (Android's `contextmenu`, iOS's link callout)
 * gives way. The row's own controls (its ⋯, a chip, its checkbox) keep their taps.
 */
export function useTouchRowSelect({
  row: rowSlot,
  opens,
  enabled,
  selecting,
  toggle,
}: {
  /** The rows' `data-slot`; each carries its id in `data-row-id`. */
  row: string;
  /** The `data-slot`s of the controls that open a row: a press on one is the row's own. */
  opens: readonly string[];
  enabled: boolean;
  selecting: boolean;
  toggle: (id: string) => void;
}): Pick<
  React.HTMLAttributes<HTMLElement>,
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
  | "onContextMenu"
  | "onClickCapture"
> {
  const press = React.useRef<{
    timer: ReturnType<typeof setTimeout>;
    x: number;
    y: number;
  } | null>(null);
  const fired = React.useRef(false);
  const touch = React.useRef(false);
  const cancel = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  };
  React.useEffect(() => cancel, []);
  if (!enabled) return {};
  /** The row a gesture is on, unless it began on one of the row's own controls. */
  const rowOf = (event: React.SyntheticEvent) => {
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>(`[data-slot="${rowSlot}"]`);
    const control = target.closest(INTERACTIVE_SELECTOR);
    if (
      control &&
      row?.contains(control) &&
      !opens.includes(control.getAttribute("data-slot") ?? "")
    )
      return null;
    return row?.getAttribute("data-row-id") ?? null;
  };
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      touch.current = event.pointerType === "touch";
      fired.current = false;
      cancel();
      const id = touch.current && event.isPrimary ? rowOf(event) : null;
      if (id === null) return;
      press.current = {
        timer: setTimeout(() => {
          cancel();
          fired.current = true;
          toggle(id);
        }, LONG_PRESS_MS),
        x: event.clientX,
        y: event.clientY,
      };
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const at = press.current;
      if (
        at &&
        Math.hypot(event.clientX - at.x, event.clientY - at.y) > LONG_PRESS_SLOP
      )
        cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
      if (touch.current && rowOf(event) !== null) event.preventDefault();
    },
    onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
      if (fired.current && event.detail > 0) {
        fired.current = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // A keyboard's or an assistive technology's click (`detail` 0) is never the touch's.
      if (!touch.current || !selecting || event.detail === 0) return;
      const id = rowOf(event);
      if (id === null) return;
      event.preventDefault();
      event.stopPropagation();
      toggle(id);
    },
  };
}

/**
 * `useRowSelection` — controlled-optional row selection arithmetic.
 *
 * Every operation is scoped to the CURRENT VIEW's ids and derives the next set
 * from the existing one, so selections for rows outside `rowIds` (another page,
 * a filtered-out row) always survive. With host-owned paging and filtering the
 * visible rows are only ever a slice, so select-all UNIONS the current ids onto
 * the selection and clearing REMOVES only the current ids — it never wipes what
 * the user cannot see.
 */
export function useRowSelection({
  rowIds,
  selectableIds,
  selectedIds,
  onSelectionChange,
}: UseRowSelectionOptions): UseRowSelectionResult {
  const [internal, setInternal] = React.useState<Set<string>>(() => new Set());
  const isControlled = selectedIds != null;
  const selected = isControlled ? selectedIds : internal;

  const commit = React.useCallback(
    (next: Set<string>) => {
      if (!isControlled) setInternal(next);
      onSelectionChange?.(next);
    },
    [isControlled, onSelectionChange],
  );

  // Memoised: a grid re-renders its parent on every column-window move, and these scan every
  // loaded id — 50,000 of them in a spreadsheet-sized grid.
  const { allSelected, someSelected } = React.useMemo(() => {
    if (selected.size === 0) return { allSelected: false, someSelected: false };
    let all = rowIds.length > 0;
    let some = false;
    for (const id of rowIds) {
      if (selected.has(id)) some = true;
      else if (!selectableIds || selectableIds.has(id)) all = false;
      if (some && !all) break;
    }
    return { allSelected: all && some, someSelected: some };
  }, [rowIds, selectableIds, selected]);

  const toggleAll = React.useCallback(() => {
    const next = new Set(selected);
    if (allSelected) for (const id of rowIds) next.delete(id);
    else
      for (const id of rowIds)
        if (!selectableIds || selectableIds.has(id)) next.add(id);
    commit(next);
  }, [allSelected, rowIds, selectableIds, selected, commit]);

  const toggleRow = React.useCallback(
    (id: string) => {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      commit(next);
    },
    [selected, commit],
  );

  return {
    selected,
    allSelected,
    someSelected,
    indeterminate: someSelected && !allSelected,
    toggleAll,
    toggleRow,
    setSelected: commit,
  };
}

/** Props accepted by `ColumnResizeHandle`. */
export interface ColumnResizeHandleProps {
  /** The column's name; the handle is announced as "Resize {label}". */
  label: string;
  /** The column's current width, in pixels (`aria-valuenow`). */
  width: number;
  /**
   * The narrowest the column may become, in pixels.
   * @default 64
   */
  min?: number;
  /**
   * The widest the column may become, in pixels.
   * @default 960
   */
  max?: number;
  /** Called with each new width while a drag moves, and for every keyboard step. */
  onResize: (width: number) => void;
  /**
   * Called with the final width when a drag ends, and after every keyboard step — the moment a
   * host persists it.
   * @default undefined
   */
  onResizeEnd?: (width: number) => void;
  /**
   * Called on double-click: fit the column to its content (the host or the grid measures it).
   * @default undefined
   */
  onAutoFit?: () => void;
  /**
   * The handle's tab stop. Standalone it is a stop of its own; a grid that roves focus over its
   * header passes `-1` and drives the same steps from the header cell.
   * @default 0
   */
  tabIndex?: number;
  /**
   * Extra classes for the handle.
   * @default undefined
   */
  className?: string;
}

/** One keyboard step, in pixels; Shift multiplies it by four. */
const COLUMN_RESIZE_STEP = 8;

/** The width a keyboard key resizes to, or `null` when the key is not a resize key. */
export function columnResizeKeyWidth(
  key: string,
  shiftKey: boolean,
  width: number,
  {
    min = 64,
    max = 960,
    rtl = false,
  }: { min?: number; max?: number; rtl?: boolean } = {},
): number | null {
  const step = shiftKey ? COLUMN_RESIZE_STEP * 4 : COLUMN_RESIZE_STEP;
  const grow = rtl ? "ArrowLeft" : "ArrowRight";
  const shrink = rtl ? "ArrowRight" : "ArrowLeft";
  const next =
    key === grow
      ? width + step
      : key === shrink
        ? width - step
        : key === "Home"
          ? min
          : key === "End"
            ? max
            : null;
  return next == null ? null : Math.min(max, Math.max(min, next));
}

/**
 * `ColumnResizeHandle` — the grip on a header cell's trailing edge. A `separator` with
 * `aria-orientation="vertical"` and its value range, so assistive technology hears "Resize Qty,
 * 160". Drag moves the edge; <kbd>←</kbd>/<kbd>→</kbd> step 8px (<kbd>Shift</kbd> 32px),
 * <kbd>Home</kbd>/<kbd>End</kbd> jump to the minimum and maximum; double-click fits the content.
 * The hit area is 24px wide, centred on the edge, and its visible line shows on hover and focus.
 * Put it inside a `relative` header cell.
 *
 * @example
 * <TableHead className="relative">
 *   Qty
 *   <ColumnResizeHandle label="Qty" width={width} onResize={setWidth} onResizeEnd={save} />
 * </TableHead>
 */
export function ColumnResizeHandle({
  label,
  width,
  min = 64,
  max = 960,
  onResize,
  onResizeEnd,
  onAutoFit,
  tabIndex = 0,
  className,
}: ColumnResizeHandleProps) {
  const drag = React.useRef<{ x: number; width: number; last: number } | null>(
    null,
  );
  const [resizing, setResizing] = React.useState(false);
  const clamp = (next: number) =>
    Math.round(Math.min(max, Math.max(min, next)));
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${label}`}
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={tabIndex}
      data-slot="column-resize-handle"
      data-resizing={resizing ? "" : undefined}
      className={cn(
        // 24px of hit area centred on the cell's trailing edge; the 2px line is the visible part.
        "group/resize absolute inset-y-0 -end-3 z-10 flex w-6 cursor-col-resize touch-none justify-center outline-none select-none",
        className,
      )}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => {
        event.stopPropagation();
        onAutoFit?.();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, width, last: width };
        setResizing(true);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const delta = (event.clientX - start.x) * (rtl ? -1 : 1);
        const next = clamp(start.width + delta);
        if (next === start.last) return;
        start.last = next;
        onResize(next);
      }}
      onPointerUp={(event) => {
        const start = drag.current;
        if (!start) return;
        drag.current = null;
        setResizing(false);
        event.currentTarget.releasePointerCapture(event.pointerId);
        if (start.last !== start.width) onResizeEnd?.(start.last);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setResizing(false);
      }}
      onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const next = columnResizeKeyWidth(event.key, event.shiftKey, width, {
          min,
          max,
          rtl,
        });
        if (next == null) return;
        event.preventDefault();
        event.stopPropagation();
        if (next === width) return;
        onResize(next);
        onResizeEnd?.(next);
      }}
    >
      <span
        aria-hidden
        className="h-full w-0.5 bg-transparent transition-colors group-hover/resize:bg-border group-focus-visible/resize:bg-ring group-data-resizing/resize:bg-ring"
      />
    </div>
  );
}

/** One summary function a footer cell offers (`Sum`, `Average`, …). */
export interface GridSummaryOption {
  /** The function's id, handed back through `onValueChange`. */
  value: string;
  /** What the menu and the trigger show: "Sum". */
  label: string;
}

/** Props accepted by `GridSummaryCell`. */
export interface GridSummaryCellProps extends Omit<
  React.ComponentProps<"td">,
  "children"
> {
  /** The column's name, for the trigger's accessible name ("Sum of Qty"). */
  columnLabel: string;
  /** The functions this column offers. A built-in "None" item (`null`) comes first. */
  options: readonly GridSummaryOption[];
  /** The chosen function, or `null` for none. */
  value: string | null;
  /** Called with the next function (`null` for none). */
  onValueChange: (value: string | null) => void;
  /**
   * The computed result for the chosen function — the host computes it (on the server, over the
   * filtered rows); the cell never computes over its rows.
   * @default undefined
   */
  result?: React.ReactNode;
  /**
   * The result is being computed: a skeleton lies over the last one, in its room, so nothing in the
   * cell moves. Without a last one it stands for the name and the result.
   * @default false
   */
  loading?: boolean;
  /**
   * Content before the function picker — a summary row's leading "412 rows".
   * @default undefined
   */
  leading?: React.ReactNode;
  /**
   * The trigger's tab stop. A grid that roves focus over its footer CELLS passes `-1` and opens
   * the picker from the cell (so the arrow keys keep moving between cells).
   * @default undefined
   */
  triggerTabIndex?: number;
  /**
   * Called when the picker opens or closes — a roving grid returns focus to the cell on close.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The label of the "no function" item.
   * @default "None"
   */
  noneLabel?: string;
  /**
   * The trigger's text while no function is chosen. At rest the cell is blank; a Σ, the text and
   * the chevron show on hover, keyboard focus and while open (always on a touch screen), so a
   * footer shows only the totals someone asked for.
   * @default "Summarize"
   */
  placeholder?: string;
}

const SUMMARY_NONE = "\u0000none";

/**
 * A chosen function's chevron lies over the cell and takes no room: at the start of an end-aligned
 * cell, else at its end. At rest it is out of sight; a touch screen always shows it, in the row.
 * Its ground is the cell's (`--summary-bg`: the page's, or what a grid paints its cells with).
 */
const SUMMARY_CHEVRON =
  "relative [&>svg]:pointer-fine:absolute [&>svg]:pointer-fine:inset-y-0 [&>svg]:pointer-fine:end-0.5 [&>svg]:pointer-fine:my-auto [&>svg]:pointer-fine:rounded-mark [&>svg]:pointer-fine:bg-(--summary-bg) [&>svg]:pointer-fine:bg-linear-to-r [&>svg]:pointer-fine:from-(--state-hover) [&>svg]:pointer-fine:to-(--state-hover) [&>svg]:pointer-fine:opacity-0 pointer-fine:hover:[&>svg]:opacity-100 pointer-fine:focus-visible:[&>svg]:opacity-100 pointer-fine:[[data-slot=grid-summary-cell]:focus-visible_&>svg]:opacity-100 pointer-fine:data-popup-open:[&>svg]:opacity-100 [.text-end>*>&>svg]:order-first [.text-end>*>&>svg]:pointer-fine:start-0.5 [.text-end>*>&>svg]:pointer-fine:end-auto";

/**
 * A chosen function follows its column's alignment (the cell's `text-end`/`text-center`), so a
 * numeric column's total ends where its numbers end; the Σ of a cell without one always starts the cell, as a
 * header does. `safe`: in a column too narrow for it, the content overflows at the end, never into
 * the column before.
 */
const SUMMARY_JUSTIFY =
  "justify-start [.text-end>*>&:not([data-empty])]:justify-end-safe [.text-center>*>&:not([data-empty])]:justify-center-safe";

/**
 * `GridSummaryCell` — one footer cell of a grid's summary row: a `Select` of the column's
 * summary functions (None, Count, Sum, …) that fills the cell edge to edge, so hovering anywhere
 * in it washes the whole cell. A chosen function reads name, then the host's result ("Max 5,400"),
 * aligned with the column, and its chevron shows over the cell on hover; a cell without one is blank until it is hovered or focused, then
 * offers "Σ Summarize ⌄" (always on a touch screen). The value
 * is a prop; the cell computes nothing. The trigger is named "Sum of Qty" (or "Summarize
 * Qty" while none is chosen).
 *
 * @example
 * <GridSummaryCell
 *   columnLabel="Qty"
 *   options={[{ value: "sum", label: "Sum" }, { value: "avg", label: "Average" }]}
 *   value="sum"
 *   onValueChange={setFn}
 *   result="830"
 * />
 */
export function GridSummaryCell({
  columnLabel,
  options,
  value,
  onValueChange,
  result,
  loading = false,
  leading,
  triggerTabIndex,
  onOpenChange,
  noneLabel = "None",
  placeholder = "Summarize",
  className,
  onFocus,
  onPointerEnter,
  onPointerDown,
  ...props
}: GridSummaryCellProps) {
  const chosen = options.find((option) => option.value === value) ?? null;
  // An unsummarised cell mounts its picker only once it is hovered, focused or touched: a wide
  // grid's footer would otherwise build a Select per column on every sideways scroll step.
  const [armed, setArmed] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  // Lazy only inside a grid that roves focus to the cell (it passes the cell's `tabIndex`); a
  // standalone cell keeps its picker mounted so Tab reaches it.
  const live = chosen != null || armed || props.tabIndex === undefined;
  return (
    <TableCell
      data-slot="grid-summary-cell"
      className={cn("p-0.5 [--summary-bg:var(--background)]", className)}
      onFocus={(event) => {
        setArmed(true);
        onFocus?.(event);
      }}
      onPointerEnter={(event) => {
        setArmed(true);
        onPointerEnter?.(event);
      }}
      onPointerDown={(event) => {
        // A touch has no hover to arm with: the first tap arms and opens.
        if (!live && event.pointerType !== "mouse") {
          setArmed(true);
          setOpen(true);
        }
        onPointerDown?.(event);
      }}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2">
        {leading != null ? (
          <span
            data-slot="grid-summary-leading"
            // As wide as its content, and never wider than the cell: a long label can end in "…".
            className="min-w-0 overflow-x-clip ps-2 text-xs text-ellipsis whitespace-nowrap text-muted-foreground"
          >
            {leading}
          </span>
        ) : null}
        {live ? (
          <Select
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              onOpenChange?.(next);
            }}
            value={chosen ? chosen.value : SUMMARY_NONE}
            onValueChange={(next) =>
              onValueChange(
                next == null || next === SUMMARY_NONE ? null : String(next),
              )
            }
            items={[
              { value: SUMMARY_NONE, label: noneLabel },
              ...options.map((option) => ({
                value: option.value,
                label: option.label,
              })),
            ]}
          >
            <SelectTrigger
              variant="ghost"
              size="sm"
              {...(triggerTabIndex !== undefined && {
                tabIndex: triggerTabIndex,
              })}
              aria-label={
                chosen
                  ? `${chosen.label} of ${columnLabel}`
                  : `${placeholder} ${columnLabel}`
              }
              data-empty={chosen ? undefined : ""}
              className={cn(
                // The whole cell is the target: a row-height `item` shape inset 2px from the cell's
                // edges (the cell's `p-0.5`), with the state layer's wash and no border (not a chip).
                "h-8 w-full min-w-0 flex-1 gap-1 rounded-item border-0 ps-2 pe-2 text-xs text-muted-foreground data-[size=sm]:h-8 data-[size=sm]:rounded-item",
                SUMMARY_JUSTIFY,
                chosen && SUMMARY_CHEVRON,
                // Unsummarised, on a fine pointer, while the cell is neither hovered, keyboard-focused
                // nor open: nothing shows. Focus handed back to the cell after a pick is not
                // `:focus-visible`, so choosing None leaves the cell quiet. A touch screen cannot
                // hover, so it always shows the prompt.
                "pointer-fine:[[data-slot=grid-summary-cell]:not(:hover,:focus-visible)_&[data-empty]:not([data-popup-open],:focus-visible)>*]:hidden",
              )}
            >
              {chosen ? null : (
                <Sigma
                  aria-hidden="true"
                  data-slot="grid-summary-sigma"
                  className="size-3.5 text-muted-foreground"
                />
              )}
              {/* In a narrow column the name gives way first, then the result ends in "…". */}
              {chosen && loading && result == null ? (
                <Skeleton
                  data-slot="grid-summary-loading"
                  className="h-3 w-12"
                />
              ) : (
                <>
                  <span className="min-w-0 shrink-[100] truncate">
                    {chosen ? chosen.label : placeholder}
                  </span>
                  {chosen ? (
                    <span className="relative flex min-w-0">
                      <span
                        data-slot="grid-summary-result"
                        className={cn(
                          "min-w-0 truncate font-medium text-foreground tabular-nums",
                          loading && "invisible",
                        )}
                      >
                        {result}
                      </span>
                      {loading ? (
                        <Skeleton
                          data-slot="grid-summary-loading"
                          className="absolute inset-0 my-auto h-3"
                        />
                      ) : null}
                    </span>
                  ) : null}
                </>
              )}
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              align="start"
              className="min-w-32"
            >
              <SelectItem value={SUMMARY_NONE}>{noneLabel}</SelectItem>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <span
            aria-hidden="true"
            data-slot="grid-summary-placeholder"
            // The trigger's own box (`h-8` in the cell's 2px inset, its padding, the Σ at the
            // start), so nothing moves when the picker mounts on hover. Blank with a fine pointer.
            className="flex h-8 min-w-0 flex-1 items-center justify-start gap-1 ps-2 pe-2 text-xs text-muted-foreground pointer-fine:*:hidden"
          >
            <Sigma
              data-slot="grid-summary-sigma"
              className="size-3.5 shrink-0"
            />
            <span className="min-w-0 truncate">{placeholder}</span>
            <ChevronDown className="size-4 shrink-0" />
          </span>
        )}
      </div>
    </TableCell>
  );
}

/** Props accepted by `SelectionActionBar`. */
export interface SelectionActionBarProps {
  /** The selected row ids. The bar is open while there is at least one. */
  selected: ReadonlySet<string>;
  /** Empties the selection — the bar's Clear button, and the `clear` handed to `actions`. */
  onClear: () => void;
  /** The actions for the selection (compose `ActionBarButton`). */
  actions: (
    selected: ReadonlySet<string>,
    clear: () => void,
  ) => React.ReactNode;
  /** The list or grid root the bar centres over. */
  containerRef: React.RefObject<HTMLElement | null>;
  /**
   * The bar's status text.
   * @default (count) => `${count} selected`
   */
  label?: (count: number) => string;
  /**
   * Secondary actions — buttons on a wide screen, a ⋯ menu on a phone.
   * @default undefined
   */
  secondaryActions?: ActionBarProps["secondaryActions"];
  /**
   * The ⋯ menu trigger's name.
   * @default "More actions"
   */
  moreLabel?: string;
  /**
   * The Clear button's accessible name.
   * @default "Clear selection"
   */
  clearLabel?: string;
  /**
   * The bar's accessible name.
   * @default "Selection actions"
   */
  barLabel?: string;
  /**
   * `data-slot` for the bar, so each renderer keeps its own selector surface.
   * @default "data-table-selection-bar"
   */
  slot?: string;
}

/**
 * `SelectionActionBar` — the bulk-action bar `DataList` and `DataGrid` dock at the bottom of the
 * screen, centred over their root, while rows are selected: the count, the host's actions, and
 * Clear last (after the secondary actions, never between them and the primary). One part, so the
 * two renderers' selection bars cannot drift.
 *
 * @example
 * <SelectionActionBar
 *   selected={selected}
 *   onClear={clear}
 *   containerRef={rootRef}
 *   actions={(ids, clear) => <ActionBarButton onClick={() => archive(ids).then(clear)}>Archive</ActionBarButton>}
 * />
 */
export function SelectionActionBar({
  selected,
  onClear,
  actions,
  containerRef,
  label = (count) => `${count} selected`,
  secondaryActions,
  moreLabel,
  clearLabel = "Clear selection",
  barLabel = "Selection actions",
  slot = "data-table-selection-bar",
}: SelectionActionBarProps) {
  return (
    <ActionBar
      data-slot={slot}
      open={selected.size > 0}
      status={label(selected.size)}
      containerRef={containerRef}
      aria-label={barLabel}
      secondaryActions={secondaryActions}
      end={
        <>
          <ActionBarSeparator />
          <ActionBarButton
            render={<Button variant="ghost" size="icon-sm" />}
            aria-label={clearLabel}
            onClick={onClear}
          >
            <X />
          </ActionBarButton>
        </>
      }
      {...(moreLabel !== undefined ? { moreLabel } : {})}
    >
      {actions(selected, onClear)}
    </ActionBar>
  );
}

/**
 * `SelectionBarSpacer` — room at the end of a list for the docked selection bar and whatever
 * docks under it (`--dock-inset-bottom`), so the last row and the loading tail stay reachable
 * above them. Render it only while the bar is open.
 *
 * @example
 * {selected.size > 0 ? <SelectionBarSpacer /> : null}
 */
export function SelectionBarSpacer({
  slot = "data-table-selection-spacer",
}: {
  /**
   * `data-slot` for the spacer.
   * @default "data-table-selection-spacer"
   */
  slot?: string;
}) {
  return (
    <div
      aria-hidden
      data-slot={slot}
      className="h-[calc(var(--spacing)*12+env(safe-area-inset-bottom)+var(--dock-inset-bottom,0px))] shrink-0"
    />
  );
}
