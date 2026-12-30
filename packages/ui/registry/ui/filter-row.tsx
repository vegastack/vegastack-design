// @vegastack filter-row@0.235.0 sha256-+DvlYMg04QrnQ/ZSfL7ElWUzucN+xU3UZSAFzB7WFMM=

"use client";

import * as React from "react";
import { Select, type SelectSearchProps } from "@/components/ui/select";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Link,
  Plus,
  RefreshCw,
  Sparkles,
  Undo2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Toggle } from "@/components/ui/toggle";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  PeoplePickerContent,
  type PeoplePickerListProps,
  type PeoplePickerOption,
  type PeoplePickerValue,
} from "@/components/ui/people-picker";
import {
  ListToolbarDrillHeader,
  ListToolbarPopover,
  ListToolbarSheetAction,
  ListToolbarSheetDone,
  useListToolbar,
} from "@/components/ui/list-toolbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ListError } from "@/components/ui/list-error";
import {
  FilterPageHead,
  type FilterPageHeadProps,
  FilterSubPageContext,
} from "@/components/ui/add-filter-menu";
import { toast } from "@/components/ui/toast";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { useDateFormat } from "@/components/ui/relative-time";
import { formatDateRange } from "@/lib/date-time";
import { loadPart } from "@/lib/load-part";
import { layoutTierQuery } from "@/lib/page-layout";
import { panelRowClasses } from "@/lib/panel-row";

/* ---
`FilterRow` is the second row of a list's header: what is set, under the first row. Under a
toolbar whose Filter tool opens the filter menu (`filter.menu`) it shows only while it holds
something and goes with the last chip; the first row never moves. Its order never changes, so chips
never jump: the page's pinned facets (dashed while unset), the filters in the order they were added
("Status is Ordered ×"), then the sorts ("↑ Due ×"), then `Clear` from two items (one has its own
×) and `Save view` with its menu (Save for everyone, Save as personal view, Copy link, Reset) while
the view is changed. On a wide screen the chips that don't fit fold into one "+2" menu; on a phone
they slide sideways under a soft edge and Save view keeps the row's end. Nothing on the row opens by
itself: a chip's words open its editor (beside it; on a phone in a sheet headed by the field, with
Clear and ✓), its × clears it. Every chip is a 28px pill with 12px type on
the row's quiet fill. Chips an AI filter made carry a ✦ until edited; what the AI did is a toast with
Undo (`useAiFilterApplied`), never a line under the row.
--- */

/** Inside a `FilterRow`: a `FilterChip` stands on the row's quiet fill, no outline. */
const InFilterRowContext = React.createContext(false);

/**
 * The filter row's ONE chip tier (operator, 2026-11-19: "28px, 12px text"): every facet, applied
 * chip and the row's + Filter and Clear are 28px pills with 12px medium text. The row stands on
 * its own line under the toolbar, so its chips don't need the toolbar's 32px height; at 32px with
 * 14px text they weighed as much as the search field above them.
 *
 * The spacing is one optical inset on both ends: the label starts 10px in (`ps-2.5`), and the ▾ —
 * a 12px glyph centred in a 16px box 8px from the end — ends 10px from the edge too, 4px after the
 * label (`pe-6.5` = 8 + 16 + 2).
 */
const FACET_CHIP =
  "h-7 w-auto max-w-64 justify-start gap-1 rounded-capsule border border-border bg-clip-border ps-2.5 pe-6.5 text-xs font-medium hover:border-border aria-expanded:border-border dark:border-border dark:hover:border-border";
/** A facet holding a value: tinted, never reshaped. */
const FACET_CHIP_SET =
  "bg-accent text-foreground state-layer aria-expanded:layer-selected dark:bg-accent";
/** An empty facet: the same box, dashed and clear — an offer, not a value. */
const FACET_CHIP_UNSET =
  "border-dashed bg-transparent text-muted-foreground hover:border-transparent state-layer hover:text-foreground aria-expanded:border-transparent aria-expanded:bg-state-selected aria-expanded:text-foreground dark:bg-transparent dark:hover:border-transparent dark:aria-expanded:border-transparent";

/** The classes of a facet chip's trigger, set or unset. */
function facetChipClass(hasValue: boolean, ai = false) {
  return cn(
    FACET_CHIP,
    hasValue ? FACET_CHIP_SET : FACET_CHIP_UNSET,
    ai && "ps-2",
  );
}

/** One applied filter, as a chip. */
export interface FilterRowChip {
  /** Stable id. */
  id: string;
  /** The filter's name ("Priority"). */
  label: React.ReactNode;
  /**
   * The value summary ("High").
   * @default undefined
   */
  value?: React.ReactNode;
  /**
   * The words between name and value ("is", "is not"): the chip reads "Status is Ordered".
   * @default undefined
   */
  operator?: React.ReactNode;
  /**
   * A leading icon.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * `ai` when an AI filter made it (a ✦ until it is edited).
   * @default "user"
   */
  source?: "ai" | "user";
  /**
   * The editor that opens from the chip's words (a value picker).
   * @default undefined
   */
  editor?: React.ReactNode;
  /**
   * The editor's head: the field's name and is / is not (`FilterChip`'s `editorHead`).
   * @default undefined
   */
  editorHead?: FilterPageHeadProps;
  /** Clear the filter: the chip's ×. */
  onRemove: () => void;
}

/** One sort key, as a chip after the filters ("↑ Due ×"). */
export interface FilterRowSort {
  /** Stable id. */
  id: string;
  /** The field's name ("Due"). */
  label: React.ReactNode;
  /** The order: ↑ ascending, ↓ descending. */
  direction: "asc" | "desc";
  /**
   * What opens from the chip's words — the page's sort menu.
   * @default undefined
   */
  editor?: React.ReactNode;
  /** Remove this sort: the chip's ×. */
  onRemove: () => void;
}

/** Save view, at the end of the filter row while the view has changes it doesn't keep yet. */
export interface FilterRowSaveView {
  /**
   * The view differs from what is saved: Save view shows (and Clear, from two items). Saved, the
   * row keeps only its chips.
   */
  changed: boolean;
  /**
   * Save the view: `everyone` into the view itself, `personal` as a view of the reader's own. Return
   * a promise to hold the button busy until it settles; a failure is the page's to report (a toast
   * with Try again), and Save view stays.
   */
  onSave: (audience: "everyone" | "personal") => void | Promise<unknown>;
  /**
   * The reader may change the view for everyone. `false` leaves "Save for everyone" out.
   * @default true
   */
  canSaveForEveryone?: boolean;
  /**
   * Copy a link to the view as it is now.
   * @default undefined
   */
  onCopyLink?: () => void;
  /**
   * Put the view back as it was saved.
   * @default undefined
   */
  onReset?: () => void;
  /**
   * For a list whose views are saved by name: the open view, to save these changes into it.
   * `Update "<name>"` then stands first in the menu.
   * @default undefined
   */
  update?: {
    /** The open view's name, as its tab reads. */
    name: string;
    /** Save the changes into that view. A promise holds the button busy, as `onSave`'s does. */
    onUpdate: () => void | Promise<unknown>;
  };
  /**
   * Save the view into a space (the host asks which one): "Save to a space…" after
   * "Save as personal view".
   * @default undefined
   */
  onSaveToSpace?: () => void;
}

/** The words `FilterRow` shows. */
export interface FilterRowLabels {
  /** The row's accessible name. */
  filters: string;
  /** The clear-everything action. */
  clear: string;
  /** Save view's button and its sheet's title. */
  saveView: string;
  /** Save into the view, for everyone. */
  saveForEveryone: string;
  /** Save as a view of the reader's own. */
  savePersonal: string;
  /** Save into the open view, by its name (`saveView.update`). */
  update: (name: string) => string;
  /** Save into a space (`saveView.onSaveToSpace`). */
  saveToSpace: string;
  /** Copy a link to the view. */
  copyLink: string;
  /** Put the view back as saved. */
  reset: string;
  /** "+2": the chips that don't fit, in one menu. */
  more: (count: number) => string;
  /** The "+2" menu's accessible name. */
  moreLabel: (count: number) => string;
  /** A sort chip's ascending and descending words, read out. */
  ascending: string;
  descending: string;
  /** A sort chip's × name. */
  removeSort: (label: string) => string;
  /**
   * On a phone, the title of a sort chip's sheet.
   * @default "Sort"
   */
  sort?: string;
  /**
   * On a phone, the name of a chip sheet's ✓.
   * @default "Done"
   */
  done?: string;
}

const NO_AI_FACETS: readonly string[] = [];
const NO_SORTS: readonly FilterRowSort[] = [];

const DEFAULT_LABELS: FilterRowLabels = {
  filters: "Filters",
  clear: "Clear",
  saveView: "Save view",
  saveForEveryone: "Save for everyone",
  savePersonal: "Save as personal view",
  update: (name) => `Update "${name}"`,
  saveToSpace: "Save to a space…",
  copyLink: "Copy link",
  reset: "Reset",
  more: (count) => `+${count}`,
  moreLabel: (count) => `${count} more`,
  ascending: "ascending",
  descending: "descending",
  removeSort: (label) => `Remove sort by ${label}`,
  sort: "Sort",
  done: "Done",
};

/** Props accepted by `FilterRow`. */
export interface FilterRowProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * `+ Filter` — an `AddFilterMenu`, after the last chip. A toolbar whose Filter tool opens the
   * filter menu (`ListToolbar` `filter.menu`) leaves it out.
   * @default undefined
   */
  addFilter?: React.ReactNode;
  /**
   * The page's pinned facets, in its order: `ListFacet`, `PeopleFacet`,
   * `DateRangeFilter`, or an `unset` `FilterChip` that opens its own editor.
   * @default undefined
   */
  facets?: React.ReactNode;
  /**
   * The other applied filters, in the order they were added.
   * @default []
   */
  chips?: readonly FilterRowChip[];
  /**
   * The sort keys, as chips after the filters, in their order.
   * @default []
   */
  sorts?: readonly FilterRowSort[];
  /**
   * Clear every filter and sort back to the list's defaults. `Clear` shows from two items (filters
   * and sorts together) — one has its own × — and, with `saveView`, only while the view is
   * changed. Choosing it calls this, then hands focus back to the toolbar's Filter tool.
   * @default undefined
   */
  onClear?: () => void;
  /**
   * The number of filters that differ from the list's defaults. Omitted, the row counts its chips
   * and its set facets (and tells the enclosing `ListToolbar`, whose Filter tool shows it). A list
   * whose defaults set a facet passes its own count, so `Clear` hides at the defaults.
   * @default undefined
   */
  activeCount?: number;
  /**
   * Save view and its menu (Save for everyone, Save as personal view, Copy link, Reset), at the end
   * of the row while the view is changed.
   * @default undefined
   */
  saveView?: FilterRowSaveView;
  /**
   * The component's words.
   * @default English
   */
  labels?: Partial<FilterRowLabels>;
  /**
   * The labels of the pinned facets the last AI filter run set: each leads with a ✦ (as an AI chip
   * does) until the member changes it.
   * @default []
   */
  aiFacets?: readonly string[];
  /**
   * Called with a facet's label when the member changes one in `aiFacets` — clear its ✦ there.
   * @default undefined
   */
  onAiFacetEdit?: (label: string) => void;
}

/** The row's quiet text actions (Clear, Save view): the row's height, a control's corner. */
const ROW_ACTION = "shrink-0 px-2";

/** Room kept at the row's end for "+N" when chips fold, in px. */
const MORE_ROOM = 48;

/**
 * `FilterRow` — the second row of a list's header: what is set, as chips ("Status is Ordered ×",
 * "↑ Due ×"), then `Clear` from two items and `Save view` with its menu while the view is changed.
 * Chips that don't fit fold into one "+2" menu on a wide screen; on a phone the chips slide
 * sideways under a soft edge and Save view stays at the end. Counts what is set and reports it
 * to the toolbar: under a toolbar whose Filter tool opens a menu, the row shows only while it
 * holds something. Put it in `ListToolbar`'s `filterRow`.
 *
 * @example
 * <FilterRow
 *   chips={[{ id: "status", label: "Status", operator: "is", value: "Ordered", onRemove }]}
 *   sorts={[{ id: "due", label: "Due", direction: "asc", onRemove: removeSort }]}
 *   onClear={clearAll}
 *   saveView={{ changed, onSave, onCopyLink, onReset }}
 * />
 */
export function FilterRow({
  addFilter,
  facets,
  chips = [],
  sorts = NO_SORTS,
  onClear,
  activeCount: activeCountProp,
  saveView,
  labels: labelsProp,
  aiFacets = NO_AI_FACETS,
  onAiFacetEdit,
  className,
  ref,
  ...props
}: FilterRowProps) {
  const aiValue = React.useMemo(
    () => ({ facets: aiFacets, onFacetEdit: onAiFacetEdit }),
    [aiFacets, onAiFacetEdit],
  );
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const toolbar = useListToolbar();
  const phoneWindow = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  const phone = toolbar?.phone ?? phoneWindow;

  // Facets report whether they are set; a label counts once however many copies render.
  const [facetState, setFacetState] = React.useState<
    Record<string, { label: string; active: boolean }>
  >({});
  const report = React.useCallback<FilterFacetReport["report"]>(
    (id, label, active) =>
      setFacetState((prev) => {
        if (active == null) {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        }
        const current = prev[id];
        if (current?.label === label && current.active === active) return prev;
        return { ...prev, [id]: { label, active } };
      }),
    [],
  );
  const reporter = React.useMemo(() => ({ report }), [report]);
  const activeFacets = new Set(
    Object.values(facetState)
      .filter((entry) => entry.active)
      .map((entry) => entry.label),
  ).size;
  const activeCount = activeCountProp ?? activeFacets + chips.length;
  /** Everything the row holds that Clear takes away. */
  const items = activeCount + sorts.length;

  const reportCount = toolbar?.reportFilterCount;
  const reportItems = toolbar?.reportRowItems;
  React.useEffect(() => {
    reportCount?.(activeCount);
  }, [reportCount, activeCount]);
  // A view that differs from what is saved keeps the row, also with no filter left: Save view and
  // its Reset stay in reach.
  const holds = items + (saveView?.changed ? 1 : 0);
  React.useEffect(() => {
    reportItems?.(holds);
  }, [reportItems, holds]);
  React.useEffect(
    () => () => {
      reportCount?.(null);
      reportItems?.(null);
    },
    [reportCount, reportItems],
  );

  const rowRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rowRef, ref), [ref]);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const saved = saveView != null && !saveView.changed;
  // On a phone whose toolbar's Filter opens a sheet, Clear stands in that sheet's head while a
  // filter is set, and the row draws none (sorts clear in Sort's head, or by their ×). Without
  // such a sheet the row keeps its own.
  const clearInSheet = phone && toolbar?.filterSheet === true;
  const showClear = onClear != null && items >= 2 && !saved && !clearInSheet;
  const reportClear = toolbar?.reportFilterClear;
  const clearRef = React.useRef(onClear);
  React.useLayoutEffect(() => {
    clearRef.current = onClear;
  });
  const sheetClear = clearInSheet && onClear != null && activeCount > 0;
  React.useEffect(() => {
    if (!reportClear || !sheetClear) return;
    reportClear({ onClear: () => clearRef.current?.(), label: labels.clear });
    return () => reportClear(null);
  }, [reportClear, sheetClear, labels.clear]);
  const showSave = saveView != null && saveView.changed;
  const clear = () => {
    onClear?.();
    // Then the row closes (or goes, once empty), focus back on the toolbar's Filter tool. Outside a
    // toolbar the row stays: Clear unmounts, so hand focus to + Filter, else the first control.
    if (toolbar) {
      toolbar.closeFilterRow();
      return;
    }
    const row = rowRef.current;
    (
      row?.querySelector<HTMLElement>(
        '[data-slot="filter-row-add"] button:not([disabled])',
      ) ?? row?.querySelector<HTMLElement>("button:not([disabled])")
    )?.focus();
  };

  /* --- Folding: on a wide screen the chips that don't fit go into "+N" ---------------------- */
  const keys = React.useMemo(
    () => [
      ...chips.map((chip) => `filter:${chip.id}`),
      ...sorts.map((sort) => `sort:${sort.id}`),
    ],
    [chips, sorts],
  );
  const [shown, setShown] = React.useState(Infinity);
  const fold = !phone;
  const measureFold = React.useCallback(() => {
    const row = rowRef.current;
    const scroller = scrollRef.current;
    if (!fold || !row || !scroller) return;
    const gap = parseFloat(getComputedStyle(scroller).columnGap) || 0;
    // Every chip is laid out, a folded one out of the flow, so each has its width.
    const widths: Record<string, number> = {};
    for (const node of scroller.querySelectorAll<HTMLElement>(
      "[data-fold-key]",
    ))
      widths[node.dataset.foldKey!] = node.getBoundingClientRect().width;
    // The row's room less what stands after the chips and what leads them.
    let room = row.getBoundingClientRect().width;
    for (const node of row.querySelectorAll<HTMLElement>(
      ":scope > [data-slot=filter-row-end] > *",
    ))
      room -= node.getBoundingClientRect().width + gap;
    for (const node of scroller.querySelectorAll<HTMLElement>(
      ":scope > :not([data-fold-key]):not([data-slot=filter-row-more]):not([data-folded])",
    ))
      room -= node.getBoundingClientRect().width + gap;
    const need = (count: number) =>
      keys
        .slice(0, count)
        .reduce((sum, key) => sum + (widths[key] ?? 0) + gap, 0);
    if (need(keys.length) <= room + 0.5) {
      setShown(Infinity);
      return;
    }
    let count = keys.length - 1;
    while (count > 0 && need(count) + MORE_ROOM > room + 0.5) count--;
    setShown(count);
  }, [fold, keys]);
  React.useLayoutEffect(() => {
    measureFold();
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureFold());
    observer.observe(row);
    return () => observer.disconnect();
  }, [measureFold]);
  const visible = fold ? shown : Infinity;
  const hidden = Number.isFinite(visible) ? keys.slice(visible as number) : [];

  // A chip whose picker opens (or that takes focus) scrolls into view inside the row — only the
  // row's own `scrollLeft` moves, never the page.
  React.useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const reveal = (target: Element | null) => {
      const node = target?.closest<HTMLElement>(
        '[data-slot="list-facet"], [data-slot="date-range-filter"], [data-slot="filter-chip"], [data-slot="filter-row-add"], [data-slot="filter-row-clear"]',
      );
      if (!node || !scroller.contains(node)) return;
      const box = scroller.getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      // Keep a little of the neighbour in view, past the scroll fade.
      const inset = 24;
      if (rect.left < box.left + inset)
        scroller.scrollLeft -= box.left + inset - rect.left;
      else if (rect.right > box.right - inset)
        scroller.scrollLeft += rect.right - (box.right - inset);
    };
    const onFocus = (event: FocusEvent) => reveal(event.target as Element);
    const observer =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver((records) => {
            for (const record of records) {
              const target = record.target as Element;
              if (target.getAttribute("aria-expanded") === "true")
                reveal(target);
            }
          });
    scroller.addEventListener("focusin", onFocus);
    observer?.observe(scroller, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-expanded"],
    });
    return () => {
      scroller.removeEventListener("focusin", onFocus);
      observer?.disconnect();
    };
  }, []);

  // A chip's × takes the chip away with the focus on it: the focus moves to the next chip's ×
  // (or the one before), and with the last item gone, back to the toolbar's Filter tool.
  const refocus = React.useRef<number | null>(null);
  const removing = (index: number, onRemove: () => void) => () => {
    if (items <= 1 && toolbar) {
      onRemove();
      // A view that can be saved keeps its row: removing its last filter changes it, and Save view
      // and Reset stay in reach. Focus goes back to Filter either way.
      toolbar.closeFilterRow(saveView != null);
      return;
    }
    refocus.current = index;
    onRemove();
  };
  React.useLayoutEffect(() => {
    const index = refocus.current;
    if (index == null) return;
    refocus.current = null;
    const removes = [
      ...(scrollRef.current?.querySelectorAll<HTMLElement>(
        '[data-fold-key] [data-slot="chip-remove"]',
      ) ?? []),
    ].filter((node) => !node.closest("[data-folded]"));
    (
      removes[Math.min(index, removes.length - 1)] ??
      scrollRef.current?.querySelector<HTMLElement>("button")
    )?.focus();
  });

  const chipNode = (chip: FilterRowChip, index: number) => (
    <FilterChip
      key={`filter:${chip.id}`}
      data-filter-id={chip.id}
      data-fold-key={`filter:${chip.id}`}
      label={chip.label}
      value={chip.value}
      operator={chip.operator}
      icon={chip.icon}
      ai={chip.source === "ai"}
      editor={chip.editor}
      editorHead={chip.editorHead}
      clearLabel={labels.clear}
      doneLabel={labels.done}
      // On a phone the row's chips stand as tall as Save view beside them (set390: 32px).
      className={phone ? "min-h-8" : undefined}
      onRemove={removing(index, chip.onRemove)}
    />
  );
  const sortNode = (sort: FilterRowSort, index: number) => {
    const name = typeof sort.label === "string" ? sort.label : "field";
    const Arrow = sort.direction === "asc" ? ArrowUp : ArrowDown;
    return (
      <FilterChip
        key={`sort:${sort.id}`}
        data-sort-id={sort.id}
        data-fold-key={`sort:${sort.id}`}
        icon={
          <Arrow
            aria-label={
              sort.direction === "asc" ? labels.ascending : labels.descending
            }
          />
        }
        label={<span className="text-foreground">{sort.label}</span>}
        editor={sort.editor}
        editorTitle={labels.sort}
        clearLabel={labels.clear}
        doneLabel={labels.done}
        className={phone ? "min-h-8" : undefined}
        removeLabel={labels.removeSort(name)}
        onRemove={removing(chips.length + index, sort.onRemove)}
      />
    );
  };
  const all = [
    ...chips.map((chip, index) => ({
      key: `filter:${chip.id}`,
      node: chipNode(chip, index),
    })),
    ...sorts.map((sort, index) => ({
      key: `sort:${sort.id}`,
      node: sortNode(sort, index),
    })),
  ];
  const hiddenSet = new Set(hidden);
  const chipsEmpty =
    React.Children.toArray(facets).length === 0 &&
    all.length === 0 &&
    addFilter == null &&
    !(phone && showClear);

  const clearButton = showClear ? (
    <Button
      variant="ghost"
      size="sm"
      data-slot="filter-row-clear"
      className={cn(ROW_ACTION, "text-muted-foreground")}
      onClick={clear}
    >
      {labels.clear}
    </Button>
  ) : null;

  return (
    <div
      ref={mergedRef}
      role="group"
      aria-label={labels.filters}
      data-slot="filter-row"
      className={cn("flex w-full min-w-0 items-center gap-1.5", className)}
      {...props}
    >
      <InFilterRowContext.Provider value>
        <FilterRowAiContext.Provider value={aiValue}>
          <FilterFacetReporter value={reporter}>
            <div
              ref={scrollRef}
              data-slot="filter-row-scroll"
              // One line at every width. Wide, what doesn't fit folds into "+N"; on a phone it
              // slides sideways under a soft edge.
              className={cn(
                "flex min-w-0 flex-nowrap items-center gap-1.5",
                // Holding nothing (a changed view with no filter left), it takes no room and no
                // gap: Save view starts on the views' edge.
                chipsEmpty && "hidden",
                phone
                  ? // A phone's chips are 32px, a finger's row, each narrower than the row by its two
                    // soft edges (`scroll-fade-x`), so a chip brought to the middle is clear of both.
                    "relative flex-1 overflow-x-auto overscroll-x-contain scroll-fade-x scrollbar-none *:data-[slot=filter-chip]:h-8 *:data-[slot=filter-chip]:max-w-[calc(100%-2*clamp(--spacing(3),10%,--spacing(8)))]"
                  : "relative shrink",
              )}
            >
              {facets}
              {all.map(({ key, node }) =>
                hiddenSet.has(key) ? (
                  // Folded: still laid out to be measured, out of the flow, sight and reach.
                  <span
                    key={key}
                    aria-hidden
                    data-folded=""
                    className="invisible absolute start-0 top-0"
                  >
                    {node}
                  </span>
                ) : (
                  node
                ),
              )}
              {hidden.length > 0 ? (
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        data-slot="filter-row-more"
                        aria-label={labels.moreLabel(hidden.length)}
                        // The chips' height, its fill to the edge as theirs is.
                        className="h-7 shrink-0 rounded-capsule bg-muted bg-clip-border px-2.5 text-xs font-medium tabular-nums aria-expanded:bg-state-selected"
                      />
                    }
                  >
                    {labels.more(hidden.length)}
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    size="fit"
                    aria-label={labels.moreLabel(hidden.length)}
                    data-slot="filter-row-more-content"
                    className="flex-col items-start gap-1.5 p-2"
                  >
                    {all
                      .filter(({ key }) => hiddenSet.has(key))
                      .map(({ node }) => node)}
                  </PopoverContent>
                </Popover>
              ) : null}
              {addFilter != null ? (
                <div
                  data-slot="filter-row-add"
                  className="flex shrink-0 items-center"
                >
                  {addFilter}
                </div>
              ) : null}
              {/* On a phone Clear rides with the chips; Save view keeps the end. */}
              {phone ? clearButton : null}
            </div>
            <div
              data-slot="filter-row-end"
              className={cn(
                "flex shrink-0 items-center gap-1.5",
                // On a phone Save view stands at the row's end, beside chips.
                phone && !chipsEmpty && "ms-auto",
              )}
            >
              {phone ? null : clearButton}
              {showSave ? (
                <FilterRowSaveViewMenu
                  saveView={saveView}
                  labels={labels}
                  phone={phone}
                />
              ) : null}
            </div>
          </FilterFacetReporter>
        </FilterRowAiContext.Provider>
      </InFilterRowContext.Provider>
    </div>
  );
}

/** Save view and its menu: a dropdown on a wide screen, a sheet on a phone. */
function FilterRowSaveViewMenu({
  saveView,
  labels,
  phone,
}: {
  saveView: FilterRowSaveView;
  labels: FilterRowLabels;
  phone: boolean;
}) {
  const [busy, setBusy] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const live = React.useRef(true);
  React.useEffect(() => {
    // Set again on setup: Strict Mode runs the cleanup once on mount.
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const hold = (done: void | Promise<unknown>) => {
    if (!(done instanceof Promise)) return;
    setBusy(true);
    void done
      .catch(() => {})
      .finally(() => {
        if (live.current) setBusy(false);
      });
  };
  const save = (audience: "everyone" | "personal") => {
    setOpen(false);
    hold(saveView.onSave(audience));
  };
  const entries: {
    id: string;
    label: string;
    icon: React.ReactNode;
    onSelect: () => void;
    group: 0 | 1;
  }[] = [
    ...(saveView.update
      ? [
          {
            id: "update",
            label: labels.update(saveView.update.name),
            icon: <RefreshCw aria-hidden />,
            onSelect: () => {
              setOpen(false);
              hold(saveView.update?.onUpdate());
            },
            group: 0 as const,
          },
        ]
      : []),
    ...(saveView.canSaveForEveryone === false
      ? []
      : [
          {
            id: "everyone",
            label: labels.saveForEveryone,
            icon: <UsersRound aria-hidden />,
            onSelect: () => save("everyone"),
            group: 0 as const,
          },
        ]),
    {
      id: "personal",
      label: labels.savePersonal,
      icon: <UserRound aria-hidden />,
      onSelect: () => save("personal"),
      group: 0,
    },
    ...(saveView.onSaveToSpace
      ? [
          {
            id: "save-to-space",
            label: labels.saveToSpace,
            icon: <Compass aria-hidden />,
            onSelect: () => {
              setOpen(false);
              saveView.onSaveToSpace?.();
            },
            group: 0 as const,
          },
        ]
      : []),
    ...(saveView.onCopyLink
      ? [
          {
            id: "copy-link",
            label: labels.copyLink,
            icon: <Link aria-hidden />,
            onSelect: () => {
              setOpen(false);
              saveView.onCopyLink?.();
            },
            group: 1 as const,
          },
        ]
      : []),
    ...(saveView.onReset
      ? [
          {
            id: "reset",
            label: labels.reset,
            icon: <Undo2 aria-hidden />,
            onSelect: () => {
              setOpen(false);
              saveView.onReset?.();
            },
            group: 1 as const,
          },
        ]
      : []),
  ];
  const trigger = (
    <Button
      // A ghost on the row's soft fill: open, it has an open tool's look (the selected fill, no
      // hover on top), and its fill reaches its edge as the chips' does.
      variant="ghost"
      size="sm"
      loading={busy}
      data-slot="filter-row-save-view"
      className={cn(
        ROW_ACTION,
        "bg-secondary bg-clip-border text-secondary-foreground",
        phone && "h-8",
      )}
    >
      {labels.saveView}
      <ChevronDown
        aria-hidden
        data-icon="inline-end"
        className="text-muted-foreground"
      />
    </Button>
  );
  if (phone)
    return (
      <ListToolbarPopover
        title={labels.saveView}
        trigger={trigger}
        open={open}
        onOpenChange={setOpen}
        data-slot="filter-row-save-view-content"
      >
        {entries.map((entry, index) => (
          <React.Fragment key={entry.id}>
            {index > 0 && entry.group !== entries[index - 1]!.group ? (
              <div aria-hidden className="-mx-2.5 my-1 h-px bg-border" />
            ) : null}
            <Button
              variant="ghost"
              data-slot="filter-row-save-view-item"
              data-action={entry.id}
              onClick={entry.onSelect}
              className={cn(panelRowClasses, "w-full justify-start gap-3")}
            >
              {entry.icon}
              {entry.label}
            </Button>
          </React.Fragment>
        ))}
      </ListToolbarPopover>
    );
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        align="start"
        data-slot="filter-row-save-view-content"
        // As wide as View options' pages beside it in the header.
        className="w-59.5"
      >
        {entries.map((entry, index) => (
          <React.Fragment key={entry.id}>
            {index > 0 && entry.group !== entries[index - 1]!.group ? (
              <DropdownMenuSeparator />
            ) : null}
            <DropdownMenuItem
              data-slot="filter-row-save-view-item"
              data-action={entry.id}
              onClick={entry.onSelect}
            >
              {entry.icon}
              {entry.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** What an AI filter run did, for the toast `useAiFilterApplied` shows. */
export interface AiFilterApplied {
  /** How many filters it added. */
  count: number;
  /**
   * The words it could not turn into a filter — listed, never guessed.
   * @default []
   */
  unmatched?: readonly string[];
  /** Remove exactly the filters that run added. */
  onUndo: () => void;
}

/** The words the AI filter toast shows. */
export interface AiFilterAppliedLabels {
  /** "2 filters added by AI". */
  added: (count: number) => string;
  /** The undo action. */
  undo: string;
  /** "Couldn't match “warehouse”". */
  unmatched: (terms: readonly string[]) => string;
  /**
   * A line under the toast's title — the app's AI disclaimer ("Generated by AI · can make
   * mistakes"). Shown after the unmatched words, if any.
   */
  note?: string;
}

const AI_APPLIED_LABELS: AiFilterAppliedLabels = {
  added: (count) =>
    `${count} ${count === 1 ? "filter" : "filters"} added by AI`,
  undo: "Undo",
  unmatched: (terms) =>
    `Couldn't match ${terms.map((term) => `“${term}”`).join(", ")}`,
};

/**
 * `useAiFilterApplied` — the one way a list says what its AI filter did: returns `onAiApplied`,
 * which shows a toast ("2 filters added by AI", the words it could not match) with Undo. The chips
 * keep their ✦; nothing is drawn under the filter row. `labels.note` adds the app's AI disclaimer
 * as the toast's last line. Call it once an `AddFilterMenu` AI run (or
 * the toolbar search's suggestion) has added its chips.
 *
 * @example
 * const onAiApplied = useAiFilterApplied();
 * onAiApplied({ count: 2, unmatched: ["warehouse"], onUndo: undoAi });
 */
export function useAiFilterApplied(
  labels?: Partial<AiFilterAppliedLabels>,
): (applied: AiFilterApplied) => void {
  const text = { ...AI_APPLIED_LABELS, ...labels };
  return (applied) => {
    const lines = [
      applied.unmatched && applied.unmatched.length > 0
        ? text.unmatched(applied.unmatched)
        : null,
      text.note ?? null,
    ].filter((line): line is string => line != null);
    toast.add({
      title: text.added(applied.count),
      description:
        lines.length === 0 ? undefined : (
          <span data-slot="ai-filter-toast-lines" className="flex flex-col">
            {lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        ),
      data: { actions: [{ label: text.undo, onClick: applied.onUndo }] },
    });
  };
}

/**
 * The calendar engine (`react-day-picker` + `date-fns`) is only needed for a date filter's custom
 * range, so it loads lazily: fetched when the date filter is hovered, focused or opened, rendered
 * when "Custom range" is chosen. A filter row never ships it in the page's first bundle.
 */
let calendarLoad:
  Promise<typeof import("@/components/ui/calendar")> | undefined;
function loadCalendar() {
  calendarLoad ??= import("@/components/ui/calendar").catch(
    (error: unknown) => {
      calendarLoad = undefined;
      throw error;
    },
  );
  return calendarLoad;
}
function prefetchCalendar() {
  void loadCalendar().catch(() => {});
}
const Calendar = loadPart(
  () => loadCalendar().then((module) => module.Calendar),
  {
    failed: ({ again, busy }) => (
      <ListError
        size="inline"
        things="the calendar"
        onRetry={again}
        retrying={busy}
        className="p-2"
      />
    ),
  },
);

/* ------------------------------------------------------------------------------------------------
 * Types
 * ----------------------------------------------------------------------------------------------*/

/**
 * A single applied filter, shown as a removable `FilterChip`.
 * Purely descriptive — the row renders it and reports removals; the host owns
 * the underlying filter state.
 */
export interface ListFilter {
  /** Stable identity for the chip (used as the React key and `data-filter-id`). */
  id: string;
  /**
   * The filter's name in sentence case (e.g. `"Status"`). Rendered as the muted leading text
   * of the chip.
   */
  label: React.ReactNode;
  /**
   * Optional human-readable value summary (e.g. `"In Progress"` or
   * `"2 selected"`). Rendered after `label`, separated by a colon. Omit for a
   * presence-only filter.
   */
  value?: React.ReactNode;
  /** Optional leading icon — a single `lucide-react` / `@vegastack/design/icons` element. */
  icon?: React.ReactNode;
  /** Invoked when the chip's remove (`×`) control is activated. */
  onRemove: () => void;
  /**
   * Edit the filter in place: the chip's label and value become a button that opens this
   * content in a popover (a facet list, a date range, a number range). The remove control
   * stays its own target.
   * @default undefined
   */
  editor?: React.ReactNode;
  /**
   * Whether the chip reads as an active selection (the `accent` selected fill).
   * An applied filter is a selection, so this defaults to `true`; set `false`
   * for a presence-only chip on the rest fill.
   * @default true
   */
  active?: boolean;
}

/* ------------------------------------------------------------------------------------------------
 * FilterChip — a removable filter pill (label + value + remove control)
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `FilterChip`. */
export interface FilterChipProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "onRemove" | "children"
> {
  /** The filter's name (muted leading text). */
  label: React.ReactNode;
  /** Optional value summary, rendered after `label` separated by a colon.
   * @default undefined
   */
  value?: React.ReactNode;
  /** Optional leading icon.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Invoked when the remove (`×`) control is activated. An `unset` chip has none.
   * @default undefined
   */
  onRemove?: () => void;
  /**
   * Accessible name for the remove control. Defaults to `Clear <label>` when `label` is a
   * string.
   * @default undefined
   */
  removeLabel?: string;
  /**
   * Whether the chip reads as an active selection. An active chip takes
   * `accent`; an inactive chip keeps the rest fill (`muted`).
   * @default true
   */
  active?: boolean;
  /**
   * Content opened from the chip's label and value, which become a button (`FilterChipTrigger`).
   * @default undefined
   */
  editor?: React.ReactNode;
  /**
   * Called when the editor opens or closes.
   * @default undefined
   */
  onEditorOpenChange?: (open: boolean) => void;
  /**
   * The editor's head, as + Filter's page for the field has it: the field's name, and is / is not
   * when `operators` are given. With it the editor stands on the panel's edge as on that page (a
   * `FilterValueList` and its sub-pages look the same in both).
   * @default undefined — the editor alone, padded
   */
  editorHead?: FilterPageHeadProps;
  /**
   * Made by an AI filter: a ✦ leads the chip until the filter is edited (the host clears it).
   * @default false
   */
  ai?: boolean;
  /**
   * A pinned facet with no value yet: a dashed `+ Label` offer instead of a value, with no ×.
   * Its `editor` opens from it.
   * @default false
   */
  unset?: boolean;
  /**
   * The words between the name and the value ("is", "is not", "before"): the chip reads
   * "Status is Ordered". Without it, "Status: Ordered".
   * @default undefined
   */
  operator?: React.ReactNode;
  /**
   * On a phone the editor opens in a bottom sheet: its title.
   * @default `editorHead`'s label, else `label` when it is words, else "Filter"
   */
  editorTitle?: string;
  /**
   * On a phone, the words of the sheet head's Clear, which clears the filter (`onRemove`) and
   * closes the sheet.
   * @default "Clear"
   */
  clearLabel?: string;
  /**
   * On a phone, the words the sheet head's ✓ is named by; it closes the sheet.
   * @default "Done"
   */
  doneLabel?: string;
}

/** The chip's "Label: value" text, shared by the plain chip and its editor trigger. */
/** Slides a phone's row so the chip holding `node` stands in its middle. */
function centreInRow(node: HTMLElement) {
  const chip = node.closest<HTMLElement>('[data-slot="filter-chip"]');
  const row = chip?.closest<HTMLElement>('[data-slot="filter-row-scroll"]');
  if (!chip || !row || row.scrollWidth <= row.clientWidth) return;
  const box = chip.getBoundingClientRect();
  const frame = row.getBoundingClientRect();
  row.scrollBy({
    left: box.left + box.width / 2 - (frame.left + frame.width / 2),
    behavior: "instant",
  });
}

function FilterChipText({
  label,
  value,
  operator,
}: {
  label: React.ReactNode;
  value?: React.ReactNode;
  operator?: React.ReactNode;
}) {
  if (value == null)
    return <span className="shrink-0 text-muted-foreground">{label}</span>;
  // "Status is Ordered" (or "Status: Open"): one run of text with one normal space before the value,
  // the name and operator muted at 400, the value in ink at 500; a long one ends in "…".
  return (
    <span className="min-w-0 truncate">
      <span className="font-normal text-muted-foreground">
        {label}
        {operator != null ? <> {operator}</> : ":"}
      </span>{" "}
      <span className="font-medium text-foreground">{value}</span>
    </span>
  );
}

/**
 * `FilterChip` — a single removable filter pill: a `label`, an optional `value`
 * after a colon, and a trailing `×` control that fires `onRemove`. The Chip
 * primitive in the filter row's one chip shape — 28px, a pill (`rounded-capsule`), 12px type — the
 * same shape as a `ListFacet`. An applied filter is a selection, so it carries the
 * tinted fill by default; pass `active={false}` for a plain presence chip.
 * Purely presentational; `FilterRow` renders one per applied filter.
 *
 * @example
 * <FilterChip label="Status" value="Active" onRemove={clearStatus} />
 */
export function FilterChip({
  className,
  label,
  value,
  icon,
  onRemove,
  removeLabel,
  active = true,
  editor,
  onEditorOpenChange,
  editorHead,
  ai = false,
  unset = false,
  operator,
  editorTitle,
  clearLabel = "Clear",
  doneLabel = "Done",
  ...props
}: FilterChipProps) {
  const computedRemoveLabel =
    removeLabel ??
    (typeof label === "string" ? `Clear ${label}` : "Clear filter");
  // In a filter row a chip stands on the row's quiet fill and carries its ×.
  const inRow = React.useContext(InFilterRowContext);
  // While a `FilterValueList`'s sub-page is up it heads the menu in the head's place.
  const [subOpen, setSubOpen] = React.useState(false);
  // At phone width (the toolbar's phone form, else the window's) the editor opens in the toolbar's
  // bottom sheet, as Filter and Save view do; wider, a popover beside the chip.
  const toolbar = useListToolbar();
  const phoneWindow = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  const phone = toolbar?.phone ?? phoneWindow;
  const [sheetOpen, setSheetOpen] = React.useState(false);
  // The sheet's Clear takes the chip away once the sheet has closed and handed the keys back: a
  // modal sheet keeps the page inert until then, so the row could not move the focus on.
  const removeOnClose = React.useRef(false);
  // One open state for both forms, so a turn of the screen (phone → wide → phone) keeps the editor
  // as it was and never reopens it by itself. A Clear still closing when the sheet goes (the
  // screen turned mid-close) takes the chip away then, never at a later close.
  React.useEffect(() => {
    if (phone || !removeOnClose.current) return;
    removeOnClose.current = false;
    onRemove?.();
  }, [phone, onRemove]);
  const menu =
    editor == null ? null : editorHead != null ? (
      <FilterSubPageContext.Provider value={setSubOpen}>
        {subOpen ? null : <FilterPageHead {...editorHead} />}
        {editor}
      </FilterSubPageContext.Provider>
    ) : phone ? (
      // The sheet's body sets the rows' edge.
      editor
    ) : (
      <div className="px-2 py-1.25">{editor}</div>
    );
  // 24px tall inside the 28px chip (WCAG 2.5.8), its margins cancelling its padding so the chip
  // keeps its height.
  const triggerClass =
    "-my-1 -ms-1 inline-flex min-h-6 min-w-0 items-center rounded-capsule px-1 py-1 text-start state-layer";
  const text = (
    <FilterChipText label={label} value={value} operator={operator} />
  );
  const sheetTitle =
    editorTitle ??
    editorHead?.label ??
    (typeof label === "string" ? label : "Filter");

  return (
    <Chip
      data-slot="filter-chip"
      data-source={ai ? "ai" : undefined}
      data-state={unset ? "unset" : undefined}
      size="sm"
      active={unset || inRow ? false : active}
      onRemove={unset ? undefined : onRemove}
      removeLabel={computedRemoveLabel}
      // The filter row's one chip shape: the row's height, a pill (`rounded-capsule`), quiet type — set or unset.
      // An unset pinned facet is the same box, dashed and clear: an offer, not a value.
      className={cn(
        // Never wider than its row: a long value ends in "…" inside the chip and the × always
        // shows, on a phone's sliding row too.
        "max-w-[min(var(--container-xs),100%)] rounded-capsule [&_[data-slot=chip-remove]]:rounded-capsule",
        // On the row a set chip is the soft fill alone, no outline; open, the selected layer over
        // it, as an open Button's (`aria-expanded:layer-selected`).
        inRow &&
          !unset &&
          "border-transparent has-aria-expanded:layer-selected",
        unset &&
          "border border-dashed border-border bg-transparent text-muted-foreground hover:border-transparent state-layer has-aria-expanded:border-transparent has-aria-expanded:bg-state-selected",
        className,
      )}
      {...props}
    >
      {ai ? (
        <Sparkles
          aria-label="Added by AI"
          data-slot="filter-chip-ai"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      ) : null}
      {unset ? (
        <Plus aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      ) : null}
      {/* The icon + label stay muted in BOTH states so the label/value hierarchy
          (muted key, emphasized value) survives activation — the active state is
          carried by the chip's own fill, not by flattening the text tiers. */}
      {icon != null ? (
        <span className="shrink-0 text-muted-foreground">{icon}</span>
      ) : null}
      {menu != null && phone ? (
        <ListToolbarPopover
          title={sheetTitle}
          open={sheetOpen}
          onOpenChange={(open) => {
            setSheetOpen(open);
            onEditorOpenChange?.(open);
          }}
          onOpenChangeComplete={(open) => {
            if (open || !removeOnClose.current) return;
            removeOnClose.current = false;
            onRemove?.();
          }}
          data-slot="filter-chip-sheet"
          trigger={
            // The popover trigger's box, as a Button: words in a line, no box of its own.
            <Button
              variant="inline"
              size="xs"
              data-slot="filter-chip-trigger"
              className={cn(triggerClass, "shrink justify-start font-normal")}
              // Opened, the chip comes to the middle of a sliding row, clear of its soft edges.
              onClick={(event) => centreInRow(event.currentTarget)}
            >
              {text}
            </Button>
          }
        >
          {/* The sheet rule's head: × · the field · Clear and the green ✓ at the end. Clear takes
              the filter away, and the sheet with it; ✓ closes, the keys back on the chip. */}
          <ListToolbarSheetAction>
            {onRemove != null && !unset ? (
              <Button
                variant="ghost"
                data-slot="filter-chip-sheet-clear"
                className="font-medium"
                onClick={() => {
                  removeOnClose.current = true;
                  setSheetOpen(false);
                  onEditorOpenChange?.(false);
                }}
              >
                {clearLabel}
              </Button>
            ) : null}
            <ListToolbarSheetDone>{doneLabel}</ListToolbarSheetDone>
          </ListToolbarSheetAction>
          {menu}
        </ListToolbarPopover>
      ) : menu != null ? (
        <Popover
          open={sheetOpen}
          onOpenChange={(open) => {
            setSheetOpen(open);
            onEditorOpenChange?.(open);
          }}
        >
          <PopoverTrigger
            data-slot="filter-chip-trigger"
            className={triggerClass}
          >
            {text}
          </PopoverTrigger>
          <PopoverContent
            align="start"
            size="fit"
            className={cn("gap-0 p-1.25", editor != null && "min-w-56")}
          >
            {menu}
          </PopoverContent>
        </Popover>
      ) : (
        text
      )}
    </Chip>
  );
}

/** Props accepted by `FilterToggleChip`. */
export interface FilterToggleChipProps extends Omit<
  React.ComponentPropsWithRef<"button">,
  "children" | "onChange" | "value" | "defaultValue"
> {
  /** What it includes while on ("Include deactivated"). */
  label: string;
  /** On: the filter applies. */
  pressed: boolean;
  /** Called with the new state when it is pressed. */
  onPressedChange: (pressed: boolean) => void;
}

/**
 * `FilterToggleChip` — a filter that is on or off ("Include deactivated", "Compare"), in a
 * `FilterRow`'s `facets`: off, a dashed offer like an unset facet; on, the row's set chip with a ✓.
 * One press turns it; it counts as set for the row and the toolbar's Filter dot while on.
 *
 * @example
 * <FilterToggleChip label="Include deactivated" pressed={deactivated} onPressedChange={setDeactivated} />
 */
export function FilterToggleChip({
  label,
  pressed,
  onPressedChange,
  className,
  ...props
}: FilterToggleChipProps) {
  const row = React.useContext(FilterFacetContext);
  const id = React.useId();
  React.useEffect(() => {
    row?.report(id, label, pressed);
  }, [row, id, label, pressed]);
  React.useEffect(() => () => row?.report(id, label, null), [row, id, label]);
  return (
    <Toggle
      size="sm"
      pressed={pressed}
      onPressedChange={(next) => onPressedChange(next)}
      data-slot="filter-toggle-chip"
      className={cn(
        // The row's chip: its height, a pill, 12px medium type; on, the row's soft fill and a ✓.
        "max-w-xs shrink-0 rounded-capsule border aria-pressed:border-transparent aria-pressed:bg-muted",
        !pressed &&
          "border-dashed border-border text-muted-foreground hover:border-transparent",
        className,
      )}
      {...props}
    >
      {pressed ? <Check aria-hidden /> : null}
      <span className="min-w-0 truncate">{label}</span>
    </Toggle>
  );
}

/**
 * A filter's own Clear option, at the foot of its dropdown — the menus' 28px row, muted, under a
 * divider when options sit above it. Filter chips carry no ×; this is how one filter is cleared.
 */
function FilterClearOption({
  onSelect,
  divided = true,
  className,
  children,
}: {
  onSelect: () => void;
  divided?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col",
        // The divider runs from edge to edge of the panel, the row keeps its inset.
        divided && "-mx-1.25 mt-1 border-t border-border px-1.25 pt-1",
        className,
      )}
    >
      <Button
        variant="ghost"
        data-slot="filter-clear-option"
        onClick={onSelect}
        className={cn(
          panelRowClasses,
          "w-full justify-start text-muted-foreground",
        )}
      >
        <span className="min-w-0 truncate">{children}</span>
      </Button>
    </div>
  );
}

/**
 * What the row shares with the facets inside it: each facet reports whether it holds a value, so
 * the row can count applied filters for Clear and the Filter tool without the host doing it. A
 * facet can render more than once, so reports are per instance and the count is per label.
 */
interface FilterFacetContextValue {
  report: (id: string, label: string, active: boolean | null) => void;
}

const FilterFacetContext = React.createContext<FilterFacetContextValue | null>(
  null,
);

/** What a filter row shares with the facets inside it (see `FilterFacetReporter`). */
export interface FilterFacetReport {
  /** A facet reports its label and whether it holds a value (`null` when it unmounts). */
  report: (id: string, label: string, active: boolean | null) => void;
}

/**
 * `FilterFacetReporter` — the channel through which `ListFacet`, `PeopleFacet` and
 * `DateRangeFilter` tell the row they sit in whether they are set, so the row can count applied
 * filters for Clear and the Filter tool without the host doing it. `FilterRow`
 * provides it; a host never needs to.
 *
 * @example
 * <FilterFacetReporter value={{ report }}>{facets}</FilterFacetReporter>
 */
export function FilterFacetReporter({
  value,
  children,
}: {
  value: FilterFacetReport;
  children: React.ReactNode;
}) {
  return (
    <FilterFacetContext.Provider value={value}>
      {children}
    </FilterFacetContext.Provider>
  );
}

/** Which pinned facets the last AI filter run set, and how the row hears a member change one. */
interface FilterRowAiValue {
  facets: readonly string[];
  onFacetEdit?: (label: string) => void;
}
const FilterRowAiContext = React.createContext<FilterRowAiValue | null>(null);

/**
 * A facet's AI state: `ai` from its own prop or from the row's `aiFacets` (by label), and the
 * change handler wrapped so a member's change tells the row (`onFacetEdit`) — the ✦ then goes.
 */
function useFacetAi<A extends unknown[]>(
  label: string,
  aiProp: boolean,
  onValueChange: ((...args: A) => void) | undefined,
) {
  const row = React.useContext(FilterRowAiContext);
  const ai = aiProp || (row?.facets.includes(label) ?? false);
  // Read at call time: an async change (a created option) must see the row as it is then.
  const latest = React.useRef({ ai, row, onValueChange });
  React.useEffect(() => {
    latest.current = { ai, row, onValueChange };
  });
  const change = (...args: A) => {
    const now = latest.current;
    if (now.ai) now.row?.onFacetEdit?.(label);
    now.onValueChange?.(...args);
  };
  return { ai, change };
}

/**
 * The ✦ an AI filter leaves on a facet it set — the same mark as an AI `FilterChip`. `inline` sits
 * in the trigger's own row; otherwise it overlays the trigger's start (`ListFacet`, whose trigger
 * text is a string).
 */
function FacetAiMark({ inline = false }: { inline?: boolean }) {
  return (
    <Sparkles
      aria-label="Added by AI"
      data-slot="filter-facet-ai"
      className={cn(
        "size-3 shrink-0 text-muted-foreground",
        !inline &&
          "pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2",
      )}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListFacet
 * ----------------------------------------------------------------------------------------------*/

/** `ListFacet`'s own props, on top of the `Select search` props it passes through. */
export interface ListFacetOwnProps<Item> {
  /**
   * The facet's name, in sentence case ("Status", "Due date"). An unset facet reads just this;
   * a set one reads "{label}: {value}".
   */
  label: string;
  /**
   * Set by an AI filter: a ✦ leads the facet until the member changes it (the host clears it),
   * as on an added `FilterChip`.
   * @default false
   */
  ai?: boolean;
  /**
   * Renders one option. Not used with the person contract (`itemToSecondaryLabel` /
   * `itemToAvatar`), which draws avatar, name and email once; passing both warns in development.
   * @default itemToStringLabel
   */
  renderItem?: (item: Item) => React.ReactNode;
  /**
   * List the selected options first, under "Selected", above the rest under "More".
   * @default false
   */
  pinSelected?: boolean;
  /**
   * The heading of the pinned group.
   * @default "Selected"
   */
  selectedGroupLabel?: string;
  /**
   * The heading of the group under the pinned one.
   * @default "More"
   */
  moreGroupLabel?: string;
  /**
   * Show the search box in the panel. Unset, it shows only when the list is worth searching: more
   * than 7 options, or a `remote` (server-searched) list. Pass `true` or `false` to override.
   * @default undefined
   */
  searchable?: boolean;
  /**
   * What an unset facet means, for a facet that always has a value ("All spaces", "Everyone").
   * The chip then reads its name muted and its value after it, with no colon: "Space All spaces",
   * "Space Marketing" — solid, not dashed, because it is a value, not an offer.
   * @default undefined
   */
  emptyValue?: string;
}

/** Options at or below this count show no search box on a `ListFacet` (unless `searchable` says otherwise). */
const FACET_SEARCH_THRESHOLD = 7;

/** Props accepted by `ListFacet`: `Select search`'s, minus the trigger face it owns. */
export type ListFacetProps<
  Item,
  Multiple extends boolean | undefined = false,
> = Omit<
  Omit<SelectSearchProps<Item, Multiple>, "search">,
  | "renderItem"
  | "renderValue"
  | "renderTriggerValue"
  | "renderTriggerContent"
  | "placeholder"
  | "variant"
  | "size"
  | "aria-label"
  | "groupBy"
  | "groupOrder"
  | "clearable"
  | "clearOption"
> &
  ListFacetOwnProps<Item>;

/**
 * `ListFacet` — one filter on `Select search`, as a pill chip (`rounded-capsule`) at the row's height. Unset,
 * it is quiet and reads its label ("Status ▾"). Set, the same chip is tinted: "Status: Open", then
 * "Status: 2" from two values (the values on hover and ticked in the popover), still with its ▾ —
 * no ×: the dropdown clears it (untick the values, or its "Clear Status" option under the list).
 * Single or `multiple`, local or server-searched (`remote` + `useAsyncSearch`; the tick matches by
 * `itemToKey`), optionally pinned. For people, pass `itemToSecondaryLabel={(p) => p.email}`: each option reads the
 * name plus a smaller muted email, and search matches both; add `itemToAvatar` to lead each option
 * with the person's `PersonAvatar`. Put it in a
 * `FilterRow`'s `facets` slot.
 *
 * @example
 * <ListFacet
 *   label="Status"
 *   multiple
 *   items={statuses}
 *   value={status}
 *   onValueChange={setStatus}
 *   itemToKey={(s) => s.id}
 *   itemToStringLabel={(s) => s.name}
 *   searchLabel="Search statuses"
 * />
 */
export function ListFacet<Item, Multiple extends boolean | undefined = false>({
  label,
  ai: aiProp = false,
  renderItem,
  pinSelected = false,
  selectedGroupLabel = "Selected",
  moreGroupLabel = "More",
  countLabel,
  clearLabel = `Clear ${label}`,
  searchable,
  searchPlaceholder = `Search ${label.toLowerCase()}`,
  searchLabel = `Search ${label.toLowerCase()}`,
  emptyMessage = "No matches",
  emptyValue,
  ref,
  ...select
}: ListFacetProps<Item, Multiple>) {
  const { itemToStringLabel, itemToKey, onOpenChange } = select;
  const { ai, change: onValueChange } = useFacetAi(
    label,
    aiProp,
    select.onValueChange,
  );
  const current = select.value as Item | Item[] | null | undefined;
  const selectedKeys = new Set(
    (Array.isArray(current) ? current : current ? [current] : []).map(
      itemToKey,
    ),
  );
  const hasValue = selectedKeys.size > 0;

  const row = React.useContext(FilterFacetContext);
  const id = React.useId();
  React.useEffect(() => {
    row?.report(id, label, hasValue);
  }, [row, id, label, hasValue]);
  React.useEffect(() => () => row?.report(id, label, null), [row, id, label]);

  // The pinned split is taken when the list opens, so toggling a row does not move it between
  // "Selected" and "More" under the pointer; the next open re-pins.
  const [pinnedKeys, setPinnedKeys] = React.useState(selectedKeys);
  const pinned = (item: Item) => pinnedKeys.has(itemToKey(item));
  // One value reads "Status: Open"; several read "Status: 2", with the values on hover (the
  // chip's `title`) and ticked in the popover.
  const text = (list: Item[]) =>
    list.length === 0
      ? label
      : list.length > 1
        ? `${label}: ${countLabel ? countLabel(list.length) : list.length}`
        : `${label}: ${itemToStringLabel(list[0]!)}`;
  const selectedList = Array.isArray(current)
    ? current
    : current
      ? [current]
      : [];
  // With an `emptyValue` the chip always shows a value: "Space All spaces", "Space Marketing".
  const valueOf = (list: Item[]) =>
    list.length === 0
      ? (emptyValue ?? "")
      : list.length > 1
        ? countLabel
          ? countLabel(list.length)
          : String(list.length)
        : itemToStringLabel(list[0]!);
  const named = emptyValue !== undefined;
  const searches =
    searchable ??
    (Boolean(select.remote) ||
      Boolean(select.loadMore) ||
      select.items.length + (select.leadingItems?.length ?? 0) >
        FACET_SEARCH_THRESHOLD);

  return (
    <span
      data-slot="list-facet"
      data-state={hasValue ? "set" : "unset"}
      data-source={ai ? "ai" : undefined}
      title={
        selectedList.length > 1
          ? selectedList.map(itemToStringLabel).join(", ")
          : undefined
      }
      className="inline-flex min-w-0 shrink-0 items-center gap-0.5"
    >
      <span className="relative inline-flex min-w-0">
        <Select<Item, Multiple>
          search
          {...select}
          onValueChange={onValueChange}
          ref={ref}
          clearOption
          clearLabel={clearLabel}
          onOpenChange={(open) => {
            if (open) setPinnedKeys(selectedKeys);
            onOpenChange?.(open);
          }}
          items={
            pinSelected
              ? [
                  ...select.items.filter(pinned),
                  ...select.items.filter((i) => !pinned(i)),
                ]
              : select.items
          }
          variant="ghost"
          // The compact select tier; the chip's height is the row's (below).
          size="sm"
          countLabel={countLabel}
          placeholder={label}
          searchable={searches}
          searchPlaceholder={searchPlaceholder}
          searchLabel={searchLabel}
          emptyMessage={emptyMessage}
          renderItem={renderItem}
          renderTriggerValue={
            named ? (list) => `${label} ${valueOf(list)}` : text
          }
          renderTriggerContent={
            named
              ? (list) => (
                  <>
                    <span className="text-muted-foreground">{label}</span>{" "}
                    <span className="text-foreground">{valueOf(list)}</span>
                  </>
                )
              : undefined
          }
          groupBy={
            pinSelected
              ? (item: Item) =>
                  pinned(item) ? selectedGroupLabel : moreGroupLabel
              : undefined
          }
          // A leading item outside the selection must not put "More" above "Selected".
          groupOrder={pinSelected ? [selectedGroupLabel] : undefined}
          // The select's own chevron gives way to the facet's ▾: beside the trigger, or inside it
          // when a short list opens as a plain Select (`className`).
          containerClassName="w-fit [&>svg]:hidden"
          // ONE chip shape for unset and set (a pill, the row's height, the same border box
          // and the same 28px trailing reserve); a set chip is tinted, never reshaped.
          className={cn(
            facetChipClass(hasValue || named),
            "[&>svg]:hidden",
            named && !hasValue && "bg-transparent dark:bg-transparent",
            ai && "ps-6.5",
          )}
          // A short list is as wide as its words; one that is searched keeps a width, so it stays
          // still while it is filtered.
          contentClassName={searches ? "min-w-56" : "w-max min-w-40 max-w-80"}
          // A short list opens below its chip, as a searched one does: the chip says what is set.
          alignItemWithTrigger={false}
          data-slot="list-facet-select"
        />
        {ai ? <FacetAiMark /> : null}
        <FacetChevron />
      </span>
    </span>
  );
}

/** A facet's ▾, set or unset: a 12px glyph in a 16px box 8px from the end (the slot `pe-6.5` reserves). */
function FacetChevron() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute end-2 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-muted-foreground"
    >
      <ChevronDown className="size-3" />
    </span>
  );
}

/* ------------------------------------------------------------------------------------------------
 * PeopleFacet
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `PeopleFacet`. */
export interface PeopleFacetProps<
  Multiple extends boolean | undefined = false,
> extends PeoplePickerListProps {
  /** The facet's name, in sentence case ("Assignee", "Recorded by"). */
  label: string;
  /** Filter by several people. @default false */
  multiple?: Multiple;
  /** The chosen person — or people, with `multiple` (controlled). */
  value: PeoplePickerValue<Multiple>;
  /** Called with the new choice (`null`, or `[]` with `multiple`, when cleared). */
  onValueChange: (value: PeoplePickerValue<Multiple>) => void;
  /** Called when the popover opens or closes — start a remote search on the first open. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The text of the Clear option at the foot of the list, shown while set. @default `Clear ${label}` */
  clearLabel?: string;
  /** The chip's count for several people. @default (n) => String(n) */
  countLabel?: (n: number) => string;
  /** Disable the facet. @default false */
  disabled?: boolean;
  /**
   * Set by an AI filter: a ✦ leads the facet until the member changes it (the host clears it),
   * as on an added `FilterChip`.
   * @default false
   */
  ai?: boolean;
}

/**
 * `PeopleFacet` — a people filter in a `FilterRow`: the facet chip ("Assignee",
 * "Assignee: Asha Rao", "Assignee: 2") over the one people picker (`PeoplePickerContent`), so a
 * filter lists people exactly as every other picker does — avatar, name, email, "(you)", only
 * active people, skeleton rows while loading. `leadingOptions` adds rows such as "Unassigned".
 * No ×: while set, the picker's footer ends with "Clear Assignee".
 *
 * @example
 * <PeopleFacet label="Assignee" multiple value={assignees} onValueChange={setAssignees} search={searchMembers} />
 */
export function PeopleFacet<Multiple extends boolean | undefined = false>({
  label,
  multiple,
  value,
  onValueChange: onValueChangeProp,
  onOpenChange,
  clearLabel = `Clear ${label}`,
  countLabel,
  disabled = false,
  ai: aiProp = false,
  searchPlaceholder = `Search ${label.toLowerCase()}`,
  ...list
}: PeopleFacetProps<Multiple>) {
  const { ai, change: onValueChange } = useFacetAi(
    label,
    aiProp,
    onValueChangeProp,
  );
  const chosen: PeoplePickerOption[] = Array.isArray(value)
    ? value
    : value
      ? [value as PeoplePickerOption]
      : [];
  const hasValue = chosen.length > 0;
  const [open, setOpen] = React.useState(false);
  const [pinned, setPinned] = React.useState<PeoplePickerOption[]>([]);

  const row = React.useContext(FilterFacetContext);
  const id = React.useId();
  React.useEffect(() => {
    row?.report(id, label, hasValue);
  }, [row, id, label, hasValue]);
  React.useEffect(() => () => row?.report(id, label, null), [row, id, label]);

  const text =
    chosen.length === 0
      ? label
      : chosen.length > 1
        ? `${label}: ${countLabel ? countLabel(chosen.length) : chosen.length}`
        : `${label}: ${chosen[0]!.name}`;
  const pick = (option: PeoplePickerOption) => {
    if (multiple) {
      const has = chosen.some((o) => o.id === option.id);
      onValueChange(
        (has
          ? chosen.filter((o) => o.id !== option.id)
          : [...chosen, option]) as PeoplePickerValue<Multiple>,
      );
      return;
    }
    setOpen(false);
    onOpenChange?.(false);
    const same = chosen[0]?.id === option.id;
    onValueChange((same ? null : option) as PeoplePickerValue<Multiple>);
  };
  const clear = () => {
    setOpen(false);
    onOpenChange?.(false);
    onValueChange((multiple ? [] : null) as PeoplePickerValue<Multiple>);
  };

  return (
    <span
      data-slot="list-facet"
      data-state={hasValue ? "set" : "unset"}
      data-source={ai ? "ai" : undefined}
      title={
        chosen.length > 1 ? chosen.map((o) => o.name).join(", ") : undefined
      }
      className="inline-flex min-w-0 shrink-0 items-center gap-0.5"
    >
      <span className="relative inline-flex min-w-0">
        <Popover
          open={open}
          onOpenChange={(next) => {
            if (next) setPinned(chosen);
            setOpen(next);
            onOpenChange?.(next);
          }}
        >
          <PopoverTrigger
            disabled={disabled}
            render={
              <Button
                variant="outline"
                size="sm"
                data-slot="list-facet-select-trigger"
                data-placeholder={hasValue ? undefined : ""}
                className={facetChipClass(hasValue, ai)}
              />
            }
          >
            {ai ? <FacetAiMark inline /> : null}
            <span className="min-w-0 truncate">{text}</span>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 gap-0 p-0">
            <PeoplePickerContent
              {...list}
              searchPlaceholder={searchPlaceholder}
              pinned={multiple ? pinned : []}
              selected={chosen.map((o) => o.id)}
              onSelect={pick}
              actions={[
                ...(list.actions ?? []),
                ...(hasValue && !disabled
                  ? [{ label: clearLabel, onSelect: clear }]
                  : []),
              ]}
            />
          </PopoverContent>
        </Popover>
        <FacetChevron />
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------------------------------------
 * DateRangeFilter
 * ----------------------------------------------------------------------------------------------*/

/** The built-in presets of a {@link DateRangeFilter}, plus `"custom"` (the calendar). */
export type DateRangeFilterPreset =
  | "overdue"
  | "today"
  | "yesterday"
  | "tomorrow"
  | "thisWeek"
  | "lastWeek"
  | "nextWeek"
  | "last7"
  | "next7"
  | "last30"
  | "thisMonth"
  | "lastMonth"
  | "none"
  | "custom";

/**
 * A {@link DateRangeFilter} value: whole days, `from` and `to` inclusive. A bound is `null` when
 * the range is open on that side ("Overdue" has no first day); both are `null` for `"none"`
 * (items with no date).
 */
export interface DateRangeFilterValue {
  /** The first day (local midnight), or `null` for no lower bound. */
  from: Date | null;
  /** The last day, inclusive (local midnight), or `null` for no upper bound. */
  to: Date | null;
  /**
   * The preset it came from; the chip reads the preset's name ("Last 7 days") while it is set,
   * and the dates ("Sep 1–25") for `"custom"` or when omitted.
   * @default undefined
   */
  preset?: DateRangeFilterPreset;
  /**
   * A name the chip reads instead of a custom range's dates — a relative range the host keeps
   * as one token ("Last 2 days", "Next 3 weeks", "Overdue this week"). Ignored for a preset.
   * @default undefined
   */
  label?: string;
}

/** Props accepted by `DateRangeFilter`. */
export interface DateRangeFilterProps {
  /** The filter's name, in sentence case ("Due date", "Created"). */
  label: string;
  /** The applied range, or `null` when unset (controlled). */
  value: DateRangeFilterValue | null;
  /** Called with the new range, or `null` when cleared. */
  onValueChange: (value: DateRangeFilterValue | null) => void;
  /**
   * Which presets to offer, in order. `"custom"` opens the calendar; `"none"` is "No date".
   * A due date usually takes `["overdue", "today", "thisWeek", "next7", "thisMonth", "none", "custom"]`.
   * @default ["today", "yesterday", "last7", "last30", "thisMonth", "lastMonth", "custom"]
   */
  presets?: DateRangeFilterPreset[];
  /**
   * Relabel presets — for another language.
   * @default English ("Overdue", "Today", "This week", "Next 7 days", …, "No date", "Custom range")
   */
  presetLabels?: Partial<Record<DateRangeFilterPreset, string>>;
  /**
   * "Today", for the presets, the custom calendar highlight and the label's year rule.
   * @default new Date()
   */
  now?: Date;
  /**
   * The first day of a week for "This week", "Last week" and "Next week" (0 Sunday … 6 Saturday).
   * @default 1
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * The zone the range label's days are written in (the date-time helpers' `timeZone`).
   * @default the runtime's zone
   */
  timeZone?: string;
  /**
   * The locale of the range label.
   * @default "en-US"
   */
  locale?: string;
  /**
   * The text of the Clear option at the foot of the presets, shown while set.
   * @default `Clear ${label}`
   */
  clearLabel?: string;
  /**
   * The custom range's Apply button.
   * @default "Apply"
   */
  applyLabel?: string;
  /**
   * The custom range's back button.
   * @default "Back"
   */
  backLabel?: string;
  /**
   * Leads a range with only a first day ("From Nov 3").
   * @default "From"
   */
  fromLabel?: string;
  /**
   * Leads a range with only a last day ("Until Oct 29").
   * @default "Until"
   */
  untilLabel?: string;
  /**
   * Disable the filter.
   * @default false
   */
  disabled?: boolean;
  /**
   * Set by an AI filter: a ✦ leads the facet until the member changes it (the host clears it),
   * as on an added `FilterChip`.
   * @default false
   */
  ai?: boolean;
}

const DATE_RANGE_PRESET_LABELS: Record<DateRangeFilterPreset, string> = {
  overdue: "Overdue",
  today: "Today",
  yesterday: "Yesterday",
  tomorrow: "Tomorrow",
  thisWeek: "This week",
  lastWeek: "Last week",
  nextWeek: "Next week",
  last7: "Last 7 days",
  next7: "Next 7 days",
  last30: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
  none: "No date",
  custom: "Custom range",
};

const DEFAULT_DATE_RANGE_PRESETS: DateRangeFilterPreset[] = [
  "today",
  "yesterday",
  "last7",
  "last30",
  "thisMonth",
  "lastMonth",
  "custom",
];

/**
 * The `{ from, to }` a preset covers on the day `now` falls on — whole local days, inclusive.
 * "Overdue" is every day before today (`from: null`); "No date" is `{ from: null, to: null }`.
 *
 * @example
 * dateRangeForPreset("last7") // the last 7 days, today included
 * dateRangeForPreset("thisWeek", now, 0) // Sunday to Saturday
 */
export function dateRangeForPreset(
  preset: Exclude<DateRangeFilterPreset, "custom">,
  now: Date = new Date(),
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 1,
): DateRangeFilterValue {
  const day = (offset: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const y = now.getFullYear();
  const m = now.getMonth();
  const weekStart = -((now.getDay() - weekStartsOn + 7) % 7);
  switch (preset) {
    case "overdue":
      return { from: null, to: day(-1), preset };
    case "today":
      return { from: day(0), to: day(0), preset };
    case "yesterday":
      return { from: day(-1), to: day(-1), preset };
    case "tomorrow":
      return { from: day(1), to: day(1), preset };
    case "thisWeek":
      return { from: day(weekStart), to: day(weekStart + 6), preset };
    case "lastWeek":
      return { from: day(weekStart - 7), to: day(weekStart - 1), preset };
    case "nextWeek":
      return { from: day(weekStart + 7), to: day(weekStart + 13), preset };
    case "last7":
      return { from: day(-6), to: day(0), preset };
    case "next7":
      return { from: day(0), to: day(6), preset };
    case "last30":
      return { from: day(-29), to: day(0), preset };
    case "thisMonth":
      return { from: new Date(y, m, 1), to: new Date(y, m + 1, 0), preset };
    case "lastMonth":
      return { from: new Date(y, m - 1, 1), to: new Date(y, m, 0), preset };
    case "none":
      return { from: null, to: null, preset };
  }
}

/** One option row of a date filter: the menus' row, 44px on touch, a tick at the end when chosen. */
function DateRangeOption({
  selected,
  onSelect,
  children,
  trailing,
  "data-slot": dataSlot = "date-range-filter-preset",
}: {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  trailing?: React.ReactNode;
  "data-slot"?: string;
}) {
  return (
    <Button
      variant="ghost"
      aria-pressed={trailing == null ? selected : undefined}
      data-slot={dataSlot}
      onClick={onSelect}
      className={cn(panelRowClasses, "w-full justify-between gap-1.5")}
    >
      <span className="min-w-0 truncate">{children}</span>
      {trailing ??
        (selected ? <Check aria-hidden className="size-4 shrink-0" /> : null)}
    </Button>
  );
}

/**
 * `DateRangeFilter` — THE date filter: every date facet in a `FilterRow` is one, in the same
 * pill chip as `ListFacet`. Unset it reads its label ("Due ▾"); set it is tinted and reads
 * the preset ("Due: This week") or the dates ("Due: Sep 1–25"), keeping its ▾ (no ×: while set,
 * the presets end with "Clear Due"). Its popover lists the page's presets as the menus' 28px rows — Overdue, Today, This week,
 * Next 7 days, This month, No date, Last 30 days… — and "Custom range", which drills into a
 * calendar (two months; one on a phone) in the same popover. Presets are computed from `now`, so
 * "This week" is always this week.
 *
 * @example
 * <DateRangeFilter
 *   label="Due"
 *   presets={["overdue", "today", "thisWeek", "next7", "thisMonth", "none", "custom"]}
 *   value={due}
 *   onValueChange={setDue}
 * />
 */
export function DateRangeFilter({
  label,
  value,
  onValueChange: onValueChangeProp,
  presets = DEFAULT_DATE_RANGE_PRESETS,
  presetLabels,
  now,
  weekStartsOn = 1,
  timeZone,
  locale,
  clearLabel = `Clear ${label}`,
  applyLabel = "Apply",
  backLabel = "Back",
  fromLabel = "From",
  untilLabel = "Until",
  disabled = false,
  ai: aiProp = false,
}: DateRangeFilterProps) {
  const { ai, change: onValueChange } = useFacetAi(
    label,
    aiProp,
    onValueChangeProp,
  );
  const labels = { ...DATE_RANGE_PRESET_LABELS, ...presetLabels };
  const hasValue = value != null;
  const row = React.useContext(FilterFacetContext);
  const phone = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  const id = React.useId();
  React.useEffect(() => {
    row?.report(id, label, hasValue);
  }, [row, id, label, hasValue]);
  React.useEffect(() => () => row?.report(id, label, null), [row, id, label]);

  const [open, setOpen] = React.useState(false);
  const [custom, setCustom] = React.useState(false);
  const [draft, setDraft] = React.useState<
    { from: Date | undefined; to?: Date } | undefined
  >(undefined);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const isCustom =
    value != null && (!value.preset || value.preset === "custom");
  const dateFormat = useDateFormat();
  const day = (date: Date) =>
    formatDateRange(date, date, {
      withTime: false,
      timeZone,
      locale,
      dateFormat,
      now,
    });
  // An open-ended custom range reads its one bound ("Until Oct 29", "From Nov 3").
  const datesText = !value
    ? null
    : value.from && value.to
      ? formatDateRange(value.from, value.to, {
          withTime: false,
          timeZone,
          locale,
          dateFormat,
          now,
        })
      : value.to
        ? `${untilLabel} ${day(value.to)}`
        : value.from
          ? `${fromLabel} ${day(value.from)}`
          : null;
  const valueText = !value
    ? null
    : !isCustom
      ? labels[value.preset!]
      : (value.label ?? datesText ?? labels.custom);

  const openChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      prefetchCalendar();
      setCustom(false);
      setDraft(
        value?.from || value?.to
          ? { from: value.from ?? undefined, to: value.to ?? undefined }
          : undefined,
      );
    }
  };

  return (
    <span
      data-slot="date-range-filter"
      data-state={hasValue ? "set" : "unset"}
      data-source={ai ? "ai" : undefined}
      className="relative inline-flex min-w-0 shrink-0"
    >
      <Popover open={open} onOpenChange={openChange}>
        <PopoverTrigger
          render={
            <Button
              ref={triggerRef}
              variant="ghost"
              size="sm"
              disabled={disabled}
              data-slot="date-range-filter-trigger"
              onPointerEnter={prefetchCalendar}
              onFocus={prefetchCalendar}
              className={facetChipClass(hasValue, ai)}
            />
          }
        >
          {ai ? <FacetAiMark inline /> : null}
          <span className="min-w-0 truncate">
            {valueText ? `${label}: ${valueText}` : label}
          </span>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          data-slot="date-range-filter-content"
          className={cn("w-auto gap-0 p-1.25", !custom && "min-w-40")}
        >
          {custom ? (
            <div data-slot="date-range-filter-custom" className="flex flex-col">
              <ListToolbarDrillHeader
                title={labels.custom}
                backLabel={backLabel}
                onBack={() => setCustom(false)}
              />
              <Calendar
                mode="range"
                numberOfMonths={phone ? 1 : 2}
                className="bg-transparent"
                selected={draft}
                onSelect={setDraft}
                defaultMonth={draft?.from ?? now}
                today={now}
                weekStartsOn={weekStartsOn}
                autoFocus
              />
              <div className="-mx-1 mt-1 flex items-center justify-end border-t border-border px-1 pt-1">
                <Button
                  size="sm"
                  disabled={!draft?.from}
                  data-slot="date-range-filter-apply"
                  onClick={() => {
                    if (!draft?.from) return;
                    onValueChange({
                      from: draft.from,
                      to: draft.to ?? draft.from,
                      preset: "custom",
                    });
                    setOpen(false);
                  }}
                >
                  {applyLabel}
                </Button>
              </div>
            </div>
          ) : (
            <div
              role="group"
              aria-label={label}
              data-slot="date-range-filter-presets"
              className="flex flex-col"
            >
              {presets.map((preset) =>
                preset === "custom" ? (
                  <DateRangeOption
                    key={preset}
                    data-slot="date-range-filter-custom-row"
                    selected={isCustom}
                    onSelect={() => setCustom(true)}
                    trailing={
                      <span className="flex min-w-0 items-center gap-1 text-muted-foreground">
                        {isCustom && datesText ? (
                          <span className="min-w-0 truncate">{datesText}</span>
                        ) : null}
                        <ChevronRight aria-hidden className="size-4 shrink-0" />
                      </span>
                    }
                  >
                    {labels.custom}
                  </DateRangeOption>
                ) : (
                  <DateRangeOption
                    key={preset}
                    selected={value?.preset === preset}
                    onSelect={() => {
                      onValueChange(
                        dateRangeForPreset(preset, now, weekStartsOn),
                      );
                      setOpen(false);
                    }}
                  >
                    {labels[preset]}
                  </DateRangeOption>
                ),
              )}
              {hasValue && !disabled ? (
                <FilterClearOption
                  onSelect={() => {
                    onValueChange(null);
                    setOpen(false);
                  }}
                >
                  {clearLabel}
                </FilterClearOption>
              ) : null}
            </div>
          )}
        </PopoverContent>
      </Popover>
      <FacetChevron />
    </span>
  );
}
