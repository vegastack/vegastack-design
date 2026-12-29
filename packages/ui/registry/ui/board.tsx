// @vegastack board@0.226.0 sha256-xqctdEHxGdDDz/rwlG2cfD3oBRgW5Gg/CWzdjXSm6zE=

"use client";

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { flushSync } from "react-dom";
import { Ellipsis, EyeOff, PanelLeftClose, Plus } from "lucide-react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, mergeRefs } from "@vegastack/design";
import {
  BoardCardSkeleton,
  type BoardCardLines,
} from "@/components/ui/board-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  defaultActionsLabel,
  displayCount,
  openFromKey,
  pickShortcut,
  RowActionMenuItems,
  type RowAction,
} from "@/components/ui/data-table-parts";
import { Empty } from "@/components/ui/empty";
import { LoadMore, type LoadMoreProps } from "@/components/ui/load-more";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { TruncationFocusProvider } from "@/components/ui/truncated-text";
import { useAnnouncer } from "@/components/ui/use-announcer";
import {
  useMediaQuery,
  motionToken,
  usePrefersReducedMotion,
} from "@/components/ui/use-media-query";
import {
  edgeScroll,
  usePointerDrag,
  type DragReorderMove,
  type PointerDragPoint,
} from "@/components/ui/use-drag-reorder";

// Bundlers replace `process.env.NODE_ENV` at build time; declared here so consumers without
// @types/node still type-check the dev-only warning below.
declare const process: { env: { NODE_ENV?: string } };

/* ---
`Board` owns the lanes, the drag and move model, the keyboard equivalent, and the
optimistic/rollback affordances — the host renders card CONTENT only (a `BoardCard`, usually) and
owns the move command. The component owns all chrome: lane shells, sticky headers, counts, the
collapse strip, empty drop zones, skeletons, paging, the add button, the lifted card and the gap.

Layout. By default the board FILLS the viewport below where it starts (`height="fill"`): lanes run
to the bottom of the screen and their cards scroll inside them, so the page itself never scrolls.
Lanes are plain (no slab behind them) with a 16px gap: 320px, giving way together to 212px as the board narrows. The board scrolls sideways with a
hidden scrollbar and edge fades. Below 768px a lane is 272px wide with the next one's edge in sight: a
swipe moves between lanes (scroll snap), each lane keeps its own header, and dots under the board
show which one it stands on.

Drag. `usePointerDrag` (in `use-drag-reorder`) is the gesture: a 4px mouse drag or a 250ms touch
long-press. The card lifts (fixed to the viewport, not portalled) with a shadow and a slight tilt, a gap opens where it
would land and the cards around it slide to make room (FLIP, Web Animations), and on release it
settles into the gap before the move commits. Lanes and the board auto-scroll near their edges;
on a phone, holding a card at the screen edge turns to the next lane. Reduced motion drops every
transition and the tilt — the card still follows the pointer.

Keyboard. Space picks the focused card up, the arrows move it (↑/↓ within the lane, ←/→ across),
Space drops it and Escape puts it back — nothing is committed until the drop, and every step is
announced. `canMoveItem` locks single cards (view-only records): they open but never lift.
`M` opens the card's ⋯ menu (its own actions — the menu lists no Move items).

Moves are optimistic: the card lands at once and the lane counts move with it, `onMove` runs, and
when its promise rejects the card and the counts snap back, the rejection is announced and an error
toast says so (the app mounts `Toaster`). The move ends at the host's first change of `columns`
(an undo that puts the lists back shows as it is).

Deliberately NOT done here:
- No data behaviour: ordering, persistence and the move command are the host's.
- No virtualization — lanes page with `loadMore` instead.
- No focus ring (FOC-13): the focus cue on a card is the system background tint.
--- */

/** The copy of an empty lane: a title alone is a plain box; a description or action adds an `Empty`. */
export interface BoardEmpty {
  /**
   * The title.
   * @default "Nothing here"
   */
  title?: React.ReactNode;
  /**
   * A short line under the title. A locked lane (`droppable: false`) shows its `lockedReason`.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * An action under the text, e.g. a small "Add task" button.
   * @default undefined
   */
  action?: React.ReactNode;
}

/** One board column (lane). */
export interface BoardColumn<T> {
  /** Stable column id — the container identity moves target. */
  id: string;
  /** Column heading content. */
  title: React.ReactNode;
  /**
   * An icon before the lane's title — the status glyph of a status lane.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * What the lane adds up to, muted at the end of its header ("₹1.8 Cr").
   * @default undefined
   */
  total?: React.ReactNode;
  /**
   * The folded lane's small line under its name ("7 in January"), in place of its count; its
   * name says it too ("Won, 7 in January").
   * @default the lane's count
   */
  collapsedSummary?: React.ReactNode;
  /**
   * The words of `collapsedSummary` when it is not a string, for the lane's name.
   * @default `collapsedSummary` when it is a string
   */
  collapsedSummaryLabel?: string;
  /**
   * A lane that asks for less attention: its header is muted.
   * @default false
   */
  quiet?: boolean;
  /**
   * Plain-text lane name — used in the lane's accessible name and every
   * announcement. Required when `title` is not a string (a
   * `Badge`, an icon + text): the board cannot read a name out of a node, and
   * warns in development when it has to fall back to the column `id`.
   * @default the `title` when it is a string
   */
  label?: string;
  /** Cards in display order (controlled) — the loaded cards of a paged lane. */
  items: readonly T[];
  /**
   * The lane's total, when it holds more than it has loaded. Shown as the
   * lane's muted count and spoken in its name ("Open, 14 tasks"); while an
   * optimistic move holds, the shown count moves with the cards.
   * @default items.length
   */
  count?: number;
  /**
   * The lane is fetching: skeleton cards show below any loaded cards (in
   * place of the empty state) and the lane is `aria-busy`.
   * @default false
   */
  loading?: boolean;
  /**
   * An empty lane's copy: a plain 72px box with the title ("Nothing here" by default), or the
   * design-system `Empty` when it has a description or an action. Pass only what this lane needs to say differently.
   * @default undefined
   */
  empty?: BoardEmpty;
  /**
   * Replace the empty lane's box with your own node. Prefer `empty`, which keeps the
   * standard look. While a card is being dragged an empty droppable lane always shows the
   * "Drop here" zone.
   * @default undefined
   */
  emptyState?: React.ReactNode;
  /**
   * Whether cards can be dropped into (or moved to) this column. A parked
   * lane sets `false` — it still renders, but is never a target.
   * @default true
   */
  droppable?: boolean;
  /**
   * Reason shown (and announced) for an unavailable move target — pairs with
   * `droppable: false` or business gating.
   * @default undefined
   */
  lockedReason?: string;
  /**
   * Start collapsed to a narrow strip (terminal columns). Activating the
   * strip expands the column read-only: cards show but do not drag, and it is
   * not a drop target.
   * @default false
   */
  defaultCollapsed?: boolean;
  /**
   * Keyset paging for this lane. The lane loads its next batch as its foot scrolls into view and
   * shows skeleton cards while it loads; a failed batch shows its error with Retry.
   * @default undefined
   */
  loadMore?: Omit<LoadMoreProps, "className" | "ref">;
  /**
   * Show the "+ Add" button after this lane's last card (when the board has `onAdd`).
   * @default true
   */
  addable?: boolean;
  /**
   * Offer "Hide column" in the lane's ⋯ menu (when the board has `onHideColumn`): a lane that is
   * rarely worked in (Cancelled, Duplicate) leaves the board for its Hidden columns list.
   * @default false
   */
  hideable?: boolean;
  /**
   * The lane for cards with no value in the grouping field ("No status"). The board's
   * `noValueLane` places it.
   * @default false
   */
  noValue?: boolean;
}

/** A lane the host has hidden — listed under "Hidden columns" after the last lane. */
export interface BoardHiddenColumn {
  /** The lane's id — what `onShowColumn` receives. */
  id: string;
  /** The lane's name. */
  label: string;
  /**
   * An icon before the name — the lane's status glyph.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * How many cards the lane holds, shown muted after the name.
   * @default undefined
   */
  count?: number;
}

/** Props accepted by `Board`. */
export interface BoardProps<T> {
  /** Columns in display order. */
  columns: readonly BoardColumn<T>[];
  /** Stable card identity. */
  getItemId: (item: T) => string;
  /**
   * Render a card's CONTENT only — the board owns the card chrome (surface,
   * border, focus, drag affordances). A `BoardCard` with `surface={false}` is the standard content.
   */
  renderCard: (item: T, column: BoardColumn<T>) => React.ReactNode;
  /**
   * Apply a move (drag, keyboard, or menu). The card moves at once; return a promise for a
   * server-gated move — the card shimmers while it is pending, and a rejection snaps it back,
   * announces it and raises an error toast.
   */
  onMove: (move: DragReorderMove) => void | Promise<void>;
  /**
   * Who orders the cards in a lane. `sorted`: the host's sort does, so a card keeps its place in its
   * own lane, only a move to another lane calls `onMove` (treat `to.index` as a hint), and no
   * position is announced for a move.
   * @default "manual"
   */
  laneOrder?: "manual" | "sorted";
  /**
   * With `laneOrder="sorted"`: where a card moved to this lane will stand among the cards it shows,
   * so the gap opens there and the card never moves twice. `undefined` (the host can't tell): the
   * gap follows the pointer.
   * @default undefined
   */
  placeFor?: (item: T, columnId: string) => number | undefined;
  /**
   * Plain-text card name — used in the card's accessible name, its menu control ("Move Write
   * spec") and in move announcements. Without it the card is named by its content, the control
   * is "Move card" and announcements say "card".
   * @default undefined
   */
  getItemLabel?: (item: T) => string;
  /**
   * A card's own actions (open, edit, archive), listed in its ⋯ menu — one menu per card.
   * A card with no actions shows no ⋯.
   * @default undefined
   */
  getItemActions?: (item: T) => RowAction[];
  /**
   * Accessible name of a card's ⋯ trigger when the card has actions, from its `getItemLabel`.
   * @default (label) => `Actions for ${label}`
   */
  actionsLabel?: (label: string) => string;
  /**
   * The lane's count in words, for the lane's accessible name ("Open, 14
   * tasks"). Name the host's noun here.
   * @default (n) => n === 1 ? "1 card" : `${n} cards`
   */
  countLabel?: (n: number) => string;
  /**
   * A lane's count as its header shows it.
   * @default the number, `"99+"` past 99
   */
  formatCount?: (n: number) => string;
  /**
   * Make a card a real link. A card with an href renders as an `<a>` (or
   * `itemLinkRender`): a click, Enter, and every modifier click are the
   * browser's own, and `onCardActivate` is not called for it. Space still
   * picks it up.
   * @default undefined
   */
  getItemHref?: (item: T) => string | undefined;
  /**
   * The element a card link renders — a router link such as `<Link />`. It
   * receives the `href` and the board's props.
   * @default <a />
   */
  itemLinkRender?: React.ReactElement;
  /**
   * Activate a card (open its record). Cards without an href are real
   * buttons; a card with one is a link and never calls this.
   * @default undefined
   */
  onCardActivate?: (item: T, event: React.SyntheticEvent) => void;
  /**
   * Open a card's record in place — a peek beside the board — from EVERY card. A card without an
   * href is a button that calls it; a card with one stays a real link, and a plain click (or
   * Enter) calls this instead of following it, while ⌘/Ctrl/Shift and middle clicks still open the
   * link where the browser would. Wins over `onCardActivate`.
   * @default undefined
   */
  onCardOpen?: (item: T, event: React.SyntheticEvent) => void;
  /**
   * The card whose record is open beside the board (a peek): it carries `data-peek-active`, takes
   * the accent wash, and scrolls into view (`block: "nearest"`) when it changes.
   * @default undefined
   */
  activeItemId?: string | null;
  /**
   * Lanes the host has hidden, listed under a "Hidden columns" heading after the last lane (and
   * before `trailing`); choosing one calls `onShowColumn`.
   * @default undefined
   */
  hiddenColumns?: readonly BoardHiddenColumn[];
  /**
   * Show a hidden lane again — the host puts it back in `columns`.
   * @default undefined
   */
  onShowColumn?: (id: string) => void;
  /**
   * Hide a lane — from "Hide column" in the ⋯ menu of a lane marked `hideable`. The host takes it
   * out of `columns` and lists it in `hiddenColumns`.
   * @default undefined
   */
  onHideColumn?: (id: string) => void;
  /**
   * The hidden-lanes list's heading.
   * @default "Hidden columns"
   */
  hiddenColumnsLabel?: string;
  /**
   * The lane menu's hide item.
   * @default "Hide column"
   */
  hideColumnLabel?: string;
  /**
   * Show "+ Add" after each lane's last card (or as an empty lane's action) and call this with the lane's id — the host opens its create
   * form with the lane's status filled in.
   * @default undefined
   */
  onAdd?: (columnId: string) => void;
  /**
   * The add button's label ("Add task").
   * @default "Add card"
   */
  addLabel?: string | ((column: BoardColumn<T>) => string);
  /**
   * Where a lane's add button sits: a full-width row after its last card, or an icon button in
   * the lane header beside the ⋯ menu (`addLabel` becomes its accessible name and tooltip).
   * @default "footer"
   */
  addPlacement?: "footer" | "header";
  /**
   * Content before the first lane, inside the sideways scroller and as wide as a lane — a
   * `BoardLane` of suggestions. It is never a drop target.
   * @default undefined
   */
  leading?: React.ReactNode;
  /**
   * Content after the last lane, inside the sideways scroller — a list of hidden lanes, an
   * "Add lane" button.
   * @default undefined
   */
  trailing?: React.ReactNode;
  /**
   * Open the board on its first lane with cards instead of an empty one: on a phone, where a lane
   * fills the screen. It moves once, at once, when the lanes have loaded, and only if that lane is
   * not in view and nobody has scrolled yet; focus stays where it is. From 768px the lane stops
   * 40px in, clear of the faded edge; on a phone it starts at the edge. A `leading` lane counts as
   * one with cards. Give the board a new `key` to have it open again.
   * @default false
   */
  openOnFirstCard?: boolean;
  /**
   * Let the user collapse a lane to a slim strip from its header's ⋯ menu.
   * @default true
   */
  collapsible?: boolean;
  /**
   * The collapsed lanes' ids, controlled. Pair with `onCollapsedChange`.
   * @default undefined
   */
  collapsedColumns?: readonly string[];
  /**
   * Called with the collapsed lanes' ids when the user collapses or expands one.
   * @default undefined
   */
  onCollapsedChange?: (ids: string[]) => void;
  /**
   * A lane's own actions, listed in its header's ⋯ menu; the ⋯ hides when a lane has none. Collapse is its own icon button left of the ⋯.
   * @default undefined
   */
  getColumnActions?: (column: BoardColumn<T>) => RowAction[];
  /**
   * Raise an error toast when `onMove` rejects. A function builds the toast's title from the
   * card's label; `false` leaves the rejection to the announcement alone.
   * @default (label) => `Couldn't move ${label}`
   */
  moveErrorToast?: false | ((label: string, error: unknown) => React.ReactNode);
  /**
   * The board's height: `"fill"` runs the lanes from where the board starts to the bottom of its
   * page's scroll area (cards scroll inside each lane, the page does not scroll); `"auto"` sizes lanes to
   * their cards up to `columnMaxHeight`; any other value is a CSS length.
   * @default "fill", or "auto" when `columnMaxHeight` is set
   */
  height?: "fill" | "auto" | (string & {});
  /**
   * Extra space kept below a `"fill"` board, as a CSS length. The page's own bottom padding and
   * anything laid out after the board are measured already; this is only for room on top of that.
   * @default "0px"
   */
  fillOffset?: string;
  /**
   * Every lane's width as a CSS length, fixed: the board scrolls sideways when they overflow. Left
   * out, the lanes share the board's width: 20rem each while there is room, giving way together to
   * 13.25rem so more of them stand side by side, and only then scrolling. A collapsed lane never
   * stretches the others past 20rem. On a phone every lane is 17rem, so the next one
   * shows beside it.
   * @default undefined
   */
  columnWidth?: string;
  /**
   * Maximum height of a lane's card list on an `"auto"` board, as a CSS length.
   * @default "calc(100dvh - 16rem)"
   */
  columnMaxHeight?: string;
  /**
   * Room kept under each lane's last card, as a CSS length: what floats over the board's foot (a
   * composer's pill) then never covers it at the lane's end.
   * @default "0.5rem"
   */
  endRoom?: string;
  /**
   * Extra per-column header action (a filter menu, an add button) rendered
   * in the lane header, before its ⋯ menu.
   * @default undefined
   */
  renderColumnAction?: (column: BoardColumn<T>) => React.ReactNode;
  /**
   * Turn off pointer and touch dragging (the keyboard move and the menu remain).
   * @default false
   */
  dragDisabled?: boolean;
  /**
   * Turn off every move — drag and keyboard. Cards still open and keep their
   * own actions.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Whether one card can move — `readOnly` for a single card (a view-only record on an editable
   * board). A card answering `false` cannot be picked up by pointer, touch or Space, keeps the
   * default cursor and is not announced as draggable; it still opens, keeps its ⋯ actions and
   * stays in roving focus. Other cards still move around it.
   * @default undefined (every card can move)
   */
  canMoveItem?: (item: T) => boolean;
  /**
   * How a lane with no cards shows. `compact`: its header over a 48px drop target with "+" (when
   * the board has `onAdd`), never a tall "Nothing here" box. `collapse`: it leaves the board for
   * the Hidden columns list — choosing it there brings it back, a card dragged onto it there
   * lands in it, and a lane a move empties stays on the board (compact) rather than jumping
   * away under the pointer. Either way the compact target replaces the lane's `empty` and
   * `emptyState`. Unset, an empty lane shows its `empty` state as before. A lane with a count, a
   * loading lane or one that pages more is never empty.
   * @default undefined
   */
  emptyLane?: "compact" | "collapse";
  /**
   * `last` puts the lane marked `noValue` after every other lane, and lets it collapse even on a
   * board that is not `collapsible`. Unset, lanes keep the order given.
   * @default undefined
   */
  noValueLane?: "last";
  /**
   * The board is loading its first data: lane shells with skeleton titles stand in for the
   * lanes, with no cards and no counts — one skeleton for the whole load, never a skeleton card
   * under a lane that says "0". `columns` is ignored meanwhile.
   * @default false
   */
  loading?: boolean;
  /**
   * How many lane shells `loading` shows — the number of lanes the board will have.
   * @default 4
   */
  loadingLanes?: number;
  /**
   * The lines the cards have (`BoardCardSkeleton`'s `lines`): the grey cards a lane shows while it
   * loads are as tall as the real ones, so the board doesn't jump when they arrive.
   * @default a task's or a deal's card: place, title, foot and face
   */
  cardLines?: BoardCardLines;
  /**
   * Accessible name for the board.
   * @default "Board"
   */
  "aria-label"?: string;
  /**
   * Extra classes for the board root.
   * @default undefined
   */
  className?: string;
  /**
   * Ref forwarded to the board root (`data-slot="board"`).
   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
}

type Lists = Record<string, string[]>;
interface Position {
  container: string;
  index: number;
}

/** The plain-text name of a lane: its `label`, else a string `title`, else its `id`. */
function laneLabel<T>(column: BoardColumn<T>): string {
  if (column.label !== undefined) return column.label;
  return typeof column.title === "string" ? column.title : column.id;
}

/** Sentence case for a label that opens an announcement. */
function upperFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "1 card" / "4 cards" — the lane's count in words. */
function cardCount(n: number): string {
  return `${n} ${n === 1 ? "card" : "cards"}`;
}

/** `lists` with `id` moved to `to` (its index counted without the card itself). */
function moveInLists(lists: Lists, id: string, to: Position): Lists {
  const next: Lists = {};
  for (const [key, ids] of Object.entries(lists))
    next[key] = ids.filter((other) => other !== id);
  const target = next[to.container] ?? [];
  const index = Math.max(0, Math.min(to.index, target.length));
  next[to.container] = [...target.slice(0, index), id, ...target.slice(index)];
  return next;
}

function positionIn(lists: Lists, id: string): Position | null {
  for (const [container, ids] of Object.entries(lists)) {
    const index = ids.indexOf(id);
    if (index !== -1) return { container, index };
  }
  return null;
}

/** Props for the internal card surface. */
interface BoardCardSurfaceProps extends React.HTMLAttributes<HTMLElement> {
  href?: string;
  linkRender?: React.ReactElement;
  ref?: React.Ref<HTMLElement>;
}

/**
 * The card's activator, stretched over the card beneath its content: a `role="button"` div, or —
 * with an `href` — a link rendered through `linkRender` (default `<a />`). The card's own props
 * (its `href` above all) win over the link template's, exactly as `DataList`'s row link does.
 */
function BoardCardSurface({
  href,
  linkRender,
  ref,
  ...props
}: BoardCardSurfaceProps) {
  const template = href ? (linkRender ?? <AppLink />) : undefined;
  return useRender({
    defaultTagName: "div",
    render: template
      ? (renderProps) => {
          const own = template.props as { ref?: React.Ref<HTMLElement> };
          return React.cloneElement(template, {
            ...(mergeProps(own as object, renderProps) as object),
            // `mergeProps` does not merge refs: the template's own ref and the card's both land.
            ref: mergeRefs(
              own.ref,
              (renderProps as { ref?: React.Ref<HTMLElement> }).ref,
            ),
          } as object);
        }
      : undefined,
    ref,
    props: mergeProps<"div">(
      href
        ? ({ href, draggable: false } as React.ComponentProps<"div">)
        : { role: "button" },
      props,
    ),
  });
}

/**
 * A card's ⋯ trigger: shown on hover, on the card's focus, while open, and always on touch. It sits
 * over the card's date (`BoardCard` names the anchor and fades the date), or at the card's top end
 * when the card has no date or the browser has no anchor positioning.
 */
const CARD_MENU_CLASS =
  "absolute end-3 top-2 z-10 supports-[anchor-scope:all]:group-has-data-[slot=board-card-date]/board-card:end-[anchor(end)] supports-[anchor-scope:all]:group-has-data-[slot=board-card-date]/board-card:top-[calc(anchor(center)-0.75rem)] supports-[anchor-scope:all]:group-has-data-[slot=board-card-date]/board-card:[position-anchor:--board-card-date] opacity-0 transition-opacity duration-instant ease-standard group-hover/board-card:opacity-100 group-has-[[data-slot=board-card-surface]:focus-visible]/board-card:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100";

/** The card chrome, shared by a resting card and the lifted one. */
const cardClasses =
  "group/board-card relative flex min-w-0 flex-col rounded-block bg-surface px-3 py-2.5 text-start text-sm text-card-foreground [anchor-scope:--board-card-date] select-none [-webkit-touch-callout:none]";

/**
 * How far in `openOnFirstCard` stops a lane from `md` up: past the scroller's faded edge (at most
 * 32px), so the lane's own edge reads whole.
 */
const FADE_CLEARANCE_PX = 40;

/** How long after a keyboard drop the host's lists may still draw the card again. */
const REFOCUS_MS = 2000;

/** A lane's width where the board has room, and the narrowest it gives way to (212px: a card's two-line
 * title and its footer still read). */
const LANE_WIDTH = "20rem";
const LANE_MIN_WIDTH = "13.25rem";
/** Every lane, the leading one and a loading one: they share the board's width between those two. A
 * phone's are 272px, so the next lane shows beside the one being read. */
const LANE_BOX =
  "flex min-w-(--board-column-min) shrink grow-0 basis-(--board-column-width) flex-col max-md:min-w-0 max-md:shrink-0 max-md:basis-68 max-md:snap-start";

/** A lane's header row, shared by the board's lanes, `BoardLane` and the loading lanes. */
const LANE_HEAD =
  "flex h-8 min-w-0 shrink-0 items-center gap-2 px-1 text-small";

/** An empty lane's plain box. */
function LaneEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-slot="board-column-empty"
      className="grid h-18 shrink-0 place-items-center rounded-block bg-foreground/[0.025] px-3 text-center text-xs text-muted-foreground"
    >
      {children}
    </div>
  );
}

/** Props accepted by `BoardLane`. */
export interface BoardLaneProps extends React.ComponentProps<"section"> {
  /** The lane's name; also the region's accessible name, with its count. */
  name: string;
  /** How many cards it holds. At 0 the lane shows `empty` in place of its children. */
  count: number;
  /**
   * The mark before the name — a status glyph, a stage dot.
   * @default undefined
   */
  mark?: React.ReactNode;
  /**
   * What the lane adds up to, muted at the header's end ("₹1.8 Cr").
   * @default undefined
   */
  total?: React.ReactNode;
  /**
   * A lane that asks for less attention (Suggested): its header is muted.
   * @default false
   */
  quiet?: boolean;
  /**
   * A control at the header's end — the button that folds the lane.
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * What an empty lane says.
   * @default "Nothing here"
   */
  empty?: React.ReactNode;
}

/**
 * `BoardLane` — one plain lane on its own: a mark, a name, a count, an optional total and control,
 * then its cards. It has no drag: the lanes a card moves between are the `Board`'s `columns`. Use
 * it for the lane beside them (the board's `leading` slot) or a still board.
 *
 * @example
 * <Board leading={<BoardLane name="Suggested" count={2} quiet action={<FoldButton />}>{cards}</BoardLane>} … />
 */
export function BoardLane({
  name,
  count,
  mark,
  total,
  quiet = false,
  action,
  empty = "Nothing here",
  children,
  className,
  ...props
}: BoardLaneProps) {
  return (
    <section
      data-slot="board-lane"
      data-quiet={quiet ? "" : undefined}
      aria-label={`${name}, ${cardCount(count)}`}
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    >
      <header className={cn(LANE_HEAD, quiet && "text-muted-foreground")}>
        {mark != null ? (
          <span className="flex shrink-0 items-center [&>svg]:size-4">
            {mark}
          </span>
        ) : null}
        <span className="min-w-0 truncate font-medium">{name}</span>
        <span aria-hidden="true" className="text-muted-foreground tabular-nums">
          {displayCount(count)}
        </span>
        {total != null || action != null ? (
          <span className="ms-auto flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums">
            {total}
            {action}
          </span>
        ) : null}
      </header>
      <div className="mt-1 flex min-w-0 flex-col gap-2">
        {count > 0 ? children : <LaneEmpty>{empty}</LaneEmpty>}
      </div>
    </section>
  );
}

/**
 * `Board` — kanban lanes: full-height lanes whose cards scroll inside them, sticky lane headers
 * with a collapse menu, "+ Add" after each lane's last card, empty lanes as a plain "Nothing here" box and a "Drop here" zone while dragging,
 * per-lane skeletons and load-on-scroll paging. Cards drag live (a mouse drag, or a 250ms touch
 * long-press) with lift, make-room and settle motion and edge auto-scroll; Space, the arrows,
 * Space and Escape move them from the keyboard; every card's ⋯ menu lists its actions. Moves are optimistic and roll back with a toast when `onMove` rejects. On a phone the
 * lanes keep their headers and swipe sideways, with a dot for each under them. The host renders card content and owns the move.
 *
 * @example
 * <Board
 *   aria-label="Tasks"
 *   columns={statuses.map((s) => ({ id: s.id, title: s.label, items: tasksBy[s.id] }))}
 *   getItemId={(task) => task.id}
 *   getItemLabel={(task) => task.title}
 *   renderCard={(task) => <BoardCard surface={false} title={task.title} due={task.dueAt} />}
 *   onMove={({ id, to }) => api.moveTask(id, to.container, to.index)}
 *   onAdd={(status) => openCreate({ status })}
 *   addLabel="Add task"
 * />
 */
export function Board<T>({
  columns: givenColumns,
  getItemId,
  renderCard,
  onMove,
  laneOrder = "manual",
  placeFor,
  getItemLabel,
  getItemActions,
  actionsLabel = defaultActionsLabel,
  countLabel = cardCount,
  formatCount = displayCount,
  getItemHref,
  itemLinkRender,
  onCardActivate: onCardActivateProp,
  onCardOpen,
  activeItemId,
  hiddenColumns,
  onShowColumn,
  onHideColumn,
  hiddenColumnsLabel = "Hidden columns",
  hideColumnLabel = "Hide column",
  onAdd,
  addLabel = "Add card",
  addPlacement = "footer",
  leading,
  trailing,
  openOnFirstCard = false,
  collapsible = true,
  collapsedColumns,
  onCollapsedChange,
  getColumnActions,
  moveErrorToast = (label) => `Couldn't move ${label}`,
  height,
  fillOffset = "0px",
  columnWidth,
  columnMaxHeight,
  endRoom,
  renderColumnAction,
  dragDisabled = false,
  readOnly: boardReadOnly = false,
  canMoveItem,
  emptyLane,
  noValueLane,
  loading: boardLoading = false,
  loadingLanes = 4,
  cardLines,
  "aria-label": ariaLabel = "Board",
  className,
  ref,
}: BoardProps<T>) {
  // A card's activation: the in-place open when the host asked for one, else the plain activation.
  const onCardActivate = onCardOpen ?? onCardActivateProp;
  // `noValueLane="last"`: the "No value" lane after every other one.
  const columns = React.useMemo(
    () =>
      noValueLane === "last" && givenColumns.some((column) => column.noValue)
        ? [
            ...givenColumns.filter((column) => !column.noValue),
            ...givenColumns.filter((column) => column.noValue),
          ]
        : givenColumns,
    [givenColumns, noValueLane],
  );
  // `emptyLane="collapse"`: lanes the user brought back from the hidden list, and lanes a move
  // emptied, stay on the board while it lives.
  const [keptEmpty, setKeptEmpty] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const keepLane = (id: string) =>
    setKeptEmpty((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  /**
   * Bring a waiting lane back from the hidden list: it renders, scrolls into view, and focus
   * moves to its header's first control (the list button that had it goes away).
   */
  const revealLane = (id: string) => {
    flushSync(() => keepLane(id));
    const lane = rootRef.current?.querySelector<HTMLElement>(
      `:is([data-slot="board-column"], [data-slot="board-column-collapsed"])[data-board-lane="${CSS.escape(id)}"]`,
    );
    if (!lane) return;
    lane.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
    // A collapsed lane is itself the expand button; an open lane focuses its header's first
    // control, or the lane itself when it has none.
    const control =
      lane.dataset.slot === "board-column-collapsed"
        ? lane
        : lane.querySelector<HTMLElement>("header button");
    if (!control) lane.setAttribute("tabindex", "-1");
    (control ?? lane).focus({ preventScroll: true });
  };
  const isMobile = useMediaQuery("(max-width: 767px)");
  const reducedMotion = usePrefersReducedMotion();
  const { announce, Announcer } = useAnnouncer();
  const resolvedHeight = height ?? (columnMaxHeight ? "auto" : "fill");
  const fill = resolvedHeight !== "auto";

  // ---- collapse -------------------------------------------------------------------------------
  const declaredCollapsed = (column: BoardColumn<T>) =>
    column.defaultCollapsed ?? false;
  const [ownCollapsed, setOwnCollapsed] = React.useState<readonly string[]>(
    () => columns.filter(declaredCollapsed).map((column) => column.id),
  );
  const collapsedIds = collapsedColumns ?? ownCollapsed;
  const setCollapsed = (id: string, collapse: boolean) => {
    const next = collapse
      ? [...collapsedIds.filter((other) => other !== id), id]
      : collapsedIds.filter((other) => other !== id);
    if (collapsedColumns === undefined) setOwnCollapsed(next);
    onCollapsedChange?.(next);
  };
  const isCollapsed = (column: BoardColumn<T>) =>
    collapsedIds.includes(column.id);
  /** Columns declared collapsed stay read-only even while expanded to view. */
  const isReadOnly = (column: BoardColumn<T>) =>
    boardReadOnly || declaredCollapsed(column);
  const canReceive = (column: BoardColumn<T>) =>
    column.droppable !== false && !isReadOnly(column);
  /**
   * A move may land in `column` when it receives drops, or when it is the card's own lane:
   * `droppable: false` means "never a target", not "cards cannot leave or reorder".
   */
  const canTarget = (column: BoardColumn<T>, fromContainer: string) =>
    canReceive(column) || (column.id === fromContainer && !isReadOnly(column));

  /** "Open, 14 tasks" — the lane's accessible name, from its total. */
  const laneName = (column: BoardColumn<T>) =>
    `${laneLabel(column)}, ${countLabel(laneCount(column))}`;
  // A folded lane says what it shows: its summary ("Won, 7 in January") when it has one.
  const foldedName = (column: BoardColumn<T>) => {
    const summary =
      column.collapsedSummaryLabel ??
      (typeof column.collapsedSummary === "string"
        ? column.collapsedSummary
        : undefined);
    return summary != null
      ? `${laneLabel(column)}, ${summary}`
      : laneName(column);
  };

  // A lane whose title is a node has no name to read unless the host gives one.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    for (const column of columns)
      if (column.label === undefined && typeof column.title !== "string")
        console.warn(
          `Board: column "${column.id}" has a non-string title and no \`label\`; its accessible name falls back to the id.`,
        );
  }, [columns]);

  // ---- lists: the host's, an optimistic move over them, and a drag over that ------------------
  const baseLists = React.useMemo(() => {
    const record: Lists = {};
    for (const column of columns)
      record[column.id] = column.items.map(getItemId);
    return record;
  }, [columns, getItemId]);
  const baseSignature = JSON.stringify(baseLists);
  const itemsById = React.useMemo(() => {
    const map = new Map<string, { item: T; column: BoardColumn<T> }>();
    for (const column of columns)
      for (const item of column.items)
        map.set(getItemId(item), { item, column });
    return map;
  }, [columns, getItemId]);
  const columnsById = new Map(columns.map((column) => [column.id, column]));
  /** A card can move unless its lane is read-only or the host locked it (`canMoveItem`). */
  const movePending = React.useRef(false);
  const isMovable = (id: string) => {
    const entry = itemsById.get(id);
    return (
      !movePending.current &&
      entry !== undefined &&
      !isReadOnly(entry.column) &&
      (canMoveItem?.(entry.item) ?? true)
    );
  };

  // An optimistic move holds until the host's data changes (it applied the move, or something
  // newer arrived) or the move is rejected. It ends for good then: lists that later come back to
  // what they were before the move (an undo) show as they are, never the move again.
  const [optimistic, setOptimistic] = React.useState<{
    lists: Lists;
    base: string;
  } | null>(null);
  const [seenBase, setSeenBase] = React.useState(baseSignature);
  if (seenBase !== baseSignature) {
    setSeenBase(baseSignature);
    if (optimistic) setOptimistic(null);
  }
  const lists =
    optimistic && optimistic.base === baseSignature
      ? optimistic.lists
      : baseLists;
  const listsRef = React.useRef(lists);
  listsRef.current = lists;
  /**
   * A lane's count as shown (header, accessible name): the host's total moved by
   * what an optimistic move took out of or put into the lane, so the counts travel with the cards
   * until the host confirms, and snap back with them when the move is rejected.
   */
  const laneCount = (column: BoardColumn<T>) =>
    Math.max(
      0,
      (column.count ?? column.items.length) +
        (lists[column.id]?.length ?? 0) -
        (baseLists[column.id]?.length ?? 0),
    );
  const sorted = laneOrder === "sorted";
  /** A lane's size as spoken with a position: its cards here plus those the host hasn't loaded. */
  const laneSize = (container: string, here: number) =>
    here +
    Math.max(
      0,
      (columnsById.get(container)?.count ?? 0) -
        (baseLists[container]?.length ?? 0),
    );
  const [pendingIds, setPendingIds] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const cardLabel = (id: string) => {
    const entry = itemsById.get(id);
    return entry && getItemLabel ? getItemLabel(entry.item) : "card";
  };
  const laneLabelById = (container: string) => {
    const column = columnsById.get(container);
    return column ? laneLabel(column) : container;
  };

  const commitMove = (asked: DragReorderMove) => {
    // Sorted: from the lane the card is in now, which may have changed while it was held.
    const now = sorted ? positionIn(listsRef.current, asked.id) : null;
    const move = now ? { ...asked, from: now } : asked;
    const destination = columnsById.get(move.to.container);
    if (
      !isMovable(move.id) ||
      !destination ||
      !canTarget(destination, move.from.container)
    )
      return;
    // Sorted: put back where it was lifted, or dropped on the lane it is in now, is no move, so a
    // change somebody made meanwhile is never undone by letting go.
    if (
      sorted &&
      (move.to.container === move.from.container ||
        move.to.container === asked.from.container)
    ) {
      announce(
        `${upperFirst(cardLabel(move.id))} stays in ${laneLabelById(move.from.container)}`,
      );
      return;
    }
    if (
      move.from.container === move.to.container &&
      move.from.index === move.to.index
    )
      return;
    const next = moveInLists(listsRef.current, move.id, move.to);
    if (
      emptyLane === "collapse" &&
      (next[move.from.container]?.length ?? 0) === 0
    )
      keepLane(move.from.container);
    setOptimistic({ lists: next, base: baseSignature });
    const count = laneSize(
      move.to.container,
      next[move.to.container]?.length ?? 0,
    );
    const label = cardLabel(move.id);
    announce(
      move.from.container === move.to.container
        ? `Moved ${label} to position ${move.to.index + 1} of ${count}`
        : `Moved ${label} to ${laneLabelById(move.to.container)}${sorted ? "" : `, position ${move.to.index + 1} of ${count}`}`,
    );
    movePending.current = true;
    let result: void | Promise<void>;
    try {
      result = onMove(move);
    } catch (error) {
      result = Promise.reject(error);
    }
    if (result == null || typeof result.then !== "function") {
      movePending.current = false;
      return;
    }
    setPendingIds((prev) => new Set(prev).add(move.id));
    const settle = () => {
      movePending.current = false;
      setPendingIds((prev) => {
        const nextSet = new Set(prev);
        nextSet.delete(move.id);
        return nextSet;
      });
    };
    result.then(settle, (error: unknown) => {
      settle();
      setOptimistic(null);
      announce(
        `Move rejected — ${label} stays in ${laneLabelById(move.from.container)}`,
      );
      if (moveErrorToast !== false)
        toast.add({
          type: "error",
          title: moveErrorToast(label, error),
          description: error instanceof Error ? error.message : undefined,
        });
    });
  };

  const commitMoveRef = React.useRef(commitMove);
  commitMoveRef.current = commitMove;

  // ---- keyboard move (a ghost position, committed on drop) ------------------------------------
  const [lifted, setLifted] = React.useState<{
    id: string;
    from: Position;
    to: Position;
  } | null>(null);
  const liftedRef = React.useRef(lifted);
  liftedRef.current = lifted;
  React.useEffect(() => {
    if (!lifted) return;
    const target = columnsById.get(lifted.to.container);
    if (
      !isMovable(lifted.id) ||
      !target ||
      !canTarget(target, lifted.from.container)
    ) {
      setLifted(null);
      announce(
        movePending.current
          ? "Move cancelled — the previous move is still saving"
          : "Move cancelled — permissions changed",
      );
    }
  });

  /** Where the host's sort will put a card in a lane of `count` others, when it says. */
  const sortedPlace = (id: string, container: string, count: number) => {
    const entry = sorted ? itemsById.get(id) : undefined;
    const at = entry && placeFor?.(entry.item, container);
    return at === undefined ? undefined : Math.max(0, Math.min(at, count));
  };

  // ---- pointer drag ---------------------------------------------------------------------------
  const [drag, setDrag] = React.useState<{
    id: string;
    from: Position;
    over: Position | null;
    width: number;
    height: number;
    x: number;
    y: number;
  } | null>(null);
  const dragRef = React.useRef(drag);
  dragRef.current = drag;
  const dragGeometry = React.useRef({ offsetX: 0, offsetY: 0 });
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const laneBodies = React.useRef(new Map<string, HTMLElement>());
  const edgeDwell = React.useRef<{ side: -1 | 1; since: number } | null>(null);
  const [settling, setSettling] = React.useState(false);

  // What the lanes show: the committed (or optimistic) lists, the keyboard ghost, the pointer gap.
  const display: Lists = lifted
    ? moveInLists(lists, lifted.id, lifted.to)
    : drag
      ? Object.fromEntries(
          Object.entries(lists).map(([key, ids]) => [
            key,
            ids.filter((id) => id !== drag.id),
          ]),
        )
      : lists;

  const placeOverlay = (point: PointerDragPoint) => {
    const node = overlayRef.current;
    if (!node) return;
    node.style.setProperty(
      "--drag-x",
      `${point.x - dragGeometry.current.offsetX}px`,
    );
    node.style.setProperty(
      "--drag-y",
      `${point.y - dragGeometry.current.offsetY}px`,
    );
  };

  /** Which lane and slot the pointer is over, or null outside every droppable lane. */
  const hitTest = (point: PointerDragPoint): Position | null => {
    const current = dragRef.current;
    if (!current) return null;
    const under = document.elementFromPoint(point.x, point.y);
    const laneNode = under?.closest<HTMLElement>("[data-board-lane]");
    if (!laneNode || !scrollerRef.current?.contains(laneNode)) return null;
    const container = laneNode.dataset.boardLane!;
    const column = columnsById.get(container);
    if (!column || !canReceive(column)) return null;
    const ids = (listsRef.current[container] ?? []).filter(
      (id) => id !== current.id,
    );
    // A sorted lane has one place for its own card: the one it has.
    const own = sorted ? positionIn(listsRef.current, current.id) : null;
    if (own?.container === container) return own;
    const place = sortedPlace(current.id, container, ids.length);
    if (place !== undefined) return { container, index: place };
    const body = laneBodies.current.get(container);
    if (!body || laneNode.hasAttribute("data-board-strip"))
      return { container, index: ids.length };
    const origin = body.getBoundingClientRect().top - body.scrollTop;
    let index = 0;
    for (const card of body.querySelectorAll<HTMLElement>(
      "[data-board-card-id]",
    )) {
      if (origin + card.offsetTop + card.offsetHeight / 2 < point.y) index += 1;
      else break;
    }
    return { container, index: Math.min(index, ids.length) };
  };

  const pointerDrag = usePointerDrag({
    disabled: dragDisabled,
    onStart: (id, element, point) => {
      if (liftedRef.current) return false;
      const from = positionIn(listsRef.current, id);
      if (!from || !isMovable(id)) return false;
      const rect = element.getBoundingClientRect();
      dragGeometry.current = {
        offsetX: point.x - rect.left,
        offsetY: point.y - rect.top,
      };
      setDrag({
        id,
        from,
        over: from,
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top,
      });
      announce(
        `Picked up ${cardLabel(id)} in ${laneLabelById(from.container)}. Release over a lane to drop it, or press Escape to cancel`,
      );
      return true;
    },
    onFrame: (point) => {
      placeOverlay(point);
      const scroller = scrollerRef.current;
      if (scroller) {
        if (isMobile) {
          // On a phone, holding the card at the screen edge turns to the next lane, one lane per
          // dwell.
          const rect = scroller.getBoundingClientRect();
          const side =
            point.x < rect.left + 24 ? -1 : point.x > rect.right - 24 ? 1 : 0;
          if (side === 0) edgeDwell.current = null;
          else if (!edgeDwell.current || edgeDwell.current.side !== side)
            edgeDwell.current = { side, since: performance.now() };
          else if (performance.now() - edgeDwell.current.since > 450) {
            const direction =
              getComputedStyle(scroller).direction === "rtl" ? -side : side;
            scroller.scrollBy({
              left: direction * lanePitch(scroller),
              behavior: reducedMotion ? "auto" : "smooth",
            });
            edgeDwell.current = { side, since: performance.now() + 400 };
          }
        } else {
          edgeScroll(scroller, point, "x");
        }
      }
      const over = hitTest(point);
      const body = over ? laneBodies.current.get(over.container) : undefined;
      if (body) edgeScroll(body, point, "y");
      const current = dragRef.current;
      if (
        current &&
        (current.over?.container !== over?.container ||
          current.over?.index !== over?.index)
      )
        setDrag({ ...current, over });
    },
    onDrop: () => {
      const current = dragRef.current;
      if (!current) return;
      const target = current.over;
      const finish = () => {
        setSettling(false);
        setDrag(null);
        if (target)
          commitMoveRef.current({
            id: current.id,
            from: current.from,
            to: target,
            input: "pointer",
          });
        else announce(`${upperFirst(cardLabel(current.id))} returned`);
      };
      const gap = document.querySelector<HTMLElement>(
        '[data-slot="board-card-placeholder"]',
      );
      const overlay = overlayRef.current;
      if (reducedMotion || !gap || !overlay || !target) {
        finish();
        return;
      }
      const rect = gap.getBoundingClientRect();
      // A place further down a long lane is out of sight: the card never flies off after it.
      const lane = laneBodies.current
        .get(target.container)
        ?.getBoundingClientRect();
      if (lane && (rect.top < lane.top || rect.top > lane.bottom)) {
        finish();
        return;
      }
      // Settle: glide the lifted card into its gap, then commit.
      setSettling(true);
      overlay.style.setProperty("--drag-x", `${rect.left}px`);
      overlay.style.setProperty("--drag-y", `${rect.top}px`);
      window.setTimeout(finish, 180);
    },
    onCancel: () => {
      const current = dragRef.current;
      setDrag(null);
      if (current)
        announce(
          `Move cancelled. ${upperFirst(cardLabel(current.id))} stays in ${laneLabelById(current.from.container)}`,
        );
    },
  });

  // ---- roving focus across the ragged card grid -----------------------------------------------
  const [activeCard, setActiveCard] = React.useState<string | null>(null);
  const [openMenuCard, setOpenMenuCard] = React.useState<string | null>(null);
  const hiddenHeadingId = React.useId();
  // Cards whose ⋯ menu has mounted (pointed at once): kept, so it never swaps under the pointer.
  const [armedMenus, setArmedMenus] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  /** A card's ⋯ trigger, whichever form it has now (read when the key is handed over). */
  const cardMenuTrigger = (
    id: string,
  ): React.RefObject<HTMLElement | null> => ({
    get current() {
      return (
        cardNodes.current
          .get(id)
          ?.querySelector<HTMLElement>('[data-slot="board-card-menu"]') ?? null
      );
    },
  });
  const armMenu = (id: string) => {
    if (armedMenus.has(id)) return;
    flushSync(() => setArmedMenus((current) => new Set(current).add(id)));
  };
  // Card activators (focus targets) and card nodes (the FLIP and hit-test boxes), by card id. One
  // stable ref callback per card: an inline arrow would detach and re-attach on every render.
  const cardRefs = React.useRef(new Map<string, HTMLElement>());
  const cardNodes = React.useRef(new Map<string, HTMLElement>());
  // The open record's card comes into view (the peek walks the board with ↑/↓).
  React.useEffect(() => {
    if (activeItemId == null) return;
    cardNodes.current
      .get(activeItemId)
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [activeItemId]);
  const refCallbacks = React.useRef(
    new Map<string, (node: HTMLElement | null) => void>(),
  );
  const stableRef = (
    kind: "surface" | "node",
    id: string,
  ): ((node: HTMLElement | null) => void) => {
    const key = `${kind}:${id}`;
    let callback = refCallbacks.current.get(key);
    if (!callback) {
      const map = kind === "surface" ? cardRefs.current : cardNodes.current;
      callback = (node) => {
        if (node) map.set(id, node);
        else if (map.get(id)?.isConnected !== true) map.delete(id);
      };
      refCallbacks.current.set(key, callback);
    }
    return callback;
  };
  const uid = React.useId();
  const contentId = (id: string) => `${uid}-card-${encodeURIComponent(id)}`;
  /**
   * A lane with nothing in it: no cards loaded, held or arriving (the keyboard ghost, an
   * optimistic move), no count, not loading and no further page.
   */
  const isEmptyLane = (column: BoardColumn<T>) =>
    !column.loading &&
    !column.loadMore?.hasMore &&
    laneCount(column) === 0 &&
    (lists[column.id]?.length ?? 0) === 0 &&
    (display[column.id]?.length ?? 0) === 0;
  /** `emptyLane="collapse"`: an empty lane waits in the Hidden columns list instead. */
  const isAutoHidden = (column: BoardColumn<T>) =>
    emptyLane === "collapse" &&
    !keptEmpty.has(column.id) &&
    isEmptyLane(column);
  const laneColumns = columns.filter((column) => !isAutoHidden(column));
  const autoHiddenColumns = columns.filter(isAutoHidden);
  const hiddenCount = (hiddenColumns?.length ?? 0) + autoHiddenColumns.length;
  const visibleColumns = laneColumns.filter((column) => !isCollapsed(column));
  const firstCardId = visibleColumns.flatMap(
    (column) => display[column.id] ?? [],
  )[0];
  const activeCardStillVisible =
    activeCard !== null &&
    visibleColumns.some((column) =>
      (display[column.id] ?? []).includes(activeCard),
    );
  const rovingTarget =
    (activeCardStillVisible ? activeCard : null) ?? firstCardId ?? null;

  const focusCard = React.useCallback((id: string | undefined) => {
    if (!id) return;
    setActiveCard(id);
    cardRefs.current.get(id)?.focus();
  }, []);

  // A keyboard move re-parents the card when it changes lane; keep focus on it.
  const moved = React.useRef<{ id: string; at: number } | null>(null);
  React.useLayoutEffect(() => {
    if (!lifted) return;
    const node = cardRefs.current.get(lifted.id);
    if (node && document.activeElement !== node) node.focus();
    node?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [lifted]);
  // Dropped, it is drawn again in its new lane, and once more when the host's lists answer: a card
  // that leaves the page takes the focus with it, so it is given back.
  React.useLayoutEffect(() => {
    const last = moved.current;
    if (!last || lifted) return;
    if (performance.now() - last.at > REFOCUS_MS) moved.current = null;
    else if (document.activeElement === document.body)
      cardRefs.current.get(last.id)?.focus({ preventScroll: true });
  });
  // Unless the reader has pressed somewhere else since.
  React.useEffect(() => {
    const forget = () => void (moved.current = null);
    document.addEventListener("pointerdown", forget, true);
    return () => document.removeEventListener("pointerdown", forget, true);
  }, []);

  // ---- make room: slide cards that moved within their lane (FLIP) -----------------------------
  const lastTops = React.useRef(
    new Map<string, { lane: string; top: number }>(),
  );
  React.useLayoutEffect(() => {
    const next = new Map<string, { lane: string; top: number }>();
    for (const [id, node] of cardNodes.current) {
      if (!node.isConnected) continue;
      const lane = node.dataset.lane ?? "";
      const top = node.offsetTop;
      next.set(id, { lane, top });
      const before = lastTops.current.get(id);
      // A card that joins a board already on screen fades in where it lands.
      if (
        !reducedMotion &&
        !before &&
        lastTops.current.size > 0 &&
        top < window.innerHeight &&
        typeof node.animate === "function"
      )
        node.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          motionToken(node, "--duration-quick", "--motion-ease-enter"),
        );
      if (
        !reducedMotion &&
        before &&
        before.lane === lane &&
        before.top !== top &&
        typeof node.animate === "function"
      )
        node.animate(
          [
            { transform: `translateY(${before.top - top}px)` },
            { transform: "translateY(0)" },
          ],
          motionToken(node, "--duration-state", "--motion-ease-standard"),
        );
    }
    lastTops.current = next;
  });

  const liftCard = (id: string) => {
    const from = positionIn(listsRef.current, id);
    if (!from) return;
    setLifted({ id, from, to: from });
    const count = laneSize(
      from.container,
      listsRef.current[from.container]?.length ?? 0,
    );
    announce(
      `Picked up ${cardLabel(id)}, position ${from.index + 1} of ${count} in ${laneLabelById(from.container)}. Use the ${sorted ? "left and right " : ""}arrow keys to move, Space to drop, Escape to cancel`,
    );
  };
  const dropLifted = () => {
    const current = liftedRef.current;
    if (!current) return;
    moved.current = { id: current.id, at: performance.now() };
    setLifted(null);
    if (
      !sorted &&
      current.from.container === current.to.container &&
      current.from.index === current.to.index
    ) {
      announce(
        `Dropped ${cardLabel(current.id)}. ${upperFirst(laneLabelById(current.to.container))}, position ${current.to.index + 1}, unchanged`,
      );
      return;
    }
    commitMoveRef.current({ ...current, input: "keyboard" });
  };
  const cancelLifted = () => {
    const current = liftedRef.current;
    if (!current) return;
    moved.current = { id: current.id, at: performance.now() };
    setLifted(null);
    announce(
      `Move cancelled. ${upperFirst(cardLabel(current.id))} returned to ${laneLabelById(current.from.container)}, position ${current.from.index + 1}`,
    );
  };
  const stepLifted = (key: string, rtl: boolean) => {
    const current = liftedRef.current;
    if (!current) return;
    const ghost = moveInLists(listsRef.current, current.id, current.to);
    let to = current.to;
    if (key === "ArrowUp" || key === "ArrowDown") {
      if (sorted) return;
      const count = ghost[to.container]?.length ?? 1;
      const index = Math.max(
        0,
        Math.min(to.index + (key === "ArrowUp" ? -1 : 1), count - 1),
      );
      to = { container: to.container, index };
    } else {
      const logical = key === "ArrowRight" ? 1 : -1;
      const delta = rtl ? -logical : logical;
      const targets = columns.filter(
        (column) =>
          !isCollapsed(column) &&
          (canReceive(column) || column.id === current.from.container),
      );
      const at = targets.findIndex((column) => column.id === to.container);
      const next = targets[at + delta];
      if (!next) return;
      const count = (ghost[next.id] ?? []).filter(
        (id) => id !== current.id,
      ).length;
      const own = sorted ? positionIn(listsRef.current, current.id) : null;
      to =
        own?.container === next.id
          ? own
          : {
              container: next.id,
              index:
                sortedPlace(current.id, next.id, count) ??
                Math.min(to.index, count),
            };
    }
    if (to.container === current.to.container && to.index === current.to.index)
      return;
    setLifted({ ...current, to });
    const count = laneSize(
      to.container,
      (ghost[to.container] ?? []).filter((id) => id !== current.id).length + 1,
    );
    announce(
      sorted
        ? upperFirst(laneLabelById(to.container))
        : `${upperFirst(laneLabelById(to.container))}, position ${to.index + 1} of ${count}`,
    );
  };

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    column: BoardColumn<T>,
    index: number,
    id: string,
    href: string | undefined,
    item: T,
  ) => {
    if (lifted?.id === id) {
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      switch (event.key) {
        case " ":
        case "Enter":
          event.preventDefault();
          dropLifted();
          return;
        case "Escape":
          event.preventDefault();
          cancelLifted();
          return;
        case "ArrowUp":
        case "ArrowDown":
        case "ArrowLeft":
        case "ArrowRight":
          event.preventDefault();
          stepLifted(event.key, rtl);
          return;
        case "Tab":
          cancelLifted();
          return;
        default:
          return;
      }
    }
    const laneIds = display[column.id] ?? [];
    const columnIndex = visibleColumns.findIndex((c) => c.id === column.id);
    switch (event.key) {
      case "Enter":
        // A link card's Enter is the link's own click (which `onCardOpen` takes over).
        if (href) return;
        event.preventDefault();
        onCardActivate?.(item, event);
        break;
      case " ":
        event.preventDefault();
        if (!lifted && isMovable(id)) liftCard(id);
        break;
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        focusCard(
          laneIds[Math.max(0, Math.min(index + delta, laneIds.length - 1))],
        );
        break;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        event.preventDefault();
        const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const logical = event.key === "ArrowRight" ? 1 : -1;
        const delta = isRtl ? -logical : logical;
        const next = visibleColumns[columnIndex + delta];
        const ids = next ? (display[next.id] ?? []) : [];
        if (ids.length === 0) return;
        focusCard(ids[Math.min(index, ids.length - 1)]);
        break;
      }
      case "Home":
        event.preventDefault();
        focusCard(laneIds[0]);
        break;
      case "End":
        event.preventDefault();
        focusCard(laneIds.at(-1));
        break;
      case "m":
      case "M":
        // Through the menu's own trigger, so it opens on its first item as a key press would.
        if (getItemActions?.(item)?.length)
          openFromKey(event, () => armMenu(id), cardMenuTrigger(id), true);
        break;
      default:
        break;
    }
  };

  // ---- layout: fill the scroll area, edge fades, the phone's dots -------------------------------
  // A "fill" board ends where its page's scroll area ends, so the page itself never scrolls and the
  // lanes are the only vertical scrollers (one scroller per axis, BRD-SCR) — down to a 20rem floor:
  // with less room than that left, the lanes keep 20rem and the page scrolls to reach them. The height is measured
  // against the nearest vertical scroller (the shell's content area), less whatever the page lays
  // out after the board (its bottom padding, a footer) — never guessed from the viewport, which
  // left the board ~25px taller than the framed card and gave the page a second scrollbar.
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [fillHeight, setFillHeight] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || resolvedHeight !== "fill") return;
    // The scroll owner can change with the layout (the shell's content area on a desktop, the
    // document on a phone), so it is found again on every measure and the observers follow it.
    let scroller: HTMLElement | null = null;
    const resizes =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => measure());
    const mutations =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            subscribe();
            measure();
          });
    // Every rendered box between the board and its scroller, and every box laid out beside or
    // after it at each level (`display: contents` wrappers flattened): a header or footer that
    // grows, appears or goes resizes one of them; a child added or removed re-subscribes.
    const subscribe = () => {
      resizes?.disconnect();
      mutations?.disconnect();
      for (let el = root.parentElement; el; el = el.parentElement) {
        mutations?.observe(el, { childList: true });
        for (const box of layoutBoxes(el)) resizes?.observe(box);
        for (const child of el.children)
          if (child !== root)
            for (const box of layoutBoxes(child)) resizes?.observe(box);
        if (el === scroller || el === document.body) break;
      }
    };
    const measure = () => {
      const owner = scrollParent(root);
      if (owner !== scroller) {
        scroller = owner;
        subscribe();
      }
      const rootTop = root.getBoundingClientRect().top;
      // The board's top in its scroll area's CONTENT coordinates (a restored scroll position
      // counts), or on the page when the document scrolls (the phone).
      const offset = scroller
        ? rootTop -
          scroller.getBoundingClientRect().top -
          scroller.clientTop +
          scroller.scrollTop
        : rootTop + window.scrollY;
      const area = scroller ? scroller.clientHeight : window.innerHeight;
      const next = Math.max(
        0,
        Math.floor(area - offset - contentAfter(root, scroller)),
      );
      setFillHeight((prev) => (prev === next ? prev : next));
    };
    scroller = scrollParent(root);
    subscribe();
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      resizes?.disconnect();
      mutations?.disconnect();
    };
  }, [resolvedHeight]);
  const boardHeight =
    resolvedHeight === "fill"
      ? fillHeight == null
        ? `max(20rem, calc(100dvh - 16rem - ${fillOffset}))`
        : `max(20rem, calc(${fillHeight}px - ${fillOffset}))`
      : resolvedHeight;

  const hasLeading = leading != null;
  // `openOnFirstCard`: settled by the first render that knows which lane that is.
  const opened = React.useRef(false);
  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!openOnFirstCard || opened.current || boardLoading || !scroller) return;
    const holds = (column: BoardColumn<T>) =>
      (column.count ?? column.items.length) > 0;
    const first = visibleColumns.find(
      (column) => holds(column) || column.loading,
    );
    // No lanes yet, or one before the first card is still loading.
    if (columns.length === 0 || (first && !holds(first))) return;
    opened.current = true;
    if (!first || hasLeading || scroller.scrollLeft !== 0) return;
    const lane = scroller.querySelector(
      `[data-board-lane="${CSS.escape(first.id)}"]`,
    );
    if (!lane) return;
    const area = scroller.getBoundingClientRect();
    const box = lane.getBoundingClientRect();
    if (box.left >= area.left - 1 && box.right <= area.right + 1) return;
    const rtl = getComputedStyle(scroller).direction === "rtl";
    const inset = isMobile ? 0 : FADE_CLEARANCE_PX;
    // To a place, not by a distance: every lane is a `snap-always` stop, and `scrollBy` counts as a
    // swipe, which ends at the first one it passes.
    scroller.scrollTo({
      left:
        scroller.scrollLeft +
        (rtl ? box.right - area.right + inset : box.left - area.left - inset),
      behavior: "instant",
    });
  });
  // A phone's dots: one for everything the board swipes past, and the one it stands on.
  const [stops, setStops] = React.useState({ count: 0, at: 0 });
  const readStops = React.useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !isMobile) return;
    const starts = Array.from(scroller.children, (child) =>
      Math.abs((child as HTMLElement).offsetLeft - firstOffset(scroller)),
    );
    const scrolled = Math.abs(scroller.scrollLeft);
    const end = scroller.scrollWidth - scroller.clientWidth;
    // The last lanes can't reach the start edge: at the end of the board the last one counts.
    const at =
      end > 0 && scrolled >= end - 1
        ? starts.length - 1
        : starts.reduce(
            (best, start, index) =>
              Math.abs(start - scrolled) < Math.abs(starts[best]! - scrolled)
                ? index
                : best,
            0,
          );
    const count = end > 0 ? starts.length : 0;
    setStops((prev) =>
      prev.count === count && prev.at === at ? prev : { count, at },
    );
  }, [isMobile]);
  React.useEffect(() => {
    readStops();
    const scroller = scrollerRef.current;
    if (!scroller || !isMobile || typeof ResizeObserver === "undefined") return;
    // A lane that collapses, expands, loads, comes or goes changes what there is to swipe past.
    const sizes = new ResizeObserver(readStops);
    const watch = () => {
      sizes.disconnect();
      sizes.observe(scroller);
      for (const lane of scroller.children) sizes.observe(lane);
    };
    watch();
    const lanes = new MutationObserver(watch);
    lanes.observe(scroller, { childList: true });
    return () => {
      sizes.disconnect();
      lanes.disconnect();
    };
  }, [readStops, isMobile]);

  const laneBodyRef = (id: string) => (node: HTMLElement | null) => {
    if (node) laneBodies.current.set(id, node);
    else laneBodies.current.delete(id);
  };
  const laneBodyRefs = React.useRef(
    new Map<string, (node: HTMLElement | null) => void>(),
  );
  const stableLaneBodyRef = (id: string) => {
    let callback = laneBodyRefs.current.get(id);
    if (!callback) {
      callback = laneBodyRef(id);
      laneBodyRefs.current.set(id, callback);
    }
    return callback;
  };

  const dragging = drag !== null;
  const dragItem = drag ? itemsById.get(drag.id) : undefined;

  const renderCardItem = (
    column: BoardColumn<T>,
    id: string,
    index: number,
    laneIds: readonly string[],
  ) => {
    const entry = itemsById.get(id);
    if (!entry) return null;
    const { item } = entry;
    const movable = isMovable(id);
    const itemActions = getItemActions?.(item) ?? [];
    const href = getItemHref?.(item);
    const canDrag = !dragDisabled && movable;
    const hasMenu = itemActions.length > 0;
    const isLifted = lifted?.id === id;
    const label = getItemLabel?.(item);
    const menuLabel = label ? actionsLabel(label) : "Card actions";
    return (
      <div
        key={id}
        role="listitem"
        ref={stableRef("node", id)}
        data-slot="board-card"
        data-board-card-id={id}
        data-lane={column.id}
        data-lifted={isLifted ? "" : undefined}
        data-drag-pending={pendingIds.has(id) ? "" : undefined}
        data-move-locked={movable ? undefined : ""}
        data-peek-active={activeItemId === id ? "" : undefined}
        // The fill alone parts the card from the page, as designed: no edge round it as well (forced
        // colours still draw one).
        data-surface="flat"
        // The card's first band leaves room for the ⋯ menu (`BoardCard` reads it).
        data-board-card-menu={hasMenu ? "" : undefined}
        {...(canDrag ? pointerDrag.getSourceProps(id) : {})}
        className={cn(
          cardClasses,
          "state-layer has-[[data-slot=board-card-surface]:focus-visible]:layer-focus data-peek-active:layer-selected",
          canDrag && "cursor-grab touch-manipulation",
          "data-drag-pending:animate-pulse",
          "data-lifted:z-10 data-lifted:shadow-lg motion-safe:data-lifted:rotate-1",
        )}
      >
        <BoardCardSurface
          href={href}
          linkRender={itemLinkRender}
          tabIndex={rovingTarget === id ? 0 : -1}
          data-slot="board-card-surface"
          data-drag-surface=""
          aria-label={label}
          aria-labelledby={label ? undefined : contentId(id)}
          aria-roledescription={canDrag ? "Draggable card" : undefined}
          aria-pressed={href ? undefined : isLifted}
          ref={stableRef("surface", id)}
          onFocus={() => setActiveCard(id)}
          onBlur={() => {
            if (liftedRef.current?.id !== id) return;
            // A lane change re-parents the card and focus follows it; only a real blur cancels.
            requestAnimationFrame(() => {
              const node = cardRefs.current.get(id);
              const focused = document.activeElement;
              if (
                liftedRef.current?.id === id &&
                focused !== node &&
                focused !== document.body &&
                focused !== null
              )
                cancelLifted();
            });
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLElement>) =>
            handleCardKeyDown(event, column, index, id, href, item)
          }
          onClick={
            href
              ? onCardOpen
                ? (event: React.MouseEvent<HTMLElement>) => {
                    // A plain click opens the record here; a modified or middle click is the
                    // link's own (a new tab, a new window).
                    if (
                      event.button !== 0 ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    )
                      return;
                    event.preventDefault();
                    onCardOpen(item, event);
                  }
                : undefined
              : (event: React.MouseEvent<HTMLElement>) =>
                  onCardActivate?.(item, event)
          }
          className="absolute inset-0 rounded-[inherit] outline-none"
        />
        {/* Content sits above the activator but lets the pointer through to it; its own
            controls (a done tick) stay clickable. One tab stop per card: truncated text in the
            content must not add its own. */}
        <div
          id={contentId(id)}
          data-slot="board-card-body"
          className={cn(
            "pointer-events-none relative min-w-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_[role=checkbox]]:pointer-events-auto",
          )}
        >
          <TruncationFocusProvider focusable={false}>
            {renderCard(item, column)}
          </TruncationFocusProvider>
        </div>
        {!hasMenu ? null : openMenuCard !== id && !armedMenus.has(id) ? (
          // The menu's machinery mounts on demand (PF-09): a plain button until the card's ⋯ is
          // pointed at (armed synchronously, so the real trigger takes the press) or pressed.
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={menuLabel}
            aria-haspopup="menu"
            aria-expanded={false}
            tabIndex={rovingTarget === id ? 0 : -1}
            data-slot="board-card-menu"
            onPointerEnter={() => armMenu(id)}
            onClick={() => setOpenMenuCard(id)}
            // Enter, Space and ↓/↑ hand the key to the real trigger once it is mounted, so the
            // menu opens on its first or last item as it always has.
            onKeyDown={(event) =>
              openFromKey(event, () => armMenu(id), cardMenuTrigger(id))
            }
            className={CARD_MENU_CLASS}
          >
            <Ellipsis />
          </Button>
        ) : (
          <DropdownMenu
            open={openMenuCard === id}
            onOpenChange={(open) => setOpenMenuCard(open ? id : null)}
          >
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={menuLabel}
                  data-slot="board-card-menu"
                  // One card-layer tab stop per board: M (or Tab from the active card) reaches
                  // the menu.
                  tabIndex={rovingTarget === id ? 0 : -1}
                  className={CARD_MENU_CLASS}
                >
                  <Ellipsis />
                </Button>
              }
            />
            <DropdownMenuContent align="end" onKeyDown={pickShortcut}>
              <RowActionMenuItems actions={itemActions} />
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    );
  };

  const renderLane = (column: BoardColumn<T>) => {
    const readOnly = isReadOnly(column);
    const receivable = canReceive(column);
    const count = laneCount(column);
    // A lane still fetching its first cards has no count to show yet (never "0" over skeletons).
    const countPending = column.loading === true && column.items.length === 0;
    const dropOver = drag?.over?.container === column.id;
    const canCollapse =
      collapsible || (noValueLane === "last" && column.noValue === true);
    if (isCollapsed(column)) {
      return (
        <Tooltip key={column.id}>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                data-slot="board-column-collapsed"
                data-board-lane={column.id}
                data-board-strip=""
                data-drop-over={dropOver ? "" : undefined}
                onClick={() => setCollapsed(column.id, false)}
                // `relative`: the sr-only child is absolutely positioned and must not resolve against
                // the page, where its static x would widen the page's scroll area.
                className="relative h-full min-h-48 w-10 shrink-0 flex-col max-md:snap-start items-center justify-start gap-2 rounded-card border border-dashed border-border px-1 py-3 state-layer data-drop-over:bg-state-selected"
              >
                {column.icon != null ? (
                  <span
                    aria-hidden="true"
                    data-slot="board-column-icon"
                    className="flex shrink-0 items-center [&>svg]:size-4"
                  >
                    {column.icon}
                  </span>
                ) : null}
                {/* The lane's dot, then its name from the top, then its small line under it (lsBoard):
                    one vertical run, read top to bottom. */}
                <span
                  aria-hidden="true"
                  data-slot="board-column-collapsed-title"
                  className="flex min-h-0 flex-1 items-start gap-2 [writing-mode:vertical-rl]"
                >
                  <span className="text-sm font-medium text-foreground">
                    {column.title}
                  </span>
                  {column.collapsedSummary != null ? (
                    <span
                      data-slot="board-column-collapsed-summary"
                      className="min-h-0 truncate text-xs text-muted-foreground"
                    >
                      {column.collapsedSummary}
                    </span>
                  ) : countPending ? null : (
                    <span
                      data-slot="board-column-count"
                      className="text-xs text-muted-foreground tabular-nums"
                    >
                      {formatCount(count)}
                    </span>
                  )}
                </span>
                <span className="sr-only">
                  {readOnly
                    ? `${foldedName(column)}. Expand column, read-only`
                    : `${foldedName(column)}. Expand column`}
                </span>
              </Button>
            }
          />
          <TooltipContent side="right">Expand lane</TooltipContent>
        </Tooltip>
      );
    }
    const laneIds = display[column.id] ?? [];
    const gapIndex = dropOver && drag?.over ? drag.over.index : -1;
    const columnActions: RowAction[] = [
      ...(getColumnActions?.(column) ?? []),
      ...(onHideColumn && column.hideable
        ? [
            {
              label: hideColumnLabel,
              icon: <EyeOff aria-hidden />,
              onSelect: () => onHideColumn(column.id),
            },
          ]
        : []),
    ];
    const hasLaneMenu = columnActions.length > 0;
    const columnAction = renderColumnAction ? renderColumnAction(column) : null;
    const addText =
      typeof addLabel === "function" ? addLabel(column) : addLabel;
    const showAdd =
      onAdd !== undefined && column.addable !== false && !readOnly;
    const empty = laneIds.length === 0 && gapIndex === -1;
    // `emptyLane`: an empty lane is its header over a 48px drop target ("+" adds), not a tall
    // empty state — also a "collapse" lane the user brought back or a move emptied.
    const compact =
      emptyLane !== undefined &&
      empty &&
      !column.loading &&
      !column.loadMore?.hasMore;
    // The add button rides the scroll content: a full-width row after the last card (and
    // LoadMore), or a content-width action under the default empty state when the lane is empty.
    const addInHeader = addPlacement === "header";
    const addInEmpty =
      !addInHeader &&
      empty &&
      !column.loading &&
      !(dragging && receivable) &&
      (compact || column.emptyState === undefined);
    const headerAdd =
      showAdd && addInHeader ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={addText}
                data-slot="board-column-add"
                onClick={() => onAdd(column.id)}
              >
                <Plus />
              </Button>
            }
          />
          <TooltipContent>{addText}</TooltipContent>
        </Tooltip>
      ) : null;
    const addButton =
      showAdd && !addInHeader ? (
        <Button
          variant="ghost"
          size="sm"
          data-slot="board-column-add"
          onClick={() => onAdd(column.id)}
          className={cn(
            "shrink-0 text-muted-foreground",
            !addInEmpty && "w-full justify-center",
          )}
        >
          <Plus />
          {addText}
        </Button>
      ) : null;
    const gap = (
      <div
        key="__gap"
        aria-hidden="true"
        data-slot="board-card-placeholder"
        className="h-(--board-gap-height) shrink-0 rounded-block border border-dashed border-primary/40 bg-primary/5"
      />
    );
    const cards = laneIds.map((id, index) =>
      renderCardItem(column, id, index, laneIds),
    );
    if (gapIndex !== -1) cards.splice(gapIndex, 0, gap);
    return (
      <section
        key={column.id}
        role="region"
        aria-label={laneName(column)}
        aria-busy={column.loading ? true : undefined}
        data-slot="board-column"
        data-column={column.id}
        data-board-lane={column.id}
        data-read-only={readOnly ? "" : undefined}
        data-drop-over={dropOver ? "" : undefined}
        data-no-value={column.noValue ? "" : undefined}
        data-compact={compact ? "" : undefined}
        className={cn(
          // A plain lane: its cards sit on the page; only a card held over it washes it.
          LANE_BOX,
          "min-h-0 rounded-block transition-colors duration-instant ease-standard data-drop-over:bg-state-selected",
          "max-md:snap-always",
          // A compact empty lane is as tall as its header and drop target, even on a fill board.
          fill && !compact ? "h-full" : "self-start",
        )}
      >
        <header
          data-slot="board-column-header"
          className={cn(LANE_HEAD, column.quiet && "text-muted-foreground")}
        >
          {column.icon != null ? (
            <span
              data-slot="board-column-icon"
              className="flex shrink-0 items-center [&>svg]:size-4"
            >
              {column.icon}
            </span>
          ) : null}
          <span
            data-slot="board-column-title"
            className="min-w-0 truncate font-medium"
          >
            {column.title}
          </span>
          {countPending ? null : (
            // The lane region's name already says the count ("Todo, 14 tasks").
            <span
              aria-hidden="true"
              data-slot="board-column-count"
              className="text-muted-foreground tabular-nums"
            >
              {formatCount(count)}
            </span>
          )}
          <div className="ms-auto flex shrink-0 items-center gap-0.5">
            {column.total != null ? (
              <span
                data-slot="board-column-total"
                className="px-1 text-muted-foreground tabular-nums"
              >
                {column.total}
              </span>
            ) : null}
            {columnAction}
            {canCollapse ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Collapse ${laneLabel(column)} lane`}
                      data-slot="board-column-collapse"
                      onClick={() => setCollapsed(column.id, true)}
                    >
                      <PanelLeftClose />
                    </Button>
                  }
                />
                <TooltipContent>Collapse lane</TooltipContent>
              </Tooltip>
            ) : null}
            {headerAdd}
            {hasLaneMenu ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`${laneLabel(column)} lane actions`}
                      data-slot="board-column-menu"
                    >
                      <Ellipsis />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end">
                  <RowActionMenuItems actions={columnActions} />
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </header>
        <div
          ref={stableLaneBodyRef(column.id)}
          data-slot="board-column-body"
          className={cn(
            // overflow-x-hidden, not auto: overflow-y:auto alone computes overflow-x to auto, so a
            // few px of card overflow made the lane pan sideways and swallowed horizontal wheel and
            // touch pans. Hidden is not user-scrollable, so those pans chain to the board
            // scroller; overscroll containment is vertical only for the same reason.
            // L17: the lane fades at the edge its cards run past (the shared fade reaches full size
            // within 16px of scroll, so a few px of overflow never cuts a card mid-row).
            "relative flex min-h-0 min-w-0 scroll-fade-y flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-y-contain pt-1 pb-(--board-end-room) scroll-pb-(--board-end-room)",
            fill ? "flex-1" : "max-h-(--board-column-max-height)",
          )}
        >
          {empty ? (
            column.loading ? null : compact ? (
              <div
                data-slot="board-column-empty"
                data-compact=""
                data-dragging={dragging && receivable ? "" : undefined}
                className="flex h-12 shrink-0 items-center justify-center rounded-block border border-dashed border-border text-sm text-muted-foreground data-dragging:border-primary/40 data-dragging:text-foreground"
              >
                {dragging && receivable ? (
                  "Drop here"
                ) : showAdd && !addInHeader ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={addText}
                          data-slot="board-column-add"
                          onClick={() => onAdd(column.id)}
                          className="text-muted-foreground"
                        >
                          <Plus />
                        </Button>
                      }
                    />
                    <TooltipContent>{addText}</TooltipContent>
                  </Tooltip>
                ) : null}
              </div>
            ) : dragging && receivable ? (
              <div
                data-slot="board-column-empty"
                data-dragging=""
                className="flex h-18 shrink-0 items-center justify-center rounded-block border border-dashed border-primary/40 text-xs text-foreground"
              >
                Drop here
              </div>
            ) : column.emptyState !== undefined ? (
              column.emptyState
            ) : column.empty?.action == null &&
              column.empty?.description == null &&
              !(column.droppable === false && column.lockedReason) ? (
              // Nothing to explain: one plain box the height of a card.
              <>
                <LaneEmpty>{column.empty?.title ?? "Nothing here"}</LaneEmpty>
                {addInEmpty ? addButton : null}
              </>
            ) : (
              <Empty
                tier="section"
                data-slot="board-column-empty"
                title={column.empty?.title ?? "Nothing here"}
                description={
                  column.droppable === false && column.lockedReason
                    ? column.lockedReason
                    : column.empty?.description
                }
                action={
                  column.empty?.action != null || (addInEmpty && showAdd) ? (
                    <>
                      {column.empty?.action}
                      {addInEmpty ? addButton : null}
                    </>
                  ) : undefined
                }
              />
            )
          ) : (
            <div
              role="list"
              // The lane (region) carries the total; the list is named by the lane alone.
              aria-label={laneLabel(column)}
              className="flex min-w-0 flex-col gap-2"
            >
              {cards}
            </div>
          )}
          {column.loading ||
          (column.loadMore?.hasMore &&
            column.loadMore.loading &&
            !column.loadMore.error) ? (
            <div
              aria-hidden="true"
              data-slot="board-column-skeleton"
              className="flex flex-col gap-2"
            >
              {[0, 1, 2].map((key) => (
                <BoardCardSkeleton key={key} lines={cardLines} />
              ))}
            </div>
          ) : null}
          {column.loadMore ? (
            // The lane draws the next page's skeleton cards above; this is the sentinel and retry.
            <LoadMore {...column.loadMore} skeleton={null} className="pt-1" />
          ) : null}
          {addInEmpty ? null : addButton}
        </div>
      </section>
    );
  };

  return (
    <div
      ref={mergeRefs(ref, rootRef)}
      data-slot="board"
      data-dragging={dragging ? "" : undefined}
      role="group"
      aria-label={ariaLabel}
      aria-busy={boardLoading ? true : undefined}
      // Only --* custom properties — the classes consume them.
      style={
        {
          ["--board-column-width"]: columnWidth ?? LANE_WIDTH,
          ["--board-column-min"]: columnWidth ?? LANE_MIN_WIDTH,
          ["--board-column-max-height"]:
            columnMaxHeight ?? "calc(100dvh - 16rem)",
          ["--board-end-room"]: endRoom ?? "0.5rem",
          ["--board-gap-height"]: `${drag?.height ?? 64}px`,
          ["--board-height"]: boardHeight,
        } as React.CSSProperties
      }
      className={cn(
        "flex w-full max-w-full min-w-0 flex-col gap-2",
        fill && "h-(--board-height)",
        className,
      )}
    >
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <div
          ref={scrollerRef}
          data-slot="board-scroller"
          onScroll={isMobile ? readStops : undefined}
          // w-full + max-w-full: inside a flex/grid parent the board must never size to its
          // lanes' max-content — it scrolls internally instead (the 320px reflow contract).
          className={cn(
            // touch-pan-x + touch-pan-y: a horizontal swipe that starts on a lane or card pans
            // the board; vertical stays with the lane body.
            "relative flex w-full max-w-full min-w-0 touch-pan-x touch-pan-y gap-4 max-md:gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            // Lanes fade at an edge only while lanes run past it (the shared scroll fade, a mask, so
            // it matches any surface); on a phone the next lane's edge and the dots are the cue.
            "max-md:snap-x max-md:snap-mandatory md:scroll-fade-x",
            fill ? "h-full items-stretch" : "items-start",
          )}
        >
          {hasLeading ? (
            <div
              data-slot="board-leading"
              className={cn(
                LANE_BOX,
                "has-data-[slot=suggested-rail]:min-w-0 has-data-[slot=suggested-rail]:shrink-0 has-data-[slot=suggested-rail]:basis-auto",
                "max-md:snap-always",
                fill
                  ? "relative h-full overflow-y-auto scrollbar-none"
                  : "self-start",
              )}
            >
              {leading}
            </div>
          ) : null}
          {boardLoading
            ? Array.from({ length: Math.max(1, loadingLanes) }, (_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  data-slot="board-column-skeleton-lane"
                  className={cn(LANE_BOX, fill ? "h-full" : "h-48 self-start")}
                >
                  <div className={LANE_HEAD}>
                    <Skeleton className="size-4 shrink-0 rounded-full" />
                    <Skeleton
                      className={cn("h-3.5", index % 2 ? "w-16" : "w-24")}
                    />
                  </div>
                  {/* Card placeholders under the header, so a loading lane reads as a lane of
                      cards, not an empty one (C21); lanes differ in length like real ones. */}
                  <div className="mt-1 flex flex-col gap-2">
                    {Array.from({ length: index % 2 ? 1 : 2 }, (_, card) => (
                      <BoardCardSkeleton key={card} lines={cardLines} />
                    ))}
                  </div>
                </div>
              ))
            : laneColumns.map(renderLane)}
          {!boardLoading &&
          ((hiddenColumns && hiddenColumns.length > 0) ||
            autoHiddenColumns.length > 0) ? (
            <section
              aria-labelledby={hiddenHeadingId}
              data-slot="board-hidden-columns"
              className={cn(
                "flex w-40 shrink-0 flex-col gap-1 pt-2 max-md:snap-start",
                !fill && "self-start",
              )}
            >
              <h2
                id={hiddenHeadingId}
                className="px-2 text-xs font-medium text-muted-foreground"
              >
                {hiddenColumnsLabel}
              </h2>
              {(hiddenColumns ?? []).map((hidden) => (
                <Button
                  key={hidden.id}
                  variant="ghost"
                  size="sm"
                  data-slot="board-hidden-column"
                  className="justify-start rounded-item font-normal"
                  disabled={!onShowColumn}
                  onClick={() => {
                    // Shown on purpose: it stays on the board even while it is empty.
                    keepLane(hidden.id);
                    onShowColumn?.(hidden.id);
                  }}
                >
                  {hidden.icon}
                  <span className="min-w-0 truncate">{hidden.label}</span>
                  {hidden.count != null ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="ms-auto text-muted-foreground tabular-nums"
                      >
                        {formatCount(hidden.count)}
                      </span>
                      <span className="sr-only">
                        , {countLabel(hidden.count)}
                      </span>
                    </>
                  ) : null}
                </Button>
              ))}
              {autoHiddenColumns.map((column) => (
                // An empty lane waiting here (`emptyLane="collapse"`): choosing it brings it
                // back, and it takes a card dropped on it.
                <Button
                  key={column.id}
                  variant="ghost"
                  size="sm"
                  data-slot="board-hidden-column"
                  data-auto-hidden=""
                  data-board-lane={column.id}
                  data-board-strip=""
                  data-drop-over={
                    drag?.over?.container === column.id ? "" : undefined
                  }
                  className="justify-start rounded-item font-normal data-drop-over:bg-state-selected"
                  onClick={() => revealLane(column.id)}
                >
                  {column.icon}
                  <span className="min-w-0 truncate">{laneLabel(column)}</span>
                  <span className="ms-auto text-muted-foreground tabular-nums">
                    0
                  </span>
                </Button>
              ))}
            </section>
          ) : null}
          {trailing != null ? (
            <div
              data-slot="board-trailing"
              className={cn(
                "flex min-w-0 shrink-0 flex-col max-md:snap-start",
                fill ? "h-full" : "self-start",
              )}
            >
              {trailing}
            </div>
          ) : null}
        </div>
      </div>
      {isMobile && stops.count > 1 ? (
        // Where the board stands. Each lane is a named region, so the dots are for the eye.
        <div
          aria-hidden
          data-slot="board-dots"
          className="flex shrink-0 justify-center gap-1.5"
        >
          {Array.from({ length: stops.count }, (_, index) => (
            <span
              key={index}
              data-active={index === stops.at ? "" : undefined}
              // Forced colours drop a fill: a ring for each stop, filled where the board stands.
              className="size-1.5 rounded-full bg-foreground/20 transition-colors duration-quick ease-standard data-active:bg-foreground forced-colors:border forced-colors:border-[CanvasText] forced-colors:data-active:bg-[CanvasText]"
            />
          ))}
        </div>
      ) : null}
      <Announcer />
      {/* The lifted card: fixed to the viewport from inside the board (no portal), so it keeps
          the board's theme scope and escapes the lanes' overflow clipping. */}
      {drag && dragItem ? (
        <div
          ref={(node) => {
            overlayRef.current = node;
          }}
          aria-hidden="true"
          data-slot="board-drag-overlay"
          data-settling={settling ? "" : undefined}
          style={
            {
              ["--drag-w"]: `${drag.width}px`,
              // The start position; each frame then writes the live one to the node.
              ["--drag-x"]: `${drag.x}px`,
              ["--drag-y"]: `${drag.y}px`,
            } as React.CSSProperties
          }
          className={cn(
            "pointer-events-none fixed start-0 top-0 z-50 w-(--drag-w) translate-x-(--drag-x) translate-y-(--drag-y) cursor-grabbing",
            "data-settling:transition-[translate] data-settling:duration-state data-settling:ease-spring",
          )}
        >
          <div
            data-surface=""
            className={cn(
              cardClasses,
              "shadow-lg transition-transform duration-instant ease-standard",
              settling ? "rotate-0" : "motion-safe:rotate-2",
            )}
          >
            <div className="min-w-0" data-board-card-menu="">
              <TruncationFocusProvider focusable={false}>
                {renderCard(dragItem.item, dragItem.column)}
              </TruncationFocusProvider>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Where a board's first lane starts inside its scroller. */
function firstOffset(scroller: HTMLElement): number {
  return (scroller.firstElementChild as HTMLElement | null)?.offsetLeft ?? 0;
}

/** One lane and the gap after it. */
function lanePitch(scroller: HTMLElement): number {
  const [first, second] = Array.from(scroller.children) as HTMLElement[];
  return first && second
    ? Math.abs(second.offsetLeft - first.offsetLeft)
    : scroller.clientWidth;
}

/** The nearest ancestor that scrolls vertically, or null when the document does. */
function scrollParent(node: HTMLElement): HTMLElement | null {
  for (let el = node.parentElement; el; el = el.parentElement) {
    const overflow = getComputedStyle(el).overflowY;
    if (overflow === "auto" || overflow === "scroll") return el;
  }
  return null;
}

/** The boxes an element lays out: itself, or its children's when it is `display: contents`. */
function layoutBoxes(el: Element): Element[] {
  return getComputedStyle(el).display === "contents"
    ? [...el.children].flatMap(layoutBoxes)
    : [el];
}

/**
 * The height a page lays out below `node` inside `scroller`, read from the boxes as they are: at
 * every level up to the scroller, the lowest box that starts at or below the current box's bottom
 * (a footer, the next grid row, a flex column's next item with its gap; `display: contents`
 * wrappers flattened on both sides — a contents ancestor has no box, so the level keeps measuring
 * from the last real box), then that level's bottom padding and border. Free space inside the
 * scroller never counts, because only boxes are measured.
 */
function contentAfter(node: HTMLElement, scroller: HTMLElement | null): number {
  let total = 0;
  // The last real box on the way up, and the bottom everything below it is measured from.
  let bottom = node.getBoundingClientRect().bottom;
  let lowest = bottom + (parseFloat(getComputedStyle(node).marginBottom) || 0);
  for (let el: HTMLElement = node; ;) {
    const parent = el.parentElement;
    if (!parent) break;
    for (let sib = el.nextElementSibling; sib; sib = sib.nextElementSibling)
      for (const box of layoutBoxes(sib)) {
        const style = getComputedStyle(box);
        if (
          style.display === "none" ||
          style.position === "absolute" ||
          style.position === "fixed"
        )
          continue;
        const rect = box.getBoundingClientRect();
        if (rect.top < bottom - 0.5) continue; // beside it, not below
        lowest = Math.max(
          lowest,
          rect.bottom + (parseFloat(style.marginBottom) || 0),
        );
      }
    const ps = getComputedStyle(parent);
    if (ps.display === "contents") {
      // No box of its own: its siblings are laid out by the next real box up, from the same bottom.
      el = parent;
      continue;
    }
    total +=
      lowest -
      bottom +
      (parseFloat(ps.paddingBottom) || 0) +
      (parseFloat(ps.borderBottomWidth) || 0);
    if (parent === scroller || parent === document.body) break;
    el = parent;
    bottom = parent.getBoundingClientRect().bottom;
    lowest = bottom + (parseFloat(ps.marginBottom) || 0);
  }
  return total;
}
