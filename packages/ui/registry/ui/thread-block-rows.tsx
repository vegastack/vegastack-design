// @vegastack thread-block@0.249.0 sha256-Rtx/sFM1q30rxOy9kBq2jvakZ8nAquvEABRcPaSjhYk=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  Check,
  ChevronRight,
  CircleStop,
  CircleX,
  CornerDownRight,
  RotateCcw,
  Square,
} from "lucide-react";

import {
  AgentActivity,
  AgentActivityMark,
} from "@/components/ui/agent-activity";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { AppLink } from "@/components/ui/link-provider";
import { metaStatusInk, type MetaState } from "@/components/ui/meta-line";
import {
  StatusGlyph,
  type ChatStatus,
  type StatusGlyphState,
} from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * ThreadBlockRow, ThreadBlockGroup and formatThreadDuration — the lines of work inside a reply. Their own file in
 * the thread-block item, so the chat parts that draw only rows (sources, memory, work log) don't
 * load ThreadBlock's frame, badge and agent name.
 * ----------------------------------------------------------------------------------------------*/

/** How long something took, the chat's way: `<1s`, `41s`, `1m 20s`, `2h 5m`. */
function formatThreadDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 1000) return "<1s";
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    const rest = seconds % 60;
    return rest ? `${minutes}m ${rest}s` : `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

/** Props accepted by `ThreadBlockRow`. */
export interface ThreadBlockRowProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The muted verb before the subject ("Searched", "Opened"). @default undefined */
  verb?: React.ReactNode;
  /** What the row is about, in the body ink; it truncates first. */
  subject: React.ReactNode;
  /** Quiet words right after the subject ("3 results"). @default undefined */
  meta?: React.ReactNode;
  /** A state glyph in the row's gutter. @default undefined */
  status?: ChatStatus;
  /**
   * The connected app's logo a step used (`ConnectionIcon`), drawn before the verb. A step of
   * VegaStack's own tools passes none and reads as words. @default undefined
   */
  icon?: React.ReactNode;
  /** How long it took, right after `meta` (never floated to the far edge). @default undefined */
  durationMs?: number;
  /** Makes the row a button that opens what it names. @default undefined */
  onOpen?: () => void;
  /** Makes the row a link to what it names. @default undefined */
  href?: string;
}

// Rows hang: the text starts on the column (the prose), the hover fill reaches 8px into the gutter.
const ROW =
  "-mx-2 flex min-h-7 min-w-0 items-center gap-2 rounded-item px-2 text-start text-sm";

/**
 * One line of work in a chat: an optional state glyph, a muted verb, the subject in the body ink,
 * then quiet meta and the duration right after it. 28px tall; a row that opens something takes the
 * hover layer.
 *
 * @example
 * <ThreadBlockRow status="done" verb="Searched" subject="Indian lighting makers" meta="8 results" durationMs={4200} />
 *
 * @example
 * <ThreadBlockRow verb="Opened" subject="regentlighting.com" href="https://regentlighting.com" />
 */
function ThreadBlockRow({
  verb,
  icon,
  subject,
  meta,
  status,
  durationMs,
  onOpen,
  href,
  className,
  ...props
}: ThreadBlockRowProps) {
  // A short outcome ("12 results", "8 rows") keeps its whole width and the subject truncates
  // instead: cut mid-word ("12 r…") it says nothing. Longer meta shares the room as below.
  const shortMeta =
    meta == null || (typeof meta === "string" && meta.length <= 16);
  const content = (
    <>
      {status ? <StatusGlyph status={status} /> : null}
      {icon != null ? (
        <span
          aria-hidden="true"
          data-slot="chat-row-icon"
          className="inline-flex shrink-0 items-center"
        >
          {icon}
        </span>
      ) : null}
      {verb != null ? (
        <span
          data-slot="chat-row-verb"
          className="shrink-0 text-muted-foreground"
        >
          {verb}
        </span>
      ) : null}
      {/* Whitespace between the parts, so an accessible name reads "Opened Quote sheet"; flex
          drops it from the layout. */}{" "}
      <span
        data-slot="chat-row-subject"
        className="min-w-0 truncate text-foreground"
      >
        {subject}
      </span>{" "}
      {meta != null || durationMs != null ? (
        <span
          data-slot="chat-row-meta"
          // The subject comes first: meta takes only the room it leaves (a zero basis that grows),
          // never under 4rem, and truncates its words before the duration. (`min()` can't take
          // `max-content`, so a floor on the subject itself would pad a short one.)
          className={cn(
            "flex items-center gap-2 text-xs text-muted-foreground tabular-nums",
            shortMeta ? "shrink-0" : "min-w-16 flex-[1_1_0%]",
          )}
        >
          {meta != null ? <span className="truncate">{meta}</span> : null}{" "}
          {durationMs != null ? (
            <span data-slot="chat-row-duration" className="shrink-0">
              {formatThreadDuration(durationMs)}
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  );
  if (href) {
    return (
      <div
        data-slot="chat-row"
        data-status={status}
        className={cn("min-w-0", className)}
        {...props}
      >
        <a
          href={href}
          className={cn(ROW, "state-layer no-underline")}
          data-slot="chat-row-link"
        >
          {content}
        </a>
      </div>
    );
  }
  if (onOpen) {
    return (
      <div
        data-slot="chat-row"
        data-status={status}
        className={cn("min-w-0", className)}
        {...props}
      >
        <Button
          variant="ghost"
          onClick={onOpen}
          className={cn(
            ROW,
            "h-auto w-[calc(100%+1rem)] justify-start border-0 font-normal whitespace-normal",
          )}
          data-slot="chat-row-button"
        >
          {content}
        </Button>
      </div>
    );
  }
  return (
    <div
      data-slot="chat-row"
      data-status={status}
      className={cn(ROW, className)}
      {...props}
    >
      {content}
    </div>
  );
}

/** Props accepted by `ThreadBlockGroup`. */
export interface ThreadBlockGroupProps {
  /** The fold's one-line summary ("Worked for 41s · searched 3 times, opened 4 sites"). */
  summary: React.ReactNode;
  /** While the work is live, the summary leads with the working bolt (`AgentActivityMark`). @default false */
  live?: boolean;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Called when the fold opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** A 1px hairline down the gutter beside the rows. @default true */
  guide?: boolean;
  /** Extra classes on the group's root. @default undefined */
  className?: string;
  /** The rows inside the fold. */
  children: React.ReactNode;
}

/**
 * A fold of work: one quiet summary line and a chevron that turns, then the rows behind a hairline
 * guide. It opens and closes on the chat motion (MOT-14, through `Collapsible`). While `live`, the
 * summary carries the turn's one moving thing, the bolt.
 *
 * @example
 * <ThreadBlockGroup summary="Worked for 41s · searched 3 times, opened 4 sites">
 *   <ThreadBlockRow verb="Searched" subject="Indian lighting makers" />
 * </ThreadBlockGroup>
 */
function ThreadBlockGroup({
  summary,
  live = false,
  open,
  defaultOpen = false,
  onOpenChange,
  guide = true,
  className,
  children,
}: ThreadBlockGroupProps) {
  return (
    <Collapsible
      data-slot="chat-group"
      data-live={live ? "" : undefined}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
      className={cn(
        // The open panel clips, so it reaches into both gutters to keep the rows' hanging fills.
        "flex min-w-0 flex-col [&>[data-slot=chat-group-content]]:-mx-2 [&>[data-slot=chat-group-content]]:w-[calc(100%+1rem)]",
        className,
      )}
    >
      <CollapsibleTrigger
        data-slot="chat-group-trigger"
        data-disclosure=""
        className="group/chat-group state-layer -mx-2 flex min-h-7 w-fit max-w-[calc(100%+1rem)] min-w-0 items-center gap-2 rounded-item px-2 text-start text-sm text-muted-foreground"
      >
        {live ? <AgentActivityMark state="working" /> : null}
        <span
          data-slot="chat-group-summary"
          // MOT-19: the group's summary carries the live sweep while its work runs.
          className={cn("min-w-0 truncate", live && "shimmer-live")}
        >
          {summary}
        </span>
        <ChevronRight
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-3.5 shrink-0 transition-transform duration-state ease-enter group-data-panel-open/chat-group:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/chat-group:rotate-90"
        />
      </CollapsibleTrigger>
      <CollapsibleContent
        data-slot="chat-group-content"
        className={cn(
          "flex flex-col gap-1 px-2 pt-1",
          guide && "ms-3 border-s border-thread-hairline ps-4",
        )}
      >
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ThreadLine, ThreadStateLine and ThreadMark — a conversation thread, as ThreadBlockRow's thread variant.
 *
 * A thread the agent started from a conversation reports back on one line under the reply: the
 * mark in the row's glyph column, the title and its time, then ONE line — the state line while it
 * works, waits, failed or was stopped, else the summary. `ThreadRow` (a listing) reads the same
 * `ThreadState` and draws the same `ThreadMark` and `ThreadStateLine`, so every surface says a
 * thread's state one way (the main-chat plan's one state function, `threadGroup`).
 *
 *   working     the agent's plain face and the dotted bolt; the working line in
 *               Geist Pixel with the live sweep (`shimmer-live`, MOT-19). Its words are the
 *               server's: the tool's action, the checklist item, or the turn's one thinking verb.
 *   waiting-on  someone else decides (a lent connection's owner): the face, still; "Waiting on …"
 *   needs-you   a still ✋ in ink and "Needs you" in weight — never amber (COL-25 amended); the
 *               question with up to four fixed choices, or an approval with Show details
 *   failed      a muted ✗-circle; the reason, with Retry
 *   stopped     a muted stop square; who stopped it, with Continue
 *   ready/idle  `StatusGlyph`'s muted disc; the summary is the line (ready keeps the title in weight)
 *   resolved    a muted check; "Done", or the server's words, with Reopen
 *   suggested   a bulb; the agent proposes it from a brief and nothing exists yet, so there is no
 *               link: Start creates the thread and opens it, Dismiss drops the suggestion
 *
 * `ThreadLine variant="compact"` (DS-2.43) is the card a reply links to: the row's status glyph,
 * the title, the status word and its reason ("Needs you · Post the result in #sales-quotes?"),
 * the time and an Open chevron — the whole line is the link, with no buttons in it.
 *
 * One moving mark per row: only the bolt moves. Any button pair puts the secondary first
 * and the primary action last (D11).
 * ----------------------------------------------------------------------------------------------*/

/** One of a question's fixed choices, answered from the line. */
export interface ThreadChoice {
  /** A stable id. */
  id: string;
  /** The choice in the question's own words ("Brightline"). */
  label: string;
  /** Answers the question with this choice. */
  onSelect: () => void;
}

/** A plain approval the line can answer: Deny, then Approve, with its details in place. */
export interface ThreadApproval {
  /**
   * What will happen and to whom: shown in place under the ask when Show details opens. Host
   * content: text an agent wrote goes in through `MarkdownView` or `useShownText`, never raw
   * (Text Edit › Restricted mentions, rule (f)).
   */
  details: React.ReactNode;
  /** Approves. */
  onApprove: () => void;
  /** Denies. */
  onDeny: () => void;
  /** @default "Approve" */
  approveLabel?: string;
  /** @default "Deny" */
  denyLabel?: string;
  /** The details start open. @default false */
  defaultOpen?: boolean;
}

/**
 * Where a thread stands, as one value every surface reads. `words` are the server's, always: the
 * part never invents a step, a verb or a reason. `words`, `meta` and a choice's `label` are plain
 * text the host prepares for this reader, not Markdown: a question an agent wrote has its mentions
 * resolved first (Text Edit › Restricted mentions, rule (f)).
 */
export type ThreadState =
  | {
      kind: "working";
      /**
       * The working line: "Starting" for the first minute, then the tool's action ("Reading 3
       * supplier PDFs"), the checklist item, or the turn's one thinking verb ("Weighing it up").
       * @default "Thinking" while `thinking`, else "Working"
       */
      words?: string;
      /** The model thinks with no tool running. @default false */
      thinking?: boolean;
      /** Quiet facts after the words, in sans: "step 1 of 4", "12s". @default undefined */
      meta?: React.ReactNode;
    }
  | {
      kind: "waiting-on";
      /** Who decides, and nothing more: "Waiting on Arjun Mehta". */
      words: string;
    }
  | {
      kind: "needs-you";
      /** The question it asks, or the approval's ask ("Approve sending 4 emails"). */
      words: string;
      /** A question's fixed choices, at most four; more, or free text, open the thread. @default undefined */
      choices?: readonly ThreadChoice[];
      /** A plain approval. @default undefined */
      approval?: ThreadApproval;
    }
  | {
      kind: "failed";
      /** "Failed · <reason>", "Didn't start", "Stopped by an update". */
      words: string;
    }
  | {
      kind: "stopped";
      /** "Stopped by Priya Raman · 2:14 PM". */
      words: string;
    }
  | { kind: "ready" }
  | { kind: "idle" }
  | {
      kind: "resolved";
      /** The server's words, when it has more to say than "Done". @default "Done" */
      words?: string;
    }
  | {
      /**
       * The agent suggests this thread (from a brief or finished work): no thread exists yet, so
       * there is no `href` until Start creates it; Start opens it.
       */
      kind: "suggested";
      /** Creates the thread from its brief and opens it. */
      onStart: () => void;
      /** Drops the suggestion. */
      onDismiss: () => void;
      /** Start is on its way: the pill holds and shows its pending state. @default false */
      starting?: boolean;
    };

/** The agent working a thread: its face for the working mark. */
export interface ThreadAgent {
  name: string;
  face?: AgentFaceSpec | null;
}

/** At most this many choices answer from a line; the rest of the question lives in the thread. */
const MAX_CHOICES = 4;

/** The words a state's line shows, or null when its line is the summary. */
/** Every fixed word a thread's line, row and marks say; pass any of them to translate or reword. */
export interface ThreadLabels {
  /** Beside a waiting thread's time. @default "Needs you" */
  needsYou: string;
  /** Opens the thread from a waiting line. @default "Open thread" */
  openThread: string;
  /** Opens an approval's details. @default "Show details" */
  showDetails: string;
  /** Closes them. @default "Hide details" */
  hideDetails: string;
  /** An approval's primary action (an approval's own `approveLabel` wins). @default "Approve" */
  approve: string;
  /** An approval's secondary action (its own `denyLabel` wins). @default "Deny" */
  deny: string;
  /** @default "Stop" */
  stop: string;
  /** @default "Try again" */
  retry: string;
  /** @default "Continue" */
  continue: string;
  /** @default "Reopen" */
  reopen: string;
  /** A row's hover action. @default "Resolve" */
  resolve: string;
  /** A working line with no words from the server. @default "Working" */
  working: string;
  /** A thinking line with no words from the server. @default "Thinking" */
  thinking: string;
  /** A resolved line with no words from the server. @default "Done" */
  resolved: string;
  /** A suggested thread's action. @default "Start" */
  start: string;
  /** Drops a suggested thread. @default "Dismiss" */
  dismiss: string;
  /** Each state for a screen reader, after a row's title (its mark is decorative). */
  spoken: Record<ThreadState["kind"], string>;
  /**
   * Each state's status word, before its reason in a compact line ("Needs you · …", "Didn't
   * finish · …"; P57's words).
   */
  status: Record<ThreadState["kind"], string>;
}

/** The English defaults of `ThreadLabels`. */
export const THREAD_LABELS: ThreadLabels = {
  needsYou: "Needs you",
  openThread: "Open thread",
  showDetails: "Show details",
  hideDetails: "Hide details",
  approve: "Approve",
  deny: "Deny",
  stop: "Stop",
  retry: "Try again",
  continue: "Continue",
  reopen: "Reopen",
  resolve: "Resolve",
  working: "Working",
  thinking: "Thinking",
  resolved: "Done",
  start: "Start",
  dismiss: "Dismiss",
  spoken: {
    working: "working",
    "waiting-on": "waiting on someone",
    "needs-you": "needs you",
    failed: "failed",
    stopped: "stopped",
    ready: "ready for review",
    idle: "done",
    resolved: "done",
    suggested: "suggested",
  },
  status: {
    working: "Working",
    "waiting-on": "Waiting",
    "needs-you": "Needs you",
    failed: "Failed",
    stopped: "Stopped",
    ready: "Done",
    idle: "Done",
    resolved: "Done",
    suggested: "Suggested",
  },
};

/** The labels a host passes: any fixed word, and any state's spoken or status word on its own. */
export type ThreadLabelOverrides = Partial<
  Omit<ThreadLabels, "spoken" | "status">
> & {
  spoken?: Partial<ThreadLabels["spoken"]>;
  status?: Partial<ThreadLabels["status"]>;
};

/** The labels a host passed, over the defaults (`spoken` merged per state). */
export function threadLabels(labels?: ThreadLabelOverrides): ThreadLabels {
  if (!labels) return THREAD_LABELS;
  return {
    ...THREAD_LABELS,
    ...labels,
    spoken: { ...THREAD_LABELS.spoken, ...labels.spoken },
    status: { ...THREAD_LABELS.status, ...labels.status },
  };
}

function threadStateWords(
  state: ThreadState,
  labels: Pick<
    ThreadLabels,
    "working" | "thinking" | "resolved"
  > = THREAD_LABELS,
): string | null {
  switch (state.kind) {
    case "working":
      return state.words || (state.thinking ? labels.thinking : labels.working);
    case "resolved":
      return state.words || labels.resolved;
    case "ready":
    case "idle":
    case "suggested":
      return null;
    default:
      return state.words;
  }
}

/** Props accepted by `ThreadMark`. */
export interface ThreadMarkProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The thread's state. */
  state: ThreadState;
  /** The agent, for the working and waiting-on face. @default undefined */
  agent?: ThreadAgent;
  /** The colour beneath, for the cut-out behind the face's cue. @default "var(--background)" */
  surface?: string;
  /**
   * `mark` — the conversation's mark (the agent's face while it works, ✋ for Needs you).
   * `glyph` — a list row's leading `StatusGlyph` (DS-2.43): the working bolt, the amber Needs you
   * ring, the suggested bulb, done, queued for waiting on someone, failed. @default "mark"
   */
  variant?: "mark" | "glyph";
}

/** A state's row glyph (`StatusGlyph state`); `stopped` keeps its own muted square. */
const GLYPH_STATE: Partial<Record<ThreadState["kind"], StatusGlyphState>> = {
  working: "working",
  "waiting-on": "queued",
  "needs-you": "needs",
  failed: "failed",
  ready: "done",
  idle: "done",
  resolved: "done",
  suggested: "suggested",
};

/**
 * The thread's one mark, in a 16px glyph box (`glyph-box`, C31): the agent's face while it
 * works or someone else decides, the bolt with no agent; ✋ for Needs you; a muted
 * ✗-circle failed; a muted stop square stopped; ✓ done; a muted ✓ resolved. Decorative: the row
 * says the state in words.
 *
 * @example
 * <ThreadMark state={{ kind: "needs-you", words: "Novo or Brightline?" }} />
 */
function ThreadMark({
  state,
  agent,
  surface = "var(--background)",
  variant = "mark",
  className,
  ...props
}: ThreadMarkProps) {
  const kind = state.kind;
  const glyph = variant === "glyph" ? GLYPH_STATE[kind] : undefined;
  let mark: React.ReactNode;
  if (glyph) {
    mark = (
      <StatusGlyph
        state={kind === "working" && state.thinking ? "thinking" : glyph}
        label={null}
      />
    );
  } else if (kind === "suggested") {
    mark = <StatusGlyph state="suggested" label={null} />;
  } else if ((kind === "working" || kind === "waiting-on") && agent) {
    mark = (
      <AgentActivity
        size="face"
        faceSize={14}
        surface={surface}
        agent={agent}
        // Plain while it works: the line's words say it.
        state="idle"
      />
    );
  } else if (kind === "working") {
    mark = (
      <AgentActivityMark state={state.thinking ? "thinking" : "working"} />
    );
  } else if (kind === "needs-you") {
    mark = <StatusGlyph status="needs-you" label={null} />;
  } else if (kind === "failed") {
    mark = (
      <CircleX
        aria-hidden="true"
        strokeWidth={1.5}
        className="text-muted-foreground"
      />
    );
  } else if (kind === "stopped") {
    mark = (
      <CircleStop
        aria-hidden="true"
        strokeWidth={1.5}
        className="text-muted-foreground"
      />
    );
  } else if (kind === "resolved") {
    mark = (
      <Check
        aria-hidden="true"
        strokeWidth={1.5}
        className="text-muted-foreground"
      />
    );
  } else if (kind === "waiting-on") {
    mark = <StatusGlyph status="pending" label={null} />;
  } else {
    mark = <StatusGlyph status="done" label={null} />;
  }
  return (
    <span
      aria-hidden="true"
      data-slot="thread-mark"
      data-state={kind}
      data-variant={variant}
      className={cn("glyph-box", className)}
      {...props}
    >
      {mark}
    </span>
  );
}

/** Props accepted by `ThreadStateLine`. */
export interface ThreadStateLineProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The thread's state; `ready` and `idle` draw nothing (their line is the summary). */
  state: ThreadState;
  /** Retry, on a failed thread. @default undefined */
  onRetry?: () => void;
  /** Continue, on a stopped thread: a new turn in the same thread. @default undefined */
  onContinue?: () => void;
  /**
   * Opens the thread, for what a line can't answer ("Always allow", free text, a sign-in): an
   * "Open thread" at the end of a waiting line. @default undefined
   */
  onOpenThread?: () => void;
  /** An answer or a retry is on its way: the buttons hold. @default false */
  pending?: boolean;
  /** The line's fixed words, over `THREAD_LABELS`. @default THREAD_LABELS */
  labels?: ThreadLabelOverrides;
}

/**
 * A thread's state line: the working line in Geist Pixel with the live sweep, the question with its
 * fixed choices (at most four), an approval with Show details opening its descriptor in place, the
 * failure with Retry, who stopped it with Continue, or how it was resolved. The words are the
 * server's; the line only lays them out. `ThreadLine` and `ThreadRow` both draw it.
 *
 * @example
 * <ThreadStateLine state={{ kind: "working", words: "Reading 3 supplier PDFs", meta: "step 1 of 4" }} />
 *
 * @example
 * <ThreadStateLine
 *   state={{ kind: "needs-you", words: "Approve sending 4 emails",
 *     approval: { details: <EmailList />, onApprove: approve, onDeny: deny } }}
 * />
 */
function ThreadStateLine({
  state,
  onRetry,
  onContinue,
  onOpenThread,
  pending = false,
  labels: labelsProp,
  className,
  ...props
}: ThreadStateLineProps) {
  const labels = threadLabels(labelsProp);
  const approval = state.kind === "needs-you" ? state.approval : undefined;
  // The details' open state belongs to one approval, keyed by its ask: a new approval on the same
  // line starts from its own `defaultOpen`, never the last one's toggle.
  const approvalKey =
    state.kind === "needs-you" && state.approval ? state.words : null;
  const [details, setDetails] = React.useState({
    key: approvalKey,
    open: !!approval?.defaultOpen,
  });
  if (details.key !== approvalKey)
    setDetails({ key: approvalKey, open: !!approval?.defaultOpen });
  const detailsOpen = details.open;
  const detailsId = React.useId();
  const words = threadStateWords(state, labels);
  if (words == null) return null;

  const root = (children: React.ReactNode) => (
    <div
      data-slot="thread-state-line"
      data-state={state.kind}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {children}
    </div>
  );

  if (state.kind === "working") {
    return root(
      <p
        data-slot="thread-state-words"
        className="flex min-w-0 items-baseline gap-1.5 text-xs text-muted-foreground"
      >
        {/* R15's one exception: the live step is Geist Pixel. MOT-19's sweep is the words' only
            motion; the face in the mark column is the row's one moving mark. */}
        {/* The words keep their room; the quiet facts after them give way first. */}
        <span className="max-w-full shrink-0 truncate font-pixel">
          <span className="shimmer-live">{words}</span>
        </span>
        {state.meta != null ? (
          <>
            {/* Together, so a squeezed line never leaves an orphan "·" (C6); a phone keeps the
                words only. */}
            <span className="flex min-w-0 gap-1.5 overflow-hidden whitespace-nowrap max-sm:hidden">
              <span aria-hidden="true">·</span>
              <span className="truncate tabular-nums">{state.meta}</span>
            </span>
          </>
        ) : null}
      </p>,
    );
  }

  const choices =
    state.kind === "needs-you" ? state.choices?.slice(0, MAX_CHOICES) : null;
  const actions: React.ReactNode[] = [];
  if (approval) {
    actions.push(
      <Button
        key="deny"
        variant="outline"
        size="xs"
        disabled={pending}
        onClick={approval.onDeny}
      >
        {approval.denyLabel ?? labels.deny}
      </Button>,
      <Button
        key="approve"
        size="xs"
        disabled={pending}
        onClick={approval.onApprove}
      >
        {approval.approveLabel ?? labels.approve}
      </Button>,
    );
  }
  if (state.kind === "failed" && onRetry) {
    actions.push(
      <Button
        key="retry"
        variant="outline"
        size="xs"
        disabled={pending}
        onClick={onRetry}
      >
        <RotateCcw
          aria-hidden="true"
          data-icon="inline-start"
          className="rtl:-scale-x-100"
        />
        {labels.retry}
      </Button>,
    );
  }
  if (state.kind === "stopped" && onContinue) {
    actions.push(
      <Button
        key="continue"
        variant="outline"
        size="xs"
        disabled={pending}
        onClick={onContinue}
      >
        {labels.continue}
      </Button>,
    );
  }
  const open =
    state.kind === "needs-you" && onOpenThread ? (
      <Button
        variant="ghost"
        size="xs"
        onClick={onOpenThread}
        className="-me-2 ms-auto"
      >
        {labels.openThread}
      </Button>
    ) : null;

  return root(
    <>
      <p
        data-slot="thread-state-words"
        className={cn(
          "min-w-0 text-sm text-pretty",
          // The two that wait on the person read in ink; the rest stay quiet under the summary.
          state.kind === "needs-you" || state.kind === "failed"
            ? "text-foreground"
            : "text-muted-foreground",
        )}
      >
        {words}
      </p>
      {approval ? (
        // A quiet text toggle on its own line, on the text column, above the pair: the pair ends
        // with the action (Deny, then Approve).
        <button
          type="button"
          data-slot="thread-state-details-toggle"
          aria-expanded={detailsOpen}
          aria-controls={detailsOpen ? detailsId : undefined}
          onClick={() =>
            setDetails((current) => ({ ...current, open: !current.open }))
          }
          // 24px tall (16px words + 4px each side) on a 16px line: the target, not the layout, grows.
          className="group/details -my-1 flex w-fit cursor-pointer items-center gap-1 py-1 text-xs text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:underline"
        >
          {detailsOpen ? labels.hideDetails : labels.showDetails}
          <ChevronRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-3 shrink-0 transition-transform duration-state ease-enter group-aria-expanded/details:rotate-90 rtl:rotate-180 rtl:group-aria-expanded/details:rotate-90"
          />
        </button>
      ) : null}
      {approval && detailsOpen ? (
        <div
          id={detailsId}
          data-slot="thread-state-details"
          className="min-w-0 animate-in rounded-inline bg-background px-3 py-2 text-sm duration-quick ease-enter fade-in-0"
        >
          {approval.details}
        </div>
      ) : null}
      {choices?.length || actions.length || open ? (
        <div
          data-slot="thread-state-actions"
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          {choices?.length ? (
            // Choices are the content: whole words at their own width, wrapping, never cut.
            <div
              data-slot="thread-state-choices"
              className="flex min-w-0 flex-wrap gap-1.5"
            >
              {choices.map((choice) => (
                <Button
                  key={choice.id}
                  variant="outline"
                  size="xs"
                  disabled={pending}
                  onClick={choice.onSelect}
                  className="h-auto min-h-6 max-w-full py-0.5 whitespace-normal"
                >
                  {choice.label}
                </Button>
              ))}
            </div>
          ) : null}
          {actions}
          {open}
        </div>
      ) : null}
    </>,
  );
}

/** Props accepted by `ThreadLine`. */
export interface ThreadLineProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /**
   * The thread's title: plain text the host prepares for this reader, not Markdown; a title an
   * agent wrote has its mentions resolved first (Text Edit › Restricted mentions, rule (f)).
   */
  title: React.ReactNode;
  /** Its time, already formatted: "4m" elapsed, "waiting 12m", "8:51", "Resolved 9 Dec". @default undefined */
  time?: React.ReactNode;
  /** Where it stands. */
  state: ThreadState;
  /** The agent working it: its face is the working mark. @default undefined */
  agent?: ThreadAgent;
  /**
   * Another agent's thread: its name after the title ("· Sales"); the face is that agent's. Plain
   * text the host prepares (rule (f)). @default undefined
   */
  agentLabel?: string;
  /**
   * Where the thread stands in one sentence: the line when there is no state line. Plain text the
   * host prepares for this reader, not Markdown (Text Edit › Restricted mentions, rule (f)).
   * @default undefined
   */
  summary?: string;
  /**
   * What a message forwarded from the conversation did, above the line: "Sent. It'll use this
   * from its next step." The app's own words, not the forwarded message: a preview of that text
   * goes through `useShownText` (rule (f)). @default undefined
   */
  forward?: React.ReactNode;
  /** What it produced (file and record chips), under a done thread's summary. @default undefined */
  artifacts?: React.ReactNode;
  /** Where the thread opens: the title becomes its link. @default undefined */
  href?: string;
  /** Opens the thread: the title becomes its button, and a waiting line offers "Open thread". @default undefined */
  onOpen?: () => void;
  /** Stop, while it works: at the line's end beside the time. @default undefined */
  onStop?: () => void;
  /** Retry, on a failed thread. @default undefined */
  onRetry?: () => void;
  /** Continue, on a stopped thread. @default undefined */
  onContinue?: () => void;
  /** Reopen, on a resolved thread. @default undefined */
  onReopen?: () => void;
  /** An answer, a stop or a retry is on its way: the buttons hold. @default false */
  pending?: boolean;
  /** The colour of the surface beneath, for the face's dot gap. @default "var(--surface)" */
  surface?: string;
  /** The line's fixed words, over `THREAD_LABELS`. @default THREAD_LABELS */
  labels?: ThreadLabelOverrides;
  /**
   * `default` — the full line with its state line and buttons. `compact` — one row under the
   * message that started the thread: the status glyph, the title, then how it stands in the
   * state's words, else `summary` ("Needs you · " before what it asks), the time, and an Open
   * chevron. It never grows: the words change in place. The whole line is the link (`href` or
   * `onOpen`); it draws no buttons, choices, forward note or artifacts.
   * @default "default"
   */
  variant?: "default" | "compact";
  /** Compact: its thread is open beside the chat. @default false */
  selected?: boolean;
  /** Compact: it ended and its person hasn't opened it since. @default false */
  unread?: boolean;
}

/** The status word takes the one ink every meta line reads (`metaStatusInk`): "Done" is green here too (T8). */
const STATUS_STATE: Partial<Record<ThreadState["kind"], MetaState>> = {
  "needs-you": "needs",
  working: "working",
  ready: "done",
  idle: "done",
  resolved: "done",
  failed: "failed",
};

/** A compact line's reason: the state's words without a leading copy of its own status word. */
function compactReason(
  state: ThreadState,
  labels: ThreadLabels,
  summary?: string,
): string | undefined {
  // "Done" says it all: who resolved it is not the reason, the thread's last line is.
  const words =
    "words" in state && state.kind !== "resolved" ? state.words : undefined;
  const own = labels.status[state.kind];
  const trimmed =
    words && words.startsWith(`${own} · `)
      ? words.slice(own.length + 3)
      : words;
  return trimmed || summary;
}

/** Props accepted by `ThreadStatusWords`. */
export interface ThreadStatusWordsProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The thread's state. */
  state: ThreadState;
  /** The reason when the state has no words of its own (ready, idle, suggested). @default undefined */
  summary?: string;
  /** The fixed words, over `THREAD_LABELS`. @default THREAD_LABELS */
  labels?: ThreadLabelOverrides;
}

/**
 * A thread's status word and its reason on one line (DS-2.43): "Needs you · Post the result in
 * #sales-quotes?" with the word in amber, "Reading Price list v7" alone while it works (the bolt
 * beside it says the rest),
 * "Failed · …" in the destructive ink, "Done · …" in green; a suggestion says only why. The
 * compact `ThreadLine` and the compact `ThreadRow` draw it; in a `BreadcrumbItem` it stands 8px after
 * the thread's title.
 *
 * @example
 * <ThreadStatusWords state={{ kind: "needs-you", words: "Post the result in #sales-quotes?" }} />
 */
function ThreadStatusWords({
  state,
  summary,
  labels: labelsProp,
  className,
  ...props
}: ThreadStatusWordsProps) {
  const labels = threadLabels(labelsProp);
  // While it works the bolt beside the line says so: the step stands alone.
  const working = state.kind === "working";
  const reason = compactReason(state, labels, working ? undefined : summary);
  return (
    <span
      data-slot="thread-status-words"
      data-state={state.kind}
      title={reason}
      className={cn(
        "min-w-0 truncate text-small text-muted-foreground",
        // Beside a title in the page bar it stands 8 off it: the crumb's own 4, and 4 more.
        "in-data-[slot=breadcrumb-item]:ms-1",
        className,
      )}
      {...props}
    >
      {state.kind === "suggested" ? (
        // A suggestion says why, under its bulb; no status word (nothing has started).
        reason
      ) : working ? (
        (reason ?? threadStateWords(state, labels))
      ) : (
        <>
          <span
            className={cn(
              "font-medium",
              STATUS_STATE[state.kind] &&
                metaStatusInk({ state: STATUS_STATE[state.kind] }),
            )}
          >
            {labels.status[state.kind]}
          </span>
          {reason ? <> · {reason}</> : null}
        </>
      )}
    </span>
  );
}

/**
 * A thread under the agent's reply in the conversation — ThreadBlockRow's thread variant, on the surface
 * tone: the mark in the glyph column, the title and its time (with Stop while it works, Reopen once
 * resolved), then one line: the state line while it works, waits on you or someone, failed or was
 * stopped, else the summary and what it produced. "Needs you" is a still ✋ and the words in
 * weight, never amber; only the bolt moves.
 *
 * @example
 * <ThreadLine title="Compare Marina Bay driver quotes" time="4m" agent={scout} onStop={stop}
 *   state={{ kind: "working", words: "Reading 3 supplier PDFs", meta: "step 1 of 4" }} />
 *
 * @example
 * <ThreadLine title="Compare Marina Bay driver quotes" time="waiting 12m" onOpen={open}
 *   state={{ kind: "needs-you", words: "Novo or Brightline for the lobby?",
 *     choices: [{ id: "novo", label: "Novo", onSelect: pickNovo }, { id: "bl", label: "Brightline", onSelect: pickBl }] }} />
 */
function ThreadLine({
  title,
  time,
  state,
  agent,
  agentLabel,
  summary,
  forward,
  artifacts,
  href,
  onOpen,
  onStop,
  onRetry,
  onContinue,
  onReopen,
  pending = false,
  surface = "var(--surface)",
  labels: labelsProp,
  selected = false,
  unread = false,
  variant = "default",
  className,
  ...props
}: ThreadLineProps) {
  const labels = threadLabels(labelsProp);
  const kind = state.kind;
  if (variant === "compact") {
    const reason = compactReason(
      state,
      labels,
      kind === "working" ? undefined : summary,
    );
    const said =
      reason ?? (kind === "working" ? threadStateWords(state, labels) : null);
    // The mark says done and failed; "Needs you" is said in words too, before what it asks.
    const status =
      kind === "needs-you" || !said ? labels.status[kind] : undefined;
    const body = (
      <>
        <span className="flex shrink-0 items-center text-sm">
          <ThreadMark
            key={kind}
            state={state}
            variant="glyph"
            surface={surface}
            className="motion-swap"
          />
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span
            data-slot="thread-line-title"
            className="max-w-3/5 shrink-0 truncate text-sm font-medium text-foreground"
          >
            {title}
            <span className="sr-only">, {labels.spoken[kind]}</span>
          </span>
          <span
            data-slot="thread-status-words"
            data-state={kind}
            title={said ?? undefined}
            className="flex min-w-0 flex-1 text-small text-muted-foreground"
          >
            {status ? (
              <span
                className={cn(
                  "shrink-0 font-medium whitespace-pre",
                  STATUS_STATE[kind] &&
                    metaStatusInk({ state: STATUS_STATE[kind] }),
                )}
              >
                {status}
                {said ? " · " : ""}
              </span>
            ) : null}
            {said ? (
              // Only the words that change move.
              <span key={said} className="min-w-0 truncate motion-swap">
                {said}
              </span>
            ) : null}
          </span>
        </span>
        {time != null ? (
          <span
            data-slot="thread-line-time"
            className="shrink-0 text-xs text-muted-foreground tabular-nums"
          >
            {time}
          </span>
        ) : null}
        {unread ? (
          <span
            data-slot="thread-line-unread"
            className="size-2 shrink-0 rounded-full bg-unread"
          >
            <span className="sr-only">New</span>
          </span>
        ) : null}
        <ChevronRight
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-4 shrink-0 text-muted-foreground rtl:rotate-180"
        />
      </>
    );
    const compactClass = cn(
      "flex min-h-12 w-full min-w-0 items-center gap-2.5 rounded-item bg-surface px-3 py-2 text-start text-inherit no-underline outline-none state-layer focus-visible:layer-focus",
      selected && "bg-state-selected",
      className,
    );
    const shared = {
      "data-slot": "thread-line",
      "data-variant": "compact",
      "data-state": kind,
      "data-selected": selected ? "" : undefined,
      // Says which thread is open beside the chat.
      "aria-current": selected ? ("true" as const) : undefined,
    } as const;
    if (href)
      return (
        <AppLink
          href={href}
          {...shared}
          className={compactClass}
          {...(props as Omit<React.ComponentProps<typeof AppLink>, "href">)}
        >
          {body}
        </AppLink>
      );
    if (onOpen)
      return (
        <button
          type="button"
          onClick={onOpen}
          {...shared}
          className={cn(compactClass, "cursor-pointer")}
          {...(props as React.ComponentProps<"button">)}
        >
          {body}
        </button>
      );
    return (
      <div {...shared} className={compactClass} {...props}>
        {body}
      </div>
    );
  }
  const line = threadStateWords(state, labels) != null;
  const resolved = kind === "resolved";
  // Ready (unopened) and every state that wants the person keep the title in weight.
  const strong = kind !== "idle" && kind !== "stopped" && !resolved;
  const titleClass = cn(
    // A phone gives the title two lines before it cuts; its meta drops under it.
    "min-w-0 truncate text-sm max-sm:line-clamp-2 max-sm:whitespace-normal",
    strong ? "font-medium text-foreground" : "text-foreground",
    resolved && "text-muted-foreground",
  );
  // The mark is decorative: the title says the state for a screen reader, as ThreadRow's does.
  const spoken = <span className="sr-only">, {labels.spoken[kind]}</span>;
  const titleNode = href ? (
    <AppLink
      href={href}
      data-slot="thread-line-title"
      // A 24px target on the 20px line: the padding grows the target, not the layout.
      className={cn(titleClass, "-my-0.5 py-0.5 no-underline hover:underline")}
    >
      {title}
      {spoken}
    </AppLink>
  ) : onOpen ? (
    <button
      type="button"
      data-slot="thread-line-title"
      onClick={onOpen}
      className={cn(
        titleClass,
        "-my-0.5 cursor-pointer py-0.5 text-start hover:underline",
      )}
    >
      {title}
      {spoken}
    </button>
  ) : (
    <span data-slot="thread-line-title" className={titleClass}>
      {title}
      {spoken}
    </span>
  );

  return (
    <div
      data-slot="thread-line"
      data-state={kind}
      // BRD-14: the surface tone alone is too small a step on the page; the surface draws its edge.
      data-surface=""
      className={cn(
        "flex min-w-0 items-start gap-2 rounded-block bg-surface px-3 py-2.5",
        className,
      )}
      {...props}
    >
      {/* The mark sits on the title's line: its glyph box centres on the first line (C1, C31). */}
      <span className="flex h-5 shrink-0 items-center text-sm">
        <ThreadMark state={state} agent={agent} surface={surface} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* At phone width the meta drops under the title, so neither squeezes the other. */}
        <div className="flex min-h-5 min-w-0 items-start gap-2 max-sm:flex-col max-sm:gap-0.5">
          <span className="flex min-w-0 flex-1 items-baseline gap-1 max-sm:w-full">
            {titleNode}
            {kind === "working" && agent ? (
              <StatusGlyph
                state={state.thinking ? "thinking" : "working"}
                size={14}
                label={null}
                className="self-center"
              />
            ) : null}
            {agentLabel ? (
              // At phone width the name leads the meta line under the title instead.
              <span className="shrink-0 text-xs text-muted-foreground max-sm:hidden">
                · {agentLabel}
              </span>
            ) : null}
          </span>
          <span
            data-slot="thread-line-meta"
            className="flex h-5 shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
          >
            {agentLabel ? (
              <span className="sm:hidden">{agentLabel} ·</span>
            ) : null}
            {kind === "needs-you" ? (
              <span className="font-medium text-foreground">
                {labels.needsYou}
              </span>
            ) : null}
            {kind === "needs-you" && time != null ? (
              <span aria-hidden="true">·</span>
            ) : null}
            {time != null ? (
              <span data-slot="thread-line-time">{time}</span>
            ) : null}
            {kind === "working" && onStop ? (
              <Button
                variant="ghost"
                size="xs"
                disabled={pending}
                onClick={onStop}
                className="-my-0.5 -me-2"
              >
                <Square
                  aria-hidden="true"
                  data-icon="inline-start"
                  className="fill-current"
                />
                {labels.stop}
              </Button>
            ) : null}
            {resolved && onReopen ? (
              <Button
                variant="ghost"
                size="xs"
                disabled={pending}
                onClick={onReopen}
                className="-my-0.5 -me-2"
              >
                {labels.reopen}
              </Button>
            ) : null}
            {state.kind === "suggested" ? (
              <Button
                variant="secondary"
                size="xs"
                shape="pill"
                loading={state.starting}
                disabled={pending || state.starting}
                onClick={state.onStart}
                className="-my-0.5"
              >
                {labels.start}
              </Button>
            ) : null}
          </span>
        </div>
        {forward != null ? (
          <p
            data-slot="thread-line-forward"
            className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground"
          >
            <span className="glyph-box">
              <CornerDownRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="rtl:-scale-x-100"
              />
            </span>
            <span className="min-w-0">{forward}</span>
          </p>
        ) : null}
        {line ? (
          <ThreadStateLine
            state={state}
            onRetry={onRetry}
            onContinue={onContinue}
            onOpenThread={onOpen}
            pending={pending}
            labels={labels}
          />
        ) : summary ? (
          <p
            data-slot="thread-line-summary"
            title={summary}
            className="min-w-0 truncate text-sm text-muted-foreground max-sm:line-clamp-2 max-sm:whitespace-normal"
          >
            {summary}
          </p>
        ) : null}
        {!line && artifacts != null ? (
          <div
            data-slot="thread-line-artifacts"
            className="flex min-w-0 flex-wrap items-center gap-1.5 pt-1"
          >
            {artifacts}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export {
  ThreadBlockRow,
  ThreadBlockGroup,
  formatThreadDuration,
  ThreadLine,
  ThreadMark,
  ThreadStateLine,
  ThreadStatusWords,
  threadStateWords,
};
// The old names, published beside the new ones for one release (P43); they retire in R2 (DS-3.11).
/** @deprecated Renamed `formatThreadDuration` (DS-2.9); retires in R2. */
export const formatChatDuration = formatThreadDuration;
