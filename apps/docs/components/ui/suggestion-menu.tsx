// @vegastack suggestion-menu@0.205.10 sha256-LdOiXBdy+ZkZN0pqQkoLOPt+sHqR7kW2X/q67zwiAUs=

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { PanelSearch, PanelSearchField } from "@/components/ui/panel-search";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

/* ------------------------------------------------------------------------------------------------
 * SuggestionMenu — the caret-anchored list an editor opens while you type a trigger (`@`, `/`,
 * `{{`), and the ONE copy of it.
 *
 * TextEdit's slash and mention menus and TemplateEditor's placeholder picker used to carry three
 * private copies of the same thing: a surface, rows, a viewport flip, a portal, a scroll-into-view
 * and an active index. They drifted — different row padding, radius and highlight — so this file
 * owns all of it, and its rows read exactly like `ComboboxItem`'s (the people picker's look):
 * `SUGGESTION_MENU_ROW` is `ComboboxItem`'s class string with the check-indicator gutter removed,
 * keyed to `data-highlighted` the same way, and `suggestion-menu.test.tsx` holds the two together.
 *
 * Why not Base UI's Combobox: focus (and the caret) must stay in the editor while the list is
 * open, and the anchor is a caret rect, not an element. So the editor keeps focus and owns the
 * keys (`suggestionMenuKeyDown`); this menu renders the listbox the editor points at with
 * `aria-activedescendant` (`suggestionMenuOptionId`).
 *
 * A row with `options` opens a submenu, one level deep, as `DropdownMenuSub` does. The editor still
 * keeps focus: it holds which row of the open submenu is active (`activeSubIndex`) beside
 * `activeIndex`, and points at both lists (`suggestionMenuControls`).
 *
 * Off the components nav, like `panel-search`: an internal shared part, documented in the
 * components guide and on the pages of the editors that open it.
 * ----------------------------------------------------------------------------------------------*/

/**
 * One row of a `SuggestionMenu`.
 *
 * @example
 * const option: SuggestionMenuOption = { key: "power", label: "Power", description: "W" };
 */
export interface SuggestionMenuOption {
  /** Stable React key, unique within the menu. */
  key: string;
  /** The row's text; truncates to one line. */
  label: React.ReactNode;
  /**
   * Leading glyph. A bare icon takes the row's muted ink (and the highlight's ink); an icon
   * carrying `data-icon-tone` keeps its own colour, as in `ComboboxItem`.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Muted text — a unit, an email, a folder, what a block is. At the row's end, truncating before
   * the label does; on a `size="lg"` menu, a second line under the label.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * When the description shows: always, or only on the highlighted row (hovered or reached with
   * the arrows), at the row's end — an email beside a name that is already unique.
   * @default "always"
   */
  descriptionShown?: "always" | "active";
  /**
   * A keyboard hint at the end of the row, in `DropdownMenuShortcut`'s look.
   * @default undefined
   */
  shortcut?: React.ReactNode;
  /**
   * The heading of the group this row belongs to. Consecutive rows with the same `group` render
   * under one heading; pass the rows already in group order.
   * @default undefined
   */
  group?: string;
  /**
   * A line above this row, setting it and what follows apart from the row before without a heading.
   * @default false
   */
  separated?: boolean;
  /**
   * Shown but not choosable: muted, `aria-disabled`, and a click or <kbd>Enter</kbd> does nothing
   * (say why in `description`).
   * @default false
   */
  disabled?: boolean;
  /**
   * Rows this one opens in a submenu, instead of being picked itself (one level: a submenu's own
   * rows open nothing). Needs `activeSubIndex` and `onActiveSubIndexChange`. Leave it out while a
   * query is typed: a search reads best as one flat list under group headings.
   * @default undefined
   */
  options?: readonly SuggestionMenuOption[];
}

/**
 * Props for `SuggestionMenu`.
 *
 * @example
 * <SuggestionMenu id={listId} aria-label="Insert placeholder" anchor={rect} options={options}
 *   activeIndex={index} onActiveIndexChange={setIndex} onSelect={pick} />
 */
export interface SuggestionMenuProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "id" | "onSelect" | "children" | "aria-label"
> {
  /** The listbox's id — the editor's `aria-controls`, and the stem of every option id. */
  id: string;
  /** Accessible name of the listbox ("Insert block", "Mention"). */
  "aria-label": string;
  /** The caret's viewport rect; the menu sits below it, or above when below is short. */
  anchor: DOMRect | null;
  /**
   * The box the text sits in, when the menu must stand clear of all of it (a composer): level with
   * the caret, 8px above the box, or below it when above is short. It follows the box as it grows.
   * @default undefined
   */
  clear?: React.RefObject<HTMLElement | null>;
  /** The rows, in menu order (the order the arrow keys walk). */
  options: readonly SuggestionMenuOption[];
  /** The one active row, moved by the arrow keys and by pointer movement. */
  activeIndex: number;
  /** Pointer movement over a row makes it active. */
  onActiveIndexChange: (index: number) => void;
  /** A click on a row picks it; in a submenu, `subIndex` is the row of `options[index].options`. */
  onSelect: (index: number, subIndex?: number) => void;
  /**
   * The active row of the submenu the active row opens: `null` while it is closed, `-1` while the
   * pointer has opened it and none of its rows is active yet.
   * @default null
   */
  activeSubIndex?: number | null;
  /**
   * A submenu opened, closed (`null`) or moved its active row. It may be called just before
   * `onActiveIndexChange` in one event, so set each from its own state, or from the latest value.
   * @default undefined
   */
  onActiveSubIndexChange?: (subIndex: number | null) => void;
  /**
   * Shown instead of the rows (an error), and announced politely. With no rows and no status,
   * the menu shows (and announces) `emptyMessage` — or, while `loading`, placeholder rows, and
   * announces `loadingMessage`.
   * @default undefined
   */
  status?: string;
  /**
   * A way out of `status` (an error's Retry): a small button beside it. It never takes focus from
   * the editor; the editor's own keys may run it too (Enter).
   * @default undefined
   */
  statusAction?: { label: string; onAction: () => void };
  /**
   * Shown above the rows and above `status` (a filter the menu is under, as a chip), staying in
   * view while the rows scroll: part of the menu, never a row the arrow keys reach.
   * @default undefined
   */
  header?: React.ReactNode;
  /**
   * What the placeholder rows announce while a search with nothing to show yet runs.
   * @default "Searching…"
   */
  loadingMessage?: string;
  /**
   * What an empty list says.
   * @default "No results"
   */
  emptyMessage?: string;
  /**
   * A search is running: the rows on show are about to change (`aria-busy` on the listbox), and
   * the menu holds its height until they do, so it never shrinks and regrows under the caret.
   * With no rows yet it shows placeholder rows in the rows' own geometry (a grouped list's
   * heading, icon, label and description) — as tall as the menu grows when it opens, as tall as
   * it already is after that — so an answer lands in the box they hold.
   * @default false
   */
  loading?: boolean;
  /**
   * Px the menu keeps clear at the viewport's top and bottom, beyond its 8px edge gap — a sticky
   * app header's height (`{ top: 56 }`) or a bottom bar's.
   * @default undefined
   */
  floatingSafeArea?: { top?: number; bottom?: number };
  /**
   * The menu's size. `lg` is 320px wide and up to `min(60vh, 440px)` tall, its rows two lines
   * (the label, the description under it) with a 28px icon box — a block menu with room to say
   * what each block is.
   * @default "default"
   */
  size?: "default" | "lg";
  /**
   * Where the menu shows. `popover` floats at the caret. `auto` does too on a fine pointer, and on
   * a coarse pointer or a window under 640px opens a bottom `Sheet` instead: a search field
   * (`query` / `onQueryChange`, which takes the keyboard — ↑ ↓ Enter Escape) over 44px rows.
   * @default "popover"
   */
  presentation?: "popover" | "auto";
  /**
   * The sheet's search text (`presentation="auto"` on a phone): what the editor filters by.
   * @default ""
   */
  query?: string;
  /**
   * The sheet's search field changed.
   * @default undefined
   */
  onQueryChange?: (query: string) => void;
  /**
   * The sheet was dismissed (Escape, its close button, a tap outside): close the menu.
   * @default undefined
   */
  onClose?: () => void;
  /**
   * A key in the sheet's search field, before the menu's own keys (↑ ↓ Enter Tab Escape): return
   * true when it was handled — the editor's own keys, such as a filter's Tab, as in the popover.
   * @default undefined
   */
  onSearchKeyDown?: (event: KeyboardEvent) => boolean;
  /**
   * The sheet's search field placeholder.
   * @default "Search…"
   */
  searchPlaceholder?: string;
}

/** The popup surface: the combobox popup's chrome (border, radius, shadow, padding). */
const SURFACE =
  "relative z-50 rounded-card border border-popover-border surface-popup bg-popover p-1.25 text-popover-foreground shadow-md overflow-y-auto overscroll-contain scroll-py-1 no-scrollbar";

/**
 * `ComboboxItem`'s row, verbatim apart from `pe-8` → `pe-2`: a suggestion row has no check
 * indicator to leave room for. Keyed to `data-highlighted`, as Base UI keys `ComboboxItem`.
 *
 * @example
 * <div role="option" data-highlighted="" className={SUGGESTION_MENU_ROW}>Power</div>
 */
export const SUGGESTION_MENU_ROW =
  "relative flex w-full items-center gap-2 rounded-item py-1 pe-2 ps-2 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-highlighted:bg-state-hover data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground data-highlighted:**:[svg:not([data-icon-tone])]:text-accent-foreground";

/** `ComboboxLabel`'s group heading. */
const GROUP_LABEL = "px-2 py-1.5 text-xs text-muted-foreground";
/** `ComboboxStatus`'s visible row. */
const STATUS = "px-2 py-1.5 text-sm text-muted-foreground";

/** A placeholder row's label and description widths, varied so the list reads as text. */
const SKELETON_ROWS: readonly [string, string][] = [
  ["w-28", "w-14"],
  ["w-36", "w-10"],
  ["w-24", "w-16"],
  ["w-32", "w-12"],
  ["w-20", "w-14"],
];

/**
 * The rows a first search stands in for: two groups of five, each a heading and rows with the
 * row's geometry (a 20px icon, the label, the muted description). The surface clips them at its
 * height, so the list opens as tall as its answer usually is.
 */
function SuggestionMenuSkeleton() {
  return (
    <div aria-hidden data-slot="suggestion-menu-skeleton">
      {[0, 1].map((group) => (
        <div key={group}>
          <div className={GROUP_LABEL}>
            <Skeleton className="h-4 w-16" />
          </div>
          {SKELETON_ROWS.map(([label, description], at) => (
            <div key={at} className={SUGGESTION_MENU_ROW}>
              <Skeleton className="size-5 shrink-0 rounded-tile" />
              <div className="min-w-0 flex-1">
                <Skeleton className={cn("h-3.5 max-w-full", label)} />
              </div>
              <Skeleton className={cn("h-3 shrink-0", description)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Tallest the list grows (`ComboboxList`'s 18rem), and the least it shrinks to near an edge. */
const MAX_HEIGHT = 288;
/** A `size="lg"` menu's tallest: `min(60vh, 440px)`. */
const lgMaxHeight = () => Math.min(window.innerHeight * 0.6, 440);
const MIN_HEIGHT = 120;
/** Gap from the caret, and from the viewport's edges. */
const CARET_GAP = 4;
/** Gap from a box the menu stands clear of. */
const CLEAR_GAP = 8;
const VIEWPORT_GAP = 8;
/** How long the pointer rests on a row before its submenu opens (Base UI's own delay). */
const SUB_OPEN_MS = 100;
/** How long a pointer on its way to the open submenu may cross, or stop on, the rows between. */
const SUB_AIM_MS = 200;
/** A window this narrow has no room for a list beside a list: the submenu opens in place. */
const NARROW_QUERY = "(max-width: 639px)";

/**
 * The DOM id of option `index` in the listbox `listId` (or of row `subIndex` in the submenu it
 * opened) — what the editor's `aria-activedescendant` points at.
 *
 * @example
 * attributes["aria-activedescendant"] = suggestionMenuOptionId(listId, index);
 */
export function suggestionMenuOptionId(
  listId: string,
  index: number,
  subIndex?: number | null,
) {
  const id = `${listId}-option-${index}`;
  return subIndex != null && subIndex >= 0 ? `${id}-${subIndex}` : id;
}

/**
 * The editor's `aria-controls`: the listbox, and the open submenu's beside it, so that
 * `aria-activedescendant` may point into either.
 *
 * @example
 * attributes["aria-controls"] = suggestionMenuControls(listId, index, subIndex);
 */
export function suggestionMenuControls(
  listId: string,
  index: number,
  subIndex?: number | null,
) {
  return subIndex == null ? listId : `${listId} ${subListId(listId, index)}`;
}

/** The id of the submenu's listbox that the row at `index` opens. */
const subListId = (listId: string, index: number) => `${listId}-sub-${index}`;

/** Where a submenu starts: its first row that can be picked. */
const firstRow = (options: readonly SuggestionMenuOption[]) =>
  Math.max(
    0,
    options.findIndex((option) => !option.disabled),
  );

/** The rows the row at `index` opens, when it opens any now. */
function rowsUnder(
  options: readonly SuggestionMenuOption[] | undefined,
  index: number,
): readonly SuggestionMenuOption[] | null {
  const option = options?.[index];
  return option?.options?.length && !option.disabled ? option.options : null;
}

/**
 * What `suggestionMenuKeyDown` drives.
 *
 * @example
 * const target: SuggestionMenuKeyTarget = { count, activeIndex, onActiveIndexChange, onSelect, onClose };
 */
export interface SuggestionMenuKeyTarget {
  /** How many rows the menu shows. */
  count: number;
  /** The active row. */
  activeIndex: number;
  /** Move the active row. */
  onActiveIndexChange: (index: number) => void;
  /** Pick the row at `index`, or row `subIndex` of its open submenu. */
  onSelect: (index: number, subIndex?: number) => void;
  /** Close the menu (Escape). */
  onClose: () => void;
  /**
   * While the list is empty, still claim ↑ ↓ and Enter (a search is in flight: the caret must not
   * move away, and Enter must not break the line).
   * @default false
   */
  holdWhenEmpty?: boolean;
  /**
   * The rows, for a menu whose rows open submenus (`options` on a row); `count` still says how many.
   * @default undefined
   */
  options?: readonly SuggestionMenuOption[];
  /** The open submenu's active row, as on `SuggestionMenu`. @default null */
  activeSubIndex?: number | null;
  /** Open, move or close the submenu. Without it no row opens one. @default undefined */
  onActiveSubIndexChange?: (subIndex: number | null) => void;
}

/**
 * The menu's keys, for the editor that keeps focus: ↑/↓ move the active row (wrapping), Enter and
 * Tab pick it, Escape closes the menu without reaching the host (a dialog stays open). Returns
 * whether the key was handled — a Tiptap suggestion's `onKeyDown` returns it as is.
 *
 * On a row with a submenu, → and Enter (and Tab) open it at its first row; in it ↑/↓ move, Enter
 * and Tab pick, and ← or Escape goes back one level, so Escape closes the menu only from the first
 * list (→ and ← swap in right-to-left text). A Tiptap suggestion closes itself on Escape whatever
 * this returns, so an editor with submenus asks this first, from its own `handleKeyDown`.
 *
 * @example
 * onKeyDown: ({ event }) => suggestionMenuKeyDown(event, { count, activeIndex, onActiveIndexChange, onSelect, onClose })
 */
export function suggestionMenuKeyDown(
  event: KeyboardEvent,
  {
    count,
    activeIndex,
    onActiveIndexChange,
    onSelect,
    onClose,
    holdWhenEmpty = false,
    options,
    activeSubIndex = null,
    onActiveSubIndexChange,
  }: SuggestionMenuKeyTarget,
): boolean {
  // An input method's keys (mid-composition, or the Enter that ends it with keyCode 229) pick its
  // candidate, never a row.
  if (event.isComposing || event.keyCode === 229) return false;
  const under = onActiveSubIndexChange ? rowsUnder(options, activeIndex) : null;
  if (under && onActiveSubIndexChange && count) {
    const rtl =
      event.target instanceof Element &&
      getComputedStyle(event.target).direction === "rtl";
    const forward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
    const back = event.key === (rtl ? "ArrowRight" : "ArrowLeft");
    const pick = event.key === "Enter" || event.key === "Tab";
    if (activeSubIndex !== null && (back || event.key === "Escape")) {
      event.stopPropagation();
      onActiveSubIndexChange(null);
      return true;
    }
    if (activeSubIndex === null || activeSubIndex < 0) {
      // Still on the row itself, its submenu closed or opened by the pointer.
      if (forward || pick) {
        onActiveSubIndexChange(firstRow(under));
        return true;
      }
      if (activeSubIndex !== null && /^Arrow(Up|Down)$/.test(event.key))
        onActiveSubIndexChange(null);
    } else {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const step = event.key === "ArrowDown" ? 1 : -1;
        onActiveSubIndexChange(
          (activeSubIndex + step + under.length) % under.length,
        );
        return true;
      }
      if (pick) {
        const at = Math.min(activeSubIndex, under.length - 1);
        if (!under[at]!.disabled) onSelect(activeIndex, at);
        return true;
      }
      // Nothing opens from here; the caret stays put.
      return forward;
    }
  }
  if (event.key === "Escape") {
    event.stopPropagation();
    onClose();
    return true;
  }
  const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
  if (!count) return holdWhenEmpty && (arrow || event.key === "Enter");
  if (arrow) {
    const step = event.key === "ArrowDown" ? 1 : -1;
    onActiveIndexChange((activeIndex + step + count) % count);
    return true;
  }
  if (event.key === "Enter" || event.key === "Tab") {
    onSelect(Math.min(activeIndex, count - 1));
    return true;
  }
  return false;
}

/**
 * Below the caret unless it would not fit and above has more room; slid to stay on screen, clear
 * of the safe area at the viewport's top and bottom. With a box to stand `clear` of, above it
 * unless it would not fit there and below has more room.
 */
function place(
  node: HTMLElement,
  anchor: DOMRect,
  safeTop: number,
  safeBottom: number,
  maxHeight: number,
  clear: DOMRect | undefined,
) {
  const gap = clear ? CLEAR_GAP : CARET_GAP;
  const { top, bottom } = clear ?? anchor;
  const below = bottom + gap;
  const roomBelow = window.innerHeight - below - VIEWPORT_GAP - safeBottom;
  const roomAbove = top - gap - VIEWPORT_GAP - safeTop;
  const flip = clear
    ? roomAbove >= Math.min(maxHeight, node.scrollHeight) ||
      roomAbove >= roomBelow
    : roomBelow < maxHeight && roomAbove > roomBelow;
  const left = Math.max(
    VIEWPORT_GAP,
    Math.min(anchor.left, window.innerWidth - node.offsetWidth - VIEWPORT_GAP),
  );
  node.style.left = `${left}px`;
  node.style.maxHeight = `${Math.max(MIN_HEIGHT, Math.min(maxHeight, flip ? roomAbove : roomBelow))}px`;
  node.style.top = flip ? "" : `${below}px`;
  node.style.bottom = flip ? `${window.innerHeight - top + gap}px` : "";
  node.dataset.side = flip ? "top" : "bottom";
}

/**
 * Beside `list`, its first row level with the row that opened it: on the side the text runs to when
 * it fits there, else the other, slid to stay on screen.
 */
function placeBeside(
  node: HTMLElement,
  list: HTMLElement,
  row: HTMLElement,
  safeTop: number,
  safeBottom: number,
  maxHeight: number,
) {
  const from = list.getBoundingClientRect();
  const width = node.offsetWidth;
  const room = {
    left: from.left - VIEWPORT_GAP,
    right: window.innerWidth - from.right - VIEWPORT_GAP,
  };
  const wanted = getComputedStyle(list).direction === "rtl" ? "left" : "right";
  const other = wanted === "right" ? "left" : "right";
  const side =
    room[wanted] >= width || room[wanted] >= room[other] ? wanted : other;
  const left = side === "right" ? from.right : from.left - width;
  node.style.left = `${Math.max(VIEWPORT_GAP, Math.min(left, window.innerWidth - width - VIEWPORT_GAP))}px`;
  const top = VIEWPORT_GAP + safeTop;
  const bottom = window.innerHeight - VIEWPORT_GAP - safeBottom;
  node.style.maxHeight = `${Math.max(MIN_HEIGHT, Math.min(maxHeight, bottom - top))}px`;
  // Its own border and padding stand above its first row.
  const lead =
    (node.firstElementChild?.getBoundingClientRect().top ?? 0) -
    node.getBoundingClientRect().top;
  node.style.top = `${Math.max(top, Math.min(row.getBoundingClientRect().top - lead, bottom - node.offsetHeight))}px`;
  node.dataset.side = side;
}

/** Scroll `list` so its highlighted row is in view, below a sticky `header`: the list, never the page. */
function showHighlighted(list: HTMLElement | null) {
  const row = list?.querySelector<HTMLElement>("[data-highlighted]");
  if (!list || !row) return;
  const head =
    list.querySelector<HTMLElement>("[data-slot=suggestion-menu-header]")
      ?.offsetHeight ?? 0;
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top - head < list.scrollTop) list.scrollTop = top - head - 4;
  else if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight + 4;
}

/** The pointer at `to` is inside the triangle from `from` to the near edge of `target`: heading there. */
function headingTo(
  from: { x: number; y: number },
  to: { x: number; y: number },
  target: DOMRect,
): boolean {
  const near = target.left >= from.x ? target.left : target.right;
  const run = near - from.x;
  const along = to.x - from.x;
  // Past the edge, or away from it (a pixel of drift aside), is not on the way.
  if (Math.abs(run) < 1 || along * Math.sign(run) < -1) return false;
  const share = Math.min(1, Math.abs(along) / Math.abs(run));
  return (
    to.y >= from.y + (target.top - from.y) * share - 4 &&
    to.y <= from.y + (target.bottom - from.y) * share + 4
  );
}

/**
 * Whether `presentation="auto"` shows the sheet: a coarse pointer, or a window under 640px.
 */
const SHEET_QUERY = "(pointer: coarse), (max-width: 639px)";

/** A sheet row: the popover row at a 44px touch height. */
const SHEET_ROW = "min-h-11";

/**
 * Whether a `SuggestionMenu` with this `presentation` shows as a bottom sheet now (`auto` on a
 * coarse pointer or a window under 640px) — so the editor that opens it can filter by the sheet's
 * search field (`query`) instead of the text after the trigger.
 *
 * @example
 * const sheet = useSuggestionMenuSheet("auto");
 * const rows = filter(sheet ? sheetQuery : typedQuery);
 */
export function useSuggestionMenuSheet(
  presentation: "popover" | "auto" = "popover",
): boolean {
  const wanted = useMediaQuery(SHEET_QUERY);
  return presentation === "auto" && wanted;
}

/**
 * `SuggestionMenu` — the list an editor opens at the caret while you type a trigger. It renders
 * into `<body>` (with the theme scope restored), never takes focus, and keeps the caret where it
 * is on click. Rows look exactly like `ComboboxItem`'s; the active row (`activeIndex`) follows the
 * editor's arrow keys and the pointer's movement — movement, not enter, so a keyboard scroll that
 * slides rows under a resting pointer never steals it. With no rows it shows `status` or
 * `emptyMessage` in place of an empty listbox, and announces a text message politely.
 * `size="lg"` is the roomy block menu (320px, two-line rows); `presentation="auto"` turns it into a
 * bottom sheet with its own search field on a phone.
 *
 * A row with `options` opens a submenu beside the list: on →, Enter, a click, or a short rest of the
 * pointer, which may then cut across other rows to reach it. In the sheet, and in a window under
 * 640px, the submenu takes the list's place under a row that goes back.
 *
 * @example
 * <SuggestionMenu
 *   id={listId}
 *   aria-label="Insert placeholder"
 *   anchor={caretRect}
 *   options={tokens.map((token) => ({ key: token.id, label: token.label, description: token.hint }))}
 *   activeIndex={index}
 *   onActiveIndexChange={setIndex}
 *   onSelect={(at) => insert(tokens[at])}
 * />
 */
export function SuggestionMenu({
  id,
  "aria-label": ariaLabel,
  anchor,
  clear,
  options,
  activeIndex,
  onActiveIndexChange,
  onSelect,
  activeSubIndex = null,
  onActiveSubIndexChange,
  status,
  statusAction,
  header,
  emptyMessage = "No results",
  loadingMessage = "Searching…",
  loading = false,
  floatingSafeArea,
  size = "default",
  presentation = "popover",
  query = "",
  onQueryChange,
  onClose,
  onSearchKeyDown,
  searchPlaceholder = "Search…",
  className,
  style,
  ref,
  ...props
}: SuggestionMenuProps) {
  const themeScope = useInternalThemeScope();
  const { announce, Announcer } = useAnnouncer();
  const localRef = React.useRef<HTMLDivElement | null>(null);
  const setRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const sheet = useSuggestionMenuSheet(presentation);
  const lg = size === "lg";

  const showRows = options.length > 0 && status == null;
  const placeholder = !showRows && status == null && loading;
  const message = showRows
    ? null
    : placeholder
      ? loadingMessage
      : (status ?? emptyMessage);
  const open = anchor !== null;
  // The surface's height after the last render: held while a search is in flight.
  const heldHeight = React.useRef(0);

  // The message is announced through a region mounted (empty) with the menu, outside the busy
  // listbox — a status that mounts already filled, or changes under `aria-busy`, may go unspoken.
  React.useEffect(() => {
    if (open && message) announce(message);
  }, [open, message, announce]);

  // The box it stands clear of may still be growing: each step draws the menu again, in place.
  const [, follow] = React.useReducer((step: number) => step + 1, 0);
  React.useEffect(() => {
    const box = clear?.current;
    if (!box || !open || sheet) return;
    const observer = new ResizeObserver(follow);
    observer.observe(box);
    return () => observer.disconnect();
  }, [clear, open, sheet]);
  React.useLayoutEffect(() => {
    const node = localRef.current;
    if (!node || !anchor || sheet) {
      heldHeight.current = 0;
      return;
    }
    const maxHeight = lg ? lgMaxHeight() : MAX_HEIGHT;
    place(
      node,
      anchor,
      floatingSafeArea?.top ?? 0,
      floatingSafeArea?.bottom ?? 0,
      maxHeight,
      clear?.current?.getBoundingClientRect(),
    );
    // Rows about to be replaced never let the surface shrink, and placeholder rows after the
    // first answer never let it grow: the answer lands in the same box.
    const held =
      loading && heldHeight.current
        ? `${Math.min(heldHeight.current, parseFloat(node.style.maxHeight) || maxHeight)}px`
        : "";
    node.style.minHeight = held;
    node.style.height = placeholder ? held : "";
    heldHeight.current = node.offsetHeight;
  });

  // ---- the submenu ----------------------------------------------------------------------------
  const narrow = useMediaQuery(NARROW_QUERY);
  const inPlace = sheet || narrow;
  const under =
    showRows && onActiveSubIndexChange && activeSubIndex !== null
      ? rowsUnder(options, activeIndex)
      : null;
  const parent = under ? options[activeIndex]! : null;
  const beside = under !== null && !inPlace;
  const subRef = React.useRef<HTMLDivElement | null>(null);
  const placeSub = () => {
    const list = localRef.current;
    const node = subRef.current;
    const from = list?.querySelector<HTMLElement>("[data-open]");
    if (list && node && from)
      placeBeside(
        node,
        list,
        from,
        floatingSafeArea?.top ?? 0,
        floatingSafeArea?.bottom ?? 0,
        lg ? lgMaxHeight() : MAX_HEIGHT,
      );
  };
  React.useLayoutEffect(() => {
    if (beside) placeSub();
  });

  // The pointer: a rest on a row opens its submenu; on the way to an open one, the rows it crosses
  // don't take over unless it stops on them.
  const latest = React.useRef({ activeIndex, activeSubIndex });
  latest.current = { activeIndex, activeSubIndex };
  const pointer = React.useRef<{
    /** Where it last was on the row that opened the submenu. */
    from: { x: number; y: number } | null;
    timer?: ReturnType<typeof setTimeout>;
  }>({ from: null });
  const settle = React.useCallback(() => {
    clearTimeout(pointer.current.timer);
    pointer.current.timer = undefined;
  }, []);
  React.useEffect(() => settle, [settle]);
  const activate = (index: number) => {
    settle();
    if (index !== latest.current.activeIndex) {
      if (latest.current.activeSubIndex !== null)
        onActiveSubIndexChange?.(null);
      onActiveIndexChange(index);
    }
    if (inPlace || !onActiveSubIndexChange || !rowsUnder(options, index))
      return;
    pointer.current.timer = setTimeout(() => {
      pointer.current.timer = undefined;
      const now = latest.current;
      if (now.activeIndex === index && now.activeSubIndex === null)
        onActiveSubIndexChange(-1);
    }, SUB_OPEN_MS);
  };
  const onRowMove = (event: React.MouseEvent, index: number) => {
    const at = { x: event.clientX, y: event.clientY };
    if (index === activeIndex) {
      pointer.current.from = at;
      if (under) settle();
      else if (!pointer.current.timer) activate(index);
      return;
    }
    const target = beside ? subRef.current?.getBoundingClientRect() : undefined;
    if (
      target &&
      pointer.current.from &&
      headingTo(pointer.current.from, at, target)
    ) {
      settle();
      pointer.current.timer = setTimeout(() => activate(index), SUB_AIM_MS);
      return;
    }
    activate(index);
    pointer.current.from = at;
  };
  const openRow = (index: number) => {
    const rows = rowsUnder(options, index);
    if (!rows || !onActiveSubIndexChange) return false;
    settle();
    if (index !== activeIndex) onActiveIndexChange(index);
    // Beside the list the pointer is still on the row; in its place, the first row is next.
    onActiveSubIndexChange(inPlace ? firstRow(rows) : -1);
    return true;
  };

  // The active row scrolls into view inside the list only — never the page.
  React.useLayoutEffect(() => {
    // A list that takes another's place starts at its top.
    if (inPlace && localRef.current) localRef.current.scrollTop = 0;
  }, [inPlace, under === null]); // eslint-disable-line react-hooks/exhaustive-deps -- only on a swap
  React.useLayoutEffect(() => {
    showHighlighted(localRef.current);
    showHighlighted(subRef.current);
  }, [activeIndex, activeSubIndex, showRows]);

  if (!anchor || typeof document === "undefined") return null;

  /** One row: `index` in the menu, or `subIndex` in the submenu that row opened. */
  const row = (
    option: SuggestionMenuOption,
    index: number,
    subIndex?: number,
  ) => {
    const nested = subIndex !== undefined;
    const active = nested ? subIndex === activeSubIndex : index === activeIndex;
    const opens =
      !nested && Boolean(onActiveSubIndexChange && option.options?.length);
    const isOpen = opens && active && under !== null;
    // One highlight: a row whose submenu holds the active row steps back to the open fill.
    const highlighted = active && !(isOpen && (activeSubIndex ?? -1) >= 0);
    // The open submenu is named by the words of its row.
    const labelId = isOpen ? `${subListId(id, index)}-name` : undefined;
    const onlyActive = option.descriptionShown === "active";
    // A `lg` row's description is a second line; one shown only while active stays at the end.
    const below = lg && !onlyActive && option.description != null;
    return (
      <div
        key={option.key}
        id={suggestionMenuOptionId(id, index, subIndex)}
        role="option"
        aria-selected={active}
        aria-haspopup={opens ? "listbox" : undefined}
        aria-disabled={option.disabled || undefined}
        data-slot="suggestion-menu-option"
        data-highlighted={highlighted ? "" : undefined}
        data-open={isOpen ? "" : undefined}
        data-disabled={option.disabled ? "" : undefined}
        onMouseMove={(event) => {
          if (!nested) onRowMove(event, index);
          else {
            settle();
            if (!active) onActiveSubIndexChange?.(subIndex);
          }
        }}
        onClick={() => {
          if (option.disabled) return;
          if (nested) onSelect(index, subIndex);
          else if (!openRow(index)) onSelect(index);
        }}
        className={cn(
          SUGGESTION_MENU_ROW,
          lg && "gap-2.5 py-1.5",
          sheet && SHEET_ROW,
          isOpen && !highlighted && "bg-state-selected text-accent-foreground",
          option.disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {option.icon != null && lg ? (
          <span
            data-slot="suggestion-menu-icon"
            className="flex size-7 shrink-0 items-center justify-center"
          >
            {option.icon}
          </span>
        ) : (
          option.icon
        )}
        {below ? (
          <span
            data-slot="suggestion-menu-text"
            className="flex min-w-0 flex-1 flex-col"
          >
            <span
              id={labelId}
              data-slot="suggestion-menu-label"
              className="truncate"
            >
              {option.label}
            </span>
            <span
              data-slot="suggestion-menu-description"
              className="truncate text-xs text-muted-foreground"
            >
              {option.description}
            </span>
          </span>
        ) : (
          <>
            <span
              id={labelId}
              data-slot="suggestion-menu-label"
              className="min-w-0 flex-1 truncate"
            >
              {option.label}
            </span>
            {option.description != null && (!onlyActive || active) ? (
              <span
                data-slot="suggestion-menu-description"
                className="max-w-[45%] shrink-0 truncate text-xs text-muted-foreground"
              >
                {option.description}
              </span>
            ) : null}
          </>
        )}
        {option.shortcut != null ? (
          <span
            data-slot="suggestion-menu-shortcut"
            className="ms-auto text-xs tracking-widest text-muted-foreground"
          >
            {option.shortcut}
          </span>
        ) : null}
        {opens ? (
          <ChevronRight aria-hidden className="ms-auto rtl:rotate-180" />
        ) : null}
      </div>
    );
  };

  /** A list's rows, each run that shares a `group` under one heading. */
  const rowsOf = (
    all: readonly SuggestionMenuOption[],
    drawRow: (option: SuggestionMenuOption, at: number) => React.ReactNode,
    stem: string,
  ) => {
    // Rows in menu order, split into runs that share a heading.
    const runs: { group?: string; start: number }[] = [];
    all.forEach((option, index) => {
      const last = runs[runs.length - 1];
      if (!last || all[last.start]!.group !== option.group)
        runs.push({ group: option.group, start: index });
    });
    return runs.map((run, at) => {
      const end = runs[at + 1]?.start ?? all.length;
      const rows = all.slice(run.start, end).map((option, offset) => {
        const drawn = drawRow(option, run.start + offset);
        return option.separated ? (
          <React.Fragment key={option.key}>
            <div
              role="presentation"
              data-slot="suggestion-menu-separator"
              className="mx-1.5 my-1 h-px bg-border"
            />
            {drawn}
          </React.Fragment>
        ) : (
          drawn
        );
      });
      if (run.group === undefined)
        return <React.Fragment key={`run-${run.start}`}>{rows}</React.Fragment>;
      const labelId = `${stem}-group-${run.start}`;
      return (
        <div
          key={`run-${run.start}`}
          role="group"
          aria-labelledby={labelId}
          data-slot="suggestion-menu-group"
        >
          <div
            id={labelId}
            data-slot="suggestion-menu-group-label"
            className={GROUP_LABEL}
          >
            {run.group}
          </div>
          {rows}
        </div>
      );
    });
  };
  const subId = subListId(id, activeIndex);
  const subRows = under
    ? rowsOf(under, (option, at) => row(option, activeIndex, at), subId)
    : null;
  // The submenu's name is its row's words, wherever they are drawn.
  const subName = `${subId}-name`;

  const list = (
    <div
      ref={setRef}
      id={id}
      data-slot="suggestion-menu"
      data-size={size}
      data-presentation={sheet ? "sheet" : "popover"}
      // A list with no options is not a listbox (A11Y-7): the message is a status instead.
      // While a submenu stands in its place, that is the listbox.
      role={showRows && !(under && inPlace) ? "listbox" : undefined}
      aria-label={showRows && !(under && inPlace) ? ariaLabel : undefined}
      aria-busy={(loading && (showRows || placeholder)) || undefined}
      data-loading={placeholder ? "" : undefined}
      style={sheet ? style : { position: "fixed", ...style }}
      // Keep focus (and the caret) where it is: in the editor, or in the sheet's search field.
      onMouseDown={(event) => event.preventDefault()}
      onMouseLeave={settle}
      onScroll={beside ? placeSub : undefined}
      className={
        sheet
          ? cn(
              // Positioned, so a row's `offsetTop` is the list's own (the active row scrolls in).
              "relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 no-scrollbar data-loading:overflow-hidden",
              className,
            )
          : cn(
              SURFACE,
              // Never wider than the window less its 8px edge gaps.
              "max-w-[calc(100vw-1rem)]",
              lg ? "w-80" : "w-64",
              "data-loading:overflow-hidden",
              className,
            )
      }
      {...props}
    >
      {header != null && !(under && inPlace) ? (
        <div
          data-slot="suggestion-menu-header"
          className={cn("sticky z-10 bg-popover", sheet ? "top-0" : "-top-1")}
        >
          {header}
        </div>
      ) : null}
      {under && inPlace ? (
        <>
          <Button
            variant="ghost"
            data-slot="suggestion-menu-back"
            // In the popover focus stays in the editor, where ← and Escape go back.
            tabIndex={sheet ? undefined : -1}
            onClick={(event) => {
              // It goes with the submenu: the sheet's search field takes the keys back.
              if (event.currentTarget === document.activeElement)
                event.currentTarget
                  .closest("[data-slot=suggestion-menu-sheet]")
                  ?.querySelector<HTMLElement>(
                    "[data-slot=suggestion-menu-search]",
                  )
                  ?.focus();
              onActiveSubIndexChange?.(null);
            }}
            className={cn(
              SUGGESTION_MENU_ROW,
              "h-auto w-full justify-start border-0 font-medium text-popover-foreground",
              sheet && SHEET_ROW,
            )}
          >
            <ChevronLeft aria-hidden className="rtl:rotate-180" />
            <span className="sr-only">Back from </span>
            <span id={subName} className="min-w-0 truncate">
              {parent!.label}
            </span>
          </Button>
          <div role="listbox" id={subId} aria-labelledby={subName}>
            {subRows}
          </div>
        </>
      ) : showRows ? (
        rowsOf(options, (option, at) => row(option, at), id)
      ) : placeholder ? (
        <SuggestionMenuSkeleton />
      ) : (
        <div
          data-slot="suggestion-menu-status"
          className={cn(
            STATUS,
            statusAction && "flex items-center justify-between gap-2 py-1",
          )}
        >
          {message}
          {statusAction && status != null ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              data-slot="suggestion-menu-status-action"
              onClick={statusAction.onAction}
            >
              {statusAction.label}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );

  if (sheet)
    return (
      <Drawer
        showSwipeHandle
        open
        onOpenChange={(next) => {
          if (!next) onClose?.();
        }}
      >
        <DrawerContent
          showCloseButton
          data-slot="suggestion-menu-sheet"
          className="max-h-[70dvh]"
        >
          <DrawerHeader className="pb-2">
            <DrawerTitle>{ariaLabel}</DrawerTitle>
          </DrawerHeader>
          <PanelSearch className="mx-4 mb-2 h-11 shrink-0 rounded-control border px-3">
            <PanelSearchField
              data-slot="suggestion-menu-search"
              aria-label={ariaLabel}
              placeholder={searchPlaceholder}
              role="combobox"
              aria-expanded
              aria-controls={suggestionMenuControls(
                id,
                activeIndex,
                under ? activeSubIndex : null,
              )}
              aria-activedescendant={
                showRows
                  ? suggestionMenuOptionId(
                      id,
                      activeIndex,
                      under ? activeSubIndex : null,
                    )
                  : undefined
              }
              autoComplete="off"
              value={query}
              onValueChange={(next) => onQueryChange?.(next)}
              onKeyDown={(event) => {
                // An IME composing (Enter confirms its text) owns the keys.
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return;
                if (onSearchKeyDown?.(event.nativeEvent)) {
                  event.preventDefault();
                  return;
                }
                // ↑ ↓ Enter here, as the editor's keys drive the popover; Escape closes.
                if (
                  suggestionMenuKeyDown(event.nativeEvent, {
                    count: showRows ? options.length : 0,
                    activeIndex,
                    onActiveIndexChange,
                    onSelect: (index, subIndex) => {
                      if (subIndex !== undefined) onSelect(index, subIndex);
                      else if (!options[index]?.disabled) onSelect(index);
                    },
                    onClose: () => onClose?.(),
                    options,
                    activeSubIndex,
                    onActiveSubIndexChange,
                  })
                )
                  event.preventDefault();
              }}
            />
          </PanelSearch>
          {list}
          {/* Inside the modal sheet: outside it, the page is inert and nothing is read out. */}
          <Announcer />
        </DrawerContent>
      </Drawer>
    );

  return createPortal(
    <div
      data-slot="suggestion-menu-layer"
      className={cn("contents", themeScope)}
    >
      {list}
      {beside ? (
        <div
          ref={subRef}
          id={subId}
          data-slot="suggestion-menu-sub"
          role="listbox"
          aria-labelledby={subName}
          style={{ position: "fixed" }}
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={settle}
          className={cn(
            SURFACE,
            "max-w-[calc(100vw-1rem)]",
            lg ? "w-80" : "w-64",
          )}
        >
          {subRows}
        </div>
      ) : null}
      <Announcer />
    </div>,
    document.body,
  );
}
