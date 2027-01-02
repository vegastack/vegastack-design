// @vegastack activity-feed@0.249.0 sha256-42fLpol/rgYAog9DvwbyHN4V91jfy+hqTIWelAK+N0E=

"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  AtSign,
  AudioLines,
  Bot,
  BotOff,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  CirclePlay,
  CirclePlus,
  CircleX,
  Clapperboard,
  Clock,
  CornerDownRight,
  Flag,
  FolderInput,
  Hand,
  HardHat,
  Link2,
  ListPlus,
  ListTodo,
  Mail,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Mic,
  Paperclip,
  Pencil,
  Phone,
  StickyNote,
  Trash2,
  Trophy,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  PersonAvatar,
  PersonBadge,
  type Person,
} from "@/components/ui/person-avatar";
import { PersonName } from "@/components/ui/person-hover-card";
import { DateTime, RelativeTime } from "@/components/ui/relative-time";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty } from "@/components/ui/empty";
import { NewLine } from "@/components/ui/day-line";
import { Skeleton } from "@/components/ui/skeleton";

/* ------------------------------------------------------------------------------------------------
 * ActivityFeed — a record's Activity: what people wrote, logged and sent (plain `CommentThread`
 * rows) and what changed ("Priya moved the stage from Qualified to Proposal · Undo", one quiet line)
 * in one chronological list, oldest first with the box at the foot. One All menu holds what shows
 * (All, Comments, Changes) and the order, newest first being the reader's remembered choice. The
 * parts are presentational and data-agnostic — the host merges and pages the items:
 *
 * - `ActivityFeed`: the section — a heading with its count and the All menu.
 * - `ActivityFeedItem`: one row of the list (an event, a group, a thread, a divider); J/K land on it.
 *   People stand 24px apart, changes in a run 12px, a day or New line 36px above and 20px below.
 * - `ActivityEvent`: a change line — a small icon (or the actor's avatar) in the avatars' 24px
 *   column, the actor (with a person hover card), the words with `ActivityValue`s at the names'
 *   edge, the clock right after them, and Undo where it can be undone.
 * - `ActivityEventFold`: "3 more changes by Asha Rao and Scout", a run of changes folded to one line.
 * - `ActivityTypeLine`, `ActivityEmailPreview`, `ActivityTranscript`: the body of a logged call,
 *   meeting, visit or note, and of an email, under a person's row; `ActivityDecided`: what a linked
 *   recording decided, its moments as links; `ActivityWorkSummary`: an agent's one line of work.
 * - `ActivityFeedEmpty`, `ActivityFeedError`, `ActivityFeedNotice`: no activity yet, couldn't load
 *   (with Try again), and why a reader can't comment, in the section itself.
 * - `ActivityEventGroup`: one actor's run of events as one line — a chain of one field's values
 *   ("moved it Todo → In progress → In review") or "made 3 changes", expandable.
 * - `groupActivityRuns`: splits a chronological list into those runs (one actor, a time window).
 * - `ActivityKindIcon`: the icon for a common event kind.
 * - `ActivityUnreadDivider`: the "New" line before the first unread item; reports when seen.
 * - `ActivityJumpToLatest`: a floating "Jump to latest" button while the feed's end is off screen.
 * - `useActivityFeedKeyboard`: J / K move between items, X toggles a thread, Esc clears.
 * - `ActivityFeedSkeleton`: the feed's loading shape.
 * ----------------------------------------------------------------------------------------------*/

/** What the feed shows. */
export type ActivityFilter = "all" | "comments" | "activity";

/** The order the feed shows its items in. */
export type ActivityOrder = "oldest" | "newest";

/** "1 comment", "3 comments". */
const commentCount = (n: number) => `${n} ${n === 1 ? "comment" : "comments"}`;

const FILTER_LABELS: Record<ActivityFilter, string> = {
  all: "All",
  comments: "Comments",
  activity: "Changes",
};

const ORDER_LABELS: Record<ActivityOrder, string> = {
  oldest: "Oldest first",
  newest: "Newest first",
};

/* ------------------------------------------------------------------------------------------------
 * ActivityFeed
 * ----------------------------------------------------------------------------------------------*/

/** Props for `ActivityFeed`. */
export interface ActivityFeedProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The heading (an `h2`). @default "Activity" */
  title?: string;
  /** The number of comments, after the heading through `countLabel`; hidden at zero and while the filter shows only activity. @default undefined */
  count?: number;
  /**
   * The count's words, so the number says what it counts ("Activity · 2 comments").
   * @default (n) => "1 comment" | "n comments"
   */
  countLabel?: (count: number) => string;
  /** What shows; the All menu offers it when `onFilterChange` is set. @default "all" */
  filter?: ActivityFilter;
  /** Called from the All menu's All · Comments · Changes. @default undefined */
  onFilterChange?: (filter: ActivityFilter) => void;
  /**
   * The order shown: oldest first, with the box at the foot, unless the reader chose newest first
   * (keep that choice for them). The All menu offers it when `onOrderChange` is set.
   * @default "oldest"
   */
  order?: ActivityOrder;
  /** Called from the All menu's Oldest first · Newest first. @default undefined */
  onOrderChange?: (order: ActivityOrder) => void;
  /** Dim the list while a new filter or order loads (the old items stay). @default false */
  pending?: boolean;
  /** Cursor pagination, using the collection paging contract. @default undefined */
  loadMore?: {
    hasMore: boolean;
    onLoadMore: () => Promise<void> | void;
    loading?: boolean;
    error?: boolean;
  };
  /** Filter, list generation and cursor identity; changes re-arm loading. @default undefined */
  paginationKey?: string | null;
  /** Progress copy. @default "Loading earlier…" */
  loadingMoreLabel?: string;
  /** The action that loads the earlier items again. @default "Try loading earlier again" */
  retryMoreLabel?: string;
  /** The resting button's words, while older rows wait. @default "Show earlier" */
  moreLabel?: string;
  /**
   * Extra header controls (an "Ask about this" button, a menu), placed before the filter menu in
   * the header's trailing cluster.
   * @default undefined
   */
  actions?: React.ReactNode;
}

/**
 * `ActivityFeed` — a record's Activity section: "Activity" with an optional "n comments" and one
 * All menu (All · Comments · Changes, then Oldest first · Newest first), then its children (an
 * `ActivityFeedList` or a `CommentStream`, the box, `ActivityJumpToLatest`; or `ActivityFeedEmpty`,
 * `ActivityFeedError`, a skeleton).
 *
 * @example
 * <ActivityFeed filter={filter} onFilterChange={setFilter} order={order} onOrderChange={setOrder}>
 *   <ActivityFeedList>{items}</ActivityFeedList>
 *   <CommentComposer onSubmit={post} />
 * </ActivityFeed>
 */
export function ActivityFeed({
  title = "Activity",
  count,
  countLabel = commentCount,
  filter = "all",
  onFilterChange,
  order = "oldest",
  onOrderChange,
  pending = false,
  loadMore,
  paginationKey,
  loadingMoreLabel = "Loading earlier…",
  retryMoreLabel = "Try loading earlier again",
  moreLabel = "Show earlier",
  actions,
  ref,
  className,
  children,
  ...props
}: ActivityFeedProps) {
  const {
    hasMore = false,
    onLoadMore,
    loading: loadingMore = false,
    error: loadMoreError = false,
  } = loadMore ?? {};
  const headingId = React.useId();
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const edgeRef = React.useRef<HTMLDivElement | null>(null);
  const requested = React.useRef<{ key: typeof paginationKey } | null>(null);
  const [failedPage, setFailedPage] = React.useState<{
    key: typeof paginationKey;
  } | null>(null);
  const automaticError =
    failedPage !== null && failedPage.key === paginationKey;
  type PageRequest = { key: typeof paginationKey; token: symbol };
  const [activeRequest, setActiveRequest] = React.useState<PageRequest | null>(
    null,
  );
  const automaticLoading =
    activeRequest !== null && activeRequest.key === paginationKey;
  const [hasScrolled, setHasScrolled] = React.useState(false);
  const running = React.useRef<PageRequest | null>(null);
  const captureCleanup = React.useRef<(() => void) | undefined>(undefined);
  const anchor = React.useRef<{
    node: HTMLElement;
    top: number;
    key: typeof paginationKey;
    order: ActivityOrder;
    ids: string[];
  } | null>(null);
  const attach = React.useMemo(
    () => mergeRefs<HTMLElement>(sectionRef, ref),
    [ref],
  );
  const load = React.useCallback(
    async (retry = false) => {
      if (
        !hasMore ||
        !onLoadMore ||
        pending ||
        loadingMore ||
        (running.current?.key === paginationKey && running.current !== null) ||
        (!retry &&
          (loadMoreError ||
            automaticError ||
            (requested.current && requested.current.key === paginationKey)))
      )
        return;
      requested.current = { key: paginationKey };
      setFailedPage(null);
      const request = { key: paginationKey, token: Symbol() };
      setActiveRequest(request);
      running.current = request;
      const section = sectionRef.current;
      captureCleanup.current?.();
      captureCleanup.current = undefined;
      let stopCapturing: (() => void) | undefined;
      anchor.current = null;
      if (hasScrolled && section) {
        const parent = scrollParent(section);
        const top =
          parent instanceof Window ? 0 : parent.getBoundingClientRect().top;
        const bottom =
          parent instanceof Window
            ? parent.innerHeight
            : parent.getBoundingClientRect().bottom;
        const visible = (node: HTMLElement) => {
          const rect = node.getBoundingClientRect();
          return rect.bottom > top && rect.top < bottom;
        };
        const capture = () => {
          anchor.current = null;
          const item = Array.from(
            section.querySelectorAll<HTMLElement>(
              '[data-slot="activity-feed-item"]:not([data-kind="divider"])',
            ),
          ).find(visible);
          const node = item
            ? (Array.from(
                item.querySelectorAll<HTMLElement>(
                  '[data-slot="activity-change"][data-activity-id]',
                ),
              ).find(visible) ?? item)
            : null;
          if (node)
            anchor.current = {
              node,
              top: node.getBoundingClientRect().top,
              key: paginationKey,
              order,
              ids: anchorIds(node),
            };
        };
        capture();
        const trackReadingPosition = () => {
          if (
            running.current === request &&
            captureCleanup.current === stopCapturing
          )
            capture();
        };
        parent.addEventListener("scroll", trackReadingPosition, {
          passive: true,
        });
        stopCapturing = () =>
          parent.removeEventListener("scroll", trackReadingPosition);
        captureCleanup.current = stopCapturing;
      }
      try {
        await onLoadMore();
      } catch {
        if (running.current === request) setFailedPage({ key: paginationKey });
      } finally {
        stopCapturing?.();
        if (captureCleanup.current === stopCapturing)
          captureCleanup.current = undefined;
        if (running.current === request) running.current = null;
        setActiveRequest((current) =>
          current?.token === request.token ? null : current,
        );
      }
    },
    [
      hasMore,
      onLoadMore,
      pending,
      loadingMore,
      loadMoreError,
      automaticError,
      paginationKey,
      order,
      hasScrolled,
    ],
  );
  React.useLayoutEffect(() => {
    const saved = anchor.current;
    if (!saved || saved.key === paginationKey) return;
    anchor.current = null;
    if (saved.order !== order) return;
    // A run's summary carries every event it stands for, so a page that joins the run (and changes
    // its first event) still finds the line the reader was on.
    const node = saved.node.isConnected
      ? saved.node
      : saved.ids.length
        ? Array.from(
            sectionRef.current?.querySelectorAll<HTMLElement>(
              '[data-slot="activity-change"][data-activity-id]',
            ) ?? [],
          ).find((change) =>
            anchorIds(change).some((id) => saved.ids.includes(id)),
          )
        : null;
    if (!node) return;
    const delta = node.getBoundingClientRect().top - saved.top;
    if (delta) scrollParent(node).scrollBy({ top: delta, behavior: "instant" });
  }, [paginationKey, order]);
  React.useLayoutEffect(
    () => () => {
      captureCleanup.current?.();
      captureCleanup.current = undefined;
    },
    [paginationKey, order],
  );
  React.useEffect(() => {
    if (!sectionRef.current) return;
    const parent = scrollParent(sectionRef.current);
    const arm = () => setHasScrolled(true);
    if (parent instanceof Window ? parent.scrollY > 0 : parent.scrollTop > 0)
      arm();
    parent.addEventListener("scroll", arm, { passive: true });
    return () => parent.removeEventListener("scroll", arm);
  }, []);
  React.useEffect(() => {
    if (
      !hasMore ||
      !onLoadMore ||
      pending ||
      loadingMore ||
      automaticLoading ||
      loadMoreError ||
      automaticError ||
      !edgeRef.current
    )
      return;
    // Fill a short page without scrolling the task header away at mount.
    const parent = scrollParent(edgeRef.current);
    const scrollable =
      parent instanceof Window
        ? document.documentElement.scrollHeight > parent.innerHeight
        : parent.scrollHeight > parent.clientHeight;
    if (!hasScrolled && scrollable) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void load();
    });
    observer.observe(edgeRef.current);
    return () => observer.disconnect();
  }, [
    hasMore,
    onLoadMore,
    pending,
    loadingMore,
    automaticLoading,
    loadMoreError,
    automaticError,
    hasScrolled,
    load,
  ]);
  const edge =
    hasMore && onLoadMore ? (
      <div
        ref={edgeRef}
        data-slot="activity-feed-more"
        aria-busy={loadingMore || automaticLoading || undefined}
        className="flex min-h-8 items-center justify-center text-xs text-muted-foreground"
      >
        {loadingMore || automaticLoading ? (
          // Skeleton event rows in the feed's own shape; the label is for screen readers only.
          <div
            data-slot="activity-feed-more-skeleton"
            className="flex w-full flex-col gap-3 py-1"
          >
            <span className="sr-only">{loadingMoreLabel}</span>
            {["w-48", "w-36", "w-56"].map((width) => (
              <div key={width} aria-hidden className="flex items-center gap-2">
                <Skeleton className="size-3.5 shrink-0 rounded-full" />
                <Skeleton className={cn("h-3", width)} />
              </div>
            ))}
          </div>
        ) : loadMoreError || automaticError ? (
          <Button variant="ghost" size="sm" onClick={() => void load(true)}>
            {retryMoreLabel}
          </Button>
        ) : (
          // At rest it says there is more, before a scroll brings it in.
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => void load(true)}
          >
            {moreLabel}
          </Button>
        )}
      </div>
    ) : null;
  return (
    <section
      ref={attach}
      data-slot="activity-feed"
      data-pending={pending ? "" : undefined}
      aria-labelledby={headingId}
      aria-busy={pending || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3 [&>[data-slot=activity-feed-list]]:transition-opacity data-pending:[&>[data-slot=activity-feed-list]]:opacity-50",
        className,
      )}
      {...props}
    >
      <div
        data-slot="activity-feed-header"
        // At a narrow width the filter and order controls wrap under the heading, kept at the end.
        className="flex min-h-8 flex-wrap items-center justify-between gap-x-2 gap-y-1"
      >
        <h2
          id={headingId}
          className="flex items-center gap-2 text-base font-semibold"
        >
          {title}
          {/* A space keeps the name "Activity 3 comments", not "Activity3 comments". */}{" "}
          {/* The count says what the list shows: with only changes shown, a comment count
              described nothing on screen (C15). */}
          {count && filter !== "activity" ? (
            <span
              data-slot="activity-feed-count"
              className="text-sm font-normal whitespace-nowrap text-muted-foreground tabular-nums"
            >
              {countLabel(count)}
            </span>
          ) : null}
        </h2>
        <div className="-me-2 ms-auto flex items-center gap-1">
          {actions}
          {onFilterChange || onOrderChange ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    data-slot="activity-feed-filter"
                    // Named by the choices it holds: "Show: All, oldest first", or "Order: Oldest first".
                    aria-label={
                      onFilterChange
                        ? `Show: ${FILTER_LABELS[filter]}${onOrderChange ? `, ${ORDER_LABELS[order].toLowerCase()}` : ""}`
                        : `Order: ${ORDER_LABELS[order]}`
                    }
                    className="text-small font-medium text-muted-foreground"
                  />
                }
              >
                {/* What shows, in a word; the order speaks for itself when nothing else does. */}
                {onFilterChange ? FILTER_LABELS[filter] : ORDER_LABELS[order]}
                <ChevronDown aria-hidden data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                data-slot="activity-feed-menu"
                className="min-w-44"
              >
                {onFilterChange ? (
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Show</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={filter}
                      onValueChange={(value) =>
                        onFilterChange(value as ActivityFilter)
                      }
                    >
                      {(Object.keys(FILTER_LABELS) as ActivityFilter[]).map(
                        (key) => (
                          <DropdownMenuRadioItem key={key} value={key}>
                            {FILTER_LABELS[key]}
                          </DropdownMenuRadioItem>
                        ),
                      )}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                ) : null}
                {onFilterChange && onOrderChange ? (
                  <DropdownMenuSeparator />
                ) : null}
                {onOrderChange ? (
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Order</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={order}
                      onValueChange={(value) =>
                        onOrderChange(value as ActivityOrder)
                      }
                    >
                      {(Object.keys(ORDER_LABELS) as ActivityOrder[]).map(
                        (key) => (
                          <DropdownMenuRadioItem
                            key={key}
                            value={key}
                            data-slot="activity-feed-order"
                          >
                            {ORDER_LABELS[key]}
                          </DropdownMenuRadioItem>
                        ),
                      )}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
      {order === "oldest" ? edge : null}
      {children}
      {order === "newest" ? edge : null}
    </section>
  );
}

/** `ActivityFeedList` — the feed's list (`<ol>`): changes sit 12px apart, people 24px. @example <ActivityFeedList>{items}</ActivityFeedList> */
export function ActivityFeedList({
  className,
  ...props
}: React.ComponentPropsWithRef<"ol">) {
  return (
    <ol
      data-slot="activity-feed-list"
      aria-label="Activity"
      className={cn("flex min-w-0 list-none flex-col", className)}
      {...props}
    />
  );
}

/** Props for `ActivityFeedItem`. */
export interface ActivityFeedItemProps extends React.ComponentPropsWithRef<"li"> {
  /**
   * What the row holds — its spacing follows: `event` (change) lines sit 12px apart, a `thread`
   * (a person's row) 24px from anything else, and a `divider` (a day or New line) 36px above and
   * 20px below.
   * @default "event"
   */
  kind?: "event" | "thread" | "divider";
  /**
   * A `thread` that is more of the one above (`continuesThread`): 6px under it. @default false
   */
  continued?: boolean;
}

/**
 * `ActivityFeedItem` — one row of the feed. `useActivityFeedKeyboard` moves between these and
 * tints the one it lands on.
 *
 * @example
 * <ActivityFeedItem kind="thread"><CommentThread thread={t} /></ActivityFeedItem>
 */
export function ActivityFeedItem({
  kind = "event",
  continued = false,
  className,
  ...props
}: ActivityFeedItemProps) {
  return (
    <li
      data-slot="activity-feed-item"
      data-kind={kind}
      data-continued={continued ? "" : undefined}
      className={cn(
        "min-w-0 scroll-mt-24 rounded-item transition-colors data-focused:bg-state-selected",
        // Changes 12px apart (6 + 6); a person's row 24px from anything (12 + 12, 6 + 18 after a
        // change, 12 + 12 before one); a day or New line 36px above (12 + 24, 6 + 30) and 20px
        // below (8 + 12, 8 + 6 + 6).
        kind === "event"
          ? "py-1.5 [[data-kind=thread]+&]:pt-3"
          : kind === "thread"
            ? continued
              ? "-mt-1.5 pt-0 pb-3"
              : "py-3 [[data-kind=event]+&]:pt-4.5"
            : "pt-6 pb-2 [[data-kind=event]+&]:pt-7.5 [&+[data-kind=event]]:mt-1.5",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * ActivityEvent
 * ----------------------------------------------------------------------------------------------*/

/**
 * The kinds of a touchpoint on a record's Activity tab (`ActivityItem`): logged activity of the
 * seeded types (`call`, `whatsapp`, `email`, `meeting`, `site-visit`, `note`), and the entries the
 * record gathers — a `recording`, a `clip`, a `voice-note`, a calendar `event`, a `task`.
 */
export type TouchpointKind =
  | "call"
  | "whatsapp"
  | "email"
  | "meeting"
  | "site-visit"
  | "note"
  | "recording"
  | "clip"
  | "voice-note"
  | "event"
  | "task";

/**
 * Common event kinds `ActivityKindIcon` draws. The agent kinds: `contributor-added` /
 * `contributor-removed` (an agent added to or removed from a record), the agent's own run — `agent-queued`,
 * `agent-working`, `agent-needs-you`, `agent-done`, `agent-failed` — and `agent-step`, one
 * server-written step of a run ("Updated the description"). The touchpoint kinds
 * (`TouchpointKind`) are kinds too.
 */
export type ActivityKind =
  | TouchpointKind
  | "created"
  | "edited"
  | "renamed"
  | "status"
  | "priority"
  | "assigned"
  | "unassigned"
  | "due"
  | "moved"
  | "file-added"
  | "file-removed"
  | "linked"
  | "unlinked"
  | "commented"
  | "archived"
  | "restored"
  | "deleted"
  | "approved"
  | "rejected"
  | "requested"
  | "contributor-added"
  | "contributor-removed"
  | "agent-queued"
  | "agent-working"
  | "agent-needs-you"
  | "agent-done"
  | "agent-failed"
  | "agent-step"
  | "stage"
  | "won"
  | "lost"
  | "mentioned"
  | "task-created"
  | "task-done";

const KIND_ICONS: Record<
  ActivityKind,
  React.ComponentType<{ className?: string }>
> = {
  created: CirclePlus,
  edited: Pencil,
  renamed: Pencil,
  status: CheckCircle2,
  priority: Flag,
  assigned: UserPlus,
  unassigned: UserMinus,
  due: Calendar,
  moved: FolderInput,
  "file-added": Paperclip,
  "file-removed": Paperclip,
  linked: Link2,
  unlinked: Link2,
  commented: MessageSquare,
  archived: Archive,
  restored: ArchiveRestore,
  deleted: Trash2,
  approved: CircleCheck,
  rejected: CircleX,
  requested: Clock,
  "contributor-added": Bot,
  "contributor-removed": BotOff,
  "agent-queued": Clock,
  // Started, not spinning: a history line never stops loading.
  "agent-working": CirclePlay,
  // ✋ the person's turn, in the body ink (COL-25 amended 2026-12-15).
  "agent-needs-you": Hand,
  "agent-done": CircleCheck,
  "agent-failed": CircleX,
  "agent-step": CornerDownRight,
  stage: ArrowLeftRight,
  won: Trophy,
  lost: CircleX,
  mentioned: AtSign,
  "task-created": ListPlus,
  "task-done": CircleCheck,
  call: Phone,
  // The registry carries no brand marks: WhatsApp is lucide's speech bubble (ICO rules).
  whatsapp: MessageCircle,
  email: Mail,
  meeting: Users,
  "site-visit": HardHat,
  note: StickyNote,
  recording: AudioLines,
  clip: Clapperboard,
  "voice-note": Mic,
  event: CalendarDays,
  task: ListTodo,
};

/** Semantic kinds keep their colour (an agent run's in its status tone); the rest are muted. */
const KIND_TONES: Partial<Record<ActivityKind, string>> = {
  approved: "text-check",
  rejected: "text-muted-foreground",
  requested: "text-warning-text",
  "contributor-added": "text-tag-purple-text",
  "agent-working": "text-info-text",
  "agent-needs-you": "text-foreground",
  "agent-done": "text-check",
  "agent-failed": "text-muted-foreground",
  won: "text-success-text",
  lost: "text-destructive-text",
};

/**
 * `ActivityKindIcon` — the 16px icon for a common event kind (muted; approvals, Won and Lost keep
 * their colour). Pass a `StatusIcon` or `PriorityIcon` to `ActivityEvent` instead when the value has one.
 *
 * @example
 * <ActivityEvent icon={<ActivityKindIcon kind="assigned" />} … />
 */
export function ActivityKindIcon({
  kind,
  className,
}: {
  /** The event kind. */
  kind: ActivityKind;
  /** Classes for the icon. @default undefined */
  className?: string;
}) {
  const Icon = KIND_ICONS[kind] ?? CirclePlus;
  return (
    <Icon
      aria-hidden
      data-slot="activity-kind-icon"
      className={cn(
        "size-4 shrink-0",
        KIND_TONES[kind] ?? "text-muted-foreground",
        className,
      )}
    />
  );
}

/**
 * The field an event changed, from one value to another — what lets a run of changes to one field
 * read as one chain ("moved it Todo → In progress → In review").
 */
export interface ActivityChange {
  /** The field's stable key ("status"); a run whose events all change it reads as a chain. */
  field: string;
  /** The chain's words before the values ("moved it"). @default "changed <field>" */
  verb?: React.ReactNode;
  /** The value before. @default undefined */
  from?: React.ReactNode;
  /** The value after. */
  to: React.ReactNode;
}

/** Props for `ActivityEvent`. */
export interface ActivityEventProps {
  /** Stable event identity for preserving position across cursor-page joins. @default undefined */
  id?: string;
  /**
   * The field this event changed, for `ActivityEventGroup`'s run summary; the event alone still
   * reads its `children`. @default undefined
   */
  change?: ActivityChange;
  /**
   * Who did it; `null` for the system. A `badge` on the person ("Inactive") follows the name. Left
   * out, the words name them themselves. @default undefined
   */
  actor?: Person | null;
  /**
   * The node in the avatars' 24px column — an `ActivityKindIcon`, a `StatusIcon`, a `PriorityIcon`.
   * `"avatar"` draws the actor's avatar (an assignee change, say). @default a muted dot
   */
  icon?: React.ReactNode | "avatar";
  /** What happened, after the actor's name — plain words with `ActivityValue`s. */
  children: React.ReactNode;
  /** When it happened. */
  date: Date | string | number;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /**
   * How the time at the line's end reads: `relative` ("2h", "Yesterday"); `clock` ("4:12 PM")
   * for an event under a day label that already names its day, so the day isn't said twice; or
   * `none` for one that has only a day (a task's due date) under that label.
   * @default "relative"
   */
  time?: "relative" | "clock" | "none";
  /**
   * One quiet action on this event, after the words: "· Undo" (a `Button variant="inline"`), in
   * the link ink, at rest too. In a group each change shows its own only where the changes are
   * listed (`ActivityEventGroup` `action`).
   * @default undefined
   */
  action?: React.ReactNode;
  /** Classes for the row. @default undefined */
  className?: string;
}

/**
 * `ActivityEvent` — one change, one quiet line: the icon (or the actor's avatar) in the avatars'
 * 24px column, then "Actor did something" in muted 13px words at the names' edge, 8px from the
 * icon, the time 6px after the words and Undo 10px after it. The actor opens a person hover card,
 * and the actor's `badge` ("Inactive") follows the name; the time shows the exact date on hover.
 *
 * @example
 * <ActivityEvent actor={priya} icon={<StatusIcon group="completed" size="xs" />} date={at}>
 *   changed the status from <ActivityValue>Open</ActivityValue> to <ActivityValue>Done</ActivityValue>
 * </ActivityEvent>
 */
export function ActivityEvent({
  id,
  actor,
  icon,
  children,
  date,
  now,
  time = "relative",
  action,
  className,
}: ActivityEventProps) {
  // An agent is its actor's `kind`.
  const agent = actor?.kind === "agent";
  const who: Person | null =
    agent && actor ? { ...actor, kind: "agent" } : (actor ?? null);
  return (
    <div
      data-slot="activity-event"
      data-activity-id={id}
      data-agent={agent ? "" : undefined}
      // The icon in the avatars' 24px column, the words at the names' edge, the time after them.
      className={cn(
        "group/activity-event flex min-h-5 min-w-0 items-start gap-2 break-words",
        className,
      )}
    >
      <span
        aria-hidden
        data-slot="activity-event-icon"
        className="flex h-5 w-6 shrink-0 items-center justify-center"
      >
        {icon === "avatar" && who ? (
          <PersonAvatar person={who} className="data-[size=sm]:size-5" />
        ) : icon && icon !== "avatar" ? (
          icon
        ) : (
          <span className="size-1.5 rounded-full bg-muted-foreground/50" />
        )}
      </span>
      <p className="min-w-0 flex-1 text-small/5 text-muted-foreground">
        {actor === undefined ? null : who ? (
          <PersonName person={who} className="font-medium text-foreground" />
        ) : (
          <span className="font-medium text-foreground">System</span>
        )}
        {/* "Assistant, for Ravi Kumar, set the value": the second comma closes the aside. */}
        {who?.forPerson ? "," : null}
        {actor === undefined ? null : " "}
        {actor?.badge != null && actor.badge !== false ? (
          <>
            <PersonBadge badge={actor.badge} />{" "}
          </>
        ) : null}
        {/* Agent-first: "Claude Code for Manoj changed …" — its face says it is an agent, so
            the line carries no label. */}
        {children}
        {/* Right after the words, 6px on, with no break before it: it wraps with the last word and
            Undo. The exact date shows on hover. */}
        <span className="whitespace-nowrap">
          {time === "none" ? null : (
            <span
              data-slot="activity-event-time"
              // Its 24px target overhangs the 20px line.
              className="ms-1.5 inline-flex align-baseline text-xs text-muted-foreground tabular-nums *:-my-0.5"
            >
              {time === "clock" ? (
                <DateTime
                  date={date}
                  variant="time"
                  options={now !== undefined ? { now } : undefined}
                />
              ) : (
                <RelativeTime date={date} now={now} />
              )}
            </span>
          )}
          <EventAction>{action}</EventAction>
        </span>
      </p>
    </div>
  );
}

/** An event's action, 10px after its time: "Undo" in the link ink, at rest too. */
function EventAction({ children }: { children: React.ReactNode }) {
  if (children == null || children === false) return null;
  return (
    <span
      data-slot="activity-event-action"
      className="ms-2.5 whitespace-nowrap *:-my-1 *:h-6 *:px-0 *:text-small *:font-medium *:text-link *:hover:text-link-hover"
    >
      {children}
    </span>
  );
}

/**
 * `ActivityValue` — a value inside an event's sentence ("Done", "Kavya Nair"), in the foreground
 * colour; a deal's outcome takes its `intent`: Won in green, Lost in red.
 *
 * @example <ActivityValue>Done</ActivityValue>
 * @example <ActivityValue intent="destructive">Lost</ActivityValue>
 */
export function ActivityValue({
  intent = "default",
  className,
  ...props
}: React.ComponentPropsWithRef<"span"> & {
  /** The value's colour: `success` for Won, `destructive` for Lost. @default "default" */
  intent?: "default" | "success" | "destructive";
}) {
  return (
    <span
      data-slot="activity-value"
      data-intent={intent === "default" ? undefined : intent}
      className={cn(
        // A field's own display (a status chip, a right-aligned number) is a block for a cell:
        // here it reads inline, in the sentence, at its own width.
        "font-medium *:data-[slot=field-cell-display]:inline-flex *:data-[slot=field-cell-display]:max-w-full *:data-[slot=field-cell-display]:align-baseline",
        intent === "success"
          ? "text-success-text"
          : intent === "destructive"
            ? "text-destructive-text"
            : "text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** Props for `ActivityEventGroup`. */
export interface ActivityEventGroupProps {
  /**
   * One run of events, in chronological order — one actor, close together (`groupActivityRuns`
   * finds them). It reads as one line with the latest time: a run that changes one `change.field`
   * is a chain ("moved it Todo → In progress → In review"); other runs list every change joined by
   * "; ", or — from `summarizeAt` changes — read "made 3 changes" and expand to list them.
   * @default undefined
   */
  events?: readonly ActivityEventProps[];
  /**
   * The words for a run of different changes, after the actor ("updated the brief"), instead of
   * `changesLabel`; it still expands to list them. Return `null` for the default.
   * @default undefined
   */
  summarizeRun?: (events: readonly ActivityEventProps[]) => React.ReactNode;
  /**
   * Fold a run of different changes this long or longer (at least 2) into one expandable line
   * ("made 3 changes"); unset, every change stays listed. 3 is the house setting.
   * @default undefined
   */
  summarizeAt?: number;
  /**
   * One quiet action for a line of several changes ("Put back" all of them), after its time. A
   * folded run has none: opened, each change shows its own `action`.
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * The folded line's words.
   * @default (n) => "made n changes"
   */
  changesLabel?: (count: number) => string;
  /** Event rows, when not using `events`. @default undefined */
  children?: React.ReactNode;
  /** Events shown while folded (the `children` form). @default 1 */
  visible?: number;
  /** Start unfolded. @default false */
  defaultOpen?: boolean;
  /** Classes for the group. @default undefined */
  className?: string;
}

const madeChanges = (n: number) => `made ${n} changes`;

const epoch = (date: ActivityEventProps["date"]) =>
  date instanceof Date ? date.getTime() : new Date(date).getTime();

/** "Todo → In progress → In review": the first `from`, then every `to`. */
function chainOf(events: readonly ActivityEventProps[]) {
  const first = events[0]!.change!;
  const values = [
    ...(first.from != null ? [first.from] : []),
    ...events.map((event) => event.change!.to),
  ];
  return (
    <span data-slot="activity-run-chain">
      {first.verb ?? `changed ${first.field}`}{" "}
      {values.map((value, i) => (
        <React.Fragment key={i}>
          {i > 0 ? (
            <>
              {" "}
              <span aria-hidden>→</span>
              <span className="sr-only">to</span>{" "}
            </>
          ) : null}
          <ActivityValue>{value}</ActivityValue>
        </React.Fragment>
      ))}
    </span>
  );
}

/**
 * `ActivityEventGroup` — one actor's run of events as one line with the latest time. With
 * `events`: a run of one field's changes is a chain ("moved it Todo → In progress → In review"),
 * other runs list their changes ("renamed it; set the due date"), and with `summarizeAt` a run that
 * long or longer reads "made 3 changes" (or `summarizeRun`'s words), a disclosure that lists them
 * under the line. The `children` form folds rows to the first `visible`, with "N more changes" to
 * unfold.
 *
 * @example
 * {groupActivityRuns(events, { actorKey: (e) => e.actorId, date: (e) => e.at }).map((run) => (
 *   <ActivityFeedItem key={run[0].id}><ActivityEventGroup events={run.map(toEventProps)} summarizeAt={3} /></ActivityFeedItem>
 * ))}
 */
export function ActivityEventGroup({
  events: combined,
  summarizeRun,
  summarizeAt,
  action,
  changesLabel = madeChanges,
  children,
  visible = 1,
  defaultOpen = false,
  className,
}: ActivityEventGroupProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const listId = React.useId();
  if (combined) {
    const first = combined[0];
    if (!first) return null;
    const latest = combined.reduce((last, event) =>
      epoch(event.date) > epoch(last.date) ? event : last,
    );
    const last = combined[combined.length - 1]!;
    const ids = combined.flatMap((event) => (event.id ? [event.id] : []));
    const runIds = ids.length ? JSON.stringify(ids) : undefined;
    const field = first.change?.field;
    const chain =
      combined.length > 1 &&
      field !== undefined &&
      combined.every((event) => event.change?.field === field);
    const folds =
      !chain &&
      summarizeAt !== undefined &&
      combined.length >= Math.max(2, summarizeAt);
    const shared = {
      actor: first.actor,
      date: latest.date,
      now: latest.now ?? first.now,
      time: latest.time ?? first.time,
    };
    if (folds) {
      const summary = summarizeRun?.(combined) ?? changesLabel(combined.length);
      return (
        <div
          data-slot="activity-event-group"
          data-layout="run"
          data-open={open ? "" : undefined}
          className={cn("min-w-0", className)}
        >
          <ActivityEvent {...shared} icon={<ActivityKindIcon kind="edited" />}>
            <span
              data-slot="activity-change"
              data-activity-id={open ? undefined : first.id}
              data-activity-ids={open ? undefined : runIds}
            >
              <Button
                variant="ghost"
                size="xs"
                aria-expanded={open}
                aria-controls={listId}
                data-slot="activity-run-toggle"
                onClick={() => setOpen((o) => !o)}
                // Its padding overhangs both ends, so "made 3 changes ⌄ · 10m" keeps the line's own spacing (C6).
                className="-my-1 -ms-1 -me-1 h-auto min-h-6 gap-0.5 px-1 py-0.5 text-small font-normal whitespace-normal text-muted-foreground hover:text-foreground"
              >
                {summary}
                <ChevronDown
                  aria-hidden
                  className={cn(
                    "size-3.5 transition-transform",
                    open && "rotate-180",
                  )}
                />
              </Button>
            </span>
          </ActivityEvent>
          <ul
            id={listId}
            hidden={!open}
            data-slot="activity-run-changes"
            // Under the words: the 24px icon column + 8px.
            className="ms-8 flex min-w-0 flex-col pb-1"
          >
            {combined.map((event, index) => (
              <li
                key={event.id ?? index}
                data-slot="activity-change"
                data-activity-id={open ? event.id : undefined}
                className="group/activity-event flex min-w-0 items-start gap-1.5 text-small/6 text-muted-foreground"
              >
                <span
                  aria-hidden
                  className="flex h-6 w-3.5 shrink-0 items-center justify-center"
                >
                  {event.icon && event.icon !== "avatar" ? (
                    event.icon
                  ) : (
                    <span className="size-1 rounded-full bg-muted-foreground/50" />
                  )}
                </span>
                <span className="min-w-0 break-words">
                  {event.children}
                  <EventAction>{event.action}</EventAction>
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    return (
      <div
        data-slot="activity-event-group"
        data-layout={chain ? "chain" : "combined"}
        className={cn("min-w-0", className)}
      >
        <ActivityEvent
          {...shared}
          action={combined.length === 1 ? first.action : action}
          icon={
            chain ? (
              last.icon
            ) : combined.length > 1 ? (
              <ActivityKindIcon kind="edited" />
            ) : (
              first.icon
            )
          }
        >
          {chain ? (
            <span
              data-slot="activity-change"
              data-activity-id={first.id}
              data-activity-ids={runIds}
            >
              {chainOf(combined)}
            </span>
          ) : (
            combined.map((event, index) => (
              <React.Fragment key={event.id ?? index}>
                {index > 0 ? "; " : null}
                <span data-slot="activity-change" data-activity-id={event.id}>
                  {event.children}
                </span>
              </React.Fragment>
            ))
          )}
        </ActivityEvent>
      </div>
    );
  }
  const events = React.Children.toArray(children);
  const hidden = events.length - visible;
  const shown = open || hidden <= 0 ? events : events.slice(0, visible);
  return (
    <div
      data-slot="activity-event-group"
      data-open={open ? "" : undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {shown}
      {hidden > 0 ? (
        <ActivityEventFold
          count={hidden}
          more
          open={open}
          onToggle={() => setOpen((o) => !o)}
        />
      ) : null}
    </div>
  );
}

/** "Asha Rao", "Asha Rao and Scout", "Asha Rao, Scout and 2 others". */
function peopleList(people: readonly (Person | null | undefined)[]) {
  const names = [
    ...new Set(people.flatMap((person) => (person ? [person.name] : []))),
  ];
  if (names.length <= 2) return names.join(" and ");
  const rest = names.length - 2;
  return `${names[0]}, ${names[1]} and ${rest} ${rest === 1 ? "other" : "others"}`;
}

/** Props for `ActivityEventFold`. */
export interface ActivityEventFoldProps {
  /** How many changes it holds. */
  count: number;
  /** Who made them, in order; repeats and the system (`null`) drop out of the words. @default [] */
  people?: readonly (Person | null | undefined)[];
  /** Some of the run shows around it: "3 more changes". @default false */
  more?: boolean;
  /** The changes are shown: it reads "Show fewer changes". @default false */
  open?: boolean;
  /** Show or fold the changes. */
  onToggle: () => void;
  /** Classes for the line. @default undefined */
  className?: string;
}

/**
 * `ActivityEventFold` — a run of changes folded to one quiet line, in a change's place: the
 * up-down chevrons in the icon column and "3 more changes by Asha Rao and Scout" (`more`, the run
 * showing around it) or "4 changes by Vikram Nair" (all of it) at the names' edge. A press shows
 * them; `open`, it reads "Show fewer changes" and folds them again.
 *
 * @example
 * <ActivityEventFold count={3} more people={[asha, scout]} onToggle={() => setOpen(true)} />
 */
export function ActivityEventFold({
  count,
  people = [],
  more = false,
  open = false,
  onToggle,
  className,
}: ActivityEventFoldProps) {
  const by = peopleList(people);
  const label = open
    ? "Show fewer changes"
    : `${count}${more ? " more" : ""} ${count === 1 ? "change" : "changes"}${by ? ` by ${by}` : ""}`;
  return (
    <Button
      variant="ghost"
      size="xs"
      aria-expanded={open}
      data-slot="activity-event-fold"
      onClick={onToggle}
      // Its 28px target sits in the 20px line: the padding overhangs every side.
      className={cn(
        "-mx-1 -my-1 h-auto min-h-7 max-w-[calc(100%+0.5rem)] items-start justify-start gap-2 self-start px-1 py-1 text-small/5 font-medium whitespace-normal text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex h-5 w-6 shrink-0 items-center justify-center"
      >
        <ChevronsUpDown className="size-3.5" />
      </span>
      <span className="min-w-0 text-start">{label}</span>
    </Button>
  );
}

/** Options for `groupActivityRuns`. */
export interface ActivityRunOptions<T> {
  /** Who did it — a run is one actor's (`null` is the system). */
  actorKey: (item: T) => string | null | undefined;
  /** When it happened. */
  date: (item: T) => Date | string | number;
  /** An item that never joins a run and ends the one before it (a comment). @default undefined */
  isBreak?: (item: T) => boolean;
  /** A boundary the host knows of between two items (a new day, the unread line). @default undefined */
  breakBefore?: (item: T, previous: T) => boolean;
  /** How long one run may span, from its first event, in milliseconds. @default 600000 (10 minutes) */
  runWindowMs?: number;
}

/**
 * `groupActivityRuns` — splits a chronological list (oldest first) into runs: consecutive events
 * by one actor within `runWindowMs` of the run's first, with no break (a comment, or the host's
 * `breakBefore`) between them. Every other item is a run of one. Render each run with
 * `ActivityEventGroup`; reverse the runs for newest first, so the order never changes membership.
 *
 * @example
 * const runs = groupActivityRuns(items, {
 *   actorKey: (item) => item.actorId,
 *   date: (item) => item.createdAt,
 *   isBreak: (item) => item.type === "comment",
 * });
 */
export function groupActivityRuns<T>(
  items: readonly T[],
  {
    actorKey,
    date,
    isBreak,
    breakBefore,
    runWindowMs = 10 * 60_000,
  }: ActivityRunOptions<T>,
): T[][] {
  const runs: T[][] = [];
  let open: { run: T[]; actor: string | null; start: number } | null = null;
  for (const item of items) {
    if (isBreak?.(item)) {
      runs.push([item]);
      open = null;
      continue;
    }
    const actor = actorKey(item) ?? null;
    const at = epoch(date(item));
    const previous = open?.run[open.run.length - 1];
    if (
      open &&
      previous !== undefined &&
      open.actor === actor &&
      Math.abs(at - open.start) <= runWindowMs &&
      !breakBefore?.(item, previous)
    ) {
      open.run.push(item);
      continue;
    }
    const run = [item];
    runs.push(run);
    open = { run, actor, start: at };
  }
  return runs;
}

/* ------------------------------------------------------------------------------------------------
 * Entry bodies — what a logged call, meeting, visit or note, an email, a linked recording and an
 * agent's work show under a person's row, at the words' edge
 * ----------------------------------------------------------------------------------------------*/

/**
 * `ActivityTypeLine` — the first line of a logged entry, under the person's name: the kind's 16px
 * icon and what it is ("Call", "Email to Ravi Kumar"), then the facts muted after a dot ("Ravi
 * Kumar · Acme renewal · 12 min").
 *
 * @example
 * <ActivityTypeLine icon={<ActivityKindIcon kind="call" />} meta="Ravi Kumar · 12 min">Call</ActivityTypeLine>
 */
export function ActivityTypeLine({
  icon,
  meta,
  children,
  className,
}: {
  /** The kind's icon (`ActivityKindIcon`). */
  icon: React.ReactNode;
  /** The facts after it, joined by " · ": contact, record, length. @default undefined */
  meta?: React.ReactNode;
  /** What it is: "Call", "Visit", "Email to Ravi Kumar". */
  children: React.ReactNode;
  /** Classes for the line. @default undefined */
  className?: string;
}) {
  return (
    <p
      data-slot="activity-type-line"
      className={cn(
        "flex min-h-5 min-w-0 items-start gap-1.5 text-small/5 text-foreground",
        className,
      )}
    >
      <span aria-hidden className="flex h-5 w-4 shrink-0 items-center">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="font-medium">{children}</span>
        {meta != null ? (
          <span className="text-muted-foreground">
            {" "}
            <span aria-hidden>·</span> {meta}
          </span>
        ) : null}
      </span>
    </p>
  );
}

/**
 * `ActivityEmailPreview` — an email sent or received, under its `ActivityTypeLine`: the subject in
 * bold, then its first lines muted (two at most). Its files follow as `Attachment` cards.
 *
 * @example
 * <ActivityEmailPreview subject="Revised quote">Hi Ravi, attached is the revised…</ActivityEmailPreview>
 */
export function ActivityEmailPreview({
  subject,
  children,
  className,
}: {
  /** The subject line. */
  subject: React.ReactNode;
  /** The first lines of the body. @default undefined */
  children?: React.ReactNode;
  /** Classes for the preview. @default undefined */
  className?: string;
}) {
  return (
    <div
      data-slot="activity-email-preview"
      className={cn("flex min-w-0 flex-col gap-0.5 text-sm", className)}
    >
      <p className="font-semibold break-words text-foreground">{subject}</p>
      {children != null ? (
        <p className="line-clamp-2 break-words text-muted-foreground">
          {children}
        </p>
      ) : null}
    </div>
  );
}

/**
 * `ActivityTranscript` — a logged call's or visit's transcript, folded to one quiet line
 * ("› Transcript · 0:48"); a press opens it in place, muted, under the note.
 *
 * @example
 * <ActivityTranscript length="0:48">{transcript}</ActivityTranscript>
 */
export function ActivityTranscript({
  length,
  children,
  defaultOpen = false,
  className,
}: {
  /** How long the recording runs ("0:48"). @default undefined */
  length?: string;
  /** The transcript. */
  children: React.ReactNode;
  /** Start open. @default false */
  defaultOpen?: boolean;
  /** Classes for the part. @default undefined */
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div
      data-slot="activity-transcript"
      data-open={open ? "" : undefined}
      className={cn("flex min-w-0 flex-col gap-1", className)}
    >
      <Button
        variant="inline"
        size="xs"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="-ms-1 gap-1 self-start px-1 text-small font-normal"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 transition-transform duration-quick",
            open && "rotate-90",
          )}
        />
        <span className="font-medium text-foreground">Transcript</span>
        {length ? (
          <span className="text-muted-foreground tabular-nums">
            <span aria-hidden>·</span> {length}
          </span>
        ) : null}
      </Button>
      <div
        id={id}
        hidden={!open}
        className="text-sm break-words whitespace-pre-line text-muted-foreground"
      >
        {children}
      </div>
    </div>
  );
}

/** One moment `ActivityDecided` lists. */
export interface ActivityDecidedItem {
  /** Stable key. */
  id: string;
  /** Where in the recording it was said ("12:40"): a link to that moment. */
  time: string;
  /** Open the recording at that moment (a link). @default undefined */
  href?: string;
  /** Or play it there in place. @default undefined */
  onSelect?: () => void;
  /** What was decided. */
  text: React.ReactNode;
}

/**
 * `ActivityDecided` — what a linked recording decided, under its change line at the words' edge:
 * a soft block, "Decided", then each moment's time as a link and what was said.
 *
 * @example
 * <ActivityDecided items={[{ id: "a", time: "12:40", href: "#t=760", text: "Ship the quote Friday" }]} />
 */
export function ActivityDecided({
  title = "Decided",
  items,
  className,
}: {
  /** The block's heading. @default "Decided" */
  title?: string;
  /** The moments. */
  items: readonly ActivityDecidedItem[];
  /** Classes for the block. @default undefined */
  className?: string;
}) {
  const headingId = React.useId();
  if (items.length === 0) return null;
  const link =
    "-mx-0.5 inline-flex h-6 shrink-0 items-center px-0.5 font-medium text-link tabular-nums hover:text-link-hover";
  return (
    <section
      data-slot="activity-decided"
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-block bg-muted px-3 py-2.5",
        className,
      )}
    >
      <h4
        id={headingId}
        className="text-small font-medium text-muted-foreground"
      >
        {title}
      </h4>
      <ul className="flex min-w-0 flex-col">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex min-w-0 items-start gap-2 text-sm text-foreground"
          >
            {item.href ? (
              <a
                href={item.href}
                className={link}
                aria-label={`Play from ${item.time}`}
              >
                {item.time}
              </a>
            ) : item.onSelect ? (
              <Button
                variant="inline"
                size="xs"
                onClick={item.onSelect}
                aria-label={`Play from ${item.time}`}
                className={cn(link, "text-sm")}
              >
                {item.time}
              </Button>
            ) : (
              <span className="inline-flex h-6 shrink-0 items-center text-muted-foreground tabular-nums">
                {item.time}
              </span>
            )}
            <span className="min-w-0 py-0.5 break-words">{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * `ActivityWorkSummary` — an agent's work in one muted line under its words ("Read 2 files,
 * checked the CRM · 14s"), its check in front.
 *
 * @example
 * <ActivityWorkSummary>Read 2 files · 14s</ActivityWorkSummary>
 */
export function ActivityWorkSummary({
  children,
  className,
}: {
  /** What it did, and how long it took. */
  children: React.ReactNode;
  /** Classes for the line. @default undefined */
  className?: string;
}) {
  return (
    <p
      data-slot="activity-work-summary"
      className={cn(
        "flex min-h-6 min-w-0 items-center gap-1.5 text-small text-muted-foreground",
        className,
      )}
    >
      <CircleCheck aria-hidden className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">{children}</span>
    </p>
  );
}

/* ------------------------------------------------------------------------------------------------
 * States — no activity yet, couldn't load, can view but can't comment
 * ----------------------------------------------------------------------------------------------*/

/**
 * `ActivityFeedEmpty` — a record with no activity yet, in the section: two bubbles, "No activity
 * yet" and one line of what shows here. The box stays under it.
 *
 * @example
 * <ActivityFeedEmpty description="Comments and changes on this task show up here." />
 */
export function ActivityFeedEmpty({
  title = "No activity yet",
  description,
  className,
}: {
  /** The heading. @default "No activity yet" */
  title?: React.ReactNode;
  /** What shows here, and how to start. @default undefined */
  description?: React.ReactNode;
  /** Classes for the state. @default undefined */
  className?: string;
}) {
  return (
    <Empty
      data-slot="activity-feed-empty"
      tier="section"
      art={
        <MessagesSquare
          aria-hidden
          strokeWidth={1.4}
          className="size-7 text-muted-foreground"
        />
      }
      title={title}
      description={description}
      className={className}
    />
  );
}

/**
 * `ActivityFeedError` — the activity couldn't load: "Couldn't load activity" and Try again, in the
 * section itself (not a toast over an empty section). Announced once.
 *
 * @example
 * <ActivityFeedError onRetry={() => query.refetch()} />
 */
export function ActivityFeedError({
  title = "Couldn't load activity",
  onRetry,
  retrying = false,
  className,
}: {
  /** The line. @default "Couldn't load activity" */
  title?: React.ReactNode;
  /** Load again; without it there is no Try again. @default undefined */
  onRetry?: () => void;
  /** Loading again: Try again waits. @default false */
  retrying?: boolean;
  /** Classes for the state. @default undefined */
  className?: string;
}) {
  return (
    <div
      role="alert"
      data-slot="activity-feed-error"
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-3 px-4 py-14 text-center",
        className,
      )}
    >
      <p className="text-sm font-medium text-foreground">{title}</p>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={retrying}
          data-slot="activity-feed-retry"
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/**
 * `ActivityFeedNotice` — the one line where the box would be for a reader who can't comment,
 * saying why ("You can view this task, so you can read its activity but not comment.").
 *
 * @example
 * <ActivityFeedNotice>You can view this task, so you can read its activity but not comment.</ActivityFeedNotice>
 */
export function ActivityFeedNotice({
  children,
  className,
}: {
  /** Why they can't comment. */
  children: React.ReactNode;
  /** Classes for the line. @default undefined */
  className?: string;
}) {
  return (
    <p
      data-slot="activity-feed-notice"
      className={cn(
        "px-4 py-2 text-center text-small text-balance text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ActivityUnreadDivider
 * ----------------------------------------------------------------------------------------------*/

/**
 * `ActivityUnreadDivider` — the `NewLine` before the first item the viewer hasn't seen: "New" in
 * the accent ink in the middle of an accent hairline, carrying the day when it lands on a day's
 * first item ("New · Today", in that day's label's place). `onVisible` fires once, when half of it
 * is on screen — mark the record read there.
 *
 * @example
 * {firstUnread ? <ActivityUnreadDivider date={firstUnread.date} onVisible={markRead} /> : null}
 */
export function ActivityUnreadDivider({
  label = "New",
  date,
  now,
  onVisible,
  className,
}: {
  /** The label. @default "New" */
  label?: string;
  /** The day it carries on a day's first item (`NewLine`'s `date`). @default undefined */
  date?: Date | string | number;
  /** Pin the clock the day is read from (docs, tests). @default undefined */
  now?: number;
  /** Called once, the first time the line is half on screen. @default undefined */
  onVisible?: () => void;
  /** Classes for the line. @default undefined */
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = React.useRef(false);
  const callback = React.useRef(onVisible);
  React.useEffect(() => {
    callback.current = onVisible;
  });
  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Half of it on screen (an observer's first report may be any sliver of it).
        if (
          !entry?.isIntersecting ||
          entry.intersectionRatio < 0.5 ||
          seen.current
        )
          return;
        seen.current = true;
        callback.current?.();
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <NewLine
      ref={ref}
      label={label}
      date={date}
      now={now}
      data-slot="activity-unread-divider"
      className={className}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * ActivityJumpToLatest
 * ----------------------------------------------------------------------------------------------*/

/** Smooth unless the viewer asked for reduced motion (an explicit `behavior` beats the CSS reset). */
const scrollBehavior = (): ScrollBehavior =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

/** The event ids a change node stands for: a run summary's `data-activity-ids` (JSON), else its own id. */
function anchorIds(node: HTMLElement): string[] {
  const { activityIds, activityId } = node.dataset;
  if (activityIds) {
    try {
      const ids: unknown = JSON.parse(activityIds);
      if (Array.isArray(ids)) return ids.map(String);
    } catch {
      // Not ours: fall back to the node's own id.
    }
  }
  return activityId ? [activityId] : [];
}

/** The nearest scrolling ancestor of `node`, or the window. */
function scrollParent(node: HTMLElement): HTMLElement | Window {
  let el = node.parentElement;
  while (el) {
    const { overflowY } = getComputedStyle(el);
    if (overflowY === "auto" || overflowY === "scroll") return el;
    el = el.parentElement;
  }
  return window;
}

/** Current arrival and direction within the viewport and all ancestor clips. */
function boundaryGeometry(boundary: HTMLElement) {
  const rect = boundary.getBoundingClientRect();
  let top = 0;
  let bottom = window.innerHeight;
  let left = 0;
  let right = window.innerWidth;
  for (let el = boundary.parentElement; el; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (overflowX === "visible" && overflowY === "visible") continue;
    const clip = el.getBoundingClientRect();
    // DOM client dimensions are unscaled CSS units; the rectangles are rendered
    // coordinates. Convert the client box before intersecting scaled ancestors.
    const scaleX = el.offsetWidth ? clip.width / el.offsetWidth : 1;
    const scaleY = el.offsetHeight ? clip.height / el.offsetHeight : 1;
    const clipTop = clip.top + el.clientTop * scaleY;
    const clipLeft = clip.left + el.clientLeft * scaleX;
    if (overflowY !== "visible") {
      top = Math.max(top, clipTop);
      bottom = Math.min(bottom, clipTop + el.clientHeight * scaleY);
    }
    if (overflowX !== "visible") {
      left = Math.max(left, clipLeft);
      right = Math.min(right, clipLeft + el.clientWidth * scaleX);
    }
  }
  return {
    visible:
      Math.min(rect.bottom, bottom) > Math.max(rect.top, top) &&
      Math.min(rect.right, right) > Math.max(rect.left, left),
    above: rect.bottom <= top,
  };
}

/** How long a floating control stays after the reader's last scroll before it fades. */
const SCROLL_IDLE_MS = 1500;

/**
 * True while the reader scrolls anything that holds `node` (or the page), and for
 * `SCROLL_IDLE_MS` after the last scroll, so a floating control fades once the reader settles.
 */
function useScrollActivity(node: HTMLElement | null) {
  const [active, setActive] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const ping = React.useCallback(() => {
    setActive(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(false), SCROLL_IDLE_MS);
  }, []);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (!node) return;
    const onScroll = (event: Event) => {
      const source = event.target;
      if (
        source !== document &&
        !(source instanceof Node && source.contains(node))
      )
        return;
      ping();
    };
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => document.removeEventListener("scroll", onScroll, true);
  }, [node, ping]);
  return [active, ping] as const;
}

/** Props for a floating, data-agnostic latest-content control. */
export interface ActivityJumpToLatestProps {
  /** The latest content's focusable boundary, supplied by the host. */
  target: HTMLElement | null;
  /** Keep the action available for a new batch already on screen; turning it on surfaces the control until the reader settles. @default false */
  forceVisible?: boolean;
  /** The selected feed direction; when omitted, points toward the observed boundary. @default undefined */
  direction?: "up" | "down";
  /** The button's label. @default "Jump to latest" */
  label?: string;
  /** Enable the control. @default true */
  enabled?: boolean;
  /** Called at activation; capture the batch here. @default undefined */
  onJump?: (target: HTMLElement) => void;
  /** Called once after that same boundary is reached. @default undefined */
  onReached?: (target: HTMLElement) => void;
  /** Called when user interaction or a changed boundary cancels a jump. @default undefined */
  onCancel?: (target: HTMLElement) => void;
  /** Classes for the floating row. @default undefined */
  className?: string;
}

/**
 * Floats while the supplied latest boundary is off screen (or a new batch awaits catch-up) and the
 * reader is scrolling or a new batch just arrived, and fades once they settle; hovering or focusing
 * it holds it in place.
 * Positioning lives on the wrapper: the Button's pressed translation never displaces the pill.
 * @example <ActivityJumpToLatest target={latestBoundary} onReached={acknowledgeCapturedBatch} />
 */
export function ActivityJumpToLatest({
  target,
  forceVisible = false,
  direction,
  label = "Jump to latest",
  enabled = true,
  onJump,
  onReached,
  onCancel,
  className,
}: ActivityJumpToLatestProps) {
  const [visibility, setVisibility] = React.useState<{
    target: HTMLElement;
    offScreen: boolean;
    above: boolean;
  } | null>(null);
  const pending = React.useRef<HTMLElement | null>(null);
  const callbacks = React.useRef({ onReached, onCancel });
  React.useLayoutEffect(() => {
    callbacks.current = { onReached, onCancel };
  }, [onReached, onCancel]);
  const cancel = React.useCallback(() => {
    const boundary = pending.current;
    pending.current = null;
    if (boundary) callbacks.current.onCancel?.(boundary);
  }, []);
  const complete = React.useCallback((boundary: HTMLElement) => {
    if (pending.current !== boundary || !boundary.isConnected) return;
    if (!boundaryGeometry(boundary).visible) return;
    pending.current = null;
    boundary.focus({ preventScroll: true });
    callbacks.current.onReached?.(boundary);
  }, []);
  React.useLayoutEffect(() => {
    if (!target || !enabled) return;
    // A viewport-root observer includes every ancestor's clipping, unlike a
    // nearest-scroll-root observer, which can report a still-hidden boundary.
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              if (!entry) return;
              const geometry = boundaryGeometry(target);
              setVisibility({
                target,
                offScreen: !entry.isIntersecting || !geometry.visible,
                above: geometry.above,
              });
              if (entry.isIntersecting) complete(target);
            },
            { root: null, threshold: 0.01 },
          );
    observer?.observe(target);
    // Any subsequent gesture cancels completion, so later unrelated scrolling
    // cannot acknowledge the batch or steal keyboard focus.
    const events = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
    for (const event of events)
      document.addEventListener(event, cancel, {
        capture: true,
        passive: true,
      });
    return () => {
      cancel();
      observer?.disconnect();
      for (const event of events)
        document.removeEventListener(event, cancel, true);
    };
  }, [target, enabled, cancel, complete]);
  const [scrolling, ping] = useScrollActivity(enabled ? target : null);
  const [engaged, setEngaged] = React.useState(false);
  // A new batch (forceVisible turning on) surfaces the control like a scroll does, then it settles.
  React.useEffect(() => {
    if (forceVisible) ping();
  }, [forceVisible, ping]);
  const knownVisibility = visibility?.target === target ? visibility : null;
  const above = knownVisibility?.above ?? false;
  const shown =
    enabled &&
    target !== null &&
    (knownVisibility?.offScreen || forceVisible) &&
    (scrolling || engaged);
  return (
    <div
      data-slot="activity-jump-floating"
      data-shown={shown ? "" : undefined}
      className={cn(
        "pointer-events-none sticky bottom-4 z-10 flex h-0 items-start justify-center",
        className,
      )}
    >
      <span
        onPointerEnter={() => setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onFocus={() => setEngaged(true)}
        onBlur={() => setEngaged(false)}
        className={cn(
          "inline-flex transition-[opacity,translate] duration-quick ease-enter",
          shown
            ? "pointer-events-auto -translate-y-full opacity-100"
            : "-translate-y-1/2 opacity-0",
        )}
      >
        <Button
          variant="outline"
          size="sm"
          shape="pill"
          tabIndex={shown ? 0 : -1}
          aria-hidden={!shown}
          className="shadow-md"
          onClick={() => {
            if (!target || !shown) return;
            setEngaged(false);
            cancel();
            pending.current = target;
            onJump?.(target);
            // Defer until host callbacks have committed any replacement target.
            // Never use a previous observer report to decide that arrival occurred.
            requestAnimationFrame(() => {
              if (pending.current !== target || !target.isConnected) return;
              complete(target);
              if (pending.current === target) {
                target.scrollIntoView({
                  behavior: scrollBehavior(),
                  block: "nearest",
                });
              }
            });
          }}
        >
          {(direction ? direction === "up" : above) ? (
            <ArrowUp aria-hidden />
          ) : (
            <ArrowDown aria-hidden />
          )}
          {label}
        </Button>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * useActivityFeedKeyboard
 * ----------------------------------------------------------------------------------------------*/

const ITEM = '[data-slot="activity-feed-item"]';
/** Mounted feeds listening for J/K, in mount order. */
const FEEDS: string[] = [];

/** Whether a key press belongs to a text field (never a feed shortcut). */
function typing(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.isContentEditable ||
      el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      !!el.closest(
        "[contenteditable=true],[role=dialog],[role=menu],[role=listbox],[role=combobox],[role=option]",
      ))
  );
}

/**
 * `useActivityFeedKeyboard` — J / K move to the next / previous feed item (tinted, scrolled into
 * view), X calls `onToggle` with the item (unfold a thread's replies), Esc clears. Keys typed in
 * a field, a menu or a dialog are ignored. Attach the returned ref to the feed.
 *
 * @example
 * const feedRef = useActivityFeedKeyboard({ onToggle: (item) => item.querySelector("[data-slot=comment-thread-more] button")?.click() });
 * <ActivityFeed ref={feedRef}>…</ActivityFeed>
 */
export function useActivityFeedKeyboard({
  onToggle,
  enabled = true,
}: {
  /** X on an item. @default undefined */
  onToggle?: (item: HTMLElement) => void;
  /** Listen at all. @default true */
  enabled?: boolean;
} = {}) {
  const root = React.useRef<HTMLElement>(null);
  const toggle = React.useRef(onToggle);
  const id = React.useId();
  React.useEffect(() => {
    toggle.current = onToggle;
  });
  React.useEffect(() => {
    if (!enabled) return;
    let current: HTMLElement | null = null;
    FEEDS.push(id);
    const focus = (next: HTMLElement | null) => {
      current?.removeAttribute("data-focused");
      current = next;
      if (!next) return;
      next.setAttribute("data-focused", "");
      next.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        typing(event.target)
      )
        return;
      // One feed answers: the one focus is in, else the one mounted last.
      const inside = document.activeElement?.closest(
        "[data-activity-feed-keys]",
      );
      const mine = inside
        ? inside.getAttribute("data-activity-feed-keys") === id
        : FEEDS[FEEDS.length - 1] === id;
      if (!mine) return;
      const items = Array.from(
        root.current?.querySelectorAll<HTMLElement>(ITEM) ?? [],
      );
      // The selected item left the list (a filter, a delete): nothing is selected.
      if (current && !items.includes(current)) focus(null);
      if (!items.length) return;
      const at = current ? items.indexOf(current) : -1;
      const key = event.key.toLowerCase();
      if (key === "j" || key === "k") {
        event.preventDefault();
        const next =
          key === "j"
            ? Math.min(at + 1, items.length - 1)
            : Math.max(at === -1 ? items.length - 1 : at - 1, 0);
        focus(items[next] ?? null);
      } else if (key === "x" && current) {
        event.preventDefault();
        toggle.current?.(current);
      } else if (event.key === "Escape" && current) {
        focus(null);
      }
    };
    root.current?.setAttribute("data-activity-feed-keys", id);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      FEEDS.splice(FEEDS.indexOf(id), 1);
      focus(null);
    };
  }, [enabled, id]);
  return root;
}

/* ------------------------------------------------------------------------------------------------
 * ActivityFeedSkeleton
 * ----------------------------------------------------------------------------------------------*/

/**
 * `ActivityFeedSkeleton` — the feed while it loads, in its rows' shapes: per row the face, the name
 * and the clock on one 24px line, and two lines of words under it at the face's edge, 12px and
 * 10px down; rows 24px apart. Hidden from assistive technology.
 *
 * @example <ActivityFeedSkeleton />
 */
export function ActivityFeedSkeleton({
  rows = 3,
}: {
  /** How many rows. @default 3 */
  rows?: number;
}) {
  const names = ["w-24", "w-30", "w-21"];
  const first = ["w-7/8", "w-4/5", "w-11/12"];
  const second = ["w-3/5", "w-2/5", "w-2/3"];
  return (
    <div
      aria-hidden
      data-slot="activity-feed-skeleton"
      className="flex flex-col gap-6"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex flex-col">
          <div className="flex h-6 items-center gap-2">
            <Skeleton className="size-6 shrink-0 rounded-full" />
            <Skeleton className={cn("h-2.5", names[i % 3])} />
            <Skeleton className="h-2 w-11 opacity-70" />
          </div>
          <Skeleton className={cn("mt-3 h-2.5", first[i % 3])} />
          <Skeleton className={cn("mt-2.5 h-2.5", second[i % 3])} />
        </div>
      ))}
    </div>
  );
}
