// @vegastack inbox@0.192.0 sha256-9hBWDB0/EiSsi0knMfD7E6fE7lODzYFVog16Xd01tVI=

"use client";

import * as React from "react";
import {
  AlarmClock,
  AtSign,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleHelp,
  Info,
  MoreHorizontal,
  UserCheck,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@vegastack/design";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Button } from "@/components/ui/button";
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
import { Empty } from "@/components/ui/empty";
import { ItemTrailing } from "@/components/ui/item";
import { MetaStatus, type MetaLineStatus } from "@/components/ui/meta-line";
import { Skeleton } from "@/components/ui/skeleton";
import { SnoozeMenu, type SnoozeChoice } from "@/components/ui/snooze-menu";
import { ScopeTabs } from "@/components/ui/scope-tabs";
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
   * with the page, so infinite scroll watches the viewport. `split`: the list pane of an
   * {@link InboxSplit} — one 48px header row (the `filters` tabs, then `actions`; the title is
   * visually hidden) over a body that scrolls on its own and fades under the header.
   * @default "panel"
   */
  layout?: "panel" | "page" | "split";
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
   * @default "Nothing needs you right now."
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
 * "Nothing needs you right now." ends the list. It fills its container, so put it in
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
  endLabel = "Nothing needs you right now.",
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
  const split = layout === "split";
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
      ) : split ? (
        // The design's list header: the tabs, then the list's ⋯, on one 48px row.
        <header className="flex h-12 shrink-0 items-center gap-2 ps-4.5 pe-2.5">
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
          <div className="min-w-0 flex-1">{filters}</div>
          {actions}
          {onClose ? (
            <InboxHeaderAction
              label={closeLabel}
              icon={<X />}
              onClick={onClose}
            />
          ) : null}
        </header>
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
        className={cn(
          !page && "relative min-h-0 flex-1 overflow-y-auto",
          split && "scroll-fade-y pt-1 pb-6",
        )}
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

/** A tab's count: past 99 it reads "99+". */
const formatInboxCount = (count: number) =>
  count > 99 ? "99+" : String(count);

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
      {/* The one switcher, in place: it folds into one menu only when the tabs do not fit. */}
      <ScopeTabs
        mode="state"
        variant="track"
        label={label}
        value={value}
        onValueChange={onValueChange}
        formatCount={formatInboxCount}
        items={tabs.map((tab) => ({
          value: tab.value,
          label: tab.label,
          // 0 or unset hides the count.
          count: tab.count && tab.count > 0 ? tab.count : null,
        }))}
        className="max-w-full min-w-0 grow"
      />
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
  /** The sticky label ("Today"), also the list's name. */
  label: React.ReactNode;
  /**
   * How many items the group holds, after the label: "Today · 8". Leave it out for no count.
   * @default undefined
   */
  count?: number;
}

/**
 * A day (or other) group: a 13px label that sticks to the top of the scroll area (no dividers;
 * 16px above except on the first group, 4px below), in line with the rows' leads, over a list
 * named by it. For you groups by Today and Earlier; Updates by Today and Earlier this week.
 *
 * @example
 * <InboxGroup label="Today" count={8}>{rows}</InboxGroup>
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
        data-slot="inbox-group-label"
        // In a pane the label starts where the rows' leads do (8px list inset + 10px row padding);
        // on a page it starts at the page's own edge, in line with the rows' avatars.
        className="sticky top-0 z-10 bg-background px-4.5 pt-4 pb-1 text-small text-muted-foreground group-first/inbox-group:pt-1 group-data-[layout=page]/inbox:px-0"
      >
        {label}
        {count != null ? (
          <span className="tabular-nums"> · {count}</span>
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
    "data-long-press"?: "";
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
      // The row runs its own long press (`ItemTrailing` stands aside for it).
      "data-long-press": menu ? "" : undefined,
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
    <OpenControl
      active={row.active}
      onOpen={row.open}
      // The row draws hover, focus and press as its own inset fill; the title takes none of its own.
      className={cn("inline text-start select-text", className)}
    >
      {children}
    </OpenControl>
  );
}

/**
 * A row's open control (`data-slot="inbox-item-link"`): a span with the button role, so a title
 * wraps like a sentence and J / K can focus it. Enter or Space opens the row. It paints no fill:
 * the row's own inset surface shows hover, focus and the active row.
 */
function OpenControl({
  active,
  onOpen,
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "onClick" | "onKeyDown"> & {
  active: boolean;
  onOpen: () => void;
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      data-slot="inbox-item-link"
      aria-current={active ? "true" : undefined}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onOpen();
      }}
      className={cn(
        "cursor-pointer outline-none focus-visible:bg-none",
        className,
      )}
      {...props}
    />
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
   * Change time beside Unsnooze: the {@link SnoozeMenu} with these choices, calling `onChange`
   * with the new instant (ISO). Leave it out for Unsnooze alone.
   * @default undefined
   */
  changeTime?: {
    /** The server's Snooze choices, in its order. */
    choices: readonly SnoozeChoice[];
    /** The latest instant Pick a date and time allows (ISO). */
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
  /**
   * Who or what it is from, drawn 28px at the row's start (decision 51): a person's avatar, an
   * agent's face, a company `Logo`, an app logo, or an `IconTile` / `FileTile` when a thing sent
   * it. Without it the row draws the agent's face, else the actor's avatar, else the kind's icon.
   * @default undefined
   */
  lead?: React.ReactNode;
  /**
   * The kind. Picks the fallback tile's icon when there is no `lead`, `agent` or `avatar`; never
   * printed.
   * @default undefined
   */
  label?: InboxLabel;
  /**
   * @deprecated The kind line is not drawn (DS-2.37): `lead` says who it is from and `status`
   * why it needs you. Still read in the row's accessible name. Retired in R2.
   * @default undefined
   */
  kindLine?: string;
  /** The item's title: one line, the whole of it in a tooltip and in the opened item. */
  title: string;
  /**
   * The meta line's status (`MetaStatus`): "Needs you · reason" in amber for anything you owe
   * (approve, answer, confirm, reminder, fix). Assigned, mentions and FYI leave it out and pass a
   * muted `why`.
   * @default undefined
   */
  status?: MetaLineStatus | null;
  /**
   * The inline answers the server allows on the row (Approve, Answer ▾, Confirm, Sign in again,
   * Done, Download): small pill buttons. They swap in, with the ⋯, for the time on hover, focus
   * and the active row, so no column is kept for them. Leave it out when the reader may not
   * answer from the row.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * When it arrived (ISO or epoch ms): "10 min", "Yest." at the title line's end, where neither a
   * due time nor "Returns {time}" takes the place.
   * @default undefined
   */
  at?: string | number | Date | null;
  /** One muted meta line saying why it is here, when there is no `status`. @default undefined */
  why?: string | null;
  /** When it is due (ISO); the line ends with "Due tomorrow", "Overdue 2d". @default undefined */
  dueAt?: string | null;
  /** The due text takes the overdue ink. @default false */
  overdue?: boolean;
  /** Not read yet: the title in medium weight and the dot at the line's end. */
  unread: boolean;
  /** The connected app it came from (`slack`, `gmail`): its logo at the line's end. @default undefined */
  via?: string | null;
  /** The agent that wrote or suggested it: its face is the lead without `lead`. @default undefined */
  agent?: InboxRowAgent | null;
  /** The person who acted: their avatar is the lead without `lead` or `agent`. @default undefined */
  avatar?: InboxRowActor | null;
  /**
   * A snoozed row: the line ends with "Returns {text}"; Unsnooze (and Change time, with
   * `changeTime`) sit under the title.
   * @default undefined
   */
  returns?: InboxRowReturns | null;
  /** A row in Done: its result in place of `why`. @default undefined */
  result?: string | null;
  /** A row in Done: who settled it, after the result. @default undefined */
  settledBy?: string | null;
  /**
   * The row menu's `DropdownMenuItem`s. Its ⋯ takes the time's place on hover, focus, the active
   * row or while open; on touch a long press opens it.
   * @default undefined
   */
  menu?: React.ReactNode;
  /** The row menu button's accessible name. @default "More actions" */
  menuLabel?: string;
}

/**
 * The trailing box: with a pointer the active row swaps its time for the ⋯, as hover and focus do.
 * On touch `ItemTrailing` keeps the time and anchors the open menu in its place.
 */
const ROW_SWAP_CLASS =
  "pointer-fine:data-active:**:data-[slot=item-trailing-action]:opacity-100 pointer-fine:data-active:**:data-[slot=item-trailing-fact]:opacity-0";

/** The inline answers: hidden at rest, in on hover, focus within, the active row or an open menu. */
const ROW_ACTIONS_CLASS =
  "relative z-10 -my-0.75 hidden shrink-0 items-center gap-1.5 pointer-fine:group-hover/item:flex pointer-fine:group-focus-within/item:flex pointer-fine:group-data-active/item:flex group-has-data-popup-open/item:flex";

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
  const Icon = INBOX_LABEL_ICONS[label ?? "fyi"];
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
    <OpenControl
      active={row.active}
      onOpen={onOpen}
      aria-label={name}
      aria-describedby={describedBy}
      className="absolute inset-0 rounded-item"
    />
  );
}

/**
 * A row's time, as every list row says it (`RelativeTime`: "3h", "Yesterday", "Mon"). It is read
 * out with its full date and time after it, since a row's own roving focus keeps the hover tooltip
 * out of keyboard reach and a row with a menu covers the time while the menu shows.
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
    <span id={id} className={cn("inline-flex", className)}>
      <RelativeTime date={at} focusable={false} />
      {spoken ? (
        <span className="sr-only">
          , {formatTooltip(date, { timeZone, dateFormat })}
        </span>
      ) : null}
    </span>
  );
}

/**
 * InboxRow — the Inbox row (decision 51): a 28px `lead` saying who or what it is from; one title
 * line (medium while unread), with the time (or the due text, or "Returns …"), the connected
 * app's logo and the unread dot at its end; one meta line, the `status` ("Needs you · reason" in
 * amber) or a muted `why`. No button at rest: on hover, focus or the active row the inline
 * `actions` and the ⋯ take the time's place in the same box (`ItemTrailing swap`), so the row
 * never changes height and no column is kept for them; on touch a long press opens the ⋯ menu.
 * A snoozed row shows Unsnooze (and Change time) under the title; in Done the result takes
 * `why`'s place.
 *
 * @example
 * <InboxRow value={item.id} lead={<PersonAvatar person={priya} size="sm" />}
 *   title="Approve 12% discount on the Halo quote" unread at={item.at}
 *   status={{ state: "needs", word: "Needs you", reason: "Priya asks for it" }}
 *   actions={<Button size="sm" shape="pill" onClick={approve}>Approve</Button>}
 *   menu={<DropdownMenuItem onClick={deny}>Deny</DropdownMenuItem>} />
 */
export function InboxRow({
  value,
  onOpen,
  lead,
  label,
  kindLine,
  title,
  status,
  actions,
  at,
  why,
  dueAt,
  overdue = false,
  unread,
  via,
  agent,
  avatar,
  returns,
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
  const second = done
    ? [result, settledBy ? `Settled by ${settledBy}` : null]
        .filter(Boolean)
        .join(" · ")
    : why;
  const statusWords = status
    ? [status.word, typeof status.reason === "string" ? status.reason : null]
        .filter(Boolean)
        .join(" · ")
    : null;
  const name = [
    `${unread ? "Unread: " : ""}${kindLine ? `${kindLine}, ` : ""}${title}`,
    statusWords,
  ]
    .filter(Boolean)
    .join(", ");
  const showDot = unread && !done;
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
        // LAY-20: an inset `rounded-item` surface (8px in from the pane on both sides); unread is
        // the dot and the title's weight, never a fill (COL-24).
        "group/inbox-item group/item relative flex min-h-15.5 scroll-mt-10 gap-3 rounded-item px-2.5 py-2.5 transition-colors state-layer group-data-[layout=page]/inbox:px-2",
        "data-active:bg-state-selected has-[[data-slot=inbox-item-link]:focus-visible]:layer-focus",
        ROW_SWAP_CLASS,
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
      <div
        aria-hidden
        data-slot="inbox-row-lead"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center [&_[data-slot=avatar]]:size-7"
      >
        {lead ?? <InboxRowTile label={label} agent={agent} avatar={avatar} />}
      </div>
      <div className={cn(ROW_TEXT_CLASS, "flex-1")}>
        <div className="flex h-5 min-w-0 items-center gap-2">
          <TruncatedText
            focusable={false}
            className={cn(
              "min-h-0 min-w-0 flex-1 py-0 text-sm leading-5 break-words",
              done
                ? "text-muted-foreground"
                : unread
                  ? "font-medium text-foreground"
                  : "text-foreground",
            )}
          >
            {title}
          </TruncatedText>
          {actions ? (
            <span data-slot="inbox-row-actions" className={ROW_ACTIONS_CLASS}>
              {actions}
            </span>
          ) : null}
          <ItemTrailing
            swap
            action={
              menu ? (
                <InboxRowMenu
                  row={row}
                  label={menuLabel}
                  size="icon-xs"
                  className="-me-1"
                >
                  {menu}
                </InboxRowMenu>
              ) : undefined
            }
            className="relative z-10 justify-items-end"
          >
            <span className="flex items-center gap-2">
              {returns ? (
                <span className="whitespace-nowrap">
                  Returns {returns.text}
                </span>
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
              <span
                data-slot={showDot ? "inbox-item-unread" : undefined}
                aria-hidden
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  showDot ? "bg-unread" : "bg-transparent",
                )}
              />
            </span>
          </ItemTrailing>
        </div>
        {status ? (
          <MetaStatus
            {...status}
            data-slot="inbox-row-status"
            className="text-small"
          />
        ) : second ? (
          <TruncatedText
            as="p"
            focusable={false}
            className="min-h-0 py-0 text-small text-muted-foreground"
          >
            {second}
          </TruncatedText>
        ) : null}
        {returns ? (
          <div className="relative z-10 mt-1.5 flex items-center gap-1.5">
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
                </Button>
              </SnoozeMenu>
            ) : null}
          </div>
        ) : null}
      </div>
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
        "data-active:bg-state-selected has-[[data-slot=inbox-item-link]:focus-visible]:layer-focus",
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
export interface InboxSplitProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The list pane: an {@link Inbox} with `layout="split"`, its tabs and rows. */
  list: React.ReactNode;
  /** The detail pane: an {@link InboxDetailPane} holding the opened record. @default undefined */
  detail?: React.ReactNode;
  /** The detail pane, when `detail` is not given. @default undefined */
  children?: React.ReactNode;
  /**
   * An item is open. Under 48rem, where only one pane fits, the detail then covers the list; from
   * 48rem both show either way.
   * @default false
   */
  open?: boolean;
}

/**
 * InboxSplit — the Inbox page: the list on the left (384px), the opened record on the right
 * (decision 35), with no gap and no sheet. It measures its own width, not the window's: under
 * 48rem one pane shows, the list, or the detail while an item is `open`. The app owns the
 * routing and the keys: J / K in the list, the {@link InboxStepper} in the pane.
 *
 * @example
 * <InboxSplit
 *   open={openId !== null}
 *   list={<Inbox layout="split" filters={tabs} actions={listMenu} activeId={openId} onOpen={open}>{groups}</Inbox>}
 *   detail={<InboxDetailPane crumb={crumb} stepper={stepper}>{record}</InboxDetailPane>}
 * />
 */
export function InboxSplit({
  list,
  detail,
  children,
  open = false,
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
          className={cn(
            "min-h-0 w-full min-w-0 flex-col @3xl/inbox-split:flex @3xl/inbox-split:w-96 @3xl/inbox-split:shrink-0 @3xl/inbox-split:border-e",
            open ? "hidden" : "flex",
          )}
        >
          {list}
        </div>
        <div
          data-slot="inbox-split-detail"
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col @3xl/inbox-split:flex",
            open ? "flex" : "hidden",
          )}
        >
          {detail ?? children}
        </div>
      </div>
    </div>
  );
}

/** A key press that belongs to a field, an open menu or a dialog: never the stepper's. */
function fieldTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    typeof el.closest === "function" &&
    (el.isContentEditable ||
      !!el.closest(
        "input,textarea,select,[contenteditable=true],[role=menu],[role=listbox],[role=combobox],[role=dialog],[role=alertdialog]",
      ))
  );
}

/** Props for {@link InboxStepper}. */
export interface InboxStepperProps {
  /** The open item's place in the list, from 0. */
  index: number;
  /** How many items the list holds. Under 2 the stepper is not drawn. */
  total: number;
  /** Opens the item before (K); the button is held on the first. */
  onPrev: () => void;
  /** Opens the item after (J); the button is held on the last. */
  onNext: () => void;
  /**
   * J and K step while focus is outside a field, a menu or a dialog. A key the list's
   * {@link Inbox} already took (its own J / K) is left alone.
   * @default true
   */
  keys?: boolean;
  /** @default "Previous item" */
  prevLabel?: string;
  /** @default "Next item" */
  nextLabel?: string;
}

/**
 * InboxStepper — "3 of 12" and the previous and next buttons in the detail pane's header. The app
 * moves the open item; K and J do the same from anywhere on the page.
 *
 * @example
 * <InboxStepper index={2} total={12} onPrev={prev} onNext={next} />
 */
export function InboxStepper({
  index,
  total,
  onPrev,
  onNext,
  keys = true,
  prevLabel = "Previous item",
  nextLabel = "Next item",
}: InboxStepperProps) {
  const drawn = total >= 2 && index >= 0 && index < total;
  const step = React.useRef({ onPrev, onNext, index, total });
  step.current = { onPrev, onNext, index, total };
  React.useEffect(() => {
    if (!keys || !drawn) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        fieldTarget(event.target)
      )
        return;
      const key = event.key.toLowerCase();
      const at = step.current;
      if (key === "j" && at.index < at.total - 1) {
        event.preventDefault();
        at.onNext();
      } else if (key === "k" && at.index > 0) {
        event.preventDefault();
        at.onPrev();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [keys, drawn]);
  if (!drawn) return null;
  return (
    <div
      data-slot="inbox-stepper"
      aria-keyshortcuts={keys ? "K J" : undefined}
      className="flex shrink-0 items-center gap-0.5"
    >
      <span className="me-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
        {index + 1} of {total}
      </span>
      <InboxHeaderAction
        label={prevLabel}
        icon={<ChevronUp />}
        disabled={index === 0}
        onClick={onPrev}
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
   * Where the opened record lives, as steps: "Halo Hotels › Tasks › #139". The first step is the
   * place (put its face, logo or icon in it); chevrons go between. Leave it out while nothing
   * is open.
   * @default undefined
   */
  crumb?: React.ReactNode | readonly React.ReactNode[];
  /** Header buttons before the stepper (Snooze). @default undefined */
  actions?: React.ReactNode;
  /** An {@link InboxStepper}. @default undefined */
  stepper?: React.ReactNode;
  /** Header buttons after the stepper (Open full page). @default undefined */
  trailing?: React.ReactNode;
  /**
   * `beside`: the header shows only beside the list. Where the pane covers the list
   * ({@link InboxSplit}'s `open` under 48rem) the page's own bar holds the place and the actions.
   * @default "always"
   */
  header?: "always" | "beside";
  /**
   * `page`: the body scrolls, the record centred at 720px with the page's padding. `fill`: the
   * record (a thread with its own composer) fills the body and scrolls itself.
   * @default "page"
   */
  body?: "page" | "fill";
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
  /** The opened record's own body; nothing shows `empty`. @default undefined */
  children?: React.ReactNode;
}

/**
 * InboxDetailPane — the right pane of an {@link InboxSplit}: a 48px header (the crumb, Snooze,
 * the stepper, Open full page) over the record's own body, which scrolls on its own and fades
 * under the header. With no item open it shows {@link InboxDetailEmpty}. The record's answers sit
 * at its top in an `AnswerBar`.
 *
 * @example
 * <InboxDetailPane crumb={[<><Building2 />Halo Hotels</>, "Tasks", "#139"]}
 *   actions={<SnoozeMenu …><Button variant="ghost" size="sm"><Clock />Snooze</Button></SnoozeMenu>}
 *   stepper={<InboxStepper index={5} total={13} onPrev={prev} onNext={next} />}>
 *   <AnswerBar status={needs} answers={answers} onAnswer={answer} />
 *   {record}
 * </InboxDetailPane>
 */
export function InboxDetailPane({
  crumb,
  actions,
  stepper,
  trailing,
  header = "always",
  body = "page",
  empty,
  "aria-label": label = "Opened item",
  className,
  children,
  ...props
}: InboxDetailPaneProps) {
  const open = children != null && children !== false;
  const steps = (
    Array.isArray(crumb) ? crumb : crumb != null ? [crumb] : []
  ).filter((step) => step != null && step !== false);
  return (
    <section
      data-slot="inbox-detail-pane"
      aria-label={label}
      className={cn(
        "flex h-full min-h-0 w-full min-w-0 flex-col bg-background text-foreground",
        className,
      )}
      {...props}
    >
      {open ? (
        <header
          className={cn(
            "flex h-12 shrink-0 items-center gap-1.5 ps-6 pe-3",
            header === "beside" && "@max-3xl/inbox-split:hidden",
          )}
        >
          <nav
            aria-label="Breadcrumb"
            className="min-w-0 flex-1 text-small text-muted-foreground"
          >
            <ol className="flex min-w-0 items-center gap-1.5">
              {steps.map((step, i) => (
                <li
                  key={i}
                  className={cn(
                    "flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
                    i === 0 ? "shrink-0 font-medium text-foreground" : "",
                  )}
                  aria-current={i === steps.length - 1 ? "page" : undefined}
                >
                  {i > 0 ? (
                    <ChevronRight aria-hidden className="opacity-60" />
                  ) : null}
                  <span className="min-w-0 truncate [&_svg]:me-1.5 [&_svg]:inline [&_svg]:align-[-0.15em]">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
          {actions}
          {stepper}
          {trailing}
        </header>
      ) : null}
      <div
        data-slot="inbox-detail-body"
        className={cn(
          "relative flex min-h-0 flex-1 flex-col",
          (!open || body === "page") &&
            "relative scroll-fade-t overflow-y-auto",
        )}
      >
        {!open ? (
          (empty ?? <InboxDetailEmpty />)
        ) : body === "page" ? (
          <div className="mx-auto w-full max-w-180 px-8 pt-4 pb-12">
            {children}
          </div>
        ) : (
          children
        )}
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
    <Empty
      tier="section"
      data-slot="inbox-detail-empty"
      title={title}
      description={description}
      className="h-full min-h-64"
    />
  );
}

/* ----------------------------------------------------------------- states */

/** Props for {@link InboxEmpty}. */
export interface InboxEmptyProps {
  /** @default "Nothing needs you right now." */
  title?: React.ReactNode;
  /** @default undefined */
  description?: React.ReactNode;
}

/**
 * The Inbox's empty state: the one `Empty` at `page` with the inbox sketch.
 *
 * @deprecated Use `<Empty tier="page" art="sketch-inbox" title="Nothing needs you right now." />`.
 * Retired in R2.
 * @example
 * <InboxEmpty description="New asks land here as they come in." />
 */
export function InboxEmpty({
  title = "Nothing needs you right now.",
  description,
}: InboxEmptyProps) {
  return (
    <Empty
      tier="page"
      art="sketch-inbox"
      data-slot="inbox-empty"
      title={title}
      description={description}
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
