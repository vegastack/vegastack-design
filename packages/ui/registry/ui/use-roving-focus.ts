// @vegastack use-roving-focus@0.1.0 sha256-2sQs3Ev0zYKbXXfbdj4menS5Q7FUrGGQ2KTc36ci+hI=

"use client";

import * as React from "react";

/* ---
`useRovingFocus` is the one roving-tabindex engine (polish L16: "roving focus in lists, menus,
tabs, grids"). It grew out of `useListNav`, which is now a thin wrapper over it with its shipped
defaults, so the swatch, emoji, tree, timeline and card-strip callers keep their exact behaviour.

What it adds over `useListNav`: an `orientation` (a tab strip answers only Left/Right, a list
only Up/Down), `loop` (wrap at the ends), `skip` (disabled items are stepped over), optional
`typeahead` (type the start of an item's text to jump to it) and optional `jk` (J/K move in a
record list, the L14 muscle-memory keys).

Deliberately NOT done here:
- No selection model and no DOM opinion — props and handlers only; the caller owns roles.
- Base UI collections (Menu, Select, Combobox, Tabs, Toolbar) already own roving focus; this hook
  is for the collections we draw ourselves.
- No virtualization awareness: a virtualized caller scrolls the row in before focusing.
--- */

/** Which arrow keys move the focus. */
export type RovingOrientation = "vertical" | "horizontal" | "both";

/** Options for {@link useRovingFocus}. */
export interface UseRovingFocusOptions {
  /** Number of items currently in the collection. The active index re-clamps when it shrinks. */
  count: number;
  /**
   * Which arrows move: `vertical` Up/Down, `horizontal` Left/Right (RTL-aware), `both` all four.
   * A grid (`columns` > 1 or `rowLengths`) is always `both`.
   * @default "both"
   */
  orientation?: RovingOrientation;
  /**
   * Items per visual row; > 1 makes ArrowUp/ArrowDown move a full row (a grid).
   * @default 1
   */
  columns?: number;
  /** Visual row lengths for a grid with partially filled rows (emoji categories). */
  rowLengths?: readonly number[];
  /**
   * Wrap from the last item to the first (and back) on a single-step move.
   * @default false
   */
  loop?: boolean;
  /**
   * What Home/End jump to: the whole collection, or the active row of a grid.
   * @default "collection"
   */
  homeEndScope?: "collection" | "row";
  /**
   * Index the roving tab stop starts on (e.g. the selected item). Clamped into range.
   * @default 0
   */
  defaultActiveIndex?: number;
  /**
   * Items to step over (disabled rows, separators). Home/End land on the nearest kept item.
   * @default undefined
   */
  skip?: (index: number) => boolean;
  /**
   * Type the start of an item's text to move to it (menus, long lists). Reads the item's
   * `data-label`, else `aria-label`, else its text. Turns `jk` off.
   * @default false
   */
  typeahead?: boolean;
  /**
   * J moves to the next item and K to the previous one — record lists (L14). Ignored with
   * `typeahead` and while a modifier is held.
   * @default false
   */
  jk?: boolean;
  /**
   * Disable all keyboard handling (the collection stays focusable).
   * @default false
   */
  disabled?: boolean;
  /**
   * Consulted before any key is handled; return `false` while another layer owns the keys.
   * @default undefined
   */
  shouldHandle?: () => boolean;
  /**
   * Called after a key moves the active index (scroll a virtual row in, sync a selection).
   * @default undefined
   */
  onActiveIndexChange?: (index: number) => void;
}

/** Props to spread onto each item element, from {@link UseRovingFocusReturn.getItemProps}. */
export interface UseRovingFocusItemProps {
  /** `0` for the active item, `-1` for the rest — one Tab stop per collection. */
  tabIndex: number;
  /** Callback ref registering the item element for programmatic focus. */
  ref: (node: HTMLElement | null) => void;
  /** Syncs the active index when focus arrives by click or `.focus()`. */
  onFocus: () => void;
}

/** Return value of {@link useRovingFocus}. */
export interface UseRovingFocusReturn {
  /** Index of the item currently holding the roving tab stop. */
  activeIndex: number;
  /** Set the active index with no focus side effect. Prefer `focusIndex`. */
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  /** Clamp `index` into range, make it active, and move DOM focus to its element. */
  focusIndex: (index: number) => void;
  /** Key handler for the container element. Handled keys are `preventDefault()`ed. */
  handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  /** Per-item props: roving `tabIndex`, registration `ref` and focus sync. */
  getItemProps: (index: number) => UseRovingFocusItemProps;
}

const TYPEAHEAD_RESET_MS = 500;

function labelOf(node: HTMLElement | null | undefined): string {
  if (!node) return "";
  return (
    node.dataset.label ??
    node.getAttribute("aria-label") ??
    node.textContent ??
    ""
  )
    .trim()
    .toLowerCase();
}

/**
 * `useRovingFocus` — roving-tabindex keyboard navigation for lists, menus, tab strips and grids:
 * one Tab stop per collection, arrows by `orientation` (RTL-aware), Home/End, optional `loop`,
 * `skip`, `typeahead` and J/K. Everything it does not handle passes through untouched.
 *
 * @example
 * // A list of record rows: Up/Down, Home/End, J/K, wrap at the ends.
 * const nav = useRovingFocus({ count: rows.length, orientation: "vertical", loop: true, jk: true });
 * <div role="list" onKeyDown={nav.handleKeyDown}>
 *   {rows.map((row, i) => <a key={row.id} href={row.href} {...nav.getItemProps(i)}>{row.title}</a>)}
 * </div>
 *
 * @example
 * // A tab strip we draw ourselves: Left/Right only, skip disabled tabs, type to jump.
 * const nav = useRovingFocus({ count: tabs.length, orientation: "horizontal", loop: true,
 *   skip: (i) => tabs[i].disabled, typeahead: true });
 */
export function useRovingFocus({
  count,
  orientation = "both",
  columns = 1,
  rowLengths,
  loop = false,
  homeEndScope = "collection",
  defaultActiveIndex = 0,
  skip,
  typeahead = false,
  jk = false,
  disabled = false,
  shouldHandle,
  onActiveIndexChange,
}: UseRovingFocusOptions): UseRovingFocusReturn {
  const columnCount = Number.isFinite(columns)
    ? Math.max(1, Math.floor(columns))
    : 1;
  const grid = columnCount > 1 || rowLengths !== undefined;
  const axis: RovingOrientation = grid ? "both" : orientation;
  const [storedIndex, setActiveIndex] = React.useState(defaultActiveIndex);
  // `HTMLElement`: items are often Base UI `render`-polymorphic, so the ref target varies.
  const itemRefs = React.useRef<(HTMLElement | null)[]>([]);
  const typed = React.useRef({ text: "", at: 0 });

  /**
   * The kept item nearest `index`: clamped into range, then the first kept item after it, then
   * before it. `-1` when every item is skipped (or there are none): no item is a tab stop then.
   */
  const resolve = React.useCallback(
    (index: number) => {
      if (count === 0) return -1;
      const clamped = Math.max(0, Math.min(index, count - 1));
      if (skip?.(clamped) !== true) return clamped;
      for (let i = clamped + 1; i < count; i += 1)
        if (skip(i) !== true) return i;
      for (let i = clamped - 1; i >= 0; i -= 1) if (skip(i) !== true) return i;
      return -1;
    },
    [count, skip],
  );
  // Normalised on every render, so initialisation, a shrinking collection and an item that turns
  // disabled all leave the one tab stop on an item a keyboard can use.
  const activeIndex = resolve(storedIndex);

  const focusIndex = React.useCallback(
    (index: number) => {
      const next = resolve(index);
      if (next === -1) return;
      setActiveIndex(next);
      itemRefs.current[next]?.focus();
    },
    [resolve],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (disabled || activeIndex === -1) return;
      if (event.defaultPrevented) return;
      if (shouldHandle && !shouldHandle()) return;
      const skipped = (i: number) => skip?.(i) === true;

      /** One step in `direction` from `from`, past skipped items, wrapping when `loop`. */
      const step = (from: number, direction: 1 | -1) => {
        let next = from;
        for (let n = 0; n < count; n += 1) {
          next += direction;
          if (next < 0 || next >= count) {
            if (!loop) return from;
            next = (next + count) % count;
          }
          if (!skipped(next)) return next;
        }
        return from;
      };
      /** The nearest kept item from `from`, searching in `direction`. */
      const nearest = (from: number, direction: 1 | -1) => {
        for (let i = from; i >= 0 && i < count; i += direction)
          if (!skipped(i)) return i;
        return activeIndex;
      };
      const move = (next: number) => {
        event.preventDefault();
        if (next === activeIndex) {
          itemRefs.current[next]?.focus();
          return;
        }
        focusIndex(next);
        onActiveIndexChange?.(Math.max(0, Math.min(next, count - 1)));
      };

      // Grid geometry — the row the active item sits on and its bounds.
      const starts = [0];
      if (rowLengths)
        for (const length of rowLengths)
          starts.push(starts[starts.length - 1]! + length);
      const row = rowLengths
        ? Math.max(
            0,
            starts.findIndex(
              (start, i) =>
                activeIndex >= start && activeIndex < (starts[i + 1] ?? count),
            ),
          )
        : Math.floor(activeIndex / columnCount);
      const rowStart = rowLengths ? starts[row]! : row * columnCount;
      const rowEnd = rowLengths
        ? starts[row + 1]! - 1
        : Math.min(rowStart + columnCount - 1, count - 1);
      /** The same column a row away, row after row past skipped items; stays put if none. */
      const vertical = (direction: 1 | -1) => {
        if (!grid) return step(activeIndex, direction);
        if (!rowLengths) {
          const first = activeIndex + direction * columnCount;
          // Past an edge it clamps to the nearest kept end, as it always has.
          if (first < 0) return nearest(0, 1);
          if (first >= count) return nearest(count - 1, -1);
          for (
            let next = first;
            next >= 0 && next < count;
            next += direction * columnCount
          )
            if (!skipped(next)) return next;
          return activeIndex;
        }
        const column = activeIndex - rowStart;
        for (
          let nextRow = row + direction;
          nextRow >= 0 && nextRow < rowLengths.length;
          nextRow += direction
        ) {
          const next = Math.min(
            starts[nextRow]! + column,
            starts[nextRow + 1]! - 1,
          );
          if (next >= starts[nextRow]! && !skipped(next)) return next;
        }
        return activeIndex;
      };

      const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
      const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
      switch (event.key) {
        case "ArrowRight":
          if (axis === "vertical") return;
          return move(step(activeIndex, isRtl ? -1 : 1));
        case "ArrowLeft":
          if (axis === "vertical") return;
          return move(step(activeIndex, isRtl ? 1 : -1));
        case "ArrowDown":
          if (axis === "horizontal") return;
          return move(vertical(1));
        case "ArrowUp":
          if (axis === "horizontal") return;
          return move(vertical(-1));
        case "Home":
          return move(
            nearest(grid && homeEndScope === "row" ? rowStart : 0, 1),
          );
        case "End":
          return move(
            nearest(grid && homeEndScope === "row" ? rowEnd : count - 1, -1),
          );
        default:
          break;
      }

      if (!plain) return;
      if (jk && !typeahead && (event.key === "j" || event.key === "k")) {
        return move(step(activeIndex, event.key === "j" ? 1 : -1));
      }
      if (typeahead && event.key.length === 1 && event.key !== " ") {
        const now = Date.now();
        const prior =
          now - typed.current.at > TYPEAHEAD_RESET_MS ? "" : typed.current.text;
        const text = prior + event.key.toLowerCase();
        typed.current = { text, at: now };
        // Repeating one letter cycles through the items that start with it; a run of letters
        // that matches nothing starts over from the last one typed.
        const find = (needle: string, startAt: number) => {
          for (let n = 0; n < count; n += 1) {
            const i = (activeIndex + startAt + n) % count;
            if (skipped(i)) continue;
            if (labelOf(itemRefs.current[i]).startsWith(needle)) return i;
          }
          return -1;
        };
        const cycling = text.split("").every((c) => c === text[0]);
        let found = cycling ? find(text[0]!, 1) : find(text, 0);
        if (found === -1 && text.length > 1) {
          typed.current = { text: event.key.toLowerCase(), at: now };
          found = find(event.key.toLowerCase(), 1);
        }
        if (found !== -1) return move(found);
      }
    },
    [
      activeIndex,
      axis,
      columnCount,
      count,
      disabled,
      focusIndex,
      grid,
      homeEndScope,
      jk,
      loop,
      onActiveIndexChange,
      rowLengths,
      shouldHandle,
      skip,
      typeahead,
    ],
  );

  const getItemProps = React.useCallback(
    (index: number): UseRovingFocusItemProps => ({
      tabIndex: index === activeIndex ? 0 : -1,
      ref: (node: HTMLElement | null) => {
        itemRefs.current[index] = node;
      },
      onFocus: () => {
        if (skip?.(index) !== true) setActiveIndex(index);
      },
    }),
    [activeIndex, skip],
  );

  return {
    activeIndex,
    setActiveIndex,
    focusIndex,
    handleKeyDown,
    getItemProps,
  };
}
