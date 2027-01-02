// @vegastack display-menu@0.249.0 sha256-VGYF6qXOT2fnQDSnG4lvhauld7wSHMUwnD93lJmvC1c=

"use client";

import * as React from "react";
import {
  ArrowUpDown,
  ChartGantt,
  Check,
  ChevronRight,
  Columns3,
  Eye,
  Group,
  LayoutGrid,
  List,
  Plus,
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
`DisplayMenu` is the toolbar's View options tool: how the rows look, and which kinds of rows are
included. Its sections appear only when filled, always in this order — Layout, Sort by (once the
toolbar has folded them in), what the view itself adds (`pages`: a calendar's Date and Colour, a
board's Group with `group.lead`), Fields and Group as rows that open their own page, Row height,
Show (Show archived, Show closed, Show subtasks…), and Reset. Wrap text is no view setting: it
belongs to one field, in that field's own menu. It is one surface: no filled rows and no control tracks inside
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
  /**
   * The field's type icon, before its name.
   * @default undefined
   */
  icon?: React.ReactNode;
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
   * The most a view can show, the locked ones aside (a calendar's 3): a line under the title says
   * so, and at the limit the fields that are off can't be turned on until one is turned off.
   * @default undefined
   */
  limit?: number;
  /**
   * Show every column (the drill-in's "Show all"). Not offered while `limit` is lower than their number.
   * @default undefined
   */
  onShowAll?: () => void;
  /**
   * Add a field: "New field" at the foot of the page.
   * @default undefined
   */
  onAdd?: () => void;
}

/** One way the rows can be grouped. */
export interface DisplayMenuGroupOption {
  /** Stable value. */
  value: string;
  /** The field's name. */
  label: string;
  /**
   * The field's type icon.
   * @default undefined
   */
  icon?: React.ReactNode;
}

/** Group: a row that opens the fields the rows can be grouped by, None first. */
export interface DisplayMenuGroup {
  /** The field the rows are grouped by, or `null` for none. */
  value: string | null;
  /** The fields offered, in order. */
  options: readonly DisplayMenuGroupOption[];
  /** Called with the field picked, or `null` for None. */
  onValueChange: (value: string | null) => void;
  /**
   * The view's own setting (a board's columns): the row leads the menu, before Fields.
   * @default false
   */
  lead?: boolean;
  /**
   * Offer None (a board is always grouped).
   * @default true
   */
  allowNone?: boolean;
  /**
   * A second field inside the first: once a field is picked, "Then by" is the page's last row. It
   * offers the same fields without the first.
   * @default undefined
   */
  then?: DisplayMenuGroupThen;
}

/** The second field of `DisplayMenuGroup`. */
export interface DisplayMenuGroupThen {
  /** The second field, or `null` for none. */
  value: string | null;
  /**
   * Called with the field picked, or `null` for None. Also called with `null`, just before the
   * group's own `onValueChange`, when the first becomes None or takes the second's field: a host that
   * keeps both in one value updates it from the latest one.
   */
  onValueChange: (value: string | null) => void;
}

/** A page a view adds to the menu (a calendar's Date or Colour): a row that opens its content. */
export interface DisplayMenuPage {
  /** Stable id. */
  id: string;
  /** The row's and the page's title. */
  label: string;
  /**
   * The row's icon.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * What it is set to, at the row's end ("Due"). With `select`, the chosen option's name.
   * @default undefined
   */
  summary?: React.ReactNode;
  /**
   * A named select: the page is its options, the chosen one checked, as Group's page is. Picking
   * one sets it and goes back. The row is the same row as Group's: name, value and ›.
   * @default undefined
   */
  select?: DisplayMenuSelect;
  /**
   * The page's own body, as menu rows (when `select` doesn't fit).
   * @default undefined
   */
  content?: React.ReactNode;
}

/** A page's named select: one of its options, or none. */
export interface DisplayMenuSelect {
  /** The chosen option's value; null: none. */
  value: string | null;
  /** What it can be set to. */
  options: readonly DisplayMenuGroupOption[];
  /** Called with the picked option (null: None). */
  onValueChange: (value: string | null) => void;
  /**
   * Offers "None" first.
   * @default false
   */
  allowNone?: boolean;
}

/** A select's options as radio rows, the chosen one checked: Group's page and a view's selects. */
function OptionList({
  label,
  slot,
  options,
  value,
  noneLabel,
  onPick,
  ref,
}: {
  label: string;
  slot: string;
  options: readonly DisplayMenuGroupOption[];
  value: string | null;
  /** Shown first, as the null option; absent: no None. */
  noneLabel?: string;
  onPick: (value: string | null) => void;
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      data-slot={`${slot}-list`}
      className="relative flex max-h-72 min-h-0 flex-col overflow-y-auto overscroll-contain"
    >
      {[
        ...(noneLabel == null
          ? []
          : [{ value: null, label: noneLabel, icon: undefined }]),
        ...options,
      ].map((option) => {
        const checked = option.value === value;
        return (
          <Button
            key={option.value ?? "none"}
            variant="ghost"
            role="radio"
            aria-checked={checked}
            data-slot={`${slot}-option`}
            className={cn(panelRowClasses, "w-full justify-start gap-2")}
            onClick={() => onPick(option.value)}
          >
            {option.icon != null ? (
              <span className="flex shrink-0 text-muted-foreground">
                {option.icon}
              </span>
            ) : null}
            <span className="min-w-0 flex-1 truncate text-start">
              {option.label}
            </span>
            {checked ? <Check aria-hidden /> : null}
          </Button>
        );
      })}
    </div>
  );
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
  /** The line under the columns drill-in's title when it has a `limit`. */
  upTo?: (limit: number) => string;
  /** The Group row and page. */
  group: string;
  /** The row and page of the second field to group by. */
  thenBy?: string;
  /** No grouping. */
  none: string;
  /** The Fields page's "add a field" action. */
  newField: string;
}

const DEFAULT_LABELS: Required<DisplayMenuLabels> = {
  display: "View options",
  layout: "Layout",
  sortBy: "Sort",
  rowHeight: "Row height",
  groupBy: "Group by",
  back: "Back",
  showAll: "Show all",
  shownOf: (shown, total) => `${shown} of ${total}`,
  upTo: (limit) => (limit === 1 ? "Up to 1 field" : `Up to ${limit} fields`),
  group: "Group",
  thenBy: "Then by",
  none: "None",
  newField: "New field",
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
   * Group by — a `GroupByPicker` (or a `Select`), in place. For one field to group by, `group`
   * gives the standard row and page instead; with `group` set this is not drawn.
   * @default undefined
   */
  groupBy?: React.ReactNode;
  /**
   * Group: a row ("Group · None ›") that opens the fields to group by.
   * @default undefined
   */
  group?: DisplayMenuGroup;
  /**
   * What the view itself adds (a calendar's Date and Colour): rows that open their own page,
   * leading the menu.
   * @default []
   */
  pages?: readonly DisplayMenuPage[];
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

const NO_PAGES: readonly DisplayMenuPage[] = [];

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
        // A phone's rows are 16px, as the rows around it.
        "flex min-h-7 min-w-0 items-center justify-between gap-3 px-2 py-0.5 text-sm pointer-coarse:min-h-11 pointer-coarse:text-base",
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
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      data-slot="display-menu-label"
      className={cn(panelLabelClasses, className)}
    >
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

/** A page's last row, under a hairline to the panel's edges, and in a phone's sheet to the sheet's. */
function PageFoot({
  children,
  ref,
  "data-slot": dataSlot,
}: {
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
  "data-slot": string;
}) {
  return (
    <div
      ref={ref}
      data-slot={dataSlot}
      className="-mx-1.25 mt-1 border-t border-border px-1.25 pt-1 in-data-[slot=list-toolbar-sheet-body]:px-2.5"
    >
      {children}
    </div>
  );
}

/** A row that opens a drill-in: label, a summary, and a chevron. */
function DrillRow({
  label,
  summary,
  icon,
  onOpen,
  "data-slot": dataSlot,
}: {
  label: string;
  summary: React.ReactNode;
  icon?: React.ReactNode;
  onOpen: () => void;
  "data-slot": string;
}) {
  return (
    <Button
      variant="ghost"
      data-slot={dataSlot}
      onClick={onOpen}
      className={cn(
        panelRowClasses,
        "w-full justify-between gap-3 [&>svg:first-child]:text-muted-foreground",
      )}
    >
      {icon != null ? (
        <span className="-me-1 flex shrink-0 text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate text-start">{label}</span>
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
  group,
  pages = NO_PAGES,
  columns,
  toggles = [],
  onReset,
  resetLabel = "Reset to default",
  isDefault = true,
  labels: labelsProp,
}: DisplayMenuProps) {
  const labels: Required<DisplayMenuLabels> = {
    ...DEFAULT_LABELS,
    ...labelsProp,
  };
  const toolbar = useListToolbar();
  const layout = layoutProp ?? toolbar?.foldedLayout ?? null;
  const sort = sortProp ?? toolbar?.foldedSort ?? null;
  const [page, setPage] = React.useState<string>("main");
  // Into "Then by" the focus goes to its chosen option, and back out to the row that opened it:
  // left on the picked option's place, the next key would change the first field.
  const thenRef = React.useRef<HTMLDivElement>(null);
  const lastPage = React.useRef(page);
  React.useEffect(() => {
    const inThen = page === "then";
    if (inThen || (lastPage.current === "then" && page === "group"))
      thenRef.current
        ?.querySelector<HTMLElement>(
          inThen ? '[aria-checked="true"]' : "button",
        )
        ?.focus();
    lastPage.current = page;
  }, [page]);
  const [open, setOpen] = React.useState(false);
  const rowHeightId = React.useId();
  const groupById = React.useId();
  const showId = React.useId();
  const layoutId = React.useId();

  const columnsTitle = columns?.title ?? "Columns";
  const shown = columns?.items.filter((c) => c.visible).length ?? 0;
  const limitId = React.useId();
  // A folded Sort that is set (off its default, or a multi sort with keys) puts its dot here.
  const sortChanged =
    sort != null &&
    (sort.isDefault === false ||
      (sort.variant === "multi" && (sort.count ?? 0) > 0));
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
          // The same segmented choice as Row height and Match all | any.
          variant="segmented"
          spacing={0.5}
          deselectable={false}
          value={[layout.value]}
          onValueChange={(next) => {
            const value = next[0] as ListToolbarLayoutValue | undefined;
            if (value && layout.options.includes(value))
              layout.onValueChange(value);
          }}
          className="mx-2 w-auto"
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
        // As in the header: Sort's icon and name, on the other rows' edge.
        icon={<ArrowUpDown aria-hidden />}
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
          variant="segmented"
          spacing={0.5}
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
  // `group` is the Group page; with it, an old `groupBy` picker is not drawn twice.
  if (groupBy != null && group == null)
    rows.push(
      <div
        key="group-by"
        role="group"
        aria-labelledby={groupById}
        data-slot="display-menu-group-by"
        // Its heading keeps a step from the row above, as a section's heading does after a divider.
        className="flex flex-col not-first:mt-1 has-[[data-slot=group-by-picker-add]]:not-has-[[data-slot=sortable-list-item]]:mt-0"
      >
        {/* With nothing grouped yet the picker's own "Group by" says it: the heading is only read out. */}
        <DisplaySectionLabel
          id={groupById}
          className="has-[~*_[data-slot=group-by-picker-add]]:not-has-[~*_[data-slot=sortable-list-item]]:sr-only"
        >
          {labels.groupBy}
        </DisplaySectionLabel>
        {/* The choices start where every label and the layout switch start; the picker's own rows
            already do. */}
        <div className="px-2 pb-1 has-[>[data-slot=group-by-picker]]:p-0">
          {groupBy}
        </div>
      </div>,
    );
  const groupLabel = (value: string | null | undefined) =>
    group?.options.find((option) => option.value === value)?.label;
  const groupThen = group?.value != null ? group.then : undefined;
  const thenLabel =
    groupThen?.value !== group?.value
      ? groupLabel(groupThen?.value)
      : undefined;
  const groupRow =
    group != null ? (
      <DrillRow
        key="group"
        data-slot="display-menu-group"
        icon={<Group aria-hidden />}
        label={labels.group}
        summary={
          [groupLabel(group.value), thenLabel].filter(Boolean).join(", ") ||
          labels.none
        }
        onOpen={() => setPage("group")}
      />
    ) : null;
  // The view's own rows lead: its pages, then a board's Group.
  const lead = [
    ...pages.map((viewPage) => (
      <DrillRow
        key={`page-${viewPage.id}`}
        data-slot="display-menu-page"
        icon={viewPage.icon}
        label={viewPage.label}
        summary={
          viewPage.summary ??
          (viewPage.select != null
            ? (viewPage.select.options.find(
                (option) => option.value === viewPage.select?.value,
              )?.label ?? labels.none)
            : null)
        }
        onOpen={() => setPage(`page:${viewPage.id}`)}
      />
    )),
    ...(group?.lead && groupRow ? [groupRow] : []),
  ];
  const drills = [
    ...lead,
    ...(columns != null
      ? [
          <DrillRow
            key="columns"
            data-slot="display-menu-columns"
            icon={<Eye aria-hidden />}
            label={columnsTitle}
            summary={labels.shownOf(shown, columns.items.length)}
            onOpen={() => setPage("columns")}
          />,
        ]
      : []),
    ...(!group?.lead && groupRow ? [groupRow] : []),
  ];
  if (drills.length > 0)
    sections.push(
      <div
        key="drills"
        data-slot="display-menu-drills"
        className="flex flex-col"
      >
        {drills}
      </div>,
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
            columns.onShowAll &&
            shown < columns.items.length &&
            (columns.limit === undefined ||
              columns.items.filter((c) => !c.locked).length <=
                columns.limit) ? (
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
        {columns.limit !== undefined ? (
          <DisplaySectionLabel id={limitId}>
            {labels.upTo(columns.limit)}
          </DisplaySectionLabel>
        ) : null}
        {/* A long table's fields scroll inside the menu instead of running off the screen. On touch
            the box begins 7px earlier, so it doesn't cut the grips' 44px areas. */}
        <div
          data-slot="display-menu-columns-list"
          className="relative -me-1 max-h-72 min-h-0 overflow-y-auto overscroll-contain pe-1 pointer-coarse:-ms-1.75 pointer-coarse:ps-1.75"
        >
          <ColumnsList columns={columns} limitId={limitId} />
        </div>
        {columns.onAdd ? (
          <PageFoot data-slot="display-menu-new-field-divider">
            <Button
              variant="ghost"
              data-slot="display-menu-new-field"
              className={cn(panelRowClasses, "w-full justify-start gap-2")}
              // As a menu's action: the menu closes first, so what onAdd opens (the new-field
              // menu) is the one panel. The focus goes back to the trigger unless onAdd moved it.
              onClick={() => {
                const add = columns.onAdd;
                setOpen(false);
                setPage("main");
                add?.();
              }}
            >
              <Plus aria-hidden className="text-muted-foreground" />
              {labels.newField}
            </Button>
          </PageFoot>
        ) : null}
      </>
    );
  if (page === "group" && group != null)
    body = (
      <>
        <ListToolbarDrillHeader
          title={labels.group}
          backLabel={labels.back}
          onBack={() => setPage("main")}
        />
        <OptionList
          label={labels.group}
          slot="display-menu-group"
          options={group.options}
          value={group.value}
          noneLabel={group.allowNone === false ? undefined : labels.none}
          onPick={(value) => {
            // The second field goes with the first, or moves up into its place.
            if (
              group.then?.value != null &&
              (value === null || value === group.then.value)
            )
              group.then.onValueChange(null);
            group.onValueChange(value);
            setPage("main");
          }}
        />
        {groupThen != null ? (
          <PageFoot ref={thenRef} data-slot="display-menu-then-divider">
            <DrillRow
              data-slot="display-menu-then"
              label={labels.thenBy}
              summary={thenLabel ?? labels.none}
              onOpen={() => setPage("then")}
            />
          </PageFoot>
        ) : null}
      </>
    );
  if (page === "then" && group != null && groupThen != null)
    body = (
      <>
        <ListToolbarDrillHeader
          title={labels.thenBy}
          backLabel={labels.back}
          onBack={() => setPage("group")}
        />
        <OptionList
          key="then"
          ref={thenRef}
          label={labels.thenBy}
          slot="display-menu-then"
          options={group.options.filter(
            (option) => option.value !== group.value,
          )}
          value={thenLabel === undefined ? null : groupThen.value}
          noneLabel={labels.none}
          onPick={(value) => {
            groupThen.onValueChange(value);
            setPage("group");
          }}
        />
      </>
    );
  const openPage = page.startsWith("page:")
    ? pages.find((viewPage) => `page:${viewPage.id}` === page)
    : undefined;
  if (openPage != null)
    body = (
      <>
        <ListToolbarDrillHeader
          title={openPage.label}
          backLabel={labels.back}
          onBack={() => setPage("main")}
        />
        <div
          data-slot="display-menu-page-body"
          className="flex min-w-0 flex-col"
        >
          {openPage.select != null ? (
            <OptionList
              label={openPage.label}
              slot="display-menu-select"
              options={openPage.select.options}
              value={openPage.select.value}
              noneLabel={openPage.select.allowNone ? labels.none : undefined}
              onPick={(value) => {
                openPage.select?.onValueChange(value);
                setPage("main");
              }}
            />
          ) : (
            openPage.content
          )}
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
      // One width for every page (286px), so the menu never jumps when a page opens.
      className="not-has-[[data-slot=sort-builder]]:in-data-[slot=popover-positioner]:w-71.5 in-data-[slot=popover-positioner]:min-w-60"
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
 * The `Switch`'s look inside a row that is itself the switch (`role="switch"`): one control per
 * row, so a press anywhere on it and Enter or Space both turn it. Sizes and inks are `Switch`'s.
 */
function SwitchLook({ on, locked = false }: { on: boolean; locked?: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="display-menu-switch"
      data-checked={on ? "" : undefined}
      className={cn(
        "relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full border border-transparent transition-colors duration-instant ease-standard",
        on
          ? "bg-primary"
          : "border-control-boundary bg-control-boundary bg-clip-padding dark:bg-transparent",
        locked && "opacity-50",
      )}
    >
      <span
        className={cn(
          "block size-4 rounded-full bg-background transition-transform duration-instant ease-standard",
          on
            ? "translate-x-3.5 rtl:-translate-x-3.5 dark:bg-primary-foreground"
            : "translate-x-0 dark:bg-muted-foreground",
        )}
      />
    </span>
  );
}

/**
 * The Fields drill-in: each field a row that is its switch (its type icon, its name, the switch at
 * the end), with a handle where the page reorders them. A locked field shows its switch on and
 * can't be turned off or moved. At the
 * `limit` a field that is off can't be turned on, and says why (`limitId`).
 */
function ColumnsList({
  columns,
  limitId,
}: {
  columns: DisplayMenuColumns;
  limitId: string;
}) {
  const full =
    columns.limit !== undefined &&
    columns.items.filter((column) => column.visible && !column.locked).length >=
      columns.limit;
  const reorderable = columns.onReorder != null;
  // With two columns to move the rows have grips, and a row's text stands beside its grip.
  const grips =
    reorderable && columns.items.filter((column) => !column.locked).length > 1;
  const row = (column: DisplayMenuColumn) => {
    const held = full && !column.visible && !column.locked;
    return (
      <Button
        variant="ghost"
        size="sm"
        // The whole row is the field's switch: its name, then the switch's look at the end.
        role="switch"
        aria-checked={column.visible}
        aria-disabled={column.locked || held || undefined}
        aria-describedby={held ? limitId : undefined}
        data-slot="display-menu-column-toggle"
        data-visible={column.visible ? "" : undefined}
        data-locked={column.locked ? "" : undefined}
        // A long-press on the row still lifts it on a touch screen (the button covers the row).
        data-drag-surface={reorderable && !column.locked ? "" : undefined}
        className={cn(
          panelRowClasses,
          "w-full justify-between gap-2",
          grips && panelRowUnderGripClasses,
          column.locked && "pointer-events-none",
        )}
        onClick={
          column.locked || held
            ? undefined
            : () => columns.onToggle(column.id, !column.visible)
        }
      >
        {column.icon != null ? (
          <span aria-hidden className="flex shrink-0 text-muted-foreground">
            {column.icon}
          </span>
        ) : null}
        <span
          className={cn(
            // A hidden field keeps its name in ink: the switch says it is off.
            "min-w-0 flex-1 truncate text-start",
          )}
        >
          {column.label}
        </span>
        <SwitchLook on={column.visible} locked={column.locked || held} />
      </Button>
    );
  };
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
      // The fields stand 28px apart, as Group's rows do: no gap between them.
      className={cn(
        panelRowListClasses,
        "[&>[data-slot=item-group]]:gap-0 [&>[data-slot=item-group]]:has-data-[size=sm]:gap-0 [&>[data-slot=item-group]]:has-data-[size=xs]:gap-0",
      )}
      items={columns.items.map((column) => ({
        ...column,
        disabled: column.locked,
      }))}
      onReorder={({ from, to }) => onReorder(from.index, to.index)}
      renderItem={row}
    />
  );
}
