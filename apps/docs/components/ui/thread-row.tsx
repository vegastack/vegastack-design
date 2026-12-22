// @vegastack thread-row@0.186.0 sha256-K4inyzqxgc+0HKmTPITazET21sNOrjboaaqQogR32PA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  CircleCheck,
  ExternalLink,
  LogOut,
  MailOpen,
  MessagesSquare,
  MoreHorizontal,
  Pencil,
  Repeat,
  RotateCcw,
  Share2,
  Square,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { AgentActivity } from "@/components/ui/agent-activity";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { AppLink } from "@/components/ui/link-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MembersStack } from "@/components/ui/members-stack";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty } from "@/components/ui/empty";
import { ItemTrailing } from "@/components/ui/item";
import { type Person } from "@/components/ui/person-avatar";
import { NoNameCards, PersonName } from "@/components/ui/person-hover-card";
import {
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ThreadMark,
  ThreadStateLine,
  ThreadStatusWords,
  threadLabels,
  type ThreadAgent,
  type ThreadLabelOverrides,
  type ThreadState,
} from "@/components/ui/thread-block-rows";
import {
  dayDelta,
  formatDate,
  formatDateTime,
  formatTimeOfDay,
  type DateTimeOptions,
} from "@/lib/date-time";

/* ------------------------------------------------------------------------------------------------
 * ThreadRow — one thread in a list: two lines, one status at the far right, a mark for where it
 * came from. Line 1 is the title and the time; line 2 the summary, the mark, what it produced, the
 * people and who shared or started it. An automation's thread is one row whose second line reads
 * "Last run … · Next …". Its actions (favourites, Rename, Share, read or unread, Delete) open from ⋯.
 *
 * A conversation thread passes `state` (the same `ThreadState` as `ThreadLine`): its status glyph
 * leads the title (DS-2.43: the working ring, the amber Needs you ring, the suggested bulb, done,
 * failed), the summary may take two lines, and a third line — the state line — says what the
 * state needs (the working line, the question with its choices, the failure with Retry, who
 * stopped it with Continue, how it was resolved). Stop, Resolve and Reopen are the first items of
 * ⋯. The time and ⋯ share one box (`ItemTrailing swap`, API-66): ⋯ takes the time's place on
 * hover, on focus within the row and while its menu is open, so no column is kept for it; on touch
 * the time stays and a long press on the row opens ⋯ (`ItemTrailing`). A suggested thread (`state.kind
 * "suggested"`) has no link until Start creates it: a small Start pill, and Dismiss in ⋯.
 * ----------------------------------------------------------------------------------------------*/

/** The one status a row shows, at the far right; the first in this order wins: needs-you, working, waiting, unread. */
export type ThreadRowStatus =
  | {
      kind: "working";
      /**
       * The real step, as the server words it ("Reading 3 files"); without it, "Working".
       * @default undefined
       */
      label?: string;
      /** Before the first step: the bolt pulses and the row says "Thinking". @default false */
      thinking?: boolean;
    }
  | { kind: "needs-you" }
  | { kind: "waiting"; until: string }
  | { kind: "unread" };

/** Where a thread came from. A thread the person typed has none. */
export type ThreadRowOrigin =
  | {
      kind: "automation";
      /** The automation's name: the row's first line. */
      name: string;
      /** Its last run (ISO), `null` before the first. */
      lastRunAt: string | null;
      /** Its next run (ISO), `null` when nothing is scheduled. */
      nextRunAt: string | null;
      /** It is paused: "Paused" in place of the next run. @default false */
      paused?: boolean;
      /**
       * The agent that runs it: its face, asleep until the next run (or paused), stands in for
       * the repeat icon. @default undefined
       */
      agent?: { name: string; face?: AgentFaceSpec | null };
    }
  | { kind: "slack" }
  | { kind: "check_in" }
  | {
      kind: "record";
      /** The record's label ("#138 Marriott lobby spec"). */
      label: string;
      /** The record's module icon. */
      icon: React.ReactNode;
    };

/** A row action the caller handles; the row draws them in its own fixed order. */
export interface ThreadRowAction {
  /**
   * Which action, in the menu's order: `open` Open in new tab, `pin` Add to favourites (Remove from
   * favourites on a pinned row), `rename`, `share`, `read` Mark as unread, then `delete`, or `leave`
   * on a thread shared with the viewer. `read` toggles by the row's unread state — "Mark as read"
   * while any of its `status` is `unread` — so `onSelect` flips it. `mark-unread` is the one-way
   * "Mark as unread"; prefer `read`.
   */
  id:
    | "open"
    | "pin"
    | "rename"
    | "share"
    | "read"
    | "mark-unread"
    | "delete"
    | "leave";
  /** Runs the action. */
  onSelect: () => void;
  /** Shown but not available now. @default false */
  disabled?: boolean;
}

const ACTION_ORDER: ThreadRowAction["id"][] = [
  "open",
  "pin",
  "rename",
  "share",
  "read",
  "mark-unread",
  "delete",
  "leave",
];
/** The key each action is bound to by the host (shown, not bound here). */
const ACTION_KEY: Partial<Record<ThreadRowAction["id"], string>> = {
  pin: "P",
  rename: "R",
  read: "U",
  "mark-unread": "U",
  delete: "⌫",
};

/** Props accepted by `ThreadRow`. */
export interface ThreadRowProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title" | "children"
> {
  /** The thread's title; an automation's row shows the automation's name instead. */
  title: string;
  /**
   * The second line: what happened last. Plain text the host prepares for this reader, not Markdown (Text Edit › Restricted mentions, rule (f)).
   * @default undefined
   */
  summary?: string;
  /** When it last changed, already formatted (a `RelativeTime`, "2m"). */
  time: React.ReactNode;
  /**
   * Where the thread opens (an automation's row: its runs). A suggested thread has none until
   * Start creates it; without it the title is not a link.
   * @default undefined
   */
  href?: string;
  /** Its status, or several: the row shows only the first by priority. @default undefined */
  status?: ThreadRowStatus | readonly ThreadRowStatus[];
  /** Where it came from: Slack, a check-in, a record, or an automation. @default undefined */
  origin?: ThreadRowOrigin;
  /** The people in it; the stack shows three, then "+N". @default undefined */
  people?: readonly Person[];
  /** How many people are in it, when the server only counted. @default undefined */
  peopleCount?: number;
  /** "Shared by <name>". @default undefined */
  sharedBy?: Person;
  /** "Started by <name>", in a Maintainer's view of all threads. @default undefined */
  startedBy?: Person;
  /** What it produced: "3 files · 2 records changed". @default undefined */
  produced?: { files?: number; records?: number };
  /** A favourite: the menu reads Remove from favourites. @default false */
  pinned?: boolean;
  /** The open thread. @default false */
  selected?: boolean;
  /**
   * Its status changed since the person last looked (a run finished, or it started waiting on
   * them): the status arrives once on this view — the dot pops in, "Needs you" arrives. Pass it on
   * the first view after the change only. @default false
   */
  fresh?: boolean;
  /** The ⋯ menu's actions; empty draws no menu. @default undefined */
  actions?: readonly ThreadRowAction[];
  /**
   * A conversation thread's state (`ThreadLine`'s): its mark leads the title and its state line is
   * the row's third line. It carries Needs you and Working itself, so a `status` of those kinds is
   * not drawn again at the right (say it once, C22). @default undefined
   */
  state?: ThreadState;
  /**
   * The agent working it.
   * @deprecated The leading mark is the row's `StatusGlyph` now (DS-2.43), not the agent's face;
   * kept, unused, until R2.
   * @default undefined
   */
  agent?: ThreadAgent;
  /** How many lines the summary may take: 2 in the Threads panel and the phone's drawer. @default 1 */
  summaryLines?: 1 | 2;
  /** Stop, while it works: the first item of ⋯. @default undefined */
  onStop?: () => void;
  /** Resolve, on a thread that isn't working, resolved or suggested: the first item of ⋯. @default undefined */
  onResolve?: () => void;
  /** Reopen, on a resolved thread: the first item of ⋯. @default undefined */
  onReopen?: () => void;
  /** Retry, on a failed thread's state line. @default undefined */
  onRetry?: () => void;
  /** Continue, on a stopped thread's state line. @default undefined */
  onContinue?: () => void;
  /** An answer, a stop or a retry is on its way: the state line's buttons hold. @default false */
  pending?: boolean;
  /** The state line's and hover actions' fixed words, over `THREAD_LABELS`. @default THREAD_LABELS */
  labels?: ThreadLabelOverrides;
  /**
   * `default` — the summary line, and the state line when the state needs one. `compact`
   * (DS-2.43, an agent's Threads panel and All threads) — two lines: the title, then the state's
   * status word and its reason ("Needs you · Post the result in #sales-quotes?"; the summary is the
   * reason when the state has no words). No state line, so no choices, approval, Try again or
   * Continue in the row: they live in the thread. Without `state` the row is as `default`.
   * @default "default"
   */
  variant?: "default" | "compact";
}

const STATUS_RANK: ThreadRowStatus["kind"][] = [
  "needs-you",
  "working",
  "waiting",
  "unread",
];

/** The given status, as a list. */
function statusList(
  status: ThreadRowProps["status"],
): readonly ThreadRowStatus[] {
  if (!status) return [];
  return Array.isArray(status)
    ? (status as readonly ThreadRowStatus[])
    : [status as ThreadRowStatus];
}

/** The status a row shows: the first of the given ones by priority. */
function topStatus(
  status: ThreadRowProps["status"],
): ThreadRowStatus | undefined {
  return [...statusList(status)].sort(
    (a, b) => STATUS_RANK.indexOf(a.kind) - STATUS_RANK.indexOf(b.kind),
  )[0];
}

/** "3 files · 2 records changed", with a part left out at zero. */
export function producedLine(produced?: {
  files?: number;
  records?: number;
}): string | null {
  const parts: string[] = [];
  const files = produced?.files ?? 0;
  const records = produced?.records ?? 0;
  if (files > 0) parts.push(files === 1 ? "1 file" : `${files} files`);
  if (records > 0)
    parts.push(
      records === 1 ? "1 record changed" : `${records} records changed`,
    );
  return parts.length ? parts.join(" · ") : null;
}

/**
 * A moment in the caller's zone: "Today, 2:30 PM", "Dec 4, 9:00 AM". Without a `clock` yet (the
 * server and hydration, with no `referenceNow`) it is the date alone: "Today" would be two different
 * days to a server and a browser either side of midnight.
 */
function when(at: string, options: DateTimeOptions, clock: boolean): string {
  return formatDateTime(at, {
    ...options,
    ...(clock ? {} : { now: at, relativeDay: false }),
    separator: "comma",
  });
}

/**
 * An automation's second line: "Last run <time> · Next <time>", "Not run yet · Next <time>",
 * "Last run <time> · Not scheduled" or, paused, "Paused · Last run <time>".
 */
export function automationLine(
  origin: Extract<ThreadRowOrigin, { kind: "automation" }>,
  options: DateTimeOptions = {},
): string {
  return automationParts(origin, options).join(" · ");
}

function automationParts(
  origin: Extract<ThreadRowOrigin, { kind: "automation" }>,
  options: DateTimeOptions,
  clock = true,
): string[] {
  const last = origin.lastRunAt
    ? `Last run ${when(origin.lastRunAt, options, clock)}`
    : "Not run yet";
  // A paused automation says so first: on a narrow row the line drops parts from its end, and
  // the state matters more than when it last ran.
  if (origin.paused) return ["Paused", last];
  const next = origin.nextRunAt
    ? `Next ${when(origin.nextRunAt, options, clock)}`
    : "Not scheduled";
  return [last, next];
}

/** The repeat icon of an automation's row. */
function AutomationIcon() {
  return (
    <Repeat
      aria-hidden="true"
      strokeWidth={1.5}
      className="size-3.5 shrink-0 self-center text-muted-foreground"
    />
  );
}

/** The face, loaded on demand: a list of plain threads never pulls its drawing in. */
const AgentFace = React.lazy(() =>
  import("@/components/ui/agent-face").then((m) => ({ default: m.AgentFace })),
);

function StatusSlot({
  status,
  options,
  fresh,
}: {
  status: ThreadRowStatus;
  options: DateTimeOptions;
  fresh: boolean;
}) {
  const clock = options.now !== undefined;
  switch (status.kind) {
    case "needs-you":
    case "working":
      // R15: the agent's state is the one `AgentActivity` everywhere — the bolt in the presence
      // colour with the real step while it works, a still ✋ and "Needs you" when it waits.
      return (
        <AgentActivity
          arrived={fresh}
          data-slot="thread-row-status"
          data-status={status.kind}
          state={
            status.kind === "needs-you"
              ? "needs-you"
              : status.thinking
                ? "thinking"
                : "working"
          }
          label={status.kind === "working" ? status.label : undefined}
          className="max-w-40 text-xs whitespace-nowrap"
        />
      );
    case "waiting":
      return (
        <span
          data-slot="thread-row-status"
          data-status="waiting"
          className="min-w-0 truncate text-xs text-muted-foreground tabular-nums"
        >
          {/* A phone drops the time from a later day ("Until Dec 18"); the words stay whole. */}
          <span className="max-sm:hidden">Waiting until </span>
          <span className="sm:hidden">Until </span>
          {clock && dayDelta(status.until, options) === 0 ? (
            formatTimeOfDay(status.until, options)
          ) : (
            <>
              <span className="max-sm:hidden">
                {when(status.until, options, clock)}
              </span>
              <span className="sm:hidden">
                {formatDate(
                  status.until,
                  clock ? options : { ...options, now: status.until },
                )}
              </span>
            </>
          )}
        </span>
      );
    case "unread":
      return (
        <span
          data-slot="thread-row-status"
          data-status="unread"
          role="img"
          aria-label="Unread"
          className="flex size-4 items-center justify-center"
        >
          {/* A run that finished while the person was away: the dot arrives once on first view. */}
          <span
            className={cn(
              "size-2 rounded-full bg-unread",
              fresh && "motion-pop-in",
            )}
          />
        </span>
      );
  }
}

function OriginBadge({
  origin,
}: {
  origin: Exclude<ThreadRowOrigin, { kind: "automation" }>;
}) {
  const content =
    origin.kind === "slack" ? (
      <>
        <ConnectionIcon connectionKey="slack" size="xs" />
        Slack
      </>
    ) : origin.kind === "check_in" ? (
      <>
        <MessagesSquare aria-hidden="true" strokeWidth={1.5} />
        Check-in
      </>
    ) : (
      <>
        <span aria-hidden="true" className="inline-flex [&_svg]:size-3">
          {origin.icon}
        </span>
        <span className="min-w-0 truncate">{origin.label}</span>
      </>
    );
  return (
    <Badge
      variant="outline"
      data-slot="thread-row-origin"
      data-origin={origin.kind}
      className="max-w-48 min-w-0 shrink font-normal text-muted-foreground"
    >
      {content}
    </Badge>
  );
}

/**
 * One thread in a list: the title and the time, then the summary with where it came from, what it
 * produced, the people and who shared or started it; one status at the far right (Needs you,
 * Working, Waiting until …, the unread dot) and nothing when it is read and idle. On hover or focus
 * the ⋯ menu shows the row's actions in their fixed order, each with its key. An automation's
 * thread is one row named for the automation, whose second line reads "Last run … · Next …".
 *
 * @example
 * <ThreadRow title="Marriott lobby lighting quote" summary="Sent the quote to Priya" time="2m"
 *   href="/agents/threads/t1" status={{ kind: "needs-you" }} origin={{ kind: "slack" }}
 *   actions={[{ id: "pin", onSelect: pin }, { id: "delete", onSelect: remove }]} />
 *
 * @example
 * <ThreadRow title="Daily digest" time="9:00 AM" href="/agents/automations/a1/runs"
 *   origin={{ kind: "automation", name: "Daily digest", lastRunAt, nextRunAt }} />
 */
function ThreadRow({
  title,
  summary,
  time,
  href,
  status,
  origin,
  people,
  peopleCount,
  sharedBy,
  startedBy,
  produced,
  pinned = false,
  selected = false,
  fresh = false,
  actions,
  state,
  agent,
  summaryLines = 1,
  onStop,
  onResolve,
  onReopen,
  onRetry,
  onContinue,
  pending = false,
  labels: labelsProp,
  variant = "default",
  className,
  ...props
}: ThreadRowProps) {
  const labels = threadLabels(labelsProp);
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  const options: DateTimeOptions = { timeZone, dateFormat, now };
  // A state carries Needs you and Working itself; the right column keeps only the rest.
  const shown = topStatus(
    state
      ? statusList(status).filter(
          (s) => s.kind !== "needs-you" && s.kind !== "working",
        )
      : status,
  );
  // Unread even when a higher status is the one shown (Needs you over the dot).
  const unread = statusList(status).some((s) => s.kind === "unread");
  const automation = origin?.kind === "automation" ? origin : null;
  const name = automation ? automation.name : title;
  const parts = automation
    ? automationParts(automation, options, now !== undefined)
    : null;
  const second = parts ? parts.join(" · ") : summary;
  const producedWords = automation ? null : producedLine(produced);
  const ordered = actions
    ? ACTION_ORDER.flatMap((id) => actions.filter((a) => a.id === id))
    : [];
  const faces = people?.length ? people : null;
  const suggested = state?.kind === "suggested" ? state : null;
  // The compact row says the state in its second line and draws no state line.
  const compact = variant === "compact" && state ? state : null;
  // Stop, Resolve and Reopen: each only when the host passes its handler, and only in the state it
  // belongs to.
  const stateActions: {
    id: string;
    label: string;
    icon: LucideIcon;
    onSelect: () => void;
  }[] = [];
  if (state?.kind === "working" && onStop)
    stateActions.push({
      id: "stop",
      label: labels.stop,
      icon: Square,
      onSelect: onStop,
    });
  if (
    state &&
    state.kind !== "working" &&
    state.kind !== "resolved" &&
    state.kind !== "suggested" &&
    onResolve
  )
    stateActions.push({
      id: "resolve",
      label: labels.resolve,
      icon: CircleCheck,
      onSelect: onResolve,
    });
  if (state?.kind === "resolved" && onReopen)
    stateActions.push({
      id: "reopen",
      label: labels.reopen,
      icon: RotateCcw,
      onSelect: onReopen,
    });
  const rowItems = (group: "open" | "row" | "end") =>
    ordered
      .filter((action) => actionGroup(action.id) === group)
      .map((action) => {
        const Icon = ACTION_ICON[action.id];
        const key = ACTION_KEY[action.id];
        return (
          <DropdownMenuItem
            key={action.id}
            data-action={action.id}
            variant={group === "end" ? "destructive" : "default"}
            disabled={action.disabled}
            aria-keyshortcuts={action.id === "delete" ? "Backspace" : key}
            onClick={action.onSelect}
          >
            <Icon aria-hidden="true" strokeWidth={1.5} />
            {ACTION_LABEL[action.id]({ pinned, unread })}
            {key ? (
              <DropdownMenuShortcut aria-hidden="true">
                {key}
              </DropdownMenuShortcut>
            ) : null}
          </DropdownMenuItem>
        );
      });
  // Open in new tab ― favourites to unread ― Stop, Resolve ― Dismiss ― Delete or Leave.
  const menuGroups = [
    rowItems("open"),
    rowItems("row"),
    stateActions.map((action) => (
      <DropdownMenuItem
        key={action.id}
        data-action={action.id}
        disabled={pending}
        onClick={action.onSelect}
      >
        <action.icon aria-hidden="true" strokeWidth={1.5} />
        {action.label}
      </DropdownMenuItem>
    )),
    suggested
      ? [
          <DropdownMenuItem
            key="dismiss"
            data-action="dismiss"
            disabled={pending || suggested.starting}
            onClick={suggested.onDismiss}
          >
            {labels.dismiss}
          </DropdownMenuItem>,
        ]
      : [],
    rowItems("end"),
  ].filter((group) => group.length > 0);
  const menu =
    menuGroups.length > 0 ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Actions for ${name}`}
              data-slot="thread-row-menu"
              className="relative z-10"
            />
          }
        >
          <MoreHorizontal aria-hidden="true" strokeWidth={1.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          {menuGroups.map((group, index) => (
            <React.Fragment key={index}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              {group}
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;
  const titleClass =
    "-my-0.5 min-w-0 flex-1 truncate py-0.5 text-sm font-medium text-foreground no-underline outline-none max-sm:line-clamp-2 max-sm:whitespace-normal";
  const titleWords = (
    <>
      {name}
      {state ? (
        <span className="sr-only">, {labels.spoken[state.kind]}</span>
      ) : null}
      {shown?.kind === "unread" ? (
        <span className="sr-only">, unread</span>
      ) : null}
    </>
  );

  return (
    <div
      data-slot="thread-row"
      data-selected={selected ? "" : undefined}
      data-pinned={pinned ? "" : undefined}
      data-status={shown?.kind}
      data-state={state?.kind}
      data-origin={origin?.kind}
      data-variant={variant}
      className={cn(
        // `group/item` lets `ItemTrailing swap` read the row's hover, focus and open menu.
        "group/thread-row group/item relative flex min-w-0 items-start gap-2 rounded-item px-3 py-2 state-layer [content-visibility:auto] [contain-intrinsic-size:auto_3.5rem]",
        "has-[[data-slot=thread-row-link]:focus-visible]:layer-focus data-selected:bg-state-selected",
        className,
      )}
      {...props}
    >
      {state ? (
        // The thread's status glyph leads the title, in the title line's glyph box (C1, C31).
        <span className="flex h-5 shrink-0 items-center text-sm">
          <ThreadMark state={state} agent={agent} variant="glyph" />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-baseline gap-2">
          {automation ? (
            automation.agent ? (
              // The agent asleep until its next run: personality from its face, not a new glyph.
              <React.Suspense fallback={<AutomationIcon />}>
                <AgentFace
                  face={automation.agent.face}
                  name={automation.agent.name}
                  size={14}
                  state={automation.paused ? "paused" : "scheduled"}
                  label=""
                  className="self-center"
                />
              </React.Suspense>
            ) : (
              <AutomationIcon />
            )
          ) : null}
          {href !== undefined ? (
            <AppLink
              href={href}
              data-slot="thread-row-link"
              aria-current={selected ? "page" : undefined}
              className={cn(
                titleClass,
                // The row shows the focus, whole: the link covers it all.
                "after:absolute after:inset-0 after:content-[''] focus-visible:bg-none",
              )}
            >
              {titleWords}
            </AppLink>
          ) : (
            <span data-slot="thread-row-title" className={titleClass}>
              {titleWords}
            </span>
          )}
        </div>
        {/* One text line high, like the status beside it: a taller faces stack hangs over the
            line instead of pushing the summary below the status's baseline. */}
        <div
          className={cn(
            "flex min-w-0 items-center gap-2 text-sm text-muted-foreground",
            summaryLines === 2 && second && !parts ? "min-h-5" : "h-5",
          )}
        >
          {compact ? (
            <ThreadStatusWords
              state={compact}
              summary={summary}
              labels={labels}
              className="flex-1"
            />
          ) : parts ? (
            // An automation's parts drop whole from the end when the row is narrow (a wrapped part
            // falls onto a clipped second line), never cut mid-time; only a first part that is
            // alone too long for the row truncates.
            <span
              data-slot="thread-row-summary"
              title={second}
              className="flex h-5 min-w-0 flex-1 flex-wrap overflow-hidden"
            >
              {parts.map((part, index) => (
                <span
                  key={index}
                  className={cn(
                    "whitespace-nowrap",
                    index === 0
                      ? "min-w-0 truncate"
                      : "before:mx-1 before:content-['·']",
                  )}
                >
                  {part}
                </span>
              ))}
            </span>
          ) : second ? (
            <span
              data-slot="thread-row-summary"
              title={second}
              className={cn(
                "min-w-0 flex-1",
                summaryLines === 2 && !automation ? "line-clamp-2" : "truncate",
              )}
            >
              {second}
            </span>
          ) : (
            <span className="flex-1" />
          )}
          {origin && origin.kind !== "automation" ? (
            <OriginBadge origin={origin} />
          ) : null}
          {producedWords ? (
            <span
              data-slot="thread-row-produced"
              className="shrink-0 text-xs whitespace-nowrap tabular-nums max-sm:hidden"
            >
              {producedWords}
            </span>
          ) : null}
          {faces ? (
            // API-50: the one members stack; `relative` lifts it over the row's stretched link. On a
            // phone it gives its room to the summary, like the produced and by lines.
            <MembersStack
              people={faces}
              total={peopleCount}
              label="People"
              className="relative shrink-0 max-sm:hidden"
            />
          ) : null}
          {sharedBy || startedBy ? (
            // Inside the row's link area: the names read as text, never their own card.
            <NoNameCards>
              <span
                data-slot="thread-row-by"
                className="shrink-0 text-xs whitespace-nowrap max-sm:hidden"
              >
                {sharedBy ? (
                  <>
                    Shared by <PersonName person={sharedBy} variant="compact" />
                  </>
                ) : null}
                {sharedBy && startedBy ? " · " : null}
                {startedBy ? (
                  <>
                    Started by{" "}
                    <PersonName person={startedBy} variant="compact" />
                  </>
                ) : null}
              </span>
            </NoNameCards>
          ) : null}
        </div>
        {state && !compact ? (
          // The third line, only when the state needs one; `relative` lifts its buttons over the
          // row's stretched link.
          <ThreadStateLine
            state={state}
            onRetry={onRetry}
            onContinue={onContinue}
            pending={pending}
            labels={labels}
            className="relative mt-1"
          />
        ) : null}
      </div>
      {/* One meta column at the row's end: the time over the status, both on the right edge, so
          every row's meta lines up. The time and ⋯ share one box (API-66): no column is kept for
          ⋯. Each line is the height of the text line beside it. */}
      <div className="flex max-w-[45%] min-w-0 shrink-0 flex-col items-end gap-0.5">
        <ItemTrailing
          swap
          action={menu}
          data-slot="thread-row-trailing"
          className="h-5 min-w-6 place-items-[center_end]"
        >
          <span data-slot="thread-row-time" className="flex h-5 items-center">
            {time}
          </span>
        </ItemTrailing>
        {shown ? (
          <div className="flex h-5 max-w-full min-w-0 items-center">
            <StatusSlot status={shown} options={options} fresh={fresh} />
          </div>
        ) : null}
      </div>
      {suggested ? (
        // A small Start pill (DS-2.43): creates the thread from its brief and opens it.
        <Button
          variant="secondary"
          size="sm"
          shape="pill"
          data-slot="thread-row-start"
          loading={suggested.starting}
          disabled={pending || suggested.starting}
          onClick={suggested.onStart}
          className="relative z-10 self-center"
        >
          {labels.start}
        </Button>
      ) : null}
    </div>
  );
}

const ACTION_LABEL: Record<
  ThreadRowAction["id"],
  (row: { pinned: boolean; unread: boolean }) => string
> = {
  open: () => "Open in new tab",
  pin: ({ pinned }) =>
    pinned ? "Remove from favourites" : "Add to favourites",
  rename: () => "Rename",
  share: () => "Share",
  read: ({ unread }) => (unread ? "Mark as read" : "Mark as unread"),
  "mark-unread": () => "Mark as unread",
  delete: () => "Delete",
  leave: () => "Leave",
};

const ACTION_ICON: Record<ThreadRowAction["id"], LucideIcon> = {
  open: ExternalLink,
  pin: Star,
  rename: Pencil,
  share: Share2,
  read: MailOpen,
  "mark-unread": MailOpen,
  delete: Trash2,
  leave: LogOut,
};

/** `open` alone, the row's own actions, then how it ends: the menu's groups around Stop and Resolve. */
function actionGroup(id: ThreadRowAction["id"]): "open" | "row" | "end" {
  return id === "open"
    ? "open"
    : id === "delete" || id === "leave"
      ? "end"
      : "row";
}

/**
 * A row's placeholder while the list loads: two lines at the row's height.
 *
 * @example
 * <ThreadRowSkeleton />
 */
function ThreadRowSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="thread-row-skeleton"
      aria-hidden="true"
      // The row's own boxes (L36): py-2 and two 20px lines 2px apart, each bar centred in its line,
      // so the row that replaces it is the same height and nothing below it moves.
      className={cn("flex flex-col gap-0.5 px-3 py-2", className)}
      {...props}
    >
      <div className="flex h-5 items-center gap-2">
        <Skeleton className="h-3.5 flex-1" />
        <Skeleton className="h-3 w-8" />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    </div>
  );
}

/** Props accepted by `ThreadListEmpty`. */
export interface ThreadListEmptyProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The one line under the title. @default undefined */
  description?: React.ReactNode;
}

/**
 * The thread list with nothing in it: the inbox sketch and "No threads yet" (`Empty tier="page"`,
 * the design's empty thread list). The composer above it is the one action.
 *
 * @deprecated Use `<Empty tier="page" art="sketch-inbox" title="No threads yet" />` directly
 * (DS-2.43); kept until R2.
 *
 * @example
 * <ThreadListEmpty description="Ask Dealer desk for something and it shows up here." />
 */
function ThreadListEmpty({
  description,
  className,
  ...props
}: ThreadListEmptyProps) {
  return (
    <Empty
      {...props}
      data-slot="thread-list-empty"
      tier="page"
      art="sketch-inbox"
      title="No threads yet"
      description={description}
      className={className}
    />
  );
}

export { ThreadRow, ThreadRowSkeleton, ThreadListEmpty };
