// @vegastack use-list-nav@0.26.4 sha256-R1PggEb9EPYUTKNU76jkdbZL62Uj+4FhSeAITBpD7XU=

"use client";

import type * as React from "react";
import { useRovingFocus } from "@/components/ui/use-roving-focus";

/* ---
`useListNav` is the original roving-tabindex hook, kept with its shipped defaults (all four
arrows, no wrap, no typeahead) for the swatch grid, emoji grid, tree, timeline and card-strip
callers. It is now a thin wrapper over `useRovingFocus`, the one engine (polish L16): a new
collection that needs an `orientation`, `loop`, `skip`, typeahead or J/K takes `useRovingFocus`
directly. Navigation is focus only; the caller owns selection, roles and styling.
--- */

/** Options for {@link useListNav}. */
export interface UseListNavOptions {
  /** Number of items currently in the collection. The active index re-clamps when it shrinks. */
  count: number;
  /** Optional visual row lengths, including partially filled category rows. */
  rowLengths?: readonly number[];
  /**
   * Items per visual row. `1` is a vertical list (Up/Down move by one);
   * greater values make ArrowUp/ArrowDown move a full row.
   * @default 1
   */
  columns?: number;
  /**
   * What Home/End jump to. `"collection"` (the shipped behaviour of both existing
   * grids) jumps to the first/last item of the whole collection; `"row"` jumps to
   * the start/end of the active row — the APG grid reading, for consumers that
   * render many rows.
   * @default "collection"
   */
  homeEndScope?: "collection" | "row";
  /**
   * Index the roving tabindex starts on (e.g. the currently-selected item so
   * keyboard focus lands on the current value). Clamped into range.
   * @default 0
   */
  defaultActiveIndex?: number;
  /**
   * Disable all keyboard handling (the collection stays focusable but arrows do
   * nothing) — mirror of a disabled picker.
   * @default false
   */
  disabled?: boolean;
  /**
   * Predicate consulted before handling any key. Return `false` to suppress
   * navigation — the escape hatch for "an overlay is open above this list and
   * owns the arrow keys right now".
   * @default undefined
   */
  shouldHandle?: () => boolean;
}

/** Props to spread onto each item element, from {@link UseListNavReturn.getItemProps}. */
export interface UseListNavItemProps {
  /** `0` for the active item, `-1` for the rest — one Tab stop per collection. */
  tabIndex: number;
  /** Callback ref registering the item element for programmatic focus. */
  ref: (node: HTMLElement | null) => void;
  /** Syncs the active index when focus arrives by click or `.focus()`. */
  onFocus: () => void;
}

/** Return value of {@link useListNav}. */
export interface UseListNavReturn {
  /** Index of the item currently holding the roving tab stop. */
  activeIndex: number;
  /** Directly set the active index (no focus side-effect). Rarely needed — prefer `focusIndex`. */
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  /** Clamp `index` into range, make it active, and move DOM focus to its element. */
  focusIndex: (index: number) => void;
  /** Key handler for the container element — arrows, Home, End, RTL-aware. */
  handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  /** Per-item props: roving `tabIndex`, registration `ref`, and focus sync. */
  getItemProps: (index: number) => UseListNavItemProps;
}

/**
 * `useListNav` — roving-tabindex keyboard navigation for a list or grid of
 * focusable items. Exactly one item is Tab-reachable at a time; ArrowLeft/Right
 * move by one (direction-aware in RTL, read live from the container's computed
 * `direction`), ArrowUp/Down move by `columns`, and Home/End jump per
 * `homeEndScope`. Handled keys are `preventDefault()`ed; everything else passes
 * through untouched.
 *
 * @example
 * const nav = useListNav({ count: colors.length, columns: 7 });
 * return (
 *   <div role="listbox" onKeyDown={nav.handleKeyDown}>
 *     {colors.map((color, index) => (
 *       <button key={color.name} {...nav.getItemProps(index)}>…</button>
 *     ))}
 *   </div>
 * );
 */
export function useListNav({
  count,
  rowLengths,
  columns = 1,
  homeEndScope = "collection",
  defaultActiveIndex = 0,
  disabled = false,
  shouldHandle,
}: UseListNavOptions): UseListNavReturn {
  return useRovingFocus({
    count,
    rowLengths,
    columns,
    homeEndScope,
    defaultActiveIndex,
    disabled,
    shouldHandle,
    orientation: "both",
  });
}
