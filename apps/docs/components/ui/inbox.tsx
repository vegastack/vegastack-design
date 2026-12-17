// @vegastack inbox@0.178.0 sha256-Fh5TCW2tX/2m8y8sGcRNJoFW715iwfr4txALhRkSib8=

"use client";

import * as React from "react";
import {
  AlarmClock,
  AtSign,
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleHelp,
  History,
  Inbox as InboxIcon,
  Info,
  MessageCircle,
  MoreHorizontal,
  Undo2,
  UserCheck,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@vegastack/design";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import {
  DueLabel,
  RelativeTime,
  useDateFormat,
  useTimeZone,
} from "@/components/ui/relative-time";
import { formatTooltip } from "@/lib/date-time";
import {
  EmptyHeroMark,
  type EmptyHeroMarkName,
} from "@/components/ui/empty-hero";
import { ListError, type ListErrorSize } from "@/components/ui/list-error";
import { Skeleton } from "@/components/ui/skeleton";
import { SnoozeMenu, type SnoozeChoice } from "@/components/ui/snooze-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ------------------------------------------------------------------ frame */

/** What a row needs from its {@link Inbox}: the active row, and how to activate or open one. */
interface InboxContextValue {
  activeId: string | null;
  activate: (value: string) => void;
  open?: (value: string) => void;
}

const InboxContext = React.createContext<InboxContextValue | null>(null);

/**
 * A key press that belongs to a text field, an open menu or a dialog opened over the Inbox (its
 * events bubble here through the portal) — never a list shortcut. A dialog that HOLDS the Inbox (a
 * `Sheet`) does not count.
 */
function typingTarget(target: EventTarget | null, inbox: HTMLElement) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const dialog = el.closest("[role=dialog],[role=alertdialog]");
  return (
    el.isContentEditable ||
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    !!el.closest(
      "[contenteditable=true],[role=menu],[role=listbox],[role=combobox]",
    ) ||
    (!!dialog && !dialog.contains(inbox))
  );
}

/** Props for {@link Inbox}. */
export interface InboxProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /**
   * The heading; with `layout="page"` it is visually hidden and still names the list.
   * @default "Inbox"
   */
  title?: React.ReactNode;
  /**
   * `panel`: a self-contained panel (a header, and a body that scrolls on its own) for a `Sheet`,
   * a `Popover` or a docked panel. `page`: the list of an Inbox page — no header (the page's
   * title and top bar hold the title and actions, a column the filters), and the rows scroll
   * with the page, so infinite scroll watches the viewport.
   * @default "panel"
   */
  layout?: "panel" | "page";
  /**
   * Header icon buttons before the close button — usually {@link InboxHeaderAction}s
   * ("Mark all read", a settings menu).
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * Called by the ✕ button; omit to hide it.
   * @default undefined
   */
  onClose?: () => void;
  /**
   * Accessible name of the close button.
   * @default "Close inbox"
   */
  closeLabel?: string;
  /**
   * The row under the title — usually {@link InboxFilters}.
   * @default undefined
   */
  filters?: React.ReactNode;
  /**
   * Content under the list; with `onLoadMore` the end of the list is drawn for you.
   * @default undefined
   */
  footer?: React.ReactNode;
  /**
   * Infinite scroll: called when the sentinel under the last row scrolls into view while
   * `hasMore` is true and nothing is loading. Load the next page (15 rows is the house size).
   * @default undefined
   */
  onLoadMore?: () => void;
  /**
   * More rows exist; `false` ends the list on `endLabel`.
   * @default false
   */
  hasMore?: boolean;
  /**
   * A page is loading: three skeleton rows show under the list.
   * @default false
   */
  loadingMore?: boolean;
  /**
   * The last page failed: a ghost "Try again" button replaces the sentinel and calls `onLoadMore`.
   * @default false
   */
  loadMoreError?: boolean;
  /**
   * The end of the list once `hasMore` is false.
   * @default "You’re all caught up"
   */
  endLabel?: React.ReactNode;
  /**
   * The active row's `value` (an {@link InboxRow} `value`) — the one the host's peek shows. It is
   * marked (`data-active`, a start bar and `aria-current`) and scrolled into view. Controlled when
   * set; otherwise the Inbox keeps its own.
   * @default undefined
   */
  activeId?: string | null;
  /**
   * Called with the row J / K (or ↓ / ↑) moves to, and with a row as it opens. Drive the peek here.
   * @default undefined
   */
  onActiveChange?: (value: string) => void;
  /**
   * Open a row: Enter, or a plain click on its link (a modified click still opens `href` in a new
   * tab). When set, opening never navigates — show the record in a peek beside the Inbox and keep
   * the Inbox open. Omit it and a row's link navigates.
   * @default undefined
   */
  onOpen?: (value: string) => void;
}

/**
 * `Inbox` — the notification panel's frame: a header (title, icon actions, close), a filter row,
 * a scrolling body of inset rows and an optional footer. Pass `onLoadMore` + `hasMore` +
 * `loadingMore` for infinite scroll: an IntersectionObserver sentinel pages as the list nears its
 * end, three skeleton rows stand in while a page loads, a ghost "Try again" follows a failure and
 * "You’re all caught up" ends the list. It fills its container, so put it in
 * a `Sheet`, a `Popover` or a docked panel; on a phone give that container the whole screen.
 * On an Inbox page use `layout="page"`: no header, and the rows scroll with the page.
 *
 * Triage: give each row a `value`, then J / K (or ↓ / ↑) walk the rows — focus follows, the active
 * row is marked and scrolled into view, and `onActiveChange` reports it so the host's peek can
 * follow. Enter (or a click) calls `onOpen`, which never navigates or closes the Inbox.
 *
 * @example
 * <Inbox actions={<InboxHeaderAction label="Mark all read" icon={<CheckCheck />} onClick={markAll} />}
 *   filters={<InboxFilters value={tab} onValueChange={setTab} />}
 *   activeId={peekId} onActiveChange={setPeekId} onOpen={setPeekId}>
 *   <InboxGroup label="Today">{rows}</InboxGroup>
 * </Inbox>
 *
 * @example
 * <Inbox layout="page" title="Mentions" onLoadMore={loadOlder} hasMore={more} onOpen={open}>
 *   <InboxGroup label="Today">{rows}</InboxGroup>
 * </Inbox>
 */
export function Inbox({
  title = "Inbox",
  layout = "panel",
  actions,
  onClose,
  closeLabel = "Close inbox",
  filters,
  footer,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  loadMoreError = false,
  endLabel = "You’re all caught up",
  activeId: activeIdProp,
  onActiveChange,
  onOpen,
  onKeyDown,
  className,
  children,
  ...props
}: InboxProps) {
  const titleId = React.useId();
  const page = layout === "page";
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [ownActiveId, setOwnActiveId] = React.useState<string | null>(null);
  const activeId = activeIdProp !== undefined ? activeIdProp : ownActiveId;
  const reportActive = React.useRef(onActiveChange);
  reportActive.current = onActiveChange;
  const activate = React.useCallback((value: string) => {
    setOwnActiveId(value);
    reportActive.current?.(value);
  }, []);
  const context = React.useMemo<InboxContextValue>(
    () => ({ activeId, activate, open: onOpen }),
    [activeId, activate, onOpen],
  );

  // The active row stays in view, clear of the sticky day label (its `scroll-mt`).
  React.useEffect(() => {
    if (activeId == null) return;
    rowFor(bodyRef.current, activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const walk = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      typingTarget(event.target, event.currentTarget)
    )
      return;
    const key = event.key;
    const letter = key === "j" || key === "J" || key === "k" || key === "K";
    // Arrows walk only from the list itself; the tabs and the header keep theirs.
    const arrow =
      (key === "ArrowDown" || key === "ArrowUp") &&
      !!bodyRef.current?.contains(event.target as Node);
    if (!letter && !arrow) return;
    const rows = Array.from(
      bodyRef.current?.querySelectorAll<HTMLElement>(
        '[data-slot="inbox-item"][data-value]',
      ) ?? [],
    );
    if (!rows.length) return;
    event.preventDefault();
    const at = rows.findIndex((row) => row.dataset.value === activeId);
    const down = key === "ArrowDown" || key === "j" || key === "J";
    const next = down
      ? Math.min(at + 1, rows.length - 1)
      : at === -1
        ? rows.length - 1
        : Math.max(at - 1, 0);
    const row = rows[next]!;
    activate(row.dataset.value!);
    focusRow(row);
  };
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const loadRef = React.useRef(onLoadMore);
  loadRef.current = onLoadMore;
  const armed =
    Boolean(onLoadMore) && hasMore && !loadingMore && !loadMoreError;

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!armed || !sentinel || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadRef.current?.();
      },
      // A page's rows scroll with the page: the viewport is the root.
      { root: page ? null : bodyRef.current, rootMargin: "0px 0px 240px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [armed, page]);

  let end: React.ReactNode = footer;
  if (onLoadMore) {
    if (loadingMore) {
      end = <InboxSkeleton rows={3} label="Loading more notifications" />;
    } else if (loadMoreError) {
      end = (
        <div className="flex justify-center px-4 py-3">
          <Button variant="ghost" size="sm" onClick={onLoadMore}>
            Try again
          </Button>
        </div>
      );
    } else if (hasMore) {
      end = <div ref={sentinelRef} aria-hidden className="h-px" />;
    } else {
      end = (
        <div className="px-4 py-4 text-center text-xs text-muted-foreground">
          {endLabel}
        </div>
      );
    }
  } else if (footer) {
    end = (
      <div className="px-4 py-4 text-center text-xs text-muted-foreground">
        {footer}
      </div>
    );
  }
  return (
    <section
      data-slot="inbox"
      data-layout={layout}
      aria-labelledby={titleId}
      aria-keyshortcuts="J K"
      className={cn(
        "group/inbox flex w-full flex-col bg-background text-foreground",
        !page && "h-full min-h-0",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        walk(event);
      }}
      {...props}
    >
      {page ? (
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
      ) : (
        <header className="flex shrink-0 flex-col gap-2 px-4 pt-3 pb-2">
          <div className="flex min-h-8 items-center gap-1">
            <h2 id={titleId} className="me-auto text-base font-semibold">
              {title}
            </h2>
            {actions}
            {onClose ? (
              <InboxHeaderAction
                label={closeLabel}
                icon={<X />}
                onClick={onClose}
                className="ms-2"
              />
            ) : null}
          </div>
          {filters}
        </header>
      )}
      <div
        ref={bodyRef}
        data-slot="inbox-body"
        className={cn(!page && "relative min-h-0 flex-1 overflow-y-auto")}
      >
        <InboxContext.Provider value={context}>
          {children}
        </InboxContext.Provider>
        {end}
      </div>
    </section>
  );
}

/** The row whose `value` is `value`, inside `root`. */
function rowFor(root: HTMLElement | null, value: string) {
  return (
    Array.from(
      root?.querySelectorAll<HTMLElement>(
        '[data-slot="inbox-item"][data-value]',
      ) ?? [],
    ).find((row) => row.dataset.value === value) ?? null
  );
}

/** Focus a row's link, or the row itself when it has none. */
function focusRow(row: HTMLElement) {
  const target =
    row.querySelector<HTMLElement>('[data-slot="inbox-item-link"]') ?? row;
  target.focus({ preventScroll: true });
}

/** Props for {@link InboxHeaderAction}. */
export interface InboxHeaderActionProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "size" | "variant"
> {
  /** The accessible name, also shown as the tooltip. */
  label: string;
  /** The icon. */
  icon: React.ReactNode;
}

/**
 * An icon button in the Inbox header, named by its tooltip.
 *
 * @example
 * <InboxHeaderAction label="Settings" icon={<Settings />} onClick={openSettings} />
 */
export function InboxHeaderAction({
  label,
  icon,
  ...props
}: InboxHeaderActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label} {...props}>
            {icon}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Props for {@link InboxMenuAction}. */
export interface InboxMenuActionProps {
  /**
   * The accessible name of the trigger, also its tooltip.
   * @default "Inbox settings"
   */
  label?: string;
  /** `DropdownMenuItem`s. */
  children: React.ReactNode;
}

/**
 * The header's ⋯ settings menu.
 *
 * @example
 * <InboxMenuAction><DropdownMenuItem>Notification settings</DropdownMenuItem></InboxMenuAction>
 */
export function InboxMenuAction({
  label = "Inbox settings",
  children,
}: InboxMenuActionProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label}>
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ---------------------------------------------------------------- filters */

/** One tab of {@link InboxFilters}. */
export interface InboxTab {
  /** The value `onValueChange` receives. */
  value: string;
  /** The tab's label. */
  label: string;
  /** A count after the label; 0 or unset hides it. @default undefined */
  count?: number;
}

/** The tabs {@link InboxFilters} shows unless given its own: For you · Updates · Done. */
export const INBOX_TABS: readonly InboxTab[] = [
  { value: "for-you", label: "For you" },
  { value: "updates", label: "Updates" },
  { value: "done", label: "Done" },
];

function FilterCount({ count }: { count?: number }) {
  if (!count || count <= 0) return null;
  return (
    <span className="text-muted-foreground tabular-nums">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/** Props for {@link InboxFilters}. */
export interface InboxFiltersProps {
  /** The selected tab's `value`. */
  value: string;
  /** Called with the tab picked. */
  onValueChange: (value: string) => void;
  /**
   * The tabs, each with an optional count.
   * @default INBOX_TABS — For you · Updates · Done
   */
  tabs?: readonly InboxTab[];
  /**
   * The tab list's accessible name.
   * @default "Show"
   */
  label?: string;
  /** @default undefined */
  className?: string;
}

/**
 * The row under the Inbox title: the tabs (For you · Updates · Done by default, each with an
 * optional count). Unread rows read as unread in every tab (dot and tint); there is no Unread
 * toggle.
 *
 * @example
 * <InboxFilters value={tab} onValueChange={setTab} />
 */
export function InboxFilters({
  value,
  onValueChange,
  tabs = INBOX_TABS,
  label = "Show",
  className,
}: InboxFiltersProps) {
  return (
    <div
      data-slot="inbox-filters"
      // The tabs fold into a dropdown only when they do not fit the row.
      className={cn("flex min-w-0 items-center", className)}
    >
      <Tabs
        value={value}
        onValueChange={(next) => onValueChange(String(next))}
        className="max-w-full min-w-0 grow"
      >
        {/* The list pages' segmented tabs, folding by measurement (`overflow="menu"`), so a triage queue
            reads as a list. */}
        <TabsList aria-label={label} overflow="menu">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              data-slot="inbox-filters-tab"
            >
              {tab.label}
              {/* A space so the name reads "For you 2"; flex drops it visually. */}
              {tab.count ? " " : null}
              <FilterCount count={tab.count} />
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

/* ----------------------------------------------------------------- groups */

/** Props for {@link InboxList}. */
export interface InboxListProps extends React.ComponentProps<"ul"> {
  /**
   * The list's accessible name.
   * @default "Notifications"
   */
  "aria-label"?: string;
}

/**
 * An ungrouped, named list of {@link InboxRow}s.
 *
 * @example
 * <InboxList>{items.map((n) => <InboxRow key={n.id} value={n.id} {...n} />)}</InboxList>
 */
export function InboxList({
  className,
  "aria-label": label = "Notifications",
  ...props
}: InboxListProps) {
  return (
    <ul
      role="list"
      aria-label={label}
      data-slot="inbox-list"
      className={cn(ROWS_CLASS, className)}
      {...props}
    />
  );
}

/**
 * The rows' list. In a panel it sits 8px inside the pane, so a row's fill never runs to the pane's
 * edge (LAY-20). On a page (`layout="page"`) the page's gutter is that inset: the list reaches 8px
 * into it and each row pads 8px, so the avatars, the day labels and the page's other content share
 * one edge and the hover fill is still an inset `rounded-item` shape (a select option's hover),
 * never a band across the pane, and never a second gutter inside the page's own.
 */
const ROWS_CLASS =
  "flex flex-col gap-px px-2 group-data-[layout=page]/inbox:-mx-2 group-data-[layout=page]/inbox:px-0";

/** Props for {@link InboxGroup}. */
export interface InboxGroupProps extends React.ComponentProps<"ul"> {
  /** The small-caps sticky label ("Today", "Due today"), also the list's name. */
  label: React.ReactNode;
  /**
   * How many items the group holds, after the label in regular weight: "Due today 2". Leave it
   * out for no count.
   * @default undefined
   */
  count?: number;
}

/**
 * A day (or other) group: a label that sticks to the top of the scroll area (no dividers; 16px
 * above except on the first group, 6px below) over a list named by it. A long For you list groups
 * by due (Overdue, Due today, Due this week, Due later) then by arrival (Today, Yesterday, Earlier
 * this week, Earlier), each with its `count`.
 *
 * @example
 * <InboxGroup label="Today">{rows}</InboxGroup>
 * <InboxGroup label="Due today" count={2}>{rows}</InboxGroup>
 */
export function InboxGroup({
  label,
  count,
  className,
  children,
  ...props
}: InboxGroupProps) {
  const id = React.useId();
  return (
    <div data-slot="inbox-group" className="group/inbox-group">
      <div
        id={id}
        // On a page the label starts at the page's own edge, in line with the rows' avatars.
        data-slot="inbox-group-label"
        className="sticky top-0 z-10 flex items-baseline gap-1.5 bg-background px-4 pt-4 pb-1.5 text-xs font-medium text-muted-foreground group-first/inbox-group:pt-2 group-data-[layout=page]/inbox:px-0"
      >
        <span>{label}</span>
        {count != null ? (
          <span className="font-normal tabular-nums">{count}</span>
        ) : null}
      </div>
      <ul
        role="list"
        aria-labelledby={id}
        className={cn(ROWS_CLASS, className)}
        {...props}
      >
        {children}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ items */

/**
 * A row's own controls: a chip, the toggle, the ⋯ menu, a link, and any field or form a row's
 * content holds (a For you card's question form). A click or long press on one is never the row's.
 */
const ROW_CONTROLS =
  "button,a,input,textarea,select,label,summary,form,[contenteditable=true],[role=menuitem],[role=button],[role=checkbox],[role=radio],[role=switch],[role=option],[role=combobox],[role=slider],[role=textbox]";

/**
 * The control an event landed on, the row's own: inside the row, or in a menu it portals out (a
 * React event bubbles through the portal). A form or field that holds the whole Inbox is not one.
 */
function rowControl(event: React.SyntheticEvent): HTMLElement | null {
  const control = (event.target as HTMLElement).closest<HTMLElement>(
    ROW_CONTROLS,
  );
  return control && !control.contains(event.currentTarget as Node)
    ? control
    : null;
}

/** The click was on one of the row's own controls. */
const onControl = (event: React.SyntheticEvent) => !!rowControl(event);

/** How long a touch holds still on a row before its ⋯ menu opens (the platforms' long press). */
const LONG_PRESS_MS = 500;
/** How far (px) a held touch may drift and still count as a press, not a scroll. */
const LONG_PRESS_SLOP = 10;
/** The compatibility mouse events a touch's release can send after a long press. */
const SWALLOWED = ["mousedown", "mouseup", "click"] as const;

/**
 * A touch's long press on a row opens its ⋯ menu: from anywhere on the row (the title's link
 * covers it on touch) but its own other controls. A press that moves is a scroll; the click a
 * long press may end in is swallowed, so the row does not also open; the platform's own long-press
 * menu (Android's `contextmenu`, iOS's link callout) gives way to the row's.
 */
type LongPressHandlers = Pick<
  React.HTMLAttributes<HTMLElement>,
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
  | "onContextMenu"
  | "onClickCapture"
>;

function useLongPressMenu(enabled: boolean): {
  open: boolean;
  setOpen: (open: boolean) => void;
  handlers: LongPressHandlers;
} {
  const [open, setOpen] = React.useState(false);
  const press = React.useRef<{
    timer: ReturnType<typeof setTimeout>;
    x: number;
    y: number;
  } | null>(null);
  const fired = React.useRef(false);
  const touch = React.useRef(false);
  // Takes down the window listeners of the last long press (the gesture's end, or unmount).
  const unswallow = React.useRef<(() => void) | null>(null);
  const cancel = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  };
  React.useEffect(
    () => () => {
      cancel();
      unswallow.current?.();
    },
    [],
  );
  const fire = () => {
    cancel();
    fired.current = true;
    // The mouse events a touch's release may still send (the compatibility mousedown and click)
    // would land outside the menu it just opened and close it: the window's capture phase swallows
    // them before the menu hears them. Only a pointer's events (`detail` > 0): a keyboard's or an
    // assistive technology's click on a menu item is never one. The gesture ends at its click or at
    // the next touch, whichever comes first.
    const swallow = (event: MouseEvent) => {
      if (event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.type === "click") {
        fired.current = false;
        done();
      }
    };
    const done = () => {
      for (const type of SWALLOWED)
        window.removeEventListener(type, swallow, { capture: true });
      window.removeEventListener("pointerdown", done, { capture: true });
      unswallow.current = null;
    };
    unswallow.current?.();
    for (const type of SWALLOWED)
      window.addEventListener(type, swallow, { capture: true });
    window.addEventListener("pointerdown", done, { capture: true });
    unswallow.current = done;
    setOpen(true);
  };
  const ownControl = (event: React.SyntheticEvent) => {
    const control = rowControl(event);
    return !!control && control.getAttribute("data-slot") !== "inbox-item-link";
  };
  if (!enabled) return { open, setOpen, handlers: {} };
  return {
    open,
    setOpen,
    handlers: {
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        touch.current = event.pointerType === "touch";
        fired.current = false;
        cancel();
        if (!touch.current || !event.isPrimary || ownControl(event)) return;
        press.current = {
          timer: setTimeout(fire, LONG_PRESS_MS),
          x: event.clientX,
          y: event.clientY,
        };
      },
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        const at = press.current;
        if (
          at &&
          Math.hypot(event.clientX - at.x, event.clientY - at.y) >
            LONG_PRESS_SLOP
        )
          cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
        if (!touch.current || ownControl(event)) return;
        event.preventDefault();
        if (!fired.current) fire();
      },
      onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
        if (!fired.current || event.detail === 0) return;
        fired.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}

/** Options for {@link useInboxRow}. */
export interface InboxRowOptions {
  /** The row's identity for the {@link Inbox}'s `activeId`, J / K and `onOpen`. */
  value?: string;
  /** The row has a ⋯ menu: a touch's long press on the row opens it. */
  menu: boolean;
  /** The row's own link; a row with one opens through it, not through a click on the row. */
  href?: string;
  /** The row's own click handler, run first; `preventDefault` keeps the row closed. */
  onClick?: React.MouseEventHandler<HTMLLIElement>;
  /** The row's own key handler, run first; `preventDefault` keeps Enter from opening it. */
  onKeyDown?: React.KeyboardEventHandler<HTMLLIElement>;
}

/** What {@link useInboxRow} gives a row. */
export interface InboxRowState {
  /** Inside an {@link Inbox}: the row is an `li` of its list. */
  inInbox: boolean;
  /** Inside an {@link Inbox} with a `value`: J / K reach it and it can be active. */
  tracked: boolean;
  /** The Inbox's active row. */
  active: boolean;
  /** The Inbox opens rows in place (`onOpen`). */
  opens: boolean;
  /** Make it the active row. */
  activate: () => void;
  /** Activate it and open it in place. */
  open: () => void;
  /** A touch's long press opens the row's ⋯ menu. */
  longPress: boolean;
  /** The ⋯ menu's open state, driven by a long press too. */
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  /** The long press alone, for the same content standing outside an Inbox. */
  pressProps: React.HTMLAttributes<HTMLElement>;
  /** Spread on the row's `li`: its slot, value, state, focus and click, Enter and long press. */
  rowProps: React.HTMLAttributes<HTMLLIElement> & {
    "data-slot": "inbox-item";
    "data-value"?: string;
    "data-active"?: true;
  };
}

/**
 * The one implementation of an Inbox row's behaviour, shared by {@link InboxRow} and any row a
 * component draws itself: its place in J / K (`data-slot="inbox-item"`,
 * `data-value`), the active row from the {@link Inbox}, a click anywhere but its controls opening
 * it, Enter on a self-focused row, and a touch's long press opening its ⋯ menu.
 *
 * @example
 * const row = useInboxRow({ value, menu: Boolean(menu) });
 * return <li {...row.rowProps}>…<InboxRowMenu row={row}>{menu}</InboxRowMenu></li>;
 */
export function useInboxRow({
  value,
  menu,
  href,
  onClick,
  onKeyDown,
}: InboxRowOptions): InboxRowState {
  const inbox = React.useContext(InboxContext);
  const tracked = !!inbox && value !== undefined;
  const active = tracked && inbox.activeId === value;
  const opens = tracked && !!inbox.open;
  const longPress = useLongPressMenu(menu);
  const activate = () => {
    if (tracked) inbox.activate(value);
  };
  const open = () => {
    if (!tracked) return;
    inbox.activate(value);
    inbox.open?.(value);
  };
  // A row with no link and nothing to open is focused itself while J / K walk the list.
  const focusesSelf = tracked && !href && !opens;
  return {
    inInbox: !!inbox,
    tracked,
    active,
    opens,
    activate,
    open,
    longPress: menu,
    menuOpen: longPress.open,
    setMenuOpen: longPress.setOpen,
    pressProps: longPress.handlers,
    rowProps: {
      "data-slot": "inbox-item",
      "data-value": value,
      "data-active": active || undefined,
      tabIndex: focusesSelf ? -1 : undefined,
      "aria-current": active && focusesSelf ? "true" : undefined,
      ...longPress.handlers,
      onClick: (event) => {
        onClick?.(event);
        if (event.defaultPrevented || href || onControl(event)) return;
        open();
      },
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          href ||
          event.key !== "Enter" ||
          event.target !== event.currentTarget
        )
          return;
        event.preventDefault();
        open();
      },
    },
  };
}

/** Props for {@link InboxRowTitle}. */
export interface InboxRowTitleProps {
  /** The row, from {@link useInboxRow}. */
  row: InboxRowState;
  /** Classes for the title's button. @default undefined */
  className?: string;
  /** The title. */
  children: React.ReactNode;
}

/**
 * A row's title. When the {@link Inbox} opens rows in place it is the row's button — the J / K
 * focus target (`data-slot="inbox-item-link"`), current while the row is active — a span, so the
 * sentence wraps like a link's; otherwise the plain title.
 *
 * @example
 * <InboxRowTitle row={row}>{title}</InboxRowTitle>
 */
export function InboxRowTitle({
  row,
  className,
  children,
}: InboxRowTitleProps) {
  if (!row.opens) return <>{children}</>;
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      render={<span />}
      data-slot="inbox-item-link"
      aria-current={row.active ? "true" : undefined}
      onClick={row.open}
      className={cn(
        // The row's menu opens from it (a long press, a right-click): the row shows that, so the
        // title never takes a ghost button's open fill of its own.
        "static inline h-auto rounded-none border-0 p-0 text-start text-sm font-normal whitespace-normal text-inherit select-text hover:not-focus-visible:bg-none active:not-aria-[haspopup]:translate-y-0 [&&[aria-expanded=true]]:bg-transparent",
        className,
      )}
    >
      {children}
    </Button>
  );
}

/** Props for {@link InboxRowMenu}. */
export interface InboxRowMenuProps {
  /** The row, from {@link useInboxRow}: a long press opens this menu. */
  row: InboxRowState;
  /** The ⋯ button's accessible name. @default "More actions" */
  label?: string;
  /** The ⋯ button's size. @default "icon-sm" */
  size?: "icon-sm" | "icon-xs";
  /** Hold the ⋯ button. @default false */
  disabled?: boolean;
  /** Classes for the ⋯ button. @default undefined */
  className?: string;
  /** `DropdownMenuItem`s. */
  children: React.ReactNode;
}

/**
 * A row's ⋯ menu, opened by its button or a touch's long press on the row.
 *
 * @example
 * <InboxRowMenu row={row}><DropdownMenuItem onClick={archive}>Archive</DropdownMenuItem></InboxRowMenu>
 */
export function InboxRowMenu({
  row,
  label = "More actions",
  size = "icon-sm",
  disabled = false,
  className,
  children,
}: InboxRowMenuProps) {
  return (
    <DropdownMenu open={row.menuOpen} onOpenChange={row.setMenuOpen}>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button
            variant="ghost"
            size={size}
            disabled={disabled}
            aria-label={label}
            className={className}
          >
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-max max-w-80 min-w-56">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* -------------------------------------------------------------- inbox row */

/** The eight kinds of an Inbox item. The row draws the kind's icon; the word is in `kindLine`. */
export type InboxLabel =
  | "approve"
  | "answer"
  | "confirm"
  | "reminder"
  | "fix"
  | "assigned"
  | "mention"
  | "fyi";

/** Each kind's icon, the tile of a row with no agent and no actor (the phone draws the same eight). */
export const INBOX_LABEL_ICONS: Record<InboxLabel, LucideIcon> = {
  approve: Check,
  answer: CircleHelp,
  confirm: CircleCheck,
  reminder: AlarmClock,
  fix: Wrench,
  assigned: UserCheck,
  mention: AtSign,
  fyi: Info,
};

/** The agent that wrote or suggested an item, drawn with its face. */
export interface InboxRowAgent {
  /** The agent's name; picks a face when it has none. */
  name: string;
  /** Its face. @default undefined */
  face?: AgentFaceSpec | null;
}

/** The person who acted, drawn with their avatar. */
export interface InboxRowActor {
  /** Their name, and the avatar's initials. */
  name: string;
  /** Their photo. @default undefined */
  image?: string | null;
}

/** A snoozed row's return: when, Unsnooze, and Change time. */
export interface InboxRowReturns {
  /** When it returns, printed after "Returns" ("tomorrow, 9:30"). */
  text: string;
  /** Unsnooze: back to For you now. */
  onUnsnooze: () => void;
  /**
   * Change time ▾ beside Unsnooze: the {@link SnoozeMenu} with these choices, calling `onChange`
   * with the new instant (ISO). Leave it out for Unsnooze alone.
   * @default undefined
   */
  changeTime?: {
    /** The server's Snooze choices. */
    choices: readonly SnoozeChoice[];
    /** The latest instant Pick a time allows (ISO). */
    maxUntil: string;
    /** Snoozes it again until the instant chosen (ISO). */
    onChange: (until: string) => void;
    /** The button's words. @default "Change time" */
    label?: string;
  } | null;
}

/** Props for {@link InboxRow}. */
export interface InboxRowProps extends Omit<
  React.ComponentProps<"li">,
  "title" | "children"
> {
  /** The item's id: the {@link Inbox}'s active row, J / K and `onOpen`. */
  value: string;
  /**
   * Opens the item; without it the row opens through the {@link Inbox}'s `onOpen`.
   * @default undefined
   */
  onOpen?: () => void;
  /** The kind: picks the tile's icon and is never printed (its word is in `kindLine`). */
  label: InboxLabel;
  /** The 12px line, printed as served: "Approve · Priya", "Confirm · Quote check, for Ravi". */
  kindLine: string;
  /** The item's title: up to three lines, the whole of it on hover. */
  title: string;
  /**
   * When it arrived (ISO or epoch ms): "10 min", "Yest." at the line's end, where neither a due
   * time nor "Returns {time}" takes the place.
   * @default undefined
   */
  at?: string | number | Date | null;
  /** One muted line saying why it is here. @default undefined */
  why?: string | null;
  /** When it is due (ISO); the line ends with "Due tomorrow", "Overdue 2d". @default undefined */
  dueAt?: string | null;
  /** The due text takes the overdue ink. @default false */
  overdue?: boolean;
  /** Not read yet: the dot at the line's end. */
  unread: boolean;
  /** The connected app it came from (`slack`, `gmail`): its logo at the line's end. @default undefined */
  via?: string | null;
  /** The agent that wrote or suggested it: its face is the tile. @default undefined */
  agent?: InboxRowAgent | null;
  /** The person who acted: their avatar is the tile when there is no agent. @default undefined */
  avatar?: InboxRowActor | null;
  /**
   * A snoozed row: the line ends with "Returns {text}" and Unsnooze sits under the title.
   * @default undefined
   */
  returns?: InboxRowReturns | null;
  /**
   * Who the item waits on after you asked them a question: "Waiting for {name}" on the 12px line,
   * after the due text.
   * @default undefined
   */
  waitingFor?: string | null;
  /**
   * One muted line under the title with a history mark, for what the item's past says: "You've
   * allowed this 3 times" on a permission request.
   * @default undefined
   */
  hint?: React.ReactNode;
  /** A row in Done: its result in place of `why`. @default undefined */
  result?: string | null;
  /** A row in Done: who settled it, after the result. @default undefined */
  settledBy?: string | null;
  /** The row menu's `DropdownMenuItem`s, shown on hover, focus or a long press. @default undefined */
  menu?: React.ReactNode;
  /** The row menu button's accessible name. @default "More actions" */
  menuLabel?: string;
}

/** The row menu, pinned to the row's top end: on hover or focus with a pointer, on a long press by touch. */
const ROW_MENU_CLASS =
  "absolute end-2 top-2 z-10 pointer-fine:opacity-0 pointer-fine:group-focus-within/inbox-item:opacity-100 pointer-fine:group-hover/inbox-item:opacity-100 pointer-fine:group-has-data-popup-open/inbox-item:opacity-100 pointer-coarse:pointer-events-none pointer-coarse:opacity-0 pointer-coarse:group-has-focus-visible/inbox-item:pointer-events-auto pointer-coarse:group-has-focus-visible/inbox-item:opacity-100 pointer-coarse:group-has-data-popup-open/inbox-item:opacity-100";

/** The end of the 12px line steps aside while the row menu shows over it. */
const UNDER_MENU_CLASS =
  "pointer-fine:group-focus-within/inbox-item:invisible pointer-fine:group-hover/inbox-item:invisible pointer-fine:group-has-data-popup-open/inbox-item:invisible pointer-coarse:group-has-focus-visible/inbox-item:invisible pointer-coarse:group-has-data-popup-open/inbox-item:invisible";

/**
 * A row's text. With a pointer it sits over the open control, so the title's full text shows on
 * hover and a click on it still opens the row; on touch the open control stays on top, so a tap
 * opens the row rather than expanding the title.
 */
const ROW_TEXT_CLASS = "flex min-w-0 flex-col gap-0.5 pointer-fine:relative";

/**
 * How a row opens: through its own `onOpen`, else through the {@link Inbox}'s. Undefined when
 * neither opens it.
 */
function rowOpener(row: InboxRowState, onOpen: (() => void) | undefined) {
  if (onOpen) {
    return () => {
      row.activate();
      onOpen();
    };
  }
  return row.opens ? row.open : undefined;
}

/** A row's 28px tile: the agent's face, else the actor's avatar, else the kind's icon. */
function InboxRowTile({
  label,
  agent,
  avatar,
}: Pick<InboxRowProps, "label" | "agent" | "avatar">) {
  if (agent) {
    return (
      <PersonAvatar
        person={{ name: agent.name, kind: "agent", face: agent.face }}
        size="default"
        className="size-7"
      />
    );
  }
  if (avatar) {
    return (
      <PersonAvatar
        person={{ name: avatar.name, image: avatar.image }}
        size="default"
        className="size-7"
      />
    );
  }
  const Icon = INBOX_LABEL_ICONS[label];
  return (
    <span className="flex size-7 items-center justify-center rounded-tile bg-state-tile text-muted-foreground [&_svg]:size-4">
      <Icon />
    </span>
  );
}

/**
 * The row's open control over the whole row: a span button, so J / K focus it
 * (`data-slot="inbox-item-link"`) and Enter opens the item.
 */
function InboxRowOpen({
  row,
  name,
  describedBy,
  onOpen,
}: {
  row: InboxRowState;
  name: string;
  /** The row's spoken time (`RowTime`'s id), read after the name on focus. */
  describedBy?: string;
  onOpen: () => void;
}) {
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      render={<span />}
      data-slot="inbox-item-link"
      aria-label={name}
      aria-describedby={describedBy}
      aria-current={row.active ? "true" : undefined}
      onClick={onOpen}
      className="absolute inset-0 h-auto rounded-item border-0 p-0 hover:not-focus-visible:bg-none active:not-aria-[haspopup]:translate-y-0"
    />
  );
}

/**
 * A row's time: the list's short form ("2d") on screen, with its full date and time read out in
 * its place, since a row's own roving focus keeps the hover tooltip out of keyboard reach and a
 * row with a menu covers the time while the menu shows.
 */
const subscribeNothing = () => () => {};

/** True after hydration: the spoken date and the reference to it exist from then on. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

/** The row's time can be spoken: hydrated and a valid instant. */
function useSpokenTime(at: Date | string | number | null | undefined): boolean {
  const hydrated = useHydrated();
  return hydrated && at != null && !Number.isNaN(new Date(at).getTime());
}

function RowTime({
  at,
  id,
  className,
}: {
  at: Date | string | number;
  /** For the row's open control's `aria-describedby`. */
  id?: string;
  className?: string;
}) {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  // Written after hydration only: it is never seen, and the browser's words can then never
  // differ from the server's (a zone-less timestamp, no provider).
  const spoken = useSpokenTime(at);
  const date = new Date(at);
  return (
    <>
      <RelativeTime
        date={at}
        focusable={false}
        format="minimal"
        aria-hidden={spoken || undefined}
        className={className}
      />
      {spoken ? (
        <span id={id} className="sr-only">
          {formatTooltip(date, { timeZone, dateFormat })}
        </span>
      ) : null}
    </>
  );
}

/**
 * InboxRow — the calm Inbox row: a 28px tile; a 12px line with `kindLine`, then the due text (or
 * when it arrived), the connected app's logo and the unread dot; the 14px medium title (up to three lines); one muted
 * `why` line. No button at rest: the row menu shows on hover, focus or a long press, and Unsnooze
 * shows on a snoozed row. In Done the result takes `why`'s place.
 *
 * @example
 * <InboxRow value={item.id} label="approve" kindLine="Approve · Priya" title="Discount for Acme"
 *   why="Above the 10% limit" dueAt={item.dueAt} unread onOpen={() => open(item.id)}
 *   menu={<DropdownMenuItem onClick={snooze}>Snooze</DropdownMenuItem>} />
 */
export function InboxRow({
  value,
  onOpen,
  label,
  kindLine,
  title,
  at,
  why,
  dueAt,
  overdue = false,
  unread,
  via,
  agent,
  avatar,
  returns,
  waitingFor,
  hint,
  result,
  settledBy,
  menu,
  menuLabel = "More actions",
  className,
  onClick,
  onKeyDown,
  ...props
}: InboxRowProps) {
  const row = useInboxRow({ value, menu: Boolean(menu), onKeyDown });
  const done = result != null;
  const open = rowOpener(row, onOpen);
  const timeId = React.useId();
  const timeSpoken = useSpokenTime(at);
  const name = `${unread ? "Unread: " : ""}${kindLine}, ${title}${
    waitingFor && !returns && !done ? `, Waiting for ${waitingFor}` : ""
  }`;
  const second = done
    ? [result, settledBy ? `Settled by ${settledBy}` : null]
        .filter(Boolean)
        .join(" · ")
    : why;
  return (
    <li
      {...row.rowProps}
      // The row opens through its open control; a click on the row's empty space does the same.
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || onControl(event)) return;
        open?.();
      }}
      data-unread={unread || undefined}
      data-done={done || undefined}
      data-snoozed={returns ? true : undefined}
      className={cn(
        // LAY-20: an inset `rounded-item` shape; unread is the dot, never a fill (COL-24).
        "group/inbox-item relative grid scroll-mt-10 grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-item px-3 py-3 transition-colors state-layer group-data-[layout=page]/inbox:px-2",
        "data-active:bg-state-selected has-[[data-slot=inbox-item-link]:focus-visible]:bg-state-hover",
        open && "cursor-pointer",
        menu &&
          "pointer-coarse:[-webkit-touch-callout:none] pointer-coarse:select-none",
        className,
      )}
      {...props}
    >
      {open ? (
        <InboxRowOpen
          row={row}
          name={name}
          describedBy={!returns && !dueAt && timeSpoken ? timeId : undefined}
          onOpen={open}
        />
      ) : null}
      <div aria-hidden className="pt-0.5">
        <InboxRowTile label={label} agent={agent} avatar={avatar} />
      </div>
      <div className={ROW_TEXT_CLASS}>
        <div
          data-slot="inbox-row-kind"
          className="flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground"
        >
          <span className="min-w-0 truncate">{kindLine}</span>
          {waitingFor && !returns && !done ? (
            <span
              data-slot="inbox-row-waiting"
              className="min-w-0 shrink-[2] truncate"
            >
              Waiting for {waitingFor}
            </span>
          ) : null}
          <span
            className={cn(
              "ms-auto flex shrink-0 items-center gap-1.5",
              menu && UNDER_MENU_CLASS,
            )}
          >
            {returns ? (
              <span className="whitespace-nowrap">Returns {returns.text}</span>
            ) : dueAt ? (
              <DueLabel
                date={dueAt}
                title={false}
                toned={false}
                focusable={false}
                className={cn(
                  "whitespace-nowrap",
                  overdue && "text-destructive-text",
                )}
              />
            ) : at != null ? (
              <RowTime at={at} id={timeId} className="whitespace-nowrap" />
            ) : null}
            {via ? <ConnectionIcon connectionKey={via} size="sm" /> : null}
            {unread && !done ? (
              <span
                data-slot="inbox-item-unread"
                className="size-1.5 shrink-0 rounded-full bg-unread"
              />
            ) : null}
          </span>
        </div>
        <TruncatedText
          as="p"
          lines={3}
          focusable={false}
          className={cn(
            "min-h-0 text-sm leading-5 font-medium break-words",
            done ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {title}
        </TruncatedText>
        {second ? (
          <TruncatedText
            as="p"
            focusable={false}
            className="min-h-0 py-0 text-xs leading-5 text-muted-foreground"
          >
            {second}
          </TruncatedText>
        ) : null}
        {hint ? (
          <p
            data-slot="inbox-row-hint"
            className="flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <History aria-hidden />
            <span className="min-w-0 truncate">{hint}</span>
          </p>
        ) : null}
        {returns ? (
          <div className="relative z-10 mt-1.5 flex flex-wrap items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={returns.onUnsnooze}>
              Unsnooze
            </Button>
            {returns.changeTime ? (
              <SnoozeMenu
                choices={returns.changeTime.choices}
                maxUntil={returns.changeTime.maxUntil}
                onSnooze={returns.changeTime.onChange}
              >
                <Button variant="ghost" size="sm">
                  {returns.changeTime.label ?? "Change time"}
                  <ChevronDown aria-hidden data-icon="inline-end" />
                </Button>
              </SnoozeMenu>
            ) : null}
          </div>
        ) : null}
      </div>
      {menu ? (
        <div className={ROW_MENU_CLASS}>
          <InboxRowMenu row={row} label={menuLabel} size="icon-xs">
            {menu}
          </InboxRowMenu>
        </div>
      ) : null}
    </li>
  );
}

/* ---------------------------------------------------------------- updates */

/** The latest line of an {@link InboxUpdateGroup}. */
export interface InboxUpdateLatest {
  /** The line, as served ("Scout moved it to Review"). */
  line: string;
  /** When it happened (ISO or epoch ms). */
  at: string | number | Date;
  /** Undo's words, as served. @default undefined */
  undoLabel?: string;
  /** Undoes it; Undo shows only with it. @default undefined */
  onUndo?: () => void;
  /** Undo shows its progress while the change is being undone. @default false */
  undoing?: boolean;
}

/** Props for {@link InboxUpdateGroup}. */
export interface InboxUpdateGroupProps extends Omit<
  React.ComponentProps<"li">,
  "children"
> {
  /** The record's key: the {@link Inbox}'s active row, J / K and opening it. */
  value: string;
  /** The record's name. */
  recordName: string;
  /** The record's module icon. */
  icon: React.ReactNode;
  /** It has lines not read yet: the dot. */
  unread: boolean;
  /** The newest line. */
  latest: InboxUpdateLatest;
  /** How many more lines it holds (`count − 1`): "3 more". */
  more: number;
  /**
   * Opens the group: the caller lists its lines with {@link InboxUpdateLine}.
   * @default undefined
   */
  onOpen?: () => void;
}

/**
 * InboxUpdateGroup — one record's row on the Updates tab: the record's icon and name, the unread
 * dot and the newest line's time, the newest line, then "3 more" and, when it can be undone, Undo.
 * Undo is the undo: no confirm, no toast; it spins while `undoing`.
 *
 * @example
 * <InboxUpdateGroup value="task:39" recordName="Quote for Acme" icon={<SquareCheck />} unread
 *   latest={{ line: "Scout set the due date", at, undoLabel: "Undo", onUndo }} more={3} onOpen={open} />
 */
export function InboxUpdateGroup({
  value,
  recordName,
  icon,
  unread,
  latest,
  more,
  onOpen,
  className,
  onClick,
  onKeyDown,
  ...props
}: InboxUpdateGroupProps) {
  const row = useInboxRow({ value, menu: false, onKeyDown });
  const open = rowOpener(row, onOpen);
  const timeId = React.useId();
  const timeSpoken = useSpokenTime(latest.at);
  const name = `${unread ? "Unread: " : ""}${recordName}, ${latest.line}`;
  return (
    <li
      {...row.rowProps}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || onControl(event)) return;
        open?.();
      }}
      data-unread={unread || undefined}
      className={cn(
        "group/inbox-item relative grid scroll-mt-10 grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-item px-3 py-3 transition-colors state-layer group-data-[layout=page]/inbox:px-2",
        "data-active:bg-state-selected has-[[data-slot=inbox-item-link]:focus-visible]:bg-state-hover",
        open && "cursor-pointer",
        className,
      )}
      {...props}
    >
      {open ? (
        <InboxRowOpen
          row={row}
          name={name}
          describedBy={timeSpoken ? timeId : undefined}
          onOpen={open}
        />
      ) : null}
      <span
        aria-hidden
        className="mt-0.5 flex size-7 items-center justify-center rounded-tile bg-state-tile text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className={ROW_TEXT_CLASS}>
        <div className="flex min-w-0 items-center gap-1.5">
          <TruncatedText
            focusable={false}
            className="min-h-0 min-w-0 py-0 text-sm leading-5 font-medium text-foreground"
          >
            {recordName}
          </TruncatedText>
          <span className="ms-auto flex shrink-0 items-center gap-1.5">
            {unread ? (
              <span
                data-slot="inbox-item-unread"
                className="size-1.5 shrink-0 rounded-full bg-unread"
              />
            ) : null}
            <RowTime
              at={latest.at}
              id={timeId}
              className="text-xs leading-5 whitespace-nowrap text-muted-foreground"
            />
          </span>
        </div>
        <TruncatedText
          as="p"
          focusable={false}
          className="min-h-0 py-0 text-sm leading-5 text-muted-foreground"
        >
          {latest.line}
        </TruncatedText>
        {more > 0 || latest.onUndo ? (
          <div className="flex items-center gap-1.5 text-xs leading-5 text-muted-foreground">
            {more > 0 ? (
              <span className="tabular-nums">{more} more</span>
            ) : null}
            {latest.onUndo ? (
              <Button
                variant="ghost"
                size="xs"
                loading={latest.undoing}
                onClick={latest.onUndo}
                className="relative z-10 -my-0.5 px-1 font-normal text-muted-foreground hover:text-foreground"
              >
                {latest.undoLabel ?? "Undo"}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/** Props for {@link InboxUpdateLine}. */
export interface InboxUpdateLineProps extends Omit<
  React.ComponentProps<"li">,
  "children"
> {
  /** The line, as served. */
  line: string;
  /** One muted line saying why. @default undefined */
  why?: string | null;
  /** When it happened (ISO or epoch ms). */
  at: string | number | Date;
  /** The agent that did it: its face. @default undefined */
  agent?: InboxRowAgent | null;
  /** The person who did it: their avatar, when there is no agent. @default undefined */
  avatar?: InboxRowActor | null;
  /** Not read yet: the dot. @default false */
  unread?: boolean;
  /** Undo's words, as served. @default undefined */
  undoLabel?: string;
  /** Undoes it; Undo shows only with it. @default undefined */
  onUndo?: () => void;
  /** Undo shows its progress while the change is being undone. @default false */
  undoing?: boolean;
}

/**
 * InboxUpdateLine — one line of an opened Updates group: the 24px face or avatar, the line, the
 * muted `why` and the time under it, and Undo at the end when it can be undone.
 *
 * @example
 * <InboxList aria-label="Quote for Acme">
 *   <InboxUpdateLine line="Scout set the due date to Fri" at={at} agent={{ name: "Scout" }}
 *     undoLabel="Undo" onUndo={undo} />
 * </InboxList>
 */
export function InboxUpdateLine({
  line,
  why,
  at,
  agent,
  avatar,
  unread = false,
  undoLabel,
  onUndo,
  undoing = false,
  className,
  ...props
}: InboxUpdateLineProps) {
  const who = agent
    ? { name: agent.name, kind: "agent" as const, face: agent.face }
    : avatar
      ? { name: avatar.name, image: avatar.image }
      : null;
  return (
    <li
      data-slot="inbox-update-line"
      data-unread={unread || undefined}
      data-undoing={undoing || undefined}
      className={cn(
        "flex min-w-0 items-start gap-3 rounded-item px-3 py-2.5 transition-colors state-layer group-data-[layout=page]/inbox:px-2",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center"
      >
        {who ? (
          <PersonAvatar person={who} size="sm" className="size-6" />
        ) : (
          <span className="size-1.5 rounded-full bg-muted-foreground/50" />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm leading-5 text-foreground">
          {unread ? <span className="sr-only">Unread: </span> : null}
          {line}
        </p>
        <p className="flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground">
          {why ? (
            <>
              <TruncatedText focusable={false} className="min-h-0 min-w-0 py-0">
                {why}
              </TruncatedText>
              <span aria-hidden>·</span>
            </>
          ) : null}
          <RowTime at={at} className="shrink-0 whitespace-nowrap" />
        </p>
      </div>
      {unread ? (
        <span
          data-slot="inbox-item-unread"
          aria-hidden
          className="mt-2 size-1.5 shrink-0 rounded-full bg-unread"
        />
      ) : null}
      {onUndo ? (
        <Button
          variant="outline"
          size="sm"
          loading={undoing}
          onClick={onUndo}
          className="shrink-0"
        >
          {undoLabel ?? "Undo"}
        </Button>
      ) : null}
    </li>
  );
}

/* ------------------------------------------------------------- split page */

/** Props for {@link InboxSplit}. */
export interface InboxSplitProps extends React.ComponentProps<"div"> {
  /** The list pane: usually an {@link Inbox} (`layout="panel"`) with its tabs and rows. */
  list: React.ReactNode;
  /** The detail pane: an {@link InboxDetailPane}. */
  children: React.ReactNode;
}

/**
 * InboxSplit — the Inbox as a full page on a wide screen: the list on the left, the opened item on
 * the right. It measures its own width, not the window's: under 48rem only the list shows, and the
 * app opens an item full screen (an {@link InboxDetail} on a page of its own, with Back). The app
 * owns the routing and the keys — J / K in the list, the stepper's previous and next.
 *
 * @example
 * <InboxSplit list={<Inbox filters={tabs} activeId={openId} onOpen={open}>{groups}</Inbox>}>
 *   <InboxDetailPane crumb="For you" title={item?.title}
 *     stepper={<InboxStepper index={i} total={ids.length} onPrevious={prev} onNext={next} />}>
 *     {item ? <InboxDetail>…</InboxDetail> : null}
 *   </InboxDetailPane>
 * </InboxSplit>
 */
export function InboxSplit({
  list,
  children,
  className,
  ...props
}: InboxSplitProps) {
  return (
    <div
      data-slot="inbox-split"
      className={cn("@container/inbox-split h-full min-h-0 w-full", className)}
      {...props}
    >
      <div className="flex h-full min-h-0 w-full">
        <div
          data-slot="inbox-split-list"
          className="flex min-h-0 w-full min-w-0 flex-col @3xl/inbox-split:w-96 @3xl/inbox-split:shrink-0 @3xl/inbox-split:border-e"
        >
          {list}
        </div>
        <div
          data-slot="inbox-split-detail"
          className="hidden min-h-0 min-w-0 flex-1 flex-col @3xl/inbox-split:flex"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Props for {@link InboxStepper}. */
export interface InboxStepperProps {
  /** The open item's place in the list, from 0. */
  index: number;
  /** How many items the list holds. Under 2 the stepper is not drawn. */
  total: number;
  /** Opens the item before; the button is held on the first. */
  onPrevious: () => void;
  /** Opens the item after; the button is held on the last. */
  onNext: () => void;
  /** @default "Previous item" */
  previousLabel?: string;
  /** @default "Next item" */
  nextLabel?: string;
}

/**
 * InboxStepper — "3 of 12" and the previous and next buttons in the detail pane's header. The app
 * moves the open item; the same moves can sit on J / K.
 *
 * @example
 * <InboxStepper index={2} total={12} onPrevious={prev} onNext={next} />
 */
export function InboxStepper({
  index,
  total,
  onPrevious,
  onNext,
  previousLabel = "Previous item",
  nextLabel = "Next item",
}: InboxStepperProps) {
  if (total < 2 || index < 0 || index >= total) return null;
  return (
    <div data-slot="inbox-stepper" className="flex shrink-0 items-center gap-1">
      <span className="me-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
        {index + 1} of {total}
      </span>
      <InboxHeaderAction
        label={previousLabel}
        icon={<ChevronUp />}
        disabled={index === 0}
        onClick={onPrevious}
      />
      <InboxHeaderAction
        label={nextLabel}
        icon={<ChevronDown />}
        disabled={index === total - 1}
        onClick={onNext}
      />
    </div>
  );
}

/** Props for {@link InboxDetailPane}. */
export interface InboxDetailPaneProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /**
   * The crumb's first step: the tab the item is in ("For you", "Done").
   * @default "Inbox"
   */
  crumb?: React.ReactNode;
  /**
   * The open item's title, the crumb's last step ("For you › Discount for Halo"). Leave it out
   * while nothing is open.
   * @default undefined
   */
  title?: React.ReactNode;
  /**
   * At the header's end: usually an {@link InboxStepper}.
   * @default undefined
   */
  stepper?: React.ReactNode;
  /**
   * The pane's accessible name.
   * @default "Opened item"
   */
  "aria-label"?: string;
  /**
   * What shows while no item is open.
   * @default <InboxDetailEmpty />
   */
  empty?: React.ReactNode;
  /** The opened item — an {@link InboxDetail}; nothing shows `empty`. @default undefined */
  children?: React.ReactNode;
}

/**
 * InboxDetailPane — the right pane of an {@link InboxSplit}: a header with the crumb ("For you ›
 * {title}") and the stepper, over a body that scrolls on its own. With no item open it shows
 * "No item open".
 *
 * @example
 * <InboxDetailPane crumb="For you" title={item.title} stepper={stepper}>
 *   <InboxDetail>…</InboxDetail>
 * </InboxDetailPane>
 */
export function InboxDetailPane({
  crumb = "Inbox",
  title,
  stepper,
  empty,
  "aria-label": label = "Opened item",
  className,
  children,
  ...props
}: InboxDetailPaneProps) {
  const open = children != null && children !== false;
  return (
    <section
      data-slot="inbox-detail-pane"
      aria-label={label}
      className={cn(
        "@container/inbox-detail flex h-full min-h-0 w-full min-w-0 flex-col bg-background text-foreground",
        className,
      )}
      {...props}
    >
      <header className="flex min-h-12 shrink-0 items-center gap-3 px-4 py-2">
        <Breadcrumb className="min-w-0 flex-1">
          <BreadcrumbList className="flex-nowrap">
            <BreadcrumbItem className="shrink-0">
              {open && title != null ? (
                crumb
              ) : (
                <BreadcrumbPage>{crumb}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {open && title != null ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </Breadcrumb>
        {open ? stepper : null}
      </header>
      <div
        data-slot="inbox-detail-body"
        className="relative min-h-0 flex-1 overflow-y-auto"
      >
        {open ? children : (empty ?? <InboxDetailEmpty />)}
      </div>
    </section>
  );
}

/** Props for {@link InboxDetailEmpty}. */
export interface InboxDetailEmptyProps {
  /** @default "No item open" */
  title?: React.ReactNode;
  /** @default "Choose an item from the list. J and K move between items, Enter opens one." */
  description?: React.ReactNode;
}

/**
 * The detail pane while nothing is open: "No item open", and how to open one.
 *
 * @example
 * <InboxDetailEmpty />
 */
export function InboxDetailEmpty({
  title = "No item open",
  description = "Choose an item from the list. J and K move between items, Enter opens one.",
}: InboxDetailEmptyProps) {
  return (
    <div
      data-slot="inbox-detail-empty"
      className="flex h-full min-h-64 items-center justify-center"
    >
      <InboxEmpty
        title={title}
        description={description}
        icon={<InboxIcon />}
      />
    </div>
  );
}

/* ----------------------------------------------------------- opened item */

/** The page edge of an opened item; its footer bleeds to it. */
const DETAIL_PAD = "px-4 @xl/inbox-detail:px-8";

/** Props for {@link InboxDetail}. */
export type InboxDetailProps = React.ComponentProps<"article">;

/**
 * InboxDetail — an opened item, in reading order: {@link InboxDetailHeader}, then what the item
 * holds ({@link InboxDetailBanner}, {@link InboxDetailQuote}, {@link InboxDetailFacts},
 * {@link InboxDetailSection}s, {@link InboxDetailFine}), the {@link InboxDetailFooter} that stays
 * in view while the item scrolls, then {@link InboxDetailSources} and {@link InboxDetailHistory}.
 * It fills an {@link InboxDetailPane}, or a phone's page of its own.
 *
 * @example
 * <InboxDetail>
 *   <InboxDetailHeader kind="Approve" title="Approve 12% discount for Halo Hotels" by={priya} />
 *   <InboxDetailQuote person={priya}>Halo is comparing us with one other supplier…</InboxDetailQuote>
 *   <InboxDetailFacts title="What is asked" rows={facts} />
 *   <InboxDetailFine>You are deciding on version 3 of the quote…</InboxDetailFine>
 *   <InboxDetailFooter respond={respond} onDiscuss={discuss} snooze={snooze} />
 *   <InboxDetailSources sources={sources} />
 *   <InboxDetailHistory entries={history} />
 * </InboxDetail>
 */
export function InboxDetail({ className, ...props }: InboxDetailProps) {
  return (
    <article
      data-slot="inbox-detail"
      className={cn(
        "mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-5 pt-5 pb-10 @xl/inbox-detail:pt-8 @xl/inbox-detail:pb-16",
        DETAIL_PAD,
        className,
      )}
      {...props}
    />
  );
}

/** Props for {@link InboxDetailHeader}. */
export interface InboxDetailHeaderProps {
  /** The kind's word, as served ("Approve", "Answer", "Reminder"). */
  kind: string;
  /** The item's title. */
  title: React.ReactNode;
  /** When it is due (ISO): "Due today", "Overdue 2d" after the kind. @default undefined */
  dueAt?: string | null;
  /** The due text takes the overdue ink. @default false */
  overdue?: boolean;
  /** The person who asked: their avatar and name at the line's end. @default undefined */
  by?: InboxRowActor | null;
  /** The agent that asked, when no person did: its face and name. @default undefined */
  agent?: InboxRowAgent | null;
  /** When it arrived (ISO or epoch ms), after who asked. @default undefined */
  at?: string | number | Date | null;
  /** One paragraph under the title, as served. @default undefined */
  context?: React.ReactNode;
}

/**
 * The top of an opened item: the kind and due text, who asked and when, the title and one
 * paragraph of context.
 *
 * @example
 * <InboxDetailHeader kind="Approve" dueAt={dueAt} by={{ name: "Priya Shah" }} at={at}
 *   title="Approve 12% discount for Halo Hotels" />
 */
export function InboxDetailHeader({
  kind,
  title,
  dueAt,
  overdue = false,
  by,
  agent,
  at,
  context,
}: InboxDetailHeaderProps) {
  const who = by
    ? { name: by.name, image: by.image }
    : agent
      ? { name: agent.name, kind: "agent" as const, face: agent.face }
      : null;
  return (
    <header data-slot="inbox-detail-header" className="flex flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-5 text-muted-foreground">
        <Badge variant="outline">{kind}</Badge>
        {dueAt ? (
          <DueLabel
            date={dueAt}
            title={false}
            toned={false}
            focusable={false}
            className={cn(
              "whitespace-nowrap",
              overdue && "text-destructive-text",
            )}
          />
        ) : null}
        <span className="ms-auto flex min-w-0 items-center gap-2">
          {who ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <PersonAvatar person={who} size="2xs" />
              <span className="truncate">{who.name}</span>
            </span>
          ) : null}
          {at != null ? (
            <RowTime at={at} className="whitespace-nowrap" />
          ) : null}
        </span>
      </div>
      <h2 className="text-2xl font-semibold text-balance">{title}</h2>
      {context ? (
        <p className="max-w-prose text-sm leading-6 text-foreground">
          {context}
        </p>
      ) : null}
    </header>
  );
}

/** Props for {@link InboxDetailBanner}. */
export interface InboxDetailBannerProps {
  /** @default an Info icon */
  icon?: React.ReactNode;
  /** The banner's line ("You asked Priya: …", "Settled by Priya, your Delegate from 3 to 8 Dec."). */
  children: React.ReactNode;
  /** A button at the line's end. @default undefined */
  action?: React.ReactNode;
}

/**
 * A quiet line across an opened item: after you asked a question, or how a Done item was settled
 * (by your Delegate, while you were away).
 *
 * @example
 * <InboxDetailBanner icon={<MessageCircle />}>You asked Priya: “Can it wait a week?”</InboxDetailBanner>
 */
export function InboxDetailBanner({
  icon = <Info />,
  children,
  action,
}: InboxDetailBannerProps) {
  return (
    <div
      data-slot="inbox-detail-banner"
      className="flex items-start gap-2.5 rounded-block bg-muted px-3 py-2.5 text-sm leading-5"
    >
      <span
        aria-hidden
        className="flex h-5 shrink-0 items-center text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      {action ? <div className="-my-1 shrink-0">{action}</div> : null}
    </div>
  );
}

/** Props for {@link InboxDetailQuote}. */
export interface InboxDetailQuoteProps {
  /** Who wrote it: their avatar and name over the quote. */
  person: InboxRowActor;
  /** Their words, as written. */
  children: React.ReactNode;
}

/**
 * The requester's own words, as a block with their avatar.
 *
 * @example
 * <InboxDetailQuote person={{ name: "Priya Shah" }}>Halo is comparing us…</InboxDetailQuote>
 */
export function InboxDetailQuote({ person, children }: InboxDetailQuoteProps) {
  return (
    <figure
      data-slot="inbox-detail-quote"
      className="m-0 flex gap-2.5 rounded-block bg-muted px-3.5 py-3"
    >
      <PersonAvatar
        person={{ name: person.name, image: person.image }}
        size="xs"
        className="mt-0.5 shrink-0"
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <figcaption className="text-xs leading-5 text-muted-foreground">
          {person.name}
        </figcaption>
        <blockquote className="max-w-prose text-sm leading-6 text-foreground">
          {children}
        </blockquote>
      </div>
    </figure>
  );
}

/** One row of {@link InboxDetailFacts}. */
export interface InboxDetailFact {
  /** The row's name ("Deal", "Discount"). */
  label: React.ReactNode;
  /** Its value; a record chip, an avatar and name, or text. */
  value: React.ReactNode;
}

/** Props for {@link InboxDetailFacts}. */
export interface InboxDetailFactsProps {
  /** The card's title ("What is asked", "The task", "The meeting"). */
  title: React.ReactNode;
  /** The rows, names on the left and values on the right. */
  rows: readonly InboxDetailFact[];
  /** Under the rows: usually an {@link InboxDetailPreview}. @default undefined */
  children?: React.ReactNode;
}

/**
 * The facts an item is decided on, under a title: names on the left, values on the right (one
 * column on a narrow pane), then an optional preview of what would be sent.
 *
 * @example
 * <InboxDetailFacts title="What is asked" rows={[{ label: "Discount", value: "12% · ₹2,21,760" }]} />
 */
export function InboxDetailFacts({
  title,
  rows,
  children,
}: InboxDetailFactsProps) {
  const id = React.useId();
  return (
    <section
      data-slot="inbox-detail-facts"
      aria-labelledby={id}
      className="flex flex-col gap-3 border-t pt-4"
    >
      <h3 id={id} className="text-sm text-muted-foreground">
        {title}
      </h3>
      <dl className="grid grid-cols-1 text-sm leading-6 @xl/inbox-detail:grid-cols-[minmax(7.5rem,11rem)_minmax(0,1fr)] @xl/inbox-detail:gap-x-4 @xl/inbox-detail:gap-y-2.5">
        {rows.map((row, i) => (
          <React.Fragment key={i}>
            <dt className="mt-2.5 text-xs leading-5 text-muted-foreground first:mt-0 @xl/inbox-detail:mt-0 @xl/inbox-detail:text-sm @xl/inbox-detail:leading-6">
              {row.label}
            </dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 [overflow-wrap:anywhere]">
              {row.value}
            </dd>
          </React.Fragment>
        ))}
      </dl>
      {children}
    </section>
  );
}

/** Props for {@link InboxDetailPreview}. */
export interface InboxDetailPreviewProps {
  /**
   * What it previews.
   * @default "The email"
   */
  label?: React.ReactNode;
  /** The text as it would be sent. */
  children: React.ReactNode;
}

/**
 * A preview of what an item would send — the email a permission request asks to send.
 *
 * @example
 * <InboxDetailPreview>Hello, the current price list is attached…</InboxDetailPreview>
 */
export function InboxDetailPreview({
  label = "The email",
  children,
}: InboxDetailPreviewProps) {
  return (
    <div
      data-slot="inbox-detail-preview"
      className="flex flex-col gap-1 rounded-block bg-muted p-3"
    >
      <div className="text-xs leading-5 text-muted-foreground">{label}</div>
      <div className="text-sm leading-6 whitespace-pre-line text-foreground">
        {children}
      </div>
    </div>
  );
}

/**
 * The fine print under an item: what exactly is being decided, and what happens if it changes.
 *
 * @example
 * <InboxDetailFine>You are deciding on version 3 of the quote…</InboxDetailFine>
 */
export function InboxDetailFine({ children }: { children: React.ReactNode }) {
  return (
    <p
      data-slot="inbox-detail-fine"
      className="max-w-prose text-xs leading-5 text-muted-foreground"
    >
      {children}
    </p>
  );
}

/** Props for {@link InboxDetailSection}. */
export interface InboxDetailSectionProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** The section's heading ("Quote lines", "Priya's note"). */
  title: React.ReactNode;
  /** A count after the heading, in regular weight: "Quote lines 12". @default undefined */
  count?: React.ReactNode;
}

/**
 * A titled section of an opened item: a long request's table ("Quote lines 12"), a note, Sources,
 * History.
 *
 * @example
 * <InboxDetailSection title="Quote lines" count={12}><Table>…</Table></InboxDetailSection>
 */
export function InboxDetailSection({
  title,
  count,
  className,
  children,
  ...props
}: InboxDetailSectionProps) {
  const id = React.useId();
  return (
    <section
      data-slot="inbox-detail-section"
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-2.5 pt-2", className)}
      {...props}
    >
      <h3 id={id} className="flex items-baseline gap-1.5 text-base font-medium">
        {title}
        {count != null ? (
          <span className="text-sm font-normal text-muted-foreground tabular-nums">
            {count}
          </span>
        ) : null}
      </h3>
      {children}
    </section>
  );
}

/** One source of {@link InboxDetailSources}. */
export interface InboxDetailSource {
  /** Its name, as served ("Quote Q-2041 v3"). */
  label: string;
  /** Its icon. @default undefined */
  icon?: React.ReactNode;
}

/** Props for {@link InboxDetailSources}. */
export interface InboxDetailSourcesProps {
  /** What the item was built from. An empty list draws nothing. */
  sources: readonly InboxDetailSource[];
  /** @default "Sources" */
  title?: React.ReactNode;
}

/**
 * What an item was built from, as a row of chips under its own heading.
 *
 * @example
 * <InboxDetailSources sources={[{ label: "Quote Q-2041 v3", icon: <FileText /> }]} />
 */
export function InboxDetailSources({
  sources,
  title = "Sources",
}: InboxDetailSourcesProps) {
  if (!sources.length) return null;
  return (
    <InboxDetailSection title={title} data-slot="inbox-detail-sources">
      <ul role="list" className="flex flex-wrap items-center gap-1.5">
        {sources.map((source, i) => (
          <li key={i} className="min-w-0">
            <Chip className="max-w-full [&_svg]:size-3 [&_svg]:text-muted-foreground">
              {source.icon}
              <span className="min-w-0 truncate">{source.label}</span>
            </Chip>
          </li>
        ))}
      </ul>
    </InboxDetailSection>
  );
}

/** One line of {@link InboxDetailHistory}. */
export interface InboxDetailHistoryEntry {
  /** When, as served ("09:05", "Tue", "Now"). */
  at: string;
  /** What happened ("Priya asked for your approval"). */
  text: React.ReactNode;
  /** The person who did it: their avatar. @default undefined */
  person?: InboxRowActor | null;
  /** The agent that did it, when no person did: its face. @default undefined */
  agent?: InboxRowAgent | null;
}

/** Props for {@link InboxDetailHistory}. */
export interface InboxDetailHistoryProps {
  /** Newest first. An empty list draws nothing. */
  entries: readonly InboxDetailHistoryEntry[];
  /** @default "History" */
  title?: React.ReactNode;
}

/**
 * The item's history, newest first: the time, who did it and what happened.
 *
 * @example
 * <InboxDetailHistory entries={[{ at: "09:05", person: priya, text: "Priya asked for your approval" }]} />
 */
export function InboxDetailHistory({
  entries,
  title = "History",
}: InboxDetailHistoryProps) {
  if (!entries.length) return null;
  return (
    <InboxDetailSection title={title} data-slot="inbox-detail-history">
      <ol className="flex flex-col gap-0.5">
        {entries.map((entry, i) => {
          const who = entry.person
            ? { name: entry.person.name, image: entry.person.image }
            : entry.agent
              ? {
                  name: entry.agent.name,
                  kind: "agent" as const,
                  face: entry.agent.face,
                }
              : null;
          return (
            <li
              key={i}
              className="flex min-h-7 items-start gap-2 py-1 text-sm leading-5"
            >
              <span className="w-11 shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
                {entry.at}
              </span>
              <span aria-hidden className="flex h-5 w-4 shrink-0 items-center">
                {who ? <PersonAvatar person={who} size="2xs" /> : null}
              </span>
              <span className="min-w-0 flex-1">{entry.text}</span>
            </li>
          );
        })}
      </ol>
    </InboxDetailSection>
  );
}

/** Props for {@link InboxDetailFooter}. */
export interface InboxDetailFooterProps {
  /**
   * The answer, on the left: the caller's primary Respond (a split button or a menu of every
   * answer), both answers side by side when there are only two, Respond that opens the task for an
   * overdue reminder, or Move back to For you on a Done item.
   */
  respond: React.ReactNode;
  /**
   * One muted line over the buttons with a history mark: "You've allowed this 3 times".
   * @default undefined
   */
  hint?: React.ReactNode;
  /** Discuss, a quiet button on the right: talk it over with the Assistant. @default undefined */
  onDiscuss?: () => void;
  /** @default "Discuss" */
  discussLabel?: string;
  /**
   * Snooze, a quiet button on the right that opens the {@link SnoozeMenu}.
   * @default undefined
   */
  snooze?: {
    /** The server's Snooze choices. */
    choices: readonly SnoozeChoice[];
    /** The latest instant Pick a time allows (ISO). */
    maxUntil: string;
    /** Snoozes it until the instant chosen (ISO). */
    onSnooze: (until: string) => void;
    /** @default "Snooze" */
    label?: string;
  } | null;
  /**
   * It stays at the foot of the pane while the item scrolls under it, so the answer is always in
   * view on a long request; `false` leaves it in place.
   * @default true
   */
  sticky?: boolean;
}

/**
 * The answer row of an opened item: the caller's Respond on the left, quiet Discuss and Snooze on
 * the right. It stays in view at the foot of the pane while a long item scrolls.
 *
 * @example
 * <InboxDetailFooter respond={<RespondMenu … />} onDiscuss={discuss}
 *   snooze={{ choices, maxUntil, onSnooze }} hint="You’ve allowed this 3 times" />
 */
export function InboxDetailFooter({
  respond,
  hint,
  onDiscuss,
  discussLabel = "Discuss",
  snooze,
  sticky = true,
}: InboxDetailFooterProps) {
  return (
    <div
      data-slot="inbox-detail-footer"
      data-sticky={sticky || undefined}
      className={cn(
        "flex flex-wrap items-center gap-2",
        sticky &&
          "sticky bottom-0 z-10 -mx-4 border-t bg-background px-4 py-3 @xl/inbox-detail:-mx-8 @xl/inbox-detail:px-8",
      )}
    >
      {hint ? (
        <p className="flex basis-full items-center gap-1.5 text-sm leading-5 text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
          <History aria-hidden />
          <span className="min-w-0">{hint}</span>
        </p>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-2">{respond}</div>
      {onDiscuss || snooze ? (
        <div className="-me-2 ms-auto flex shrink-0 items-center gap-1">
          {onDiscuss ? (
            <Button
              variant="ghost"
              onClick={onDiscuss}
              className="font-normal text-muted-foreground hover:text-foreground"
            >
              <MessageCircle aria-hidden data-icon="inline-start" />
              {discussLabel}
            </Button>
          ) : null}
          {snooze ? (
            <SnoozeMenu
              choices={snooze.choices}
              maxUntil={snooze.maxUntil}
              onSnooze={snooze.onSnooze}
            >
              <Button
                variant="ghost"
                className="font-normal text-muted-foreground hover:text-foreground"
              >
                <AlarmClock aria-hidden data-icon="inline-start" />
                {snooze.label ?? "Snooze"}
              </Button>
            </SnoozeMenu>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Props for {@link InboxMoveBack}. */
export interface InboxMoveBackProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "variant"
> {
  /** @default "Move back to For you" */
  label?: string;
}

/**
 * A Done item's way back: an outline button that returns it to For you, for an
 * {@link InboxDetailFooter}'s `respond` on an opened Done item you settled yourself.
 *
 * @example
 * <InboxDetailFooter sticky={false} respond={<InboxMoveBack onClick={moveBack} />} />
 */
export function InboxMoveBack({
  label = "Move back to For you",
  ...props
}: InboxMoveBackProps) {
  return (
    <Button variant="outline" {...props}>
      <Undo2 aria-hidden data-icon="inline-start" />
      {label}
    </Button>
  );
}

/* ----------------------------------------------------------------- states */

/** Props for {@link InboxEmpty}. */
export interface InboxEmptyProps {
  /** @default "You're all caught up" */
  title?: React.ReactNode;
  /** @default undefined */
  description?: React.ReactNode;
  /** @default a BellOff icon */
  icon?: React.ReactNode;
  /**
   * A tier-2 empty's pixel mark (`EmptyHeroMark` at `sm`) in place of the icon tile: what lands
   * here, drawn in the machine's voice. Leave it out for the icon tile.
   * @default undefined
   */
  mark?: EmptyHeroMarkName;
}

/**
 * The empty state.
 *
 * @example
 * <InboxEmpty description="New assignments show up here." />
 */
export function InboxEmpty({
  title = "You’re all caught up",
  description,
  icon = <BellOff />,
  mark,
}: InboxEmptyProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      {mark ? (
        <EmptyHeroMark mark={mark} size="sm" className="mb-1" />
      ) : (
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-tile bg-muted text-muted-foreground [&_svg]:size-5"
        >
          {icon}
        </span>
      )}
      <h3 className="text-sm font-medium">{title}</h3>
      {description ? (
        <p className="max-w-64 text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

/** Props for {@link InboxError}. */
export interface InboxErrorProps {
  /** Called by Try again. */
  onRetry: () => void;
  /** Try again shows its progress while the Inbox loads again. @default false */
  retrying?: boolean;
  /** @default "Inbox did not load" */
  title?: React.ReactNode;
  /** @default "Nothing was lost. Check your connection and try again." */
  description?: React.ReactNode;
  /** The {@link ListError} size. @default "section" */
  size?: ListErrorSize;
}

/**
 * The Inbox's failed load, in the rows' place: "Inbox did not load", that nothing was lost, and
 * Try again. A {@link ListError} with the Inbox's words.
 *
 * @example
 * <InboxError onRetry={refetch} retrying={isFetching} />
 */
export function InboxError({
  onRetry,
  retrying = false,
  title = "Inbox did not load",
  description = "Nothing was lost. Check your connection and try again.",
  size = "section",
}: InboxErrorProps) {
  return (
    <ListError
      title={title}
      description={description}
      onRetry={onRetry}
      retrying={retrying}
      size={size}
    />
  );
}

/** Props for {@link InboxSkeleton}. */
export interface InboxSkeletonProps {
  /** @default 5 */
  rows?: number;
  /** @default "Loading notifications" */
  label?: string;
  /**
   * The {@link Inbox} `layout` the rows stand in for. Inside an `Inbox` it follows that Inbox; a
   * page's loading state outside one passes `page`, so its rows keep the page's edge.
   * @default "panel"
   */
  layout?: "panel" | "page";
}

/**
 * Placeholder rows while the first page loads.
 *
 * @example
 * <InboxSkeleton rows={4} />
 */
export function InboxSkeleton({
  rows = 5,
  label = "Loading notifications",
  layout,
}: InboxSkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      data-layout={layout}
      className={cn(ROWS_CLASS, layout === "page" && "-mx-2 px-0")}
    >
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className={cn(
            "flex gap-3 px-3 py-3 group-data-[layout=page]/inbox:px-2",
            layout === "page" && "px-2",
          )}
        >
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2 pt-0.5">
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
