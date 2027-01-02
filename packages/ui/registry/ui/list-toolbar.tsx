// @vegastack list-toolbar@0.249.0 sha256-yUpXVD5O5PSbQHvQINQLjtyaZHV3z4FymgApHLPIe1w=

"use client";

import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import {
  ArrowUpDown,
  ChartGantt,
  ChevronLeft,
  Columns3,
  Ellipsis,
  LayoutGrid,
  List,
  ListFilter,
  Search,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SearchInput } from "@/components/ui/search-input";
import {
  SUGGESTION_MENU_ROW,
  suggestionMenuOptionId,
} from "@/components/ui/suggestion-menu";
import {
  Drawer,
  DrawerAction,
  DrawerBack,
  DrawerCheck,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMediaQuery } from "@/components/ui/use-media-query";
import {
  FoldHysteresisContext,
  TabsFoldContext,
  TabsNeedContext,
} from "@/components/ui/use-overflow";
import { layoutTierQuery } from "@/lib/page-layout";
import {
  ListToolbarContext,
  useListToolbar,
  type ListToolbarContextValue,
  type ListToolbarTip,
} from "@/components/ui/list-toolbar-context";

export { useListToolbar };

/* ---
`ListToolbar` is the one header row of every list and table: the search on the LEFT, and on the
right a tight cluster of borderless icon tools — Filter, Sort, Layout, Display, ⋯ — and then the
page's one primary button (`primary`, "New task"), filled and last (UI ground rules P1a: a list's
primary is never in the page bar). Scope tabs (or a table's saved views) sit in their own row ABOVE
it, and the filter row of chips opens UNDER it from the Filter tool. A tool renders only when the
page passes it something to do; the others keep their places. A set tool carries a dot, its count
only in its tooltip and name ("Filter (2)"). With `filter.menu`, Filter opens the filter menu and
the second row (`FilterRow`) shows only while a filter or sort is set: chips, Clear from two, Save
view while the view is changed. It comes and goes under the first line, which never moves. The
answer to a question asked in the search (`answer`, a `ListToolbarAnswer`) is one line above the
rows.

The row measures its own width and gives way in a fixed order: the search
shrinks, Layout and then Sort move into Display, the search becomes an icon, and a table's
undo/redo move into ⋯. Filter, Display and ⋯ never go. Only when that still isn't enough (large
text on a phone) does the primary button move to a line of its own, its label whole. A search the
page wants as an icon at every width (`search.variant="icon"`) stands with the tools and starts at
that step; open, it takes a field's room, and the primary takes the next line if both don't fit.
`tabsPlacement="inline"` puts the tabs at the start of the row itself, before an icon search: they
take the row's free room and fold into their own menu, and Layout and Sort move into Display before
the tabs get less than that menu needs, and Layout always under 40rem, where the room is the tabs'. An open search stands beside them where both fit and covers
them where they don't, until it is left; opening or closing it never moves a tool.
Until the page is live nothing can measure, so the row folds the same way in CSS, from its container's width: a
phone's first paint is already the phone's row. On a phone every tool's popover is a bottom
sheet.
--- */

/** A layout a list can switch to. */
export type ListToolbarLayoutValue = "list" | "board" | "grid" | "timeline";

const LAYOUT_META: Record<
  ListToolbarLayoutValue,
  { label: string; icon: React.ReactNode }
> = {
  list: { label: "List", icon: <List aria-hidden /> },
  board: { label: "Board", icon: <Columns3 aria-hidden /> },
  grid: { label: "Grid", icon: <LayoutGrid aria-hidden /> },
  timeline: { label: "Timeline", icon: <ChartGantt aria-hidden /> },
};

/** The toolbar's search field. */
export interface ListToolbarSearch {
  /** The query. */
  value: string;
  /** Called on every keystroke. */
  onValueChange: (value: string) => void;
  /**
   * Called with the settled query (after the debounce, on Enter, on clear) — send the query here.
   * @default undefined
   */
  onValueCommitted?: (value: string) => void;
  /**
   * The field's placeholder ("Search tasks").
   * @default "Search"
   */
  placeholder?: string;
  /**
   * The field's accessible name.
   * @default placeholder
   */
  "aria-label"?: string;
  /**
   * `field` stands open while the row has room for it, and folds to an icon when it doesn't.
   * `icon` is an icon at every width, first of the tools: pressing it (or `/`) opens the field with
   * the focus in it, and it closes on Escape or when it is left empty.
   * @default "field"
   */
  variant?: "field" | "icon";
  /**
   * The open field takes the row's free room, for a list whose search is its main tool. Without it
   * the field stops at 320px. Beside inline tabs and as an `icon` it changes nothing.
   * @default false
   */
  fill?: boolean;
  /**
   * Debounce for `onValueCommitted`, in ms.
   * @default 300
   */
  debounceMs?: number;
  /**
   * One action offered under the field while the query reads as a phrase — a page's "Filter with
   * AI". It shows once the query has `minWords` words, never runs while typing, and Enter alone
   * still searches; ↓ then Enter, or a click, picks it. It has a row of its own, never over the
   * list, and stays while the words do, so a click on a result finds it where it was. A list
   * offers several, in its order ("Ask: …", "Go to Status"): each shows once its `minWords` are
   * met, the first is highlighted, ↑ ↓ move, Enter takes the highlighted one, Escape hides them.
   * @default undefined
   */
  suggestion?:
    ListToolbarSearchSuggestion | readonly ListToolbarSearchSuggestion[];
  /**
   * A question is being answered: a spinner in the field before its ×.
   * @default false
   */
  pending?: boolean;
}

/** The action a toolbar search offers under its field (`ListToolbarSearch.suggestion`). */
export interface ListToolbarSearchSuggestion {
  /** The row's text. */
  label: string;
  /**
   * The row's leading glyph.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * How many words the query needs before the row shows.
   * @default 3
   */
  minWords?: number;
  /**
   * The query reads as a question (the host decides, e.g. it ends in "?"): the row shows
   * highlighted, with ↵, and Enter asks. Otherwise it waits for ↓ and Enter goes on searching.
   * @default undefined
   */
  isQuestion?: (value: string) => boolean;
  /**
   * Picked, with the query as typed. Return a promise to open the filter row (`opensFilter`) once
   * it settles; resolving to `false` keeps the row as it is.
   */
  onSelect: (value: string) => void | Promise<unknown>;
  /**
   * Open the filter row once `onSelect` settles — the action sets filters.
   * @default false
   */
  opensFilter?: boolean;
}

/** Words in a query: runs of non-space characters. */
const wordCount = (value: string) =>
  value.trim() === "" ? 0 : value.trim().split(/\s+/u).length;

/**
 * The Filter tool. With `menu` it opens the page's filter menu and the filter row shows by itself
 * while something is set; without it, it opens and closes the filter row.
 */
export interface ListToolbarFilter {
  /**
   * The filter menu the tool opens: called with the tool's button (its dot, its tooltip with the
   * count, its `F` shortcut), which the menu uses as its trigger, e.g.
   * `(trigger) => <AddFilterMenu trigger={trigger} … />`. With it the filter row is no switch: it
   * shows while it holds a filter or a sort, and goes with the last one. The first line never moves.
   * @default undefined
   */
  menu?: (trigger: React.ReactElement) => React.ReactNode;
  /**
   * Whether the filter row is open (controlled).
   * @default undefined
   */
  open?: boolean;
  /**
   * Whether the row starts open (uncontrolled).
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the row opens or closes.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The number of filters applied. Omitted, the `FilterRow` counts its own chips and set facets.
   * @default undefined
   */
  count?: number;
  /**
   * Remember the open state for this page in `sessionStorage` under this key.
   * @default undefined
   */
  storageKey?: string;
  /**
   * The tool's name.
   * @default "Filter"
   */
  label?: string;
}

/** The Sort tool. */
export interface ListToolbarSort {
  /** The popover's body: a `SortMenu` (one key) or a `SortBuilder` (several). */
  content: React.ReactNode;
  /**
   * `single` (a `SortMenu`, default-width popover) or `multi` (a `SortBuilder`, wider).
   * @default "single"
   */
  variant?: "single" | "multi";
  /**
   * Whether the order is the page's default. `false` puts a dot on the tool.
   * @default true
   */
  isDefault?: boolean;
  /**
   * How many keys are set (multi): shown on the tool instead of the dot.
   * @default undefined
   */
  count?: number;
  /**
   * One line that says the order ("Due date, oldest first") — Display's row once Sort folds into it.
   * @default undefined
   */
  summary?: React.ReactNode;
  /**
   * The tool's name.
   * @default "Sort"
   */
  label?: string;
}

/**
 * The Layout tool: ONE icon button that switches the view — it shows the icon of the layout it
 * switches to. With three or more layouts it steps through them in order; Display's Layout section (once
 * Layout folds into it, or passed to `DisplayMenu`) picks any of them directly.
 */
export interface ListToolbarLayout<
  L extends ListToolbarLayoutValue = ListToolbarLayoutValue,
> {
  /** The current layout. */
  value: L;
  /** The layouts offered, in order (two to four). */
  options: readonly L[];
  /** Called with the layout picked. */
  onValueChange: (value: L) => void;
  /**
   * Relabel a layout ("Cards" for "Grid").
   * @default undefined
   */
  labels?: Partial<Record<ListToolbarLayoutValue, string>>;
}

/** One item of a toolbar menu (⋯, the edit group). */
export interface ListToolbarMenuItem {
  /** Stable key. */
  id: string;
  /** The item's text (and, in the edit group, the button's name and tooltip). */
  label: string;
  /**
   * Leading icon — required for an edit-group button.
   * @default undefined
   */
  icon?: React.ReactNode;
  /** Run the action. */
  onSelect: () => void;
  /**
   * A destructive action ("Empty trash"), drawn in the destructive ink.
   * @default false
   */
  destructive?: boolean;
  /**
   * Shown but not available (Undo with nothing to undo).
   * @default false
   */
  disabled?: boolean;
  /**
   * The keyboard shortcut shown in the tooltip ("⌘Z").
   * @default undefined
   */
  shortcut?: string;
}

/** Props accepted by `ListToolbar`. */
export interface ListToolbarProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * The row ABOVE the toolbar (or its start, `tabsPlacement`): `ScopeTabs` (a scope, or a table's
   * saved views). At most one. It folds into a dropdown on its own when it does not fit.
   * @default undefined
   */
  tabs?: React.ReactNode;
  /**
   * `above`: the tabs have a row of their own. `inline`: tabs and tools stand on ONE row, a
   * table's views at its start and the tools and the primary at its end; the search is then always
   * an icon (`search.variant`), and the filter row stays full width under it.
   * @default "above"
   */
  tabsPlacement?: "above" | "inline";
  /**
   * The search field, at the start (left) of the row.
   * @default undefined
   */
  search?: ListToolbarSearch;
  /**
   * The Filter tool. Shown when this or `filterRow` is given.
   * @default undefined
   */
  filter?: ListToolbarFilter;
  /**
   * The row under the toolbar that the Filter tool opens — a `FilterRow`.
   * @default undefined
   */
  filterRow?: React.ReactNode;
  /**
   * The answer to a question asked in the search, above the rows and under the filter row (where
   * the filters it set stand as chips): a `ListToolbarAnswer`.
   * @default undefined
   */
  answer?: React.ReactNode;
  /**
   * The Sort tool. Omit it where order is fixed (a board).
   * @default undefined
   */
  sort?: ListToolbarSort;
  /**
   * The Layout tool. Omit it where a page has one layout.
   * @default undefined
   */
  layout?: ListToolbarLayout;
  /**
   * The Display tool — a `DisplayMenu`.
   * @default undefined
   */
  display?: React.ReactNode;
  /**
   * The ⋯ tool — a `ListToolbarMenu` of actions on the view.
   * @default undefined
   */
  more?: React.ReactNode;
  /**
   * A state button before the edit group and the tools ("Save view" on a changed table view): a
   * default-size `<Button>` (`size="sm"` in a compact toolbar), held to the row's height like
   * `primary`. It leaves the row at the last collapse step, so keep its action in ⋯ too.
   * @default undefined
   */
  state?: React.ReactNode;
  /**
   * The width the row keeps for `state`, in px, so it folds at the same width before and after the
   * page is live. Set it only for a `state` wider than the default.
   * @default 160
   */
  stateWidth?: number;
  /**
   * Edit tools (a table's Undo, Redo): icon buttons with a divider after them. They move into ⋯
   * last of all.
   * @default undefined
   */
  edit?: readonly ListToolbarMenuItem[];
  /**
   * The page's one primary button, the row's last control after the tools: a filled `<Button>`
   * (32px, the row's height; `size="sm"`, 28px, in a compact toolbar) with a verb and a noun
   * ("New task"), or a "New ▾" menu trigger. The slot holds it to the row's height either way. It
   * never folds away. A split ("New row | ⌄", a `ButtonGroup`) marks its icon-only arrow with
   * `data-split="arrow"`: floating on a phone, that arrow is a 44px square at the capsule's round
   * end, the other buttons 16px each side.
   * @default undefined
   */
  primary?: React.ReactNode;
  /**
   * Where the primary stands on a phone. `row`: in the row, as everywhere. `float`: large and round
   * at the window's bottom end, in the thumb's reach and above the shell's bottom bar, so the row is
   * the tabs' and the tools'.
   * @default "row"
   */
  phonePrimary?: "row" | "float";
  /**
   * `compact` is the toolbar of a short list inside a record tab: 28px tools, no shortcuts.
   * @default "default"
   */
  size?: "default" | "compact";
  /**
   * `/` focuses the search and `F` opens the filter row, unless focus is in a field.
   * @default true (false when `size="compact"`)
   */
  shortcuts?: boolean;
  /**
   * The toolbar's accessible name.
   * @default "List controls"
   */
  "aria-label"?: string;
}

// Read at module scope so the namespace stays tree-shakeable (see `tooltip.tsx`).
const createTooltipHandle = TooltipPrimitive.createHandle;

/** The one tooltip a tool shows — in the toolbar's shared tooltip or a tool's own. */
function ListToolbarTipContent({ label, shortcut }: ListToolbarTip) {
  // Below the tool, clear of the page's title above the header.
  return (
    <TooltipContent side="bottom" shortcut={shortcut}>
      {label}
    </TooltipContent>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListToolbarButton
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ListToolbarButton`. */
export interface ListToolbarButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "size" | "variant"
> {
  /** The tool's icon (16px). */
  icon: React.ReactNode;
  /** The tool's name: its tooltip and the start of its accessible name. */
  label: string;
  /**
   * How many are set — filters applied, sort keys. Above 0 the tool takes the dot and the count is
   * only in its tooltip ("Filter (2)") and its accessible name, so the row never widens. Nothing at 0.
   * @default undefined
   */
  count?: number;
  /**
   * A 6px dot on the icon: the tool is not at the page's default.
   * @default false
   */
  dot?: boolean;
  /**
   * The keyboard shortcut shown in the tooltip ("F").
   * @default undefined
   */
  shortcut?: string;
}

/** The tool the focus is being given back to on purpose, for that one focus. */
let handBackTo: HTMLElement | null = null;
let dropHandBack: (() => void) | null = null;

/**
 * Marks the next focus of `tool` as a hand-back: the toolbar giving the focus back on purpose (its
 * menu or sheet closing, the filter row closing, its last chip gone), not a person reaching it. That
 * focus opens no tooltip (restStates); any other focus does. The mark lasts for that one focus, and
 * is dropped at the next key or press, or after a second if the focus never comes (a popup whose
 * press outside landed elsewhere).
 */
function markHandBack(tool: HTMLElement | null | undefined) {
  dropHandBack?.();
  if (!tool) return;
  handBackTo = tool;
  const drop = () => {
    if (handBackTo === tool) handBackTo = null;
    clearTimeout(timer);
    window.removeEventListener("keydown", drop, true);
    window.removeEventListener("pointerdown", drop, true);
    if (dropHandBack === drop) dropHandBack = null;
  };
  const timer = setTimeout(drop, 1000);
  window.addEventListener("keydown", drop, true);
  window.addEventListener("pointerdown", drop, true);
  dropHandBack = drop;
}

/** Gives the focus back to `tool` on purpose (see `markHandBack`). */
function handBackFocus(tool: HTMLElement | null | undefined) {
  markHandBack(tool);
  tool?.focus();
}

/**
 * A popup's `finalFocus` for a tool's own menu or sheet: back to its trigger, as a hand-back, unless
 * the close came from the focus moving somewhere else (a press into the search field, another
 * tool, an item whose action focuses a field). A function `finalFocus` turns off Base UI's own
 * check for that, so it is made here: the focus stays where the person put it.
 */
function handBackOnClose(
  trigger: React.RefObject<HTMLElement | null>,
  popup: React.RefObject<HTMLElement | null>,
) {
  return () => {
    const active = document.activeElement;
    if (
      active &&
      active !== document.body &&
      active !== trigger.current &&
      !popup.current?.contains(active)
    ) {
      return false;
    }
    markHandBack(trigger.current);
    return true;
  };
}

/**
 * `ListToolbarButton` — one icon tool of a `ListToolbar`: a borderless 32px button (28px in a
 * compact toolbar), muted until hovered or open, with a tooltip naming it (and its shortcut). A set
 * tool stands in the foreground ink with a 6px dot at its corner; its count is only in the tooltip
 * ("Filter (2)") and the accessible name ("Filter, 2 active"), so the tool never changes width.
 * Pass it as a popover or menu trigger's `render`.
 *
 * @example
 * <PopoverTrigger render={<ListToolbarButton icon={<ArrowUpDown />} label="Sort" dot />} />
 */
export function ListToolbarButton({
  icon,
  label,
  count,
  dot = false,
  shortcut,
  className,
  "aria-label": ariaLabel,
  ...props
}: ListToolbarButtonProps) {
  const toolbar = React.useContext(ListToolbarContext);
  const compact = toolbar?.compact ?? false;
  const tooltip = toolbar?.tooltip;
  const counted = count != null && count > 0;
  const marked = counted || dot;
  const name =
    ariaLabel ??
    [
      label,
      counted ? `${count} active` : null,
      dot && !counted ? "changed" : null,
    ]
      .filter(Boolean)
      .join(", ");
  // The count lives in the tip alone: "Filter (2)". A set tool's tip names its state, not its key.
  const tip: ListToolbarTip = counted
    ? { label: `${label} (${count})` }
    : { label, shortcut };
  const trigger = (
    <TooltipTrigger
      handle={tooltip}
      payload={tip}
      // The focus the toolbar gives back to it on purpose (`handBackFocus`, a popup's
      // `finalFocus`) is no reason for its tip (restStates: the tip is for a hover or a person's
      // focus), even where the search typed in its panel left the focus "visible".
      onFocus={(event) => {
        if (event.currentTarget !== handBackTo) return;
        handBackTo = null;
        dropHandBack?.();
        event.preventBaseUIHandler();
      }}
      render={
        <Button
          variant="ghost"
          size={compact ? "icon-sm" : "icon"}
          aria-label={name}
          data-dot={marked ? "" : undefined}
          data-count={counted ? count : undefined}
          className={cn(
            "relative shrink-0 text-muted-foreground hover:text-foreground aria-expanded:bg-state-selected aria-expanded:text-foreground",
            marked && "text-foreground",
            className,
          )}
          {...props}
        >
          {marked ? (
            // The dot hangs on the icon, not the button: the same distance from the icon at every
            // button size (32, 28, a phone's 36).
            <span
              data-slot="list-toolbar-mark"
              className="relative inline-flex"
            >
              {React.isValidElement<{ className?: string }>(icon)
                ? // Set: the icon in full ink, as on hover. On the icon itself: the ghost button
                  // greys any svg without a colour of its own, and that rule is the more specific.
                  React.cloneElement(icon, {
                    className: cn(icon.props.className, "text-foreground"),
                  })
                : icon}
              {/* Clear of the icon's strokes: no ring, so nothing bites the icon or the fills. */}
              <span
                aria-hidden
                data-slot="list-toolbar-dot"
                className="absolute -end-1.5 -top-1.5 size-1.5 rounded-full bg-ink"
              />
            </span>
          ) : (
            icon
          )}
        </Button>
      }
    />
  );
  // Inside a `ListToolbar` the toolbar's shared tooltip names it; on its own it carries its own.
  if (tooltip) return trigger;
  return (
    <Tooltip>
      {trigger}
      <ListToolbarTipContent {...tip} />
    </Tooltip>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListToolbarPopover
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ListToolbarPopover`. */
export interface ListToolbarPopoverProps {
  /**
   * The trigger — usually a `ListToolbarButton`. Leave it out with `anchor`.
   * @default undefined
   */
  trigger?: React.ReactElement;
  /**
   * Open beside this element instead of a trigger of its own — a table column's menu opening
   * Filter or Sort for that column. Pair it with `open` and `onOpenChange`; on a phone the sheet
   * needs no anchor.
   * @default undefined
   */
  anchor?: React.ComponentProps<typeof PopoverContent>["anchor"];
  /** The surface's name: the sheet's title on a phone, the popover's accessible name. */
  title: string;
  /** The body. */
  children: React.ReactNode;
  /**
   * `default` (288px), `md` (320px), or `lg` (576px — a condition builder) on a tablet or wider.
   * @default "default"
   */
  size?: "default" | "md" | "lg";
  /**
   * The popover's alignment to its trigger.
   * @default "end"
   */
  align?: "start" | "center" | "end";
  /**
   * Whether it is open (controlled).
   * @default undefined
   */
  open?: boolean;
  /**
   * Called when it opens or closes.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Called once it has finished opening or closing (its animation done): what must wait for the
   * focus to be handed back, such as taking the trigger away.
   * @default undefined
   */
  onOpenChangeComplete?: (open: boolean) => void;
  /**
   * The surface's `data-slot`.
   * @default "list-toolbar-popover"
   */
  "data-slot"?: string;
  /**
   * Extra classes for the surface.
   * @default undefined
   */
  className?: string;
}

/** What a drilled-in page puts in a phone sheet's one head. */
interface ListToolbarSheetHead {
  /** The page's name, in place of the sheet's title. */
  title: React.ReactNode;
  /** Back to the page before: a 44px ‹ at the start, in place of the ×. */
  onBack: () => void;
  /** The back control's accessible name. */
  backLabel: string;
  /** Escape anywhere in the sheet goes back to the page before, not out of the sheet. */
  escapeBack?: boolean;
}

/**
 * A phone sheet's one head has two kinds of owner, each registering and removing only its own:
 * pages (a `ListToolbarDrillHeader`: title and ‹; the newest page is on top, and leaving gives the
 * head back to the page under it) and actions (a `ListToolbarSheetAction`: what stands at the
 * head's end). An action belongs to a page — the one on top when it came in, or the sheet's first
 * page (`root`). The head's end shows the newest action of the top page, else of the nearest page
 * under it, so a condition's page keeps Advanced filter's Done; the first page's actions (Filter's
 * Clear) never show on a page drilled into.
 */
interface SheetHeadRegistry {
  page: (id: number, head: ListToolbarSheetHead | null) => void;
  action: (id: number, page: number | null | undefined) => void;
  release: (id: number) => void;
}
interface SheetHeadState {
  registry: SheetHeadRegistry;
  /** The head's end, where the action that shows is drawn. */
  endNode: HTMLElement | null;
  /** The action that shows now. */
  endOwner: number | null;
}
const ListToolbarSheetStackContext = React.createContext<SheetHeadState | null>(
  null,
);
let sheetHeadSeq = 0;

/** Whether this part is inside a `ListToolbarPopover`'s phone sheet, whose one head its
 *  `ListToolbarDrillHeader` takes over. */
export function useInListToolbarSheet(): boolean {
  return React.useContext(ListToolbarSheetStackContext) != null;
}

/**
 * Inside a `ListToolbarPopover`'s phone sheet: `children` stand at the end of the sheet's one head
 * while this is mounted — a page's Clear or Done — and leave with it. Elsewhere it draws nothing.
 * It belongs to the page on top when it mounts (`root`: the sheet's first page), and gives way to a
 * page drilled into from there.
 *
 * @example
 * {sorted ? (
 *   <ListToolbarSheetAction>
 *     <ListToolbarSheetClear onClear={clearSorts} />
 *   </ListToolbarSheetAction>
 * ) : null}
 */
export function ListToolbarSheetAction({
  children,
  root = false,
}: {
  children: React.ReactNode;
  /**
   * Belongs to the sheet's first page, whatever page is on top when it mounts.
   * @default false
   */
  root?: boolean;
}) {
  const endNode = useSheetEnd(true, root ? null : undefined);
  return endNode ? createPortal(children, endNode) : null;
}

/** Claims the head's end for the page given (`undefined`: the page on top now) while `active`;
 *  the end's node while this claim is the one that shows. */
function useSheetEnd(
  active: boolean,
  page: number | null | undefined,
): HTMLElement | null {
  const state = React.useContext(ListToolbarSheetStackContext);
  const registry = state?.registry;
  const [id] = React.useState(() => ++sheetHeadSeq);
  React.useLayoutEffect(() => {
    if (!registry || !active) return;
    registry.action(id, page);
    return () => registry.release(id);
  }, [registry, active, page, id]);
  return state && active && state.endOwner === id ? state.endNode : null;
}

/**
 * A phone sheet head's Clear: clears, and the keys go to the page's first field (its search), or
 * its first control, while the sheet stays open.
 *
 * @example
 * <ListToolbarSheetClear onClear={() => setFilters([])}>Clear</ListToolbarSheetClear>
 */
export function ListToolbarSheetClear({
  onClear,
  children = "Clear",
}: {
  onClear: () => void;
  /** @default "Clear" */
  children?: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      data-slot="list-toolbar-sheet-clear"
      className="font-medium"
      onClick={(event) => {
        const sheet = event.currentTarget.closest<HTMLElement>(
          '[data-slot="drawer-content"]',
        );
        // The button leaves with what it cleared. The keys go into the page first, so the sheet's
        // focus guard never sends them to the sheet itself; the clear is then drawn at once, and
        // the keys move to the page's search (else its first control) in the same press — no frame
        // is left waiting to take them once the sheet has closed or the person has moved on.
        const page = sheet?.querySelector<HTMLElement>(
          '[data-slot="list-toolbar-sheet-body"]',
        );
        if (page) {
          page.tabIndex = -1;
          page.focus({ preventScroll: true });
        }
        flushSync(onClear);
        const body = sheet?.isConnected
          ? sheet.querySelector<HTMLElement>(
              '[data-slot="list-toolbar-sheet-body"]',
            )
          : null;
        const active = document.activeElement;
        if (
          !body ||
          (active !== document.body && active !== sheet && active !== page)
        )
          return;
        const field = body.querySelector<HTMLElement>(
          "input:not([disabled]):not([type=hidden])",
        );
        (field ?? tabbables(body)[0])?.focus();
      }}
    >
      {children}
    </Button>
  );
}

/** The words in a node: a label's text, however it is wrapped. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("").trim();
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children).trim();
  return "";
}

/**
 * The filter row's Clear, handed by `ListToolbar` to its Filter sheet's head on a phone: the row
 * then draws none of its own.
 */
const ListToolbarFilterClearContext = React.createContext<{
  onClear: () => void;
  label: string;
} | null>(null);

/**
 * A page's "Done" in a phone sheet's head: closes the sheet. The one Done every drilled-in page
 * puts at the head's end (a `ListToolbarDrillHeader`'s `sheetAction`), so a field's page reads
 * "‹ Status · ✓" whichever part drew it: the sheet's green `DrawerCheck`, named by its words.
 *
 * @example
 * <ListToolbarDrillHeader title="Status" onBack={back} sheetAction={<ListToolbarSheetDone />} />
 */
export function ListToolbarSheetDone({
  children = "Done",
  label: name,
  onDone,
}: {
  /** Its words, the ✓'s accessible name. @default "Done" */
  children?: React.ReactNode;
  /** The ✓'s accessible name where `children` is more than words. @default the text of `children` */
  label?: string;
  /**
   * Finishes this page instead of closing the sheet: a page drilled into from another (a
   * condition's value inside Advanced filter) goes back to the page it came from, whose Done
   * closes.
   * @default undefined — closes the sheet
   */
  onDone?: () => void;
}) {
  const label = name ?? (textOf(children) || "Done");
  if (onDone)
    return (
      <DrawerCheck
        label={label}
        data-slot="list-toolbar-sheet-done"
        onClick={onDone}
      />
    );
  return (
    <DrawerClose
      render={<DrawerCheck label={label} data-slot="list-toolbar-sheet-done" />}
    />
  );
}

/** The phone sheet's head: ‹ or ×, the title, and what the page puts at the end. */
function ListToolbarSheetHeader({
  title,
  head,
  endRef,
}: {
  title: string;
  head: ListToolbarSheetHead | null;
  endRef: (node: HTMLElement | null) => void;
}) {
  return (
    <DrawerHeader
      data-slot="list-toolbar-sheet-header"
      // The ‹ takes the ×'s place and room, so the title stays centred.
      className="pb-2"
    >
      {head?.onBack ? (
        <DrawerBack
          onBack={head.onBack}
          label={head.backLabel ?? "Back"}
          data-slot="list-toolbar-sheet-back"
        />
      ) : null}
      <DrawerTitle>{head?.title ?? title}</DrawerTitle>
      {/* Always there: the action that shows is drawn into it (`ListToolbarSheetAction`). */}
      <DrawerAction
        ref={endRef}
        // Keeps DrawerAction's own slot, which puts it in the head's end column.
        data-sheet-end=""
        className="empty:hidden"
      />
    </DrawerHeader>
  );
}

/**
 * `ListToolbarPopover` — the one surface every toolbar tool opens: on a tablet or wider a popover
 * with the `DropdownMenu`'s own rhythm — a 4px inset, 28px rows at a 6px inset, 24px section
 * labels, hairlines edge to edge — and on a phone a bottom sheet with the same rows: the title
 * at 16px, the rows' text on the title's edge, an 8px step from the title to the first row (no
 * empty band). One surface, no fills inside it.
 *
 * @example
 * <ListToolbarPopover title="Sort" trigger={<ListToolbarButton icon={<ArrowUpDown />} label="Sort" />}>
 *   <SortMenu … />
 * </ListToolbarPopover>
 */
export function ListToolbarPopover({
  trigger,
  anchor,
  title,
  children,
  size = "default",
  align = "end",
  open,
  onOpenChange,
  onOpenChangeComplete,
  "data-slot": dataSlot = "list-toolbar-popover",
  className,
}: ListToolbarPopoverProps) {
  const toolbar = React.useContext(ListToolbarContext);
  const phoneWindow = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  const phone = toolbar?.phone ?? phoneWindow;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  // One head per sheet: pages and actions inside claim it, never a second head in the body.
  const pagesRef = React.useRef<({ id: number } & ListToolbarSheetHead)[]>([]);
  const [pages, setPages] = React.useState(pagesRef.current);
  const [actions, setActions] = React.useState<
    { id: number; page: number | null }[]
  >([]);
  const registry = React.useMemo<SheetHeadRegistry>(
    () => ({
      page: (id, head) => {
        const rest = pagesRef.current.filter((entry) => entry.id !== id);
        pagesRef.current = head
          ? [...rest, { id, ...head }].sort((a, b) => a.id - b.id)
          : rest;
        setPages(pagesRef.current);
      },
      action: (id, page) => {
        const owner =
          page === undefined
            ? (pagesRef.current[pagesRef.current.length - 1]?.id ?? null)
            : page;
        setActions((list) => [
          ...list.filter((entry) => entry.id !== id),
          { id, page: owner },
        ]);
      },
      release: (id) =>
        setActions((list) => list.filter((entry) => entry.id !== id)),
    }),
    [],
  );
  const top = pages[pages.length - 1];
  const newestOf = (page: number | null) =>
    actions
      .filter((entry) => entry.page === page)
      .reduce<number | null>(
        (max, entry) => Math.max(max ?? 0, entry.id),
        null,
      );
  let endOwner: number | null = null;
  if (pages.length === 0) endOwner = newestOf(null);
  else
    for (const entry of [...pages].reverse()) {
      endOwner = newestOf(entry.id);
      if (endOwner != null) break;
    }
  const head: ListToolbarSheetHead | null = top ?? null;
  const filterClear = React.useContext(ListToolbarFilterClearContext);
  const [endNode, setEndNode] = React.useState<HTMLElement | null>(null);
  const sheetState = React.useMemo<SheetHeadState>(
    () => ({ registry, endNode, endOwner }),
    [registry, endNode, endOwner],
  );
  // Beside an anchor there is no trigger for Base UI to tab on to: Tab past the last control
  // closes the panel and goes to what follows the opener, Shift+Tab past the first back to the
  // opener. Escape returns the keys to the opener (`finalFocus`).
  const tabbedOut = React.useRef(false);
  const tabOut = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab") return;
    const popup = event.currentTarget;
    const inside = tabbables(popup);
    const edge = event.shiftKey ? inside[0] : inside[inside.length - 1];
    if (inside.length > 0 && document.activeElement !== edge) return;
    const opener = anchorElement(anchor);
    if (!opener) return;
    event.preventDefault();
    const next = event.shiftKey
      ? opener
      : (tabbables(document.body).find(
          (node) =>
            !popup.contains(node) &&
            !opener.contains(node) &&
            Boolean(
              opener.compareDocumentPosition(node) &
              Node.DOCUMENT_POSITION_FOLLOWING,
            ),
        ) ?? opener);
    tabbedOut.current = true;
    onOpenChange?.(false);
    next.focus();
  };
  if (phone)
    return (
      <Drawer
        showSwipeHandle
        open={open}
        onOpenChangeComplete={onOpenChangeComplete}
        onOpenChange={(next, details) => {
          // A page that asks for it takes Escape one page back (a value's sub-page), wherever the
          // focus is in the sheet. An Escape a control inside already took does neither.
          if (!next && details.reason === "escape-key" && head?.escapeBack) {
            details.cancel();
            if (!details.event.defaultPrevented) head.onBack();
            return;
          }
          onOpenChange?.(next);
        }}
      >
        {trigger ? <DrawerTrigger ref={triggerRef} render={trigger} /> : null}
        <DrawerContent
          showCloseButton={!head?.onBack}
          ref={popupRef}
          data-slot={dataSlot}
          finalFocus={
            trigger ? handBackOnClose(triggerRef, popupRef) : undefined
          }
        >
          <ListToolbarSheetHeader
            title={title}
            head={head}
            endRef={setEndNode}
          />
          {/* 10px + a row's 6px inset puts every row's text on the title's 16px edge; hairlines
              reach the sheet's edges as they reach the popover's. */}
          <DrawerBody
            data-slot="list-toolbar-sheet-body"
            className={cn(
              "gap-0 px-2.5 pb-4 [&_[data-slot$=-divider]]:-mx-2.5",
              // A page's search row too: its line to the sheet's edges, its glyph on the rows'
              // text (10px + a row's inset, judge 7 and 11).
              "[&_[data-panel-search]]:-mx-2.5 [&_[data-panel-search]]:px-4.5",
              // The sheet's title says "Sort": the menu's own heading is only read out.
              "[&_[data-slot=sort-menu-header]>span]:sr-only",
              className,
            )}
          >
            <ListToolbarSheetStackContext.Provider value={sheetState}>
              {filterClear ? (
                <ListToolbarSheetAction root>
                  <ListToolbarSheetClear onClear={filterClear.onClear}>
                    {filterClear.label}
                  </ListToolbarSheetClear>
                </ListToolbarSheetAction>
              ) : null}
              {children}
            </ListToolbarSheetStackContext.Provider>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) tabbedOut.current = false;
        onOpenChange?.(next);
      }}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      {trigger ? <PopoverTrigger ref={triggerRef} render={trigger} /> : null}
      <PopoverContent
        ref={popupRef}
        align={align}
        anchor={anchor}
        // Kept inside the page, not under the shell's bars.
        collisionBoundary="page"
        finalFocus={
          trigger
            ? handBackOnClose(triggerRef, popupRef)
            : () =>
                tabbedOut.current ? false : (anchorElement(anchor) ?? true)
        }
        onKeyDown={trigger ? undefined : tabOut}
        size={size === "lg" ? "default" : size}
        aria-label={title}
        data-slot={dataSlot}
        className={cn(
          "max-w-[min(calc(100vw-2rem),var(--available-width))] gap-0 p-1.25",
          // A condition's three boxes on one line. The builders inside size themselves otherwise.
          size === "lg" && "w-144",
          className,
        )}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

/** What Tab stops on inside `root`, in order. */
function tabbables(root: HTMLElement): HTMLElement[] {
  return [
    ...root.querySelectorAll<HTMLElement>(
      "a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]",
    ),
  ].filter(
    (node) =>
      node.tabIndex >= 0 &&
      // A disabled or inert control takes no keys, whatever its tabindex says.
      !node.matches(":disabled, [aria-disabled='true']") &&
      !node.closest("[inert]") &&
      node.checkVisibility(),
  );
}

/** The element behind an `anchor`, for the focus to come back to (a point has none). */
function anchorElement(
  anchor: ListToolbarPopoverProps["anchor"],
): HTMLElement | undefined {
  const node =
    anchor && typeof anchor === "object" && "current" in anchor
      ? anchor.current
      : anchor;
  return node instanceof HTMLElement ? node : undefined;
}

/** Props accepted by `ListToolbarDrillHeader`. */
export interface ListToolbarDrillHeaderProps {
  /** The drilled-in page's name ("Sort", "Columns", "Custom range"). */
  title: string;
  /** Back to the surface's first page. */
  onBack: () => void;
  /**
   * The back control's accessible name.
   * @default "Back"
   */
  backLabel?: string;
  /**
   * An action at the end ("Show all").
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * In a phone's sheet: what the sheet head's end shows in place of `action` (a page's "Done");
   * `action` then stands at the top of the page, on the rows' edge.
   * @default undefined — `action` goes into the head's end
   */
  sheetAction?: React.ReactNode;
  /**
   * Escape goes back to the page before rather than out of the surface: in a phone's sheet
   * wherever the focus is (its own ‹ included), unless a control inside took the key.
   * @default false
   */
  escapeBack?: boolean;
}

/**
 * `ListToolbarDrillHeader` — the head of a page drilled into inside a toolbar surface (Display ›
 * Sort, + Filter › a field, a date filter's custom range): one 28px row whose ‹ sits on the rows'
 * inset, the title beside it in the rows' type, an optional action at the end.
 *
 * @example
 * <ListToolbarDrillHeader title="Columns" onBack={() => setPage("main")} />
 */
export function ListToolbarDrillHeader({
  title,
  onBack,
  backLabel = "Back",
  action,
  sheetAction,
  escapeBack = false,
}: ListToolbarDrillHeaderProps) {
  // In a phone's sheet the page's name and ‹ go into the sheet's one head, and its action into the
  // head's end, drawn from here so it stays as live as the page. A page inside it takes the head
  // over while it is shown, and gives it back.
  const state = React.useContext(ListToolbarSheetStackContext);
  const registry = state?.registry;
  const [id] = React.useState(() => ++sheetHeadSeq);
  const back = React.useRef(onBack);
  React.useLayoutEffect(() => {
    back.current = onBack;
  });
  const end = sheetAction ?? action;
  React.useLayoutEffect(() => {
    if (!registry) return;
    registry.page(id, {
      title,
      backLabel,
      onBack: () => back.current(),
      escapeBack,
    });
    return () => registry.page(id, null);
  }, [registry, id, title, backLabel, escapeBack]);
  // Its action belongs to its own page.
  const endNode = useSheetEnd(registry != null && end != null, id);
  if (state) {
    return (
      <>
        {endNode != null && end != null ? createPortal(end, endNode) : null}
        {sheetAction != null && action != null ? (
          <div
            data-slot="list-toolbar-drill-action"
            className="flex min-w-0 items-center empty:hidden"
          >
            {action}
          </div>
        ) : null}
      </>
    );
  }
  return (
    <div
      data-slot="list-toolbar-drill-header"
      // 36px with a line under it from edge to edge (the popover's 5px padding taken back).
      className="-mx-1.25 -mt-1.25 mb-1.25 flex h-9 min-w-0 items-center gap-1 border-b border-border px-1.25"
    >
      <Button
        variant="ghost"
        aria-label={backLabel}
        data-slot="list-toolbar-drill-back"
        onClick={onBack}
        className="h-7 min-w-0 flex-1 justify-start gap-1.5 rounded-item px-2 text-sm font-medium [&_svg]:text-muted-foreground"
      >
        <ChevronLeft aria-hidden />
        <span className="min-w-0 truncate">{title}</span>
      </Button>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListToolbarMenu
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ListToolbarMenu`. */
export interface ListToolbarMenuProps {
  /** The actions on the view, in order; `"separator"` draws a divider. */
  items: readonly (ListToolbarMenuItem | "separator")[];
  /**
   * The tool's name.
   * @default "More"
   */
  label?: string;
}

/**
 * `ListToolbarMenu` — the toolbar's ⋯: actions on the view (Save view, Reset to default, Copy link,
 * Export, Empty trash). It renders nothing when it has no items, and once a table's undo/redo
 * fold away they lead it.
 *
 * @example
 * <ListToolbarMenu items={[{ id: "export", label: "Export CSV", onSelect: exportCsv }]} />
 */
export function ListToolbarMenu({
  items,
  label = "More",
}: ListToolbarMenuProps) {
  const toolbar = React.useContext(ListToolbarContext);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const folded = toolbar?.foldedEdit ?? null;
  const all: (ListToolbarMenuItem | "separator")[] = [
    ...(folded ?? []),
    ...(folded?.length && items.some((item) => item !== "separator")
      ? (["separator"] as const)
      : []),
    ...items,
  ];
  // No leading, trailing or doubled dividers.
  const clean = all.filter(
    (item, index) =>
      item !== "separator" ||
      (index > 0 && index < all.length - 1 && all[index - 1] !== "separator"),
  );
  if (!clean.some((item) => item !== "separator")) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        ref={triggerRef}
        render={
          <ListToolbarButton
            data-slot="list-toolbar-more"
            icon={<Ellipsis aria-hidden />}
            label={label}
          />
        }
      />
      <DropdownMenuContent
        ref={popupRef}
        align="end"
        finalFocus={handBackOnClose(triggerRef, popupRef)}
      >
        {clean.map((item, index) =>
          item === "separator" ? (
            <DropdownMenuSeparator key={`separator-${index}`} />
          ) : (
            <DropdownMenuItem
              key={item.id}
              variant={item.destructive ? "destructive" : "default"}
              disabled={item.disabled}
              onClick={item.onSelect}
            >
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListToolbarAnswer
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ListToolbarAnswer`. */
export interface ListToolbarAnswerProps extends React.ComponentPropsWithRef<"p"> {
  /**
   * `answer`: what the list says to the question, its key words in `<strong>`. `none`: the list
   * has no answer to it ("No answer in this table. Try a field name, such as Due or Status.").
   * @default "answer"
   */
  state?: "answer" | "none";
}

/**
 * `ListToolbarAnswer` — the one line that answers a question asked in a list's search, above the
 * rows: large muted text with its key words (`<strong>`) in the foreground ink, read out when it
 * changes. The filters the answer set stand as chips in the filter row, where they can be changed
 * or saved like any other. Put it in `ListToolbar`'s `answer`.
 *
 * @example
 * <ListToolbarAnswer>
 *   <strong>2 deliveries</strong> arrive this week: the <strong>Oak reception desk</strong> tomorrow.
 * </ListToolbarAnswer>
 */
export function ListToolbarAnswer({
  state = "answer",
  className,
  ...props
}: ListToolbarAnswerProps) {
  return (
    <p
      role="status"
      data-slot="list-toolbar-answer"
      data-state={state}
      className={cn(
        // `text-lg` brings 600: the words are 400 and what they point at 500.
        "min-w-0 text-lg font-normal text-pretty text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground",
        // No answer: the hint is all grey, its field names too.
        "data-[state=none]:[&_strong]:font-normal data-[state=none]:[&_strong]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * ListToolbar
 * ----------------------------------------------------------------------------------------------*/

/** Fixed metrics the collapse arithmetic uses (px at a 16px root, scaled with the text size). */
const METRICS = {
  /** Between the search and the tools, and between the right zone's parts. */
  gap: 8,
  /** Between the icon tools (none beside inline tabs, where the row then has a little to spare). */
  toolGap: 4,
  /** The search's narrowest open width (`min-w-36`); it grows to 320px when there is room. */
  search: 144,
  /** What inline tabs keep: their folded menu, with a short name whole, and its ⋯. */
  tabs: 160,
};

/**
 * The collapse steps, in order. Each level keeps everything the previous one did.
 * 0 all out (the search shrinks from 320px to 144px first) · 1 layout → Display ·
 * 2 sort → Display · 3 search → icon · 4 edit and state → ⋯.
 */
const MAX_LEVEL = 4;

/** What the row holds beside the primary, in px at a 16px root: 0 for a slot that isn't there. */
interface ToolbarParts {
  /** The least the tabs keep on this row (`tabsPlacement="inline"`). */
  tabs: number;
  /** One icon tool. */
  tool: number;
  /** The Filter tool (a set tool keeps its width: its count is in the tooltip). */
  filter: number;
  /** The Sort tool. */
  sort: number;
  state: number;
  editCount: number;
  /** The search before it folds to an icon (level 3), and after. */
  search: number;
  foldedSearch: number;
  hasLayout: boolean;
  hasDisplay: boolean;
  hasMore: boolean;
}

/**
 * `phonePrimary="float"`: the place of a page's floating button (`DocumentLayoutFloatingButton`)
 * at a button's normal height (a finger still has 44px, `Button`'s own hit area), above the shell's bottom bar where one stands. While rows are
 * picked, their docked bar has the place. In CSS, so the
 * server's HTML has it in place.
 */
// A split primary ("New row | ⌄", a `ButtonGroup`) floats as one 44px capsule: its outer ends
// round, one shadow on the group and no padding of its own (the slot's 16px is a single button's),
// the label 16px each side as a single pill, the arrow centred in a 44px square at the round end.
// The arrow is the button the caller marks `data-split="arrow"` (a split's icon-only menu trigger),
// never found by place (an open menu puts its focus guards after it) or by name; any other button
// in the group, a worded menu button too, keeps 16px each side.
const FLOATING_PRIMARY_CLASS =
  "max-sm:fixed max-sm:end-4 max-sm:bottom-[calc(env(safe-area-inset-bottom)+1rem)] max-sm:z-40 max-sm:data-selecting:hidden max-sm:in-data-has-bottombar:bottom-[calc(var(--shell-bottombar-height)+env(safe-area-inset-bottom)+1rem)] max-sm:[&>:is(a,button)]:rounded-capsule max-sm:[&>:is(a,button)]:px-5 max-sm:[&>:is(a,button)]:shadow-lg max-sm:[&>[data-slot=button-group]]:overflow-hidden max-sm:[&>[data-slot=button-group]]:rounded-capsule max-sm:[&>[data-slot=button-group]]:shadow-lg max-sm:[&>[data-slot=button-group]]:px-0 max-sm:[&>[data-slot=button-group]>:is(a,button)]:h-11 max-sm:[&>[data-slot=button-group]>:is(a,button)]:gap-2 max-sm:[&>[data-slot=button-group]>:is(a,button)]:px-4 max-sm:[&>[data-slot=button-group]>:is(a,button)]:text-base max-sm:[&>[data-slot=button-group]>[data-split=arrow]]:w-11 max-sm:[&>[data-slot=button-group]>[data-split=arrow]]:px-0 print:hidden";

/** A list's docked selection bar is showing (it takes the floating primary's place). */
const SELECTION_BAR = '[data-slot$="selection-bar"][data-active="true"]';

/**
 * Whether a selection bar is showing on the page, followed only while `watch` is on (a phone with a
 * floating primary): one observer of `data-active` changes, so no style rule has to look through
 * the whole page for it.
 */
function useSelectionBarShown(watch: boolean) {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (!watch || typeof MutationObserver === "undefined") {
      setShown(false);
      return;
    }
    const read = () => setShown(document.querySelector(SELECTION_BAR) != null);
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-active"],
    });
    return () => observer.disconnect();
  }, [watch]);
  return shown;
}

/**
 * Beside inline tabs, Layout stands in the row only from this width: under it the tabs do. Sort
 * stays a tool at every width the row has room for it, as on a phone's four tools.
 */
const INLINE_TOOLS_ROOM = 640;

/** The width those parts need at a collapse level. */
/** The parts with an open icon search at its readable width. */
function openSearchParts(parts: ToolbarParts): ToolbarParts {
  return { ...parts, search: METRICS.search, foldedSearch: METRICS.search };
}

function neededWidth(level: number, parts: ToolbarParts): number {
  const own = partsWidth(level, parts);
  const outside = level < 1 && parts.hasLayout;
  return parts.tabs > 0 && parts.hasDisplay && outside
    ? Math.max(own, INLINE_TOOLS_ROOM)
    : own;
}

function partsWidth(level: number, parts: ToolbarParts): number {
  const { tool, filter, sort, state, editCount, hasDisplay } = parts;
  const tools: number[] = [];
  if (filter > 0) tools.push(filter);
  if (sort > 0 && !(level >= 2 && hasDisplay)) tools.push(sort);
  if (parts.hasLayout && !(level >= 1 && hasDisplay)) tools.push(tool);
  if (hasDisplay) tools.push(tool);
  if (parts.hasMore || (editCount > 0 && level >= 4)) tools.push(tool);
  const zones = [
    tools.reduce((sum, w) => sum + w, 0) +
      Math.max(0, tools.length - 1) * METRICS.toolGap,
  ];
  zones.push(level >= 3 ? parts.foldedSearch : parts.search);
  if (editCount > 0 && level < 4)
    zones.push(
      editCount * tool + (editCount - 1) * METRICS.toolGap + 1 + METRICS.gap,
    );
  if (state > 0 && level < 4) zones.push(state);
  if (parts.tabs > 0) zones.push(parts.tabs);
  return (
    zones.reduce((sum, w) => sum + w, 0) +
    Math.max(0, zones.filter((w) => w > 0).length - 1) * METRICS.gap
  );
}

/** What the row keeps for a state button, so it folds at the same width before it is measured. */
const STATE_WIDTH = 160;

/**
 * The widths the row folds at. Live, the toolbar compares its measured row with them; in the server's
 * HTML the same steps are CSS: a tool hides, or its stand-in shows, while the row (less the primary)
 * is narrower than `px`. Any need takes the next step up, live as well, so both fold together.
 * Tailwind needs whole class names, so these are the widths a toolbar can need with no edit tools or
 * state (one to five tools, 32px or compact), exact, then a step every 24 to 40px. In rem, as large
 * text scales the tools.
 */
const FOLD_STEPS = [
  {
    px: 144,
    hide: "@max-[9rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[9rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 180,
    hide: "@max-[11.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[11.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 184,
    hide: "@max-[11.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[11.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 212,
    hide: "@max-[13.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[13.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 220,
    hide: "@max-[13.75rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[13.75rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 244,
    hide: "@max-[15.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[15.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 256,
    hide: "@max-[16rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[16rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 276,
    hide: "@max-[17.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[17.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 292,
    hide: "@max-[18.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[18.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 308,
    hide: "@max-[19.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[19.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 328,
    hide: "@max-[20.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[20.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 348,
    hide: "@max-[21.75rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[21.75rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 384,
    hide: "@max-[24rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[24rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 420,
    hide: "@max-[26.25rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[26.25rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 456,
    hide: "@max-[28.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[28.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 480,
    hide: "@max-[30rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[30rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 504,
    hide: "@max-[31.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[31.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 528,
    hide: "@max-[33rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[33rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 552,
    hide: "@max-[34.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[34.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 576,
    hide: "@max-[36rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[36rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 600,
    hide: "@max-[37.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[37.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 640,
    hide: "@max-[40rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[40rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 680,
    hide: "@max-[42.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[42.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 720,
    hide: "@max-[45rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[45rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 760,
    hide: "@max-[47.5rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[47.5rem]/list-toolbar-lead:inline-flex",
  },
  {
    px: 800,
    hide: "@max-[50rem]/list-toolbar-lead:hidden",
    show: "hidden @max-[50rem]/list-toolbar-lead:inline-flex",
  },
] as const;

/**
 * Inline tabs and their search: the row's free room, and the container that says whether an open
 * field fits beside the tabs. `METRICS.tabs` decides when tools fold and the primary takes the next
 * line; below 8.5rem (the folded menu cut to its icon and a few letters, and the search's icon) the
 * tools take the next line too, the same before the page is live.
 */
const INLINE_START_CLASS =
  "group/list-toolbar-start @container/list-toolbar-start relative flex min-w-[min(100%,8.5rem)] flex-1 items-center gap-2";
/**
 * The start box narrower than this (120 + 8 + 280px) has no room for a field and the current view
 * with its "+N" beside it: only then does the field cover the views.
 */
const INLINE_FIELD_ROOM = 408;
/**
 * An open search beside inline tabs: 280px next to the tools; the views keep their places and fold
 * only those without room into "+N". In less, it covers the tabs edge to edge while it is used (it has
 * the focus, or is still empty); a query left in it takes two fifths, so the tabs stay in reach. Not
 * on a phone: there the field holding a query is the whole row, the tools away (`coversRow`), so it
 * keeps that row when the focus leaves.
 * The field's own state is CSS on the field itself; the tabs it covers follow it from the
 * toolbar's state (`covering`). The field's end never moves.
 */
const INLINE_FIELD_CLASS =
  "w-70 shrink @min-[25.5rem]/list-toolbar-start:min-w-60 sm:@max-[25.5rem]/list-toolbar-start:w-2/5 @max-[25.5rem]/list-toolbar-start:[&:is(:focus-within,:has(input:placeholder-shown))]:absolute @max-[25.5rem]/list-toolbar-start:[&:is(:focus-within,:has(input:placeholder-shown))]:inset-x-0 @max-[25.5rem]/list-toolbar-start:[&:is(:focus-within,:has(input:placeholder-shown))]:w-auto";
/** The room covered tabs keep: the one beside the search's icon, so they never fold behind it. */
const COVERED_TABS_ROOM = {
  7: "me-7",
  8: "me-8",
  9: "me-9",
  10: "me-10",
} as const;

/** The step that folds a tool in a row narrower than `px`; past the last one, only a live row folds. */
const foldBelow = (px: number) => FOLD_STEPS.find((step) => step.px >= px);

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [contenteditable='true']") != null
  );
}

/**
 * `ListToolbar` — the header of every list and table. The search (or the views) left; the icon tools
 * (Filter · Sort · Layout · Display · ⋯) right; scope tabs in their own row above; the filter row
 * under it when Filter is open. One look at every width: it measures its own width (not the
 * viewport) and gives way in a fixed order — the search shrinks, Layout then Sort move into
 * Display, the search becomes an icon (or is one at every width, `search.variant="icon"`), the edit
 * tools move into ⋯. Filter, Display and ⋯ always stay. `tabsPlacement="inline"` puts the tabs at
 * the start of this same row, before the tools. `filter.menu` makes Filter open the filter menu, and
 * the filter row show only while it holds something. A set tool shows a dot; its count is in its
 * tooltip. `primary` is the page's one main button, last. Presentational: the host owns every value.
 *
 * @example
 * <ListToolbar
 *   tabs={<ScopeTabs label="Whose tasks" items={scopes} value={scope} onValueChange={setScope} />}
 *   search={{ value: query, onValueChange: setQuery, placeholder: "Search tasks" }}
 *   filterRow={<FilterRow addFilter={<AddFilterMenu fields={fields} onPick={add} />} chips={chips} onClear={clear} />}
 *   sort={{ content: <SortMenu fields={sortFields} value={sort} onValueChange={setSort} />, isDefault }}
 *   layout={{ value: layout, options: ["list", "board"], onValueChange: setLayout }}
 *   display={<DisplayMenu toggles={[showClosed]} />}
 * />
 */
export function ListToolbar({
  tabs,
  tabsPlacement = "above",
  search,
  filter,
  filterRow,
  answer,
  sort,
  layout,
  display,
  more,
  state,
  stateWidth = STATE_WIDTH,
  edit,
  primary,
  phonePrimary = "row",
  size = "default",
  shortcuts,
  className,
  "aria-label": ariaLabel = "List controls",
  ref,
  ...props
}: ListToolbarProps) {
  const compact = size === "compact";
  const phone = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  // Beside inline views a phone's tools are 36px (CSS, so the server's HTML has them too): the
  // fold counts them at that width on every screen.
  const icon = compact
    ? 28
    : tabsPlacement === "inline" && tabs != null
      ? 36
      : 32;

  /* --- Filter row open state --------------------------------------------------------------- */
  const hasFilter = filter != null || filterRow != null;
  const [reportedCount, setReportedCount] = React.useState<number | null>(null);
  const reportFilterCount = React.useCallback(
    (count: number | null) => setReportedCount(count),
    [],
  );
  const filterCount = filter?.count ?? reportedCount ?? 0;
  const filterMenu = filter?.menu;
  // What the row holds (filters, sorts, set facets), as it reports it: with a filter menu, the row
  // shows while that is above 0.
  const [rowItems, setRowItems] = React.useState<number | null>(null);
  const reportRowItems = React.useCallback(
    (count: number | null) => setRowItems(count),
    [],
  );
  const [openState, setOpenState] = React.useState(
    filter?.defaultOpen ?? false,
  );
  const filterOpen =
    filter?.open ??
    (filterMenu != null ? (rowItems ?? filterCount) > 0 : openState);
  const storageKey = filter?.storageKey;
  React.useEffect(() => {
    if (filter?.open !== undefined || storageKey == null) return;
    try {
      const stored = window.sessionStorage.getItem(storageKey);
      if (stored === "1" || stored === "0") setOpenState(stored === "1");
    } catch {
      // Storage can be unavailable; the row just isn't remembered.
    }
  }, [filter?.open, storageKey]);
  // Opening the row moves focus into it (its first control), never into an open popover.
  const [focusRowRequest, setFocusRowRequest] = React.useState(0);
  const setFilterOpen = (next: boolean) => {
    // With a filter menu the row follows what it holds: nothing to switch.
    if (filterMenu != null) return;
    if (filter?.open === undefined) {
      setOpenState(next);
      if (storageKey != null) {
        try {
          window.sessionStorage.setItem(storageKey, next ? "1" : "0");
        } catch {
          // See above.
        }
      }
    }
    if (next) setFocusRowRequest((n) => n + 1);
    filter?.onOpenChange?.(next);
  };
  const filterRowId = React.useId();
  React.useEffect(() => {
    if (focusRowRequest === 0) return;
    // After the row has unhidden: focus its first control. Nothing opens by itself.
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(filterRowId)
        ?.querySelector<HTMLElement>(
          "button:not([disabled]), input:not([disabled])",
        )
        ?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRowRequest, filterRowId]);
  // Open the row without + Filter's focus request: what the search suggestion set is the content.
  const revealFilterRow = () => {
    if (openRef.current.filterOpen || filterMenu != null) return;
    if (filter?.open === undefined) {
      setOpenState(true);
      if (storageKey != null) {
        try {
          window.sessionStorage.setItem(storageKey, "1");
        } catch {
          // See above.
        }
      }
    }
    filter?.onOpenChange?.(true);
  };

  /* --- Measured collapse ------------------------------------------------------------------- */
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const widths = React.useRef<Record<string, number>>({});
  const [level, setLevel] = React.useState(0);
  /** Folded, the tools still leave the primary no room: it takes the next line. */
  const [wrapped, setWrapped] = React.useState(false);
  /** The page arrived with the icon search open and wide: it folds on the whole line until closed. */
  const arrivedOpen = React.useRef(false);
  /** On the next line, and even the folded parts may not fit on the first: they wrap as well. */
  const [tight, setTight] = React.useState(false);
  /** An open field beside inline tabs starts the row, covering them. */
  const [startNarrow, setStartNarrow] = React.useState(false);
  /** Measured. False in the server's HTML and while hydrating, where CSS folds the row instead. */
  const [live, setLive] = React.useState(false);
  const liveRef = React.useRef(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  /** The level an open icon search holds the row at, or 0. */
  const frozen = React.useRef(0);
  const hasDisplay = display != null;
  const hasLayout = layout != null && layout.options.length > 1;
  const editCount = edit?.length ?? 0;
  const hasSearch = search != null;
  const hasSort = sort != null;
  const hasState = state != null;
  const hasMore = more != null;
  const floats = primary != null && phonePrimary === "float";
  // Floating, it takes no room in the row.
  const hasPrimary = primary != null && !(floats && phone);
  // While rows are picked their docked bar has the floating primary's place.
  const selecting = useSelectionBarShown(floats && phone);
  /** An open or filled search: the freeze below, as a primitive the measuring effect follows. */
  const searchHeld = search != null && (searchOpen || search.value !== "");
  /** The tabs stand on this row, not above it. */
  const inline = tabsPlacement === "inline" && tabs != null;
  /** An icon at every width, open or closed. */
  const alwaysIcon = search != null && (inline || search.variant === "icon");
  const searchIsIcon = alwaysIcon && !searchHeld;
  /** An icon search that is open (or holds a query) on a row of its own tools. */
  const openIconSearch = alwaysIcon && searchHeld && !inline;

  const parts = React.useMemo<ToolbarParts>(
    () => ({
      tool: icon,
      filter: hasFilter ? icon : 0,
      sort: hasSort ? icon : 0,
      state: hasState ? stateWidth : 0,
      editCount,
      tabs: inline ? METRICS.tabs : 0,
      // A search that is an icon at every width counts as its icon, open or closed: what is folded
      // never changes when it opens. Open, it takes the room the primary leaves it (the primary
      // takes the next line when it needs to). Beside inline tabs it takes theirs instead.
      search: !hasSearch ? 0 : alwaysIcon || inline ? icon : METRICS.search,
      foldedSearch: !hasSearch ? 0 : icon,
      hasLayout,
      hasDisplay,
      hasMore,
    }),
    [
      alwaysIcon,
      editCount,
      hasDisplay,
      hasFilter,
      hasLayout,
      hasMore,
      hasSearch,
      hasSort,
      hasState,
      icon,
      inline,
      stateWidth,
    ],
  );

  /** The part of the server's row that had the focus as the page came alive. */
  const early = React.useRef<{ node: HTMLElement; tapped: boolean } | null>(
    null,
  );
  const measure = React.useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const scale =
      (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) /
      16;
    const cache = widths.current;
    // The laid-out width with its fraction, as the CSS steps see it, whatever scales the page.
    const widthOf = (node: HTMLElement) =>
      parseFloat(getComputedStyle(node).width) || 0;
    const read = (slot: string) => {
      const node = row.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      const width = node ? widthOf(node) : 0;
      if (width > 0) cache[slot] = width;
      return (cache[slot] ?? 0) / scale;
    };
    const available = widthOf(row) / scale;
    const measured = {
      ...parts,
      state: hasState ? Math.max(parts.state, read("list-toolbar-state")) : 0,
    };
    const primaryWidth = hasPrimary ? read("list-toolbar-primary") : 0;
    // What the primary leaves them; the whole line once it takes the next one.
    const beside =
      primaryWidth > 0 ? available - primaryWidth - METRICS.gap : available;
    const wraps = primaryWidth > 0 && neededWidth(MAX_LEVEL, measured) > beside;
    // An open icon search keeps the tools as they are and asks for the primary's line instead,
    // when a readable field doesn't fit beside even the folded tools (the server's HTML asks the
    // same through the lead's width, `--list-toolbar-lead`).
    const opensWide =
      openIconSearch &&
      primaryWidth > 0 &&
      neededWidth(MAX_LEVEL, openSearchParts(measured)) > beside;
    // A page that arrives with the field open has nothing to keep: its tools fold as the server's
    // HTML folded them, on the whole line the primary left.
    if (!openIconSearch) arrivedOpen.current = false;
    else if (opensWide && !liveRef.current) arrivedOpen.current = true;
    const lead =
      wraps || (opensWide && arrivedOpen.current) ? available : beside;
    let next = MAX_LEVEL;
    for (let lvl = 0; lvl <= MAX_LEVEL; lvl++) {
      const need = neededWidth(lvl, measured);
      // As the CSS fold: `@max-[step]` folds a row narrower than the step, so the step must fit.
      if ((foldBelow(need)?.px ?? need) <= lead) {
        next = lvl;
        break;
      }
    }
    // While an icon search is open the level never drops below the icon step, so the field does
    // not flip back mid-edit; a narrowing row still collapses further.
    next = Math.max(next, frozen.current);
    const focused = document.activeElement;
    if (!liveRef.current && focused instanceof HTMLElement)
      early.current = row.contains(focused)
        ? // A tap or click leaves a button focused but not `:focus-visible`; Tab leaves it both.
          { node: focused, tapped: !focused.matches(":focus-visible") }
        : null;
    liveRef.current = true;
    setLevel(next);
    setWrapped(wraps || opensWide);
    const start = row.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-start"]',
    );
    setStartNarrow(
      // As the field's CSS: `@max-[25.5rem]` is a width under 408px.
      start != null && widthOf(start) / scale < INLINE_FIELD_ROOM,
    );
    // An open icon search gives up its width first: beside an icon's worth of field the tools fit.
    // Beside inline tabs the line wraps by itself (`INLINE_START_CLASS`).
    setTight(
      !inline &&
        wraps &&
        next === MAX_LEVEL &&
        (measured.foldedSearch <= measured.tool ||
          neededWidth(MAX_LEVEL, {
            ...measured,
            foldedSearch: measured.tool,
          }) >
            available + 0.05),
    );
    setLive(true);
  }, [hasPrimary, hasState, inline, openIconSearch, parts]);
  // Re-measured on a size change only (the row, or a measured slot's own width), never on a host
  // render: a host passes new `search`/`sort`/`state` objects every render, and measuring forces
  // layout, so a selection change in a long list paid for a toolbar layout pass each time.
  React.useLayoutEffect(() => {
    measure();
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    // The measured slots change width on their own (the state's text).
    for (const slot of row.querySelectorAll<HTMLElement>(
      '[data-slot="list-toolbar-state"], [data-slot="list-toolbar-primary"]',
    ))
      observer.observe(slot);
    return () => observer.disconnect();
    // `level`: a step can mount a measured slot, which is then observed too. `searchHeld`: an
    // open or filled icon search holds the level (`frozen`); letting go re-measures at once.
  }, [measure, level, searchHeld]);

  // A stand-in the person reached before the page was live is gone now: the tool it stood for takes
  // its focus, and the tap it could not answer (Safari focuses no tapped button, so its tap is lost).
  // A tool that stays is not tapped again: no code ran to say when, or whether the page answered.
  // After the tools' own effects, so they are ready for it.
  React.useEffect(() => {
    if (!live) return;
    const reached = early.current;
    early.current = null;
    if (reached == null || reached.node.isConnected) return;
    const tool = rowRef.current?.querySelector<HTMLElement>(
      `[data-slot="${reached.node.dataset.slot}"]`,
    );
    tool?.focus();
    if (reached.tapped) tool?.click();
  }, [live]);

  /** Before that: the step in CSS. */
  const cssFold = (level: number) =>
    live ? undefined : foldBelow(neededWidth(level - 1, parts));

  // Open while focused from the icon, or while it holds a query (a restored search included).
  const searchExpanded =
    search != null && level >= 3 && (searchOpen || search.value !== "");
  // One that is an icon anyway only keeps folded what was folded.
  frozen.current = inline
    ? 0
    : alwaysIcon && searchHeld
      ? level
      : searchExpanded
        ? 3
        : 0;
  const foldLayout = hasDisplay && hasLayout && level >= 1;
  const foldSort = hasDisplay && sort != null && level >= 2;
  const iconSearch = search != null && (alwaysIcon || level >= 3);
  const foldEdit = editCount > 0 && level >= 4;
  /** The search stands with the tools, so the row's free room is before it, not after. */
  const searchWithTools = alwaysIcon && !tight;

  const foldsIn =
    hasDisplay && (hasLayout || hasSort)
      ? (cssFold(hasLayout ? 1 : 2)?.show ?? null)
      : null;

  /* --- Shortcuts --------------------------------------------------------------------------- */
  const shortcutsOn = shortcuts ?? !compact;
  const openRef = React.useRef({
    filterOpen,
    setFilterOpen,
    hasFilter,
    menu: filterMenu != null,
  });
  React.useEffect(() => {
    openRef.current = {
      filterOpen,
      setFilterOpen,
      hasFilter,
      menu: filterMenu != null,
    };
  });
  React.useEffect(() => {
    if (!shortcutsOn) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTypingTarget(event.target) ||
        // Not while a dialog, sheet or menu has the keyboard.
        document.querySelector(
          "[role=dialog][data-open], [role=menu][data-open]",
        )
      )
        return;
      if (event.key === "/" && search != null) {
        const root = rootRef.current;
        const field = root?.querySelector<HTMLInputElement>(
          '[data-slot="list-toolbar-search"] input',
        );
        if (field) {
          event.preventDefault();
          field.focus();
          return;
        }
        const toggle = root?.querySelector<HTMLButtonElement>(
          '[data-slot="list-toolbar-search-toggle"]',
        );
        if (toggle) {
          event.preventDefault();
          toggle.click();
        }
      } else if (
        (event.key === "f" || event.key === "F") &&
        openRef.current.hasFilter
      ) {
        event.preventDefault();
        // With a filter menu, F opens it, as a press on the tool does.
        if (openRef.current.menu) {
          rootRef.current
            ?.querySelector<HTMLElement>('[data-slot="list-toolbar-filter"]')
            ?.click();
          return;
        }
        openRef.current.setFilterOpen(!openRef.current.filterOpen);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcutsOn, search]);

  // Stable across renders: reads the live open state through `openRef`.
  const closeFilterRow = React.useCallback((keepOpen = false) => {
    if (!keepOpen && openRef.current.filterOpen)
      openRef.current.setFilterOpen(false);
    handBackFocus(
      rootRef.current?.querySelector<HTMLElement>(
        '[data-slot="list-toolbar-filter"]',
      ),
    );
  }, []);

  const [filterClear, setFilterClear] = React.useState<{
    onClear: () => void;
    label: string;
  } | null>(null);
  const reportFilterClear = React.useCallback<
    ListToolbarContextValue["reportFilterClear"]
  >((clear) => setFilterClear(clear), []);
  const [tooltip] = React.useState(() => createTooltipHandle<ListToolbarTip>());
  const filterSheet = filterMenu != null;
  const context = React.useMemo<ListToolbarContextValue>(
    () => ({
      tooltip,
      compact,
      phone,
      foldedSort: foldSort ? sort! : null,
      foldedLayout: foldLayout ? layout! : null,
      foldsIn,
      foldedEdit: foldEdit ? edit! : null,
      reportFilterCount,
      reportRowItems,
      closeFilterRow,
      filterSheet,
      reportFilterClear,
    }),
    [
      tooltip,
      compact,
      phone,
      foldSort,
      sort,
      foldLayout,
      layout,
      foldsIn,
      foldEdit,
      edit,
      reportFilterCount,
      reportRowItems,
      closeFilterRow,
      filterSheet,
      reportFilterClear,
    ],
  );

  /* --- Tools ------------------------------------------------------------------------------- */
  const filterTool = !hasFilter ? null : filterMenu != null ? (
    // On a phone the filter row's Clear stands in the Filter sheet's head (filter390).
    <ListToolbarFilterClearContext.Provider value={phone ? filterClear : null}>
      {filterMenu(
        <ListToolbarButton
          data-slot="list-toolbar-filter"
          icon={<ListFilter aria-hidden />}
          label={filter?.label ?? "Filter"}
          count={filterCount}
          shortcut={shortcutsOn ? "F" : undefined}
        />,
      )}
    </ListToolbarFilterClearContext.Provider>
  ) : (
    <ListToolbarButton
      data-slot="list-toolbar-filter"
      icon={<ListFilter aria-hidden />}
      label={filter?.label ?? "Filter"}
      count={filterCount}
      shortcut={shortcutsOn ? "F" : undefined}
      aria-expanded={filterRow != null ? filterOpen : undefined}
      aria-controls={filterRow != null ? filterRowId : undefined}
      data-state={filterOpen ? "open" : "closed"}
      className={cn(filterOpen && "bg-muted text-foreground")}
      onClick={() => setFilterOpen(!filterOpen)}
    />
  );

  const sortTool =
    sort != null && !foldSort ? (
      <ListToolbarPopover
        title={sort.label ?? "Sort"}
        size={sort.variant === "multi" ? "md" : "default"}
        data-slot="list-toolbar-sort-content"
        trigger={
          <ListToolbarButton
            data-slot="list-toolbar-sort"
            icon={<ArrowUpDown aria-hidden />}
            label={sort.label ?? "Sort"}
            count={sort.variant === "multi" ? sort.count : undefined}
            dot={sort.isDefault === false}
            className={hasDisplay ? cssFold(2)?.hide : undefined}
          />
        }
      >
        {sort.content}
      </ListToolbarPopover>
    ) : null;

  // One button: it shows the layout it switches to (the next one, with three).
  const nextLayout = hasLayout
    ? layout!.options[
        (layout!.options.indexOf(layout!.value) + 1) % layout!.options.length
      ]!
    : null;
  const layoutTool =
    nextLayout != null && !foldLayout ? (
      <ListToolbarButton
        data-slot="list-toolbar-layout"
        data-layout={nextLayout}
        icon={LAYOUT_META[nextLayout].icon}
        label={`${layout!.labels?.[nextLayout] ?? LAYOUT_META[nextLayout].label} view`}
        onClick={() => layout!.onValueChange(nextLayout)}
        className={hasDisplay ? cssFold(1)?.hide : undefined}
      />
    ) : null;

  /* --- Search suggestion ------------------------------------------------------------------- */
  const suggestionProp = search?.suggestion;
  const offers: readonly ListToolbarSearchSuggestion[] =
    suggestionProp == null
      ? []
      : "onSelect" in suggestionProp
        ? [suggestionProp]
        : suggestionProp;
  // Present at all: the field is a combobox, its offers come and go with the words.
  const suggestion = offers.length > 0 ? offers : undefined;
  const suggestionId = React.useId();
  // A query the page came with (a link, a saved view) offers nothing until the field is used.
  const [searchUsed, setSearchUsed] = React.useState(false);
  // Escape hides the row until the query changes.
  const [dismissedAt, setDismissedAt] = React.useState<string | null>(null);
  // The row reached by the keyboard (or a question's own): only this lets Enter ask. The pointer
  // over it lights it, nothing more.
  const [suggestionActive, setSuggestionActive] = React.useState(-1);
  const [suggestionHovered, setSuggestionHovered] = React.useState(-1);
  const searchValue = search?.value ?? "";
  // Beside inline tabs it floats over the page, so it leaves with the field's focus.
  const [searchFocused, setSearchFocused] = React.useState(false);
  // Any focus in the field beside inline tabs: while it is used there, a narrow row's field covers them.
  const [searchHasFocus, setSearchHasFocus] = React.useState(false);
  // What the inline views need to keep every one in place ("+" included), as they measure it.
  const [tabsNeed, setTabsNeed] = React.useState(0);
  const searchInUse = searchOpen || searchValue !== "" || searchHasFocus;
  // On a phone (CSS) an open search is the whole row, 40px, the tools away until it closes.
  const coversRow = inline && search != null && searchInUse;
  const covering =
    inline &&
    search != null &&
    startNarrow &&
    searchInUse &&
    (searchHasFocus || searchValue === "");
  const words = wordCount(searchValue);
  const shownOffers = offers.filter((offer) => words >= (offer.minWords ?? 3));
  const suggestionShown =
    shownOffers.length > 0 &&
    searchUsed &&
    (searchFocused || !inline) &&
    dismissedAt !== searchValue;
  // Where the highlight starts: a question's own offer; in a list, the first; one offer that
  // isn't asked waits for ↓, so Enter still searches.
  const askedAt = shownOffers.findIndex(
    (offer) => offer.isQuestion?.(searchValue) ?? false,
  );
  const startActive = askedAt >= 0 ? askedAt : shownOffers.length > 1 ? 0 : -1;
  React.useLayoutEffect(() => {
    setSuggestionActive(startActive);
    setSuggestionHovered(-1);
    // Set from outside the field (a saved view applied to the list), it offers nothing.
    const field = rootRef.current?.querySelector(
      '[data-slot="list-toolbar-search"]',
    );
    if (!field?.contains(document.activeElement)) setSearchUsed(false);
    // Any edit ends a dismissal, even one that comes back to the dismissed phrase.
    setDismissedAt((dismissed) =>
      dismissed === searchValue ? dismissed : null,
    );
  }, [searchValue, startActive]);
  const pickSuggestion = (index: number) => {
    const offer = shownOffers[index];
    if (offer == null) return;
    const value = searchValue;
    setDismissedAt(value);
    setSuggestionActive(-1);
    const done = offer.onSelect(value);
    if (!offer.opensFilter || !hasFilter) return;
    if (done instanceof Promise)
      void done.then(
        (result) => {
          if (result !== false) revealFilterRow();
        },
        () => {},
      );
    else revealFilterRow();
  };

  const searchField =
    // An icon at every width is only its stand-in until the page is live.
    search == null || (searchIsIcon && !live) ? null : (
      <SearchInput
        data-slot="list-toolbar-search"
        value={search.value}
        onValueChange={search.onValueChange}
        onValueCommitted={search.onValueCommitted}
        debounceMs={search.debounceMs}
        placeholder={search.placeholder ?? "Search"}
        aria-label={search["aria-label"] ?? search.placeholder ?? "Search"}
        collapsible={iconSearch}
        onExpandedChange={setSearchOpen}
        pending={search.pending}
        // The field's use and focus are known whether or not offers exist yet: offers that arrive
        // while it has the focus show at once.
        onFocus={() => {
          setSearchUsed(true);
          setSearchFocused(true);
          // Back in a question or a list: its highlight is where it starts.
          if (startActive >= 0) setSuggestionActive(startActive);
        }}
        onBlur={() => {
          setSearchFocused(false);
          // Leaving the field forgets the reached row: Enter on return searches again.
          setSuggestionActive(-1);
        }}
        {...(suggestion != null
          ? {
              role: "combobox",
              "aria-autocomplete": "list" as const,
              "aria-expanded": suggestionShown,
              "aria-controls": suggestionShown ? suggestionId : undefined,
              "aria-activedescendant":
                suggestionShown && shownOffers[suggestionActive] != null
                  ? suggestionMenuOptionId(suggestionId, suggestionActive)
                  : undefined,
              onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
                if (!suggestionShown) return;
                // An input method's keys pick its candidate, never the row.
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  // Down the offers to the last; up past the first is back in the field.
                  setSuggestionActive((active) =>
                    event.key === "ArrowDown"
                      ? Math.min(active + 1, shownOffers.length - 1)
                      : Math.max(active - 1, -1),
                  );
                } else if (event.key === "Escape") {
                  // Hides the row; a second Escape clears the field.
                  event.preventDefault();
                  event.stopPropagation();
                  setDismissedAt(searchValue);
                } else if (
                  event.key === "Enter" &&
                  shownOffers[suggestionActive] != null
                ) {
                  // Enter with the row reached picks it; otherwise it searches as always.
                  event.preventDefault();
                  pickSuggestion(suggestionActive);
                }
              },
            }
          : {})}
        className={cn(
          compact ? "h-7" : "h-8",
          coversRow &&
            "max-sm:absolute max-sm:inset-x-0 max-sm:h-10 max-sm:w-auto",
          // 320px (or the row, `fill`) when there is room, down to 144px; open from an icon, it takes the row's free
          // room and the tools stay in view.
          inline
            ? INLINE_FIELD_CLASS
            : iconSearch && level >= 3
              ? "w-auto flex-1"
              : alwaysIcon
                ? // Open from its icon: the room the tools leave, up to 320px. Its opening never
                  // folds a tool, so its narrowest is what is left beside them.
                  cn("w-80 min-w-0 shrink", searchWithTools && "ms-auto")
                : cn(
                    "min-w-36",
                    search.fill && !searchWithTools
                      ? "w-auto flex-1"
                      : "w-80 shrink",
                    searchWithTools && "ms-auto",
                  ),
          // Folded, its narrowest is a tool's width, as the collapse arithmetic counts it: a row
          // with less than that puts the primary on the next line instead of squeezing the query.
          !inline &&
            (level >= 3 || (!live && search.value !== "")) &&
            (compact ? "min-w-7" : "min-w-8"),
          // Not measured yet: an empty field folds to its icon.
          !live && search.value === "" && cssFold(3)?.hide,
        )}
      />
    );
  // The search folded to its icon, until `SearchInput` draws its own.
  const searchStandIn =
    !live && search != null && search.value === "" ? (
      <Button
        variant="ghost"
        size="icon"
        data-slot="list-toolbar-search-toggle"
        aria-label={search["aria-label"] ?? search.placeholder ?? "Search"}
        className={cn(
          "shrink-0 text-muted-foreground",
          !alwaysIcon && cssFold(3)?.show,
        )}
      >
        <Search aria-hidden />
      </Button>
    ) : null;

  const several = shownOffers.length > 1;
  const suggestionRow = suggestionShown ? (
    <div
      id={suggestionId}
      role="listbox"
      aria-label={
        several ? (search?.placeholder ?? "Search") : shownOffers[0]?.label
      }
      data-slot="list-toolbar-suggestion"
      className={cn(
        "max-w-full",
        // Beside inline tabs it floats under the field, so the rows below never move.
        inline &&
          "absolute end-0 top-full z-20 mt-1 rounded-card border border-popover-border bg-popover p-1.25 text-popover-foreground shadow-md surface-popup",
        // As wide as the field above it.
        inline && (covering ? "inset-x-0" : "w-70"),
        coversRow && "max-sm:inset-x-0 max-sm:w-auto",
        // Several stand one under another, as wide as the longest.
        several && "flex flex-col",
        !inline && several && "w-fit",
        // Under the field: at the row's end, unless the field starts the row.
        !inline && searchWithTools && level < 3 && "self-end",
      )}
    >
      {shownOffers.map((offer, index) => (
        <div
          key={index}
          id={suggestionMenuOptionId(suggestionId, index)}
          role="option"
          aria-selected={suggestionActive === index}
          data-highlighted={
            suggestionActive === index || suggestionHovered === index
              ? ""
              : undefined
          }
          // The field keeps the focus: its keys reach this row.
          onMouseDown={(event) => event.preventDefault()}
          // A move, not an enter: the row can appear under a resting pointer, and Enter
          // must still search.
          onMouseMove={() => setSuggestionHovered(index)}
          onMouseLeave={() => setSuggestionHovered(-1)}
          onClick={() => pickSuggestion(index)}
          className={cn(
            SUGGESTION_MENU_ROW,
            // A phone's rows are 16px.
            "cursor-pointer pointer-coarse:text-base",
            !inline && !several && "w-fit",
          )}
        >
          {offer.icon}
          <span className="min-w-0 flex-1 truncate">{offer.label}</span>
          <span
            aria-hidden
            className={cn(
              "ms-auto text-xs tracking-widest text-muted-foreground",
              suggestionActive !== index && "invisible",
            )}
          >
            ↵
          </span>
        </div>
      ))}
    </div>
  ) : null;

  // A view's own controls (a calendar's month, ‹ ›, Today). Beside inline views they lead the
  // tools, before the search, as drawn.
  const stateNode =
    state != null && level < 4 ? (
      <div
        data-slot="list-toolbar-state"
        className={cn(
          "flex shrink-0 items-center",
          // One line, one height: whatever button the host passes stands as tall as the
          // search field and the tools.
          compact ? "*:h-7" : "*:h-8",
          cssFold(4)?.hide,
          // Under an inline search that covers the views, out of sight and reach too.
          inline && covering && "invisible",
          inline && coversRow && "max-sm:invisible",
        )}
      >
        {state}
      </div>
    ) : null;

  const editTools =
    editCount > 0 && !foldEdit ? (
      <div
        data-slot="list-toolbar-edit"
        className={cn("flex shrink-0 items-center gap-1", cssFold(4)?.hide)}
      >
        {edit!.map((item) => (
          <ListToolbarButton
            key={item.id}
            icon={item.icon}
            label={item.label}
            shortcut={item.shortcut}
            disabled={item.disabled}
            onClick={item.onSelect}
          />
        ))}
        <span aria-hidden className="ms-1 h-4 w-px bg-border" />
      </div>
    ) : null;

  const moreTool =
    more ??
    (foldEdit ? (
      <ListToolbarMenu items={[]} />
    ) : !live && editCount > 0 ? (
      <ListToolbarButton
        data-slot="list-toolbar-more"
        icon={<Ellipsis aria-hidden />}
        label="More"
        className={cssFold(4)?.show}
      />
    ) : null);

  const filterRowNode =
    filterRow != null ? (
      <div
        id={filterRowId}
        data-slot="list-toolbar-filter-row"
        // Mounted while hidden, so its facets keep reporting whether they are set.
        inert={!filterOpen}
        // It opens in place and what stands under it moves along; closed, it takes no room and no gap.
        // Never `invisible`: a control still invisible in the opening frame refuses the focus.
        className={cn(
          "grid min-w-0 grid-rows-[1fr] transition-[grid-template-rows,margin,opacity] duration-quick ease-enter",
          !filterOpen &&
            "-mt-2 grid-rows-[0fr] opacity-0 duration-quick-exit ease-exit",
        )}
      >
        <div className="min-h-0 min-w-0 overflow-y-clip">{filterRow}</div>
      </div>
    ) : null;

  return (
    <ListToolbarContext.Provider value={context}>
      <div
        ref={mergedRef}
        data-slot="list-toolbar"
        data-size={size}
        data-level={level}
        data-wrapped={wrapped ? "" : undefined}
        className={cn(
          "@container/list-toolbar flex w-full min-w-0 flex-col gap-2",
          className,
        )}
        {...props}
      >
        {tabs != null && !inline ? (
          <div
            data-slot="list-toolbar-tabs"
            // Its own row: the tab control (ScopeTabs, Tabs) fills it and folds into a
            // dropdown by itself when it does not fit. The page rhythm: 12px from the tabs (their
            // line indicator) to the toolbar row, 8px from the toolbar row to the filter row.
            className="flex w-full min-w-0 items-center pb-1 *:min-w-0 *:flex-1"
          >
            {tabs}
          </div>
        ) : null}
        <div
          ref={rowRef}
          role="toolbar"
          aria-label={ariaLabel}
          data-slot="list-toolbar-row"
          className={cn(
            "relative flex w-full min-w-0 items-center gap-2",
            // A compact row's search folded to its icon is a 28px tool like the rest.
            compact
              ? "[&_[data-slot=list-toolbar-search-toggle]]:size-7"
              : undefined,
            // A phone's views row: 36px tools, 40px high with or without its search open, so
            // nothing below moves.
            inline &&
              !compact &&
              "max-sm:min-h-10 max-sm:[&_[data-slot=list-toolbar-cluster]_button]:size-9 max-sm:[&_[data-slot=list-toolbar-search-toggle]]:size-9",
            // Beside the tools it is one of them, a tool's gap from the next.
            searchWithTools &&
              cn(
                "[&_[data-slot=list-toolbar-search-toggle]]:ms-auto",
                // Beside inline tabs a view's month stands before the search, so the search is
                // still the tools' first; elsewhere the month comes between them.
                (!hasState || inline) &&
                  editCount === 0 &&
                  // The tools' own gap from Filter: 2px beside inline tabs, 4px on a phone.
                  (inline
                    ? "[&_[data-slot=list-toolbar-search-toggle]]:-me-1.5 max-sm:[&_[data-slot=list-toolbar-search-toggle]]:-me-1"
                    : "[&_[data-slot=list-toolbar-search-toggle]]:-me-1"),
              ),
            wrapped || !live || inline
              ? "flex-wrap"
              : cn(compact ? "h-7" : "h-8"),
          )}
        >
          <div
            data-slot="list-toolbar-lead"
            // Everything but the primary. Until the row is measured this box is the container its
            // parts fold in, so the primary's own width is already taken off, whatever its label;
            // where even the folded parts leave the primary no room, it takes the next line.
            style={
              live
                ? undefined
                : ({
                    "--list-toolbar-lead": `${neededWidth(MAX_LEVEL, openIconSearch ? openSearchParts(parts) : parts) / 16}rem`,
                  } as React.CSSProperties)
            }
            className={
              live && !(wrapped && !tight)
                ? "contents"
                : cn(
                    "flex items-center gap-2",
                    live
                      ? "w-full min-w-0"
                      : "@container/list-toolbar-lead min-w-[min(100%,var(--list-toolbar-lead))] flex-1",
                    inline && "flex-wrap",
                  )
            }
          >
            {inline ? (
              <div
                data-slot="list-toolbar-start"
                // Tabs and search share the row's free room. The box is the container that says
                // whether an open field fits beside the tabs; until the page is live the tabs have
                // not folded yet, so they are cut at its end rather than run under the tools.
                className={cn(
                  INLINE_START_CLASS,
                  // Its height holds while the field covers it.
                  compact ? "min-h-7" : "min-h-8",
                )}
                onFocus={(event) =>
                  setSearchHasFocus(
                    event.target.closest('[data-slot="list-toolbar-search"]') !=
                      null,
                  )
                }
                onBlur={() => setSearchHasFocus(false)}
              >
                <div
                  data-slot="list-toolbar-tabs"
                  style={
                    tabsNeed > 0
                      ? ({
                          "--list-toolbar-tabs-need": `${tabsNeed}px`,
                        } as React.CSSProperties)
                      : undefined
                  }
                  className={cn(
                    "flex min-w-0 flex-1 items-center *:min-w-0 *:flex-1",
                    // Beside an open field the views keep their places while the field can give
                    // way: it stands 280px, down to 240, before a view folds into "+N". Only where
                    // the start box has room for a field (`INLINE_FIELD_ROOM`); in less, a kept
                    // query takes two fifths and the views the rest.
                    tabsNeed > 0 &&
                      stateNode == null &&
                      "@min-[25.5rem]/list-toolbar-start:min-w-[min(var(--list-toolbar-tabs-need),calc(100%-15.5rem))]",
                    !live && "overflow-x-clip",
                    // Covered by the open search: out of sight and reach.
                    covering && "invisible",
                    coversRow && "max-sm:invisible",
                    covering &&
                      // The icon and the gap before it, less the gap it hasn't to the tools.
                      COVERED_TABS_ROOM[
                        ((compact ? 9 : 10) -
                          (hasState || editCount > 0 ? 0 : 2)) as 7 | 8 | 9 | 10
                      ],
                  )}
                >
                  {/* An open search takes room and gives it back: the tabs unfold as soon as they
                      fit again. Their room here never depends on their own fold. */}
                  <FoldHysteresisContext.Provider value={0}>
                    {/* The views keep their places and fold only those without room ("+2");
                        a phone has one views menu with "New view" in it. */}
                    <TabsFoldContext.Provider value="rest">
                      <TabsNeedContext.Provider value={setTabsNeed}>
                        {tabs}
                      </TabsNeedContext.Provider>
                    </TabsFoldContext.Provider>
                  </FoldHysteresisContext.Provider>
                </div>
                {stateNode}
                {searchField}
                {searchStandIn}
                {suggestionRow}
              </div>
            ) : (
              <>
                {searchField}
                {searchStandIn}
              </>
            )}
            <div
              data-slot="list-toolbar-tools"
              // Tight, its parts are the row's own and wrap in it.
              className={
                tight
                  ? "contents"
                  : cn(
                      "flex shrink-0 items-center gap-2",
                      (!searchWithTools || inline) && "ms-auto",
                      // A phone's open search is the whole row: the tools are away.
                      coversRow && "max-sm:hidden",
                    )
              }
            >
              {inline ? null : stateNode}
              {editTools}
              <div
                data-slot="list-toolbar-cluster"
                className={cn(
                  "flex shrink-0 items-center",
                  // Beside inline tabs the tools stand side by side, one button's width apart. On a
                  // phone they have 2px between them, and at the row's end their last icon ends
                  // nearer the edge of what stands under it.
                  inline ? "gap-0.5 max-sm:gap-1" : "gap-1",
                  inline && (floats || primary == null) && "max-sm:-me-1",
                  tight && "ms-auto max-w-full flex-wrap justify-end",
                )}
              >
                {filterTool}
                {sortTool}
                {layoutTool}
                {display}
                {moreTool}
              </div>
            </div>
          </div>
          {primary != null ? (
            <div
              data-slot="list-toolbar-primary"
              data-selecting={floats && selecting ? "" : undefined}
              className={cn(
                "flex shrink-0 items-center",
                compact ? "*:h-7" : "*:h-8",
                // Floating on a phone, the main button is a finger's 44px, its words at 16px; in
                // the row it keeps its size.
                floats && "max-sm:*:h-11 max-sm:*:px-4 max-sm:*:text-base",
                (wrapped || !live) && "ms-auto max-w-full",
                floats && FLOATING_PRIMARY_CLASS,
              )}
            >
              {primary}
            </div>
          ) : null}
        </div>
        {inline ? null : suggestionRow}
        {filterRowNode}
        {answer != null ? (
          <div data-slot="list-toolbar-answer-slot" className="min-w-0 pt-1">
            {answer}
          </div>
        ) : null}
      </div>
      <Tooltip handle={tooltip}>
        {({ payload }) => {
          // The shared Tooltip part is not generic over the handle; its payload is a tool's tip.
          const tip = payload as ListToolbarTip | undefined;
          return tip ? <ListToolbarTipContent {...tip} /> : null;
        }}
      </Tooltip>
    </ListToolbarContext.Provider>
  );
}
