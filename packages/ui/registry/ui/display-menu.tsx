// @vegastack display-menu@0.210.0 sha256-EcbqEuBnIgla5ryqIBz/CF70SyTroWsLJzl0Z1o7LMg=

"use client";

import * as React from "react";
import {
  ChartGantt,
  ChevronRight,
  Columns3,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  ListToolbarButton,
  ListToolbarDrillHeader,
  ListToolbarPopover,
  useListToolbar,
  type ListToolbarLayout,
  type ListToolbarLayoutValue,
  type ListToolbarSort,
} from "@/components/ui/list-toolbar";
import { SortableList } from "@/components/ui/sortable-list";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  panelLabelClasses,
  panelRowClasses,
  panelRowListClasses,
  panelRowUnderGripClasses,
} from "@/lib/panel-row";

/* ---
`DisplayMenu` is the toolbar's Display tool: how the rows look, and which kinds of rows are
included. Its sections appear only when filled, always in this order — Layout, Sort by (once the
toolbar has folded them in), Rows (row height, group by, columns), Show (Show archived, Show
closed, Show subtasks…), and Reset. It is one surface: no filled rows and no control tracks inside
it, every row 28px tall (32px around a segmented control) on a menu's own inset (`panel-row`). Columns drill in within the same surface, and
reorder where the page supports it; a long list (a table's 24 fields) scrolls inside the menu. On a
phone it is a bottom sheet.
--- */

const LAYOUT_META: Record<
  ListToolbarLayoutValue,
  { label: string; icon: React.ReactNode }
> = {
  list: { label: "List", icon: <List aria-hidden /> },
  board: { label: "Board", icon: <Columns3 aria-hidden /> },
  grid: { label: "Grid", icon: <LayoutGrid aria-hidden /> },
  timeline: { label: "Timeline", icon: <ChartGantt aria-hidden /> },
};

/** Row height: a choice of text-labelled heights. */
export interface DisplayMenuRowHeight<V extends string = string> {
  /** The current height. */
  value: V;
  /** The heights, in order (Compact · Comfortable; Short · Medium · Tall). */
  options: readonly { value: V; label: string }[];
  /** Called with the height picked. */
  onValueChange: (value: V) => void;
}

/** One column (or field) the list can show or hide. */
export interface DisplayMenuColumn {
  /** Stable id. */
  id: string;
  /** The column's name. */
  label: string;
  /** Whether it shows. */
  visible: boolean;
  /**
   * Always shown and not movable (the name column).
   * @default false
   */
  locked?: boolean;
}

/** Columns: which show, and (optionally) their order. */
export interface DisplayMenuColumns {
  /**
   * The row's and the drill-in's title.
   * @default "Columns"
   */
  title?: string;
  /** The columns, in order. */
  items: readonly DisplayMenuColumn[];
  /** Show or hide one. */
  onToggle: (id: string, visible: boolean) => void;
  /**
   * Move one (from index → to index). Omitted, the columns do not reorder.
   * @default undefined
   */
  onReorder?: (from: number, to: number) => void;
  /**
   * Show every column (the drill-in's "Show all").
   * @default undefined
   */
  onShowAll?: () => void;
}

/** One "Show …" switch. */
export interface DisplayMenuToggle {
  /** Stable id. */
  id: string;
  /** The switch's text ("Show archived"). */
  label: string;
  /** Whether it is on. */
  checked: boolean;
  /** Called with the next state. */
  onCheckedChange: (checked: boolean) => void;
  /**
   * Shown but not available.
   * @default false
   */
  disabled?: boolean;
}

/** The words `DisplayMenu` shows. */
export interface DisplayMenuLabels {
  /** The tool's name and the sheet's title. */
  display: string;
  /** The Layout section's heading. */
  layout: string;
  /** The folded Sort row's text. */
  sortBy: string;
  /** The row-height row's text. */
  rowHeight: string;
  /** The group-by block's heading. */
  groupBy: string;
  /** The back button of a drill-in. */
  back: string;
  /** The columns drill-in's "show every column" action. */
  showAll: string;
  /** "5 of 7" on the Columns row. */
  shownOf: (shown: number, total: number) => string;
}

const DEFAULT_LABELS: DisplayMenuLabels = {
  display: "Display",
  layout: "Layout",
  sortBy: "Sort by",
  rowHeight: "Row height",
  groupBy: "Group by",
  back: "Back",
  showAll: "Show all",
  shownOf: (shown, total) => `${shown} of ${total}`,
};

/** Props accepted by `DisplayMenu`. */
export interface DisplayMenuProps {
  /**
   * Layout, as a section with labelled options. The toolbar fills it once Layout folds into
   * Display; pass it yourself to always show it.
   * @default undefined
   */
  layout?: ListToolbarLayout;
  /**
   * The order, as a row that opens it. The toolbar fills it once Sort folds into Display; pass it
   * yourself, instead of to the toolbar, to keep the sort in Display at every width.
   * @default undefined
   */
  sort?: ListToolbarSort;
  /**
   * Row height, as text-labelled options.
   * @default undefined
   */
  rowHeight?: DisplayMenuRowHeight;
  /**
   * Group by — a `GroupByPicker` (or a `Select`).
   * @default undefined
   */
  groupBy?: React.ReactNode;
  /**
   * The columns (or a table's fields): a row that drills into show/hide and order.
   * @default undefined
   */
  columns?: DisplayMenuColumns;
  /**
   * The "Show …" switches the page supports, in order.
   * @default []
   */
  toggles?: readonly DisplayMenuToggle[];
  /**
   * Put everything back. Shown only while `isDefault` is false.
   * @default undefined
   */
  onReset?: () => void;
  /**
   * The reset action's text ("Reset to saved view" on a table).
   * @default "Reset to default"
   */
  resetLabel?: string;
  /**
   * Whether the display is the page's default. `false` puts a dot on the tool and shows Reset.
   * @default true
   */
  isDefault?: boolean;
  /**
   * The component's words.
   * @default English
   */
  labels?: Partial<DisplayMenuLabels>;
}

/** A menu row: text on the menu's inset, a control at the end (28px, 32px around a 28px control). */
function DisplayRow({
  label,
  labelId,
  children,
  className,
}: {
  label: React.ReactNode;
  labelId?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="display-menu-row"
      className={cn(
        "flex min-h-7 min-w-0 items-center justify-between gap-3 px-2 py-0.5 text-sm pointer-coarse:min-h-11",
        className,
      )}
    >
      <span id={labelId} className="min-w-0 truncate">
        {label}
      </span>
      {children}
    </div>
  );
}

/** A section heading: muted, on the menu's inset (the `DropdownMenuLabel`'s box). */
function DisplaySectionLabel({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} data-slot="display-menu-label" className={panelLabelClasses}>
      {children}
    </div>
  );
}

function Divider() {
  return (
    <div
      aria-hidden
      data-slot="display-menu-divider"
      className="-mx-1.25 my-1 h-px bg-border"
    />
  );
}

/** A row that opens a drill-in: label, a summary, and a chevron. */
function DrillRow({
  label,
  summary,
  onOpen,
  "data-slot": dataSlot,
}: {
  label: string;
  summary: React.ReactNode;
  onOpen: () => void;
  "data-slot": string;
}) {
  return (
    <Button
      variant="ghost"
      data-slot={dataSlot}
      onClick={onOpen}
      className={cn(panelRowClasses, "w-full justify-between gap-3")}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex min-w-0 items-center gap-1 text-muted-foreground">
        <span className="min-w-0 truncate">{summary}</span>
        <ChevronRight aria-hidden />
      </span>
    </Button>
  );
}

/**
 * `DisplayMenu` — the toolbar's Display tool (sliders icon): Layout and Sort once the toolbar has
 * folded them in, then Rows (row height, group by, a Columns drill-in), the "Show …" switches, and
 * Reset. Sections show only when filled. A dot on the tool while the display is not the page's
 * default. Put it in `ListToolbar`'s `display`.
 *
 * @example
 * <DisplayMenu
 *   rowHeight={{ value: density, options: [{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }], onValueChange: setDensity }}
 *   toggles={[{ id: "closed", label: "Show closed", checked: showClosed, onCheckedChange: setShowClosed }]}
 *   isDefault={!showClosed && density === "comfortable"}
 *   onReset={reset}
 * />
 */
export function DisplayMenu({
  layout: layoutProp,
  sort: sortProp,
  rowHeight,
  groupBy,
  columns,
  toggles = [],
  onReset,
  resetLabel = "Reset to default",
  isDefault = true,
  labels: labelsProp,
}: DisplayMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const toolbar = useListToolbar();
  const layout = layoutProp ?? toolbar?.foldedLayout ?? null;
  const sort = sortProp ?? toolbar?.foldedSort ?? null;
  const [page, setPage] = React.useState<"main" | "columns" | "sort">("main");
  const [open, setOpen] = React.useState(false);
  const rowHeightId = React.useId();
  const groupById = React.useId();
  const showId = React.useId();
  const layoutId = React.useId();

  const columnsTitle = columns?.title ?? "Columns";
  const shown = columns?.items.filter((c) => c.visible).length ?? 0;
  const sortChanged = sort != null && sort.isDefault === false;
  const dot = !isDefault || sortChanged;

  const sections: React.ReactNode[] = [];
  if (layout != null)
    sections.push(
      <div
        key="layout"
        role="group"
        aria-labelledby={layoutId}
        className="flex flex-col"
      >
        <DisplaySectionLabel id={layoutId}>{labels.layout}</DisplaySectionLabel>
        <ToggleGroup
          data-slot="display-menu-layout"
          variant="outline"
          size="sm"
          spacing={0}
          deselectable={false}
          value={[layout.value]}
          onValueChange={(next) => {
            const value = next[0] as ListToolbarLayoutValue | undefined;
            if (value && layout.options.includes(value))
              layout.onValueChange(value);
          }}
          className="w-full px-2"
        >
          {layout.options.map((option) => (
            <ToggleGroupItem key={option} value={option} className="flex-1">
              {LAYOUT_META[option].icon}
              {layout.labels?.[option] ?? LAYOUT_META[option].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>,
    );
  if (sort != null)
    sections.push(
      <DrillRow
        key="sort"
        data-slot="display-menu-sort"
        label={labels.sortBy}
        summary={sort.summary ?? null}
        onOpen={() => setPage("sort")}
      />,
    );
  const rows: React.ReactNode[] = [];
  if (rowHeight != null)
    rows.push(
      <DisplayRow
        key="row-height"
        label={labels.rowHeight}
        labelId={rowHeightId}
      >
        <ToggleGroup
          data-slot="display-menu-row-height"
          aria-labelledby={rowHeightId}
          variant="outline"
          size="sm"
          spacing={0}
          deselectable={false}
          value={[rowHeight.value]}
          onValueChange={(next) => {
            const value = next[0];
            if (typeof value === "string") rowHeight.onValueChange(value);
          }}
        >
          {rowHeight.options.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </DisplayRow>,
    );
  if (groupBy != null)
    rows.push(
      <div
        key="group-by"
        role="group"
        aria-labelledby={groupById}
        data-slot="display-menu-group-by"
        // Its heading keeps a step from the row above, as a section's heading does after a divider.
        // With nothing grouped yet the picker's own "Group by" says it: the heading is only read out.
        className="flex flex-col not-first:mt-1 has-[[data-slot=group-by-picker-add]]:not-has-[[data-slot=sortable-list-item]]:mt-0 has-[[data-slot=group-by-picker-add]]:not-has-[[data-slot=sortable-list-item]]:*:data-[slot=display-menu-label]:sr-only"
      >
        <DisplaySectionLabel id={groupById}>
          {labels.groupBy}
        </DisplaySectionLabel>
        {/* The choices start where every label and the layout switch start; the picker's own rows
            already do. */}
        <div className="px-2 pb-1 has-[>[data-slot=group-by-picker]]:p-0">
          {groupBy}
        </div>
      </div>,
    );
  if (columns != null)
    rows.push(
      <DrillRow
        key="columns"
        data-slot="display-menu-columns"
        label={columnsTitle}
        summary={labels.shownOf(shown, columns.items.length)}
        onOpen={() => setPage("columns")}
      />,
    );
  if (rows.length > 0)
    sections.push(
      <div key="rows" data-slot="display-menu-rows" className="flex flex-col">
        {rows}
      </div>,
    );
  if (toggles.length > 0)
    sections.push(
      <div
        key="show"
        role="group"
        aria-labelledby={showId}
        data-slot="display-menu-show"
        className="flex flex-col"
      >
        <span id={showId} className="sr-only">
          {labels.display}
        </span>
        {toggles.map((toggle) => (
          <ToggleRow key={toggle.id} toggle={toggle} />
        ))}
      </div>,
    );
  const showReset = onReset != null && !isDefault;

  const main = (
    <>
      {sections.map((section, index) => (
        <React.Fragment key={index}>
          {index > 0 ? <Divider /> : null}
          {section}
        </React.Fragment>
      ))}
      {showReset ? (
        <>
          {sections.length > 0 ? <Divider /> : null}
          <Button
            variant="ghost"
            data-slot="display-menu-reset"
            className={cn(panelRowClasses, "w-full justify-start")}
            onClick={onReset}
          >
            {resetLabel}
          </Button>
        </>
      ) : null}
    </>
  );

  let body: React.ReactNode = main;
  if (page === "sort" && sort != null)
    body = (
      <>
        <ListToolbarDrillHeader
          title={sort.label ?? "Sort"}
          backLabel={labels.back}
          onBack={() => setPage("main")}
        />
        {/* The page's title says "Sort": the list's own heading is only read out here, and its Clear
            stands at the end of the title's line, as Columns' "Show all" does. */}
        <div
          data-slot="display-menu-sort"
          className="flex min-w-0 flex-col [&_[data-slot$=-header]>span]:sr-only [&_[data-slot$=-header]:has(button)]:relative [&_[data-slot$=-header]:has(button)]:z-1 [&_[data-slot$=-header]:has(button)]:-mt-6.5 [&_[data-slot$=-header]:has(button)]:mb-0.5 [&_[data-slot$=-header]:has(button)]:h-6 [&_[data-slot$=-header]:has(button)]:self-end"
        >
          {sort.content}
        </div>
      </>
    );
  if (page === "columns" && columns != null)
    body = (
      <>
        <ListToolbarDrillHeader
          title={columnsTitle}
          backLabel={labels.back}
          onBack={() => setPage("main")}
          action={
            columns.onShowAll && shown < columns.items.length ? (
              <Button
                variant="ghost"
                size="xs"
                className={cn(
                  panelRowClasses,
                  "text-muted-foreground pointer-coarse:h-7",
                )}
                onClick={columns.onShowAll}
              >
                {labels.showAll}
              </Button>
            ) : undefined
          }
        />
        {/* A long table's fields scroll inside the menu instead of running off the screen. On touch
            the box begins 7px earlier, so it doesn't cut the grips' 44px areas. */}
        <div
          data-slot="display-menu-columns-list"
          className="relative -me-1 max-h-72 min-h-0 overflow-y-auto overscroll-contain pe-1 pointer-coarse:-ms-1.75 pointer-coarse:ps-1.75"
        >
          <ColumnsList columns={columns} />
        </div>
      </>
    );

  // Nothing of its own yet: in the server's HTML it waits in CSS for the tools that fold into it.
  const foldsIn =
    sections.length === 0 && !showReset ? (toolbar?.foldsIn ?? null) : null;
  if (sections.length === 0 && !showReset && !foldsIn) return null;

  return (
    <ListToolbarPopover
      title={labels.display}
      size="md"
      // As wide as its words: one switch or one row is no 320px panel.
      className="not-has-[[data-slot=sort-builder]]:in-data-[slot=popover-positioner]:w-max not-has-[[data-slot=sort-builder]]:in-data-[slot=popover-positioner]:max-w-80 in-data-[slot=popover-positioner]:min-w-60"
      data-slot="display-menu-content"
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Every opening starts on the main page.
        if (!next) setPage("main");
      }}
      trigger={
        <ListToolbarButton
          data-slot="display-menu-trigger"
          icon={<SlidersHorizontal aria-hidden />}
          label={labels.display}
          dot={dot}
          className={foldsIn ?? undefined}
        />
      }
    >
      {body}
    </ListToolbarPopover>
  );
}

/** One "Show …" row: the text, and the switch at the end. */
function ToggleRow({ toggle }: { toggle: DisplayMenuToggle }) {
  const id = React.useId();
  return (
    <DisplayRow label={toggle.label} labelId={id}>
      <Switch
        data-slot="display-menu-toggle"
        aria-labelledby={id}
        checked={toggle.checked}
        disabled={toggle.disabled}
        onCheckedChange={(checked) => toggle.onCheckedChange(checked)}
      />
    </DisplayRow>
  );
}

/**
 * The Columns drill-in: each column a row that toggles it (the label and the eye are one button,
 * so a press anywhere on the row and Enter or Space on it both show or hide the column), with a
 * handle where the page reorders them. A locked column is its label alone.
 */
function ColumnsList({ columns }: { columns: DisplayMenuColumns }) {
  const reorderable = columns.onReorder != null;
  // With two columns to move the rows have grips, and a row's text stands beside its grip.
  const grips =
    reorderable && columns.items.filter((column) => !column.locked).length > 1;
  const row = (column: DisplayMenuColumn) =>
    column.locked ? (
      <DisplayRow
        label={column.label}
        className={grips ? panelRowUnderGripClasses : undefined}
      />
    ) : (
      <Button
        variant="ghost"
        size="sm"
        // Named for what a press does; the visible label is part of the name (WCAG 2.5.3).
        aria-label={`${column.visible ? "Hide" : "Show"} ${column.label}`}
        data-slot="display-menu-column-toggle"
        data-visible={column.visible ? "" : undefined}
        // A long-press on the row still lifts it on a touch screen (the button covers the row).
        data-drag-surface={reorderable ? "" : undefined}
        className={cn(
          panelRowClasses,
          "w-full justify-between gap-3",
          grips && panelRowUnderGripClasses,
        )}
        onClick={() => columns.onToggle(column.id, !column.visible)}
      >
        <span
          className={cn(
            "min-w-0 truncate",
            !column.visible && "text-muted-foreground",
          )}
        >
          {column.label}
        </span>
        {column.visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
      </Button>
    );
  if (columns.onReorder == null)
    return (
      <div
        role="list"
        aria-label={columns.title ?? "Columns"}
        className="flex flex-col"
      >
        {columns.items.map((column) => (
          <div role="listitem" key={column.id}>
            {row(column)}
          </div>
        ))}
      </div>
    );
  const onReorder = columns.onReorder;
  return (
    <SortableList
      aria-label={columns.title ?? "Columns"}
      flush
      className={panelRowListClasses}
      items={columns.items.map((column) => ({
        ...column,
        disabled: column.locked,
      }))}
      onReorder={({ from, to }) => onReorder(from.index, to.index)}
      renderItem={row}
    />
  );
}
