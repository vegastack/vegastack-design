// @vegastack list-toolbar@0.226.0 sha256-JsNvXonM46RsPr/t3RZDzGx5BDAH1IHtNppTRA9HbU4=

"use client";

import * as React from "react";
import type { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { useMediaQuery } from "@/components/ui/use-media-query";
import type {
  ListToolbarLayout,
  ListToolbarMenuItem,
  ListToolbarSort,
} from "@/components/ui/list-toolbar";

/* ---
`ListToolbar`'s shared state alone (`useListToolbar`): what a page's own tools need to read
(the shell's page actions fold their labels by it), apart from the toolbar, so they don't ship it.
`list-toolbar.tsx` re-exports the hook.
--- */

/** What a tool's tooltip says: its name and, when it has one, its shortcut. */
export interface ListToolbarTip {
  label: string;
  shortcut?: string | undefined;
}

/** What `ListToolbar` shares with the tools inside it. */
export interface ListToolbarContextValue {
  /**
   * The toolbar's ONE tooltip, shared by its tools through a Base UI handle: moving between tools
   * (pointer or Tab) moves it rather than opening another, and it closes when focus or the pointer
   * leaves the tools, so names never stack up.
   */
  tooltip: TooltipPrimitive.Handle<ListToolbarTip>;
  /** Tools 28px instead of 32px. */
  compact: boolean;
  /** Below the tablet tier: toolbar popovers become bottom sheets. */
  phone: boolean;
  /** Sort, when it has folded into Display. */
  foldedSort: ListToolbarSort | null;
  /** Layout, when it has folded into Display. */
  foldedLayout: ListToolbarLayout | null;
  /**
   * Until the page is live, the classes of a Display that only exists to hold a folded Sort or
   * Layout: it shows where they fold away.
   */
  foldsIn: string | null;
  /** The edit group, when it has folded into ⋯. */
  foldedEdit: readonly ListToolbarMenuItem[] | null;
  /** A FilterRow reports how many filters are applied. */
  reportFilterCount: (count: number | null) => void;
  /**
   * A FilterRow reports everything it holds (filters, sorts, set facets): with a filter menu the
   * row shows while that is above 0.
   */
  reportRowItems: (count: number | null) => void;
  /**
   * Close the filter row and hand focus back to the Filter tool — `FilterRow`'s Clear. With a filter
   * menu the row goes by itself once it is empty; only the focus moves. `keepOpen`: only the focus
   * moves (the row still holds a changed view's Save view).
   */
  closeFilterRow: (keepOpen?: boolean) => void;
  /**
   * Whether Filter opens a filter menu (`filter.menu`): on a phone a sheet whose head carries the
   * row's Clear, so the row draws none.
   */
  filterSheet: boolean;
  /** A FilterRow hands its Clear to the Filter sheet's head while a filter is set (`null`: none). */
  reportFilterClear: (
    clear: { onClear: () => void; label: string } | null,
  ) => void;
}

export const ListToolbarContext =
  React.createContext<ListToolbarContextValue | null>(null);

/**
 * `useListToolbar` — read the enclosing `ListToolbar`'s shared state (for the tools built on it:
 * `DisplayMenu`, `FilterRow`, `AddFilterMenu`). `null` outside a toolbar.
 *
 * @example
 * const toolbar = useListToolbar();
 * const phone = toolbar?.phone ?? false;
 */
export function useListToolbar() {
  return React.useContext(ListToolbarContext);
}

/**
 * Where a surface that holds a `FilterBuilder` wants its "Match all | Match any" switch: the
 * element at the end of its own header (Filter › Advanced filter's drill header). Unset, the
 * builder draws the switch in its own head. Here, not in `filter-builder`, so the filter menu on every
 * list doesn't ship the builder.
 */
export const FilterBuilderHeadContext = React.createContext<HTMLElement | null>(
  null,
);

/**
 * Whether a list's highlighted row shows. With a mouse it always does, from the first row, as a
 * menu's; under a finger only once the keys have moved it, so no row looks chosen before it is.
 * Every opening starts again.
 */
export function useKeyedHighlight(open: boolean) {
  const coarse = useMediaQuery("(pointer: coarse)");
  const [keyed, setKeyed] = React.useState(false);
  React.useEffect(() => {
    if (!open) setKeyed(false);
  }, [open]);
  return {
    shown: !coarse || keyed,
    set: () => {
      if (coarse && !keyed) setKeyed(true);
    },
  };
}
