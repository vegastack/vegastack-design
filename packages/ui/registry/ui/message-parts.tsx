// @vegastack message-parts@0.194.0 sha256-+fAYSzEq7JEfTbPYHlTHAimTpDQpXSNdnwbpC7PZucM=

"use client";

import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleMinus,
  CircleX,
  CornerDownRight,
  Ellipsis,
  FilePlus2,
  Minus,
  Quote,
  RotateCcw,
  SmilePlus,
  ThumbsDown,
  ThumbsUp,
  X,
  FileText,
} from "lucide-react";
import { cn, proseReading } from "@vegastack/design";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { disclosureTriggerClasses } from "@/lib/disclosure-trigger";
import { formatDuration } from "@/lib/date-time";
import {
  RelativeTime,
  type RelativeTimeProps,
} from "@/components/ui/relative-time";
import { Separator } from "@/components/ui/separator";
import {
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
} from "@/components/ui/inline-chip";
import { QUICK_REACTIONS } from "@/components/ui/reactions";
import { SiteIcon } from "@/components/ui/source-list";
import { Spinner } from "@/components/ui/spinner";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { StatusLine, type StatusLineProps } from "@/components/ui/status-line";
import { ToolCallChip } from "@/components/ui/tool-call-chip";
import { ThreadBlockRow } from "@/components/ui/thread-block-rows";
import { HelpersBlock } from "@/components/ui/helpers";
import {
  ErrorRow,
  WorkLog,
  isSubagentPart,
  isToolPart,
  isToolRunning,
  isWorkPart,
  toolNameOf,
  wordsOf,
  type ChatDetail,
  type ChatPart,
  type ChatToolPart,
  type WorkLogProps,
} from "@/components/ui/work-log";
import { MarkdownView } from "@/components/ui/markdown-view";
import { fileNameOf, type FilePartLike } from "@/lib/file-kind";

/* ------------------------------------------------------------------------------------------------
 * Message parts — what an agent's answer is made of beyond its text, composed inside
 * `MessageContent`.
 *
 * These live in their own item, not in `message.tsx`: that file is upstream's, and a new export
 * there would be a hunk no decision row covers.
 *
 * Who is speaking reads at a glance (API-52): the person's own message is a filled bubble
 * (`MessageBubble`), the agent's reply is plain text with no bubble, and a note from the system is
 * one small muted line centred on the column (`MessageSystemNote`).
 *
 * None of these parts is a live region by default. A conversation is `role="log"`, so a part that
 * were also `role="status"` would be read twice, and a past failure would interrupt whenever the
 * chat opened. The host announces with one `useAnnouncer` region and marks the text still streaming
 * `aria-busy`, on the text's own wrapper, so nothing around it is held back.
 *
 * Every string is the caller's: this system knows steps and sources, never what an agent is called
 * or what it did.
 * ----------------------------------------------------------------------------------------------*/

/* ------------------------------------------------------------------------------------------------
 * MessageSteps
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageSteps`. */
export interface MessageStepsProps extends Omit<
  React.ComponentProps<typeof Collapsible>,
  "className"
> {
  /** The collapsed line: "3 steps · Searched meetings, read 2 notes". */
  summary: React.ReactNode;
  /** Classes for the root. @default undefined */
  className?: string;
}

/**
 * `MessageSteps` — what the agent did to reach its answer: one quiet line that opens to the list of
 * steps. Closed by default, so the answer stays the first thing to read. Pass `MessageStep` children.
 *
 * @example
 * <MessageSteps summary="3 steps · Searched meetings, read 2 notes">
 *   <MessageStep label="Searched meetings" meta="2 results" />
 *   <MessageStep label="Read 2 notes" />
 * </MessageSteps>
 */
export function MessageSteps({
  summary,
  className,
  children,
  ...props
}: MessageStepsProps) {
  return (
    <Collapsible
      data-slot="message-steps"
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <CollapsibleTrigger
        data-slot="message-steps-trigger"
        render={
          <Button
            data-disclosure=""
            variant="ghost"
            size="xs"
            className={cn(
              disclosureTriggerClasses,
              "group/message-steps -ms-1.5 max-w-full min-w-0 justify-start font-normal text-muted-foreground hover:text-foreground aria-expanded:not-hover:text-muted-foreground aria-expanded:not-hover:**:[svg:not([data-icon-tone])]:text-muted-foreground",
            )}
          />
        }
      >
        <ChevronRight
          aria-hidden
          className="transition-transform group-aria-expanded/message-steps:rotate-90"
        />
        <span className="min-w-0 truncate">{summary}</span>
      </CollapsibleTrigger>
      <CollapsibleContent data-slot="message-steps-content">
        <ul className="flex min-w-0 flex-col items-start gap-1">{children}</ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Where a `MessageStep` stands. `stopped`: the turn was stopped while the step ran. */
export type MessageStepStatus =
  "pending" | "running" | "done" | "failed" | "stopped";

/** Props accepted by `MessageStep`. */
export interface MessageStepProps extends Omit<
  React.ComponentProps<"li">,
  "children"
> {
  /** What the step does or did: "Searching tasks…", "Searched tasks". */
  label: React.ReactNode;
  /** A short result after the label: "2 results". @default undefined */
  meta?: React.ReactNode;
  /** @default "done" */
  status?: MessageStepStatus;
  /** Why a failed step failed, under the chip in muted text. @default undefined */
  error?: React.ReactNode;
  /**
   * The words a screen reader hears for each status, since the icon is what shows it.
   * @default { running: "Working", done: "Done", failed: "Didn't finish", stopped: "Stopped" }
   */
  statusLabels?: Partial<Record<MessageStepStatus, string>>;
}

const STEP_STATUS_LABELS: Record<MessageStepStatus, string> = {
  pending: "Not started",
  running: "Working",
  done: "Done",
  failed: "Didn't finish",
  stopped: "Stopped",
};

const STEP_ICONS: Record<MessageStepStatus, React.ReactNode> = {
  pending: <Circle aria-hidden className="text-muted-foreground/50" />,
  running: <Spinner aria-hidden role={undefined} aria-label={undefined} />,
  done: <Check aria-hidden className="text-check" />,
  failed: <X aria-hidden className="text-muted-foreground" />,
  stopped: <Minus aria-hidden />,
};

/**
 * `MessageStep` — one step in `MessageSteps`: a `ToolCallChip` with a spinner, a check, a cross or a
 * dash, and the reason under it when it failed.
 *
 * @example
 * <MessageStep status="failed" label="Opened acme.com" error="The site didn't answer." />
 */
export function MessageStep({
  label,
  meta,
  status = "done",
  error,
  statusLabels,
  className,
  ...props
}: MessageStepProps) {
  return (
    <li
      data-slot="message-step"
      data-status={status}
      className={cn("flex max-w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    >
      <span className="sr-only">
        {statusLabels?.[status] ?? STEP_STATUS_LABELS[status]}:
      </span>
      <ToolCallChip label={label} meta={meta}>
        {STEP_ICONS[status]}
      </ToolCallChip>
      {error ? (
        <span
          data-slot="message-step-error"
          className="ps-2 text-xs text-muted-foreground"
        >
          {error}
        </span>
      ) : null}
    </li>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessagePlan
 * ----------------------------------------------------------------------------------------------*/

/** Where one item of a `MessagePlan` stands. `stopped`: the turn was stopped before it finished. */
export type MessagePlanItemState =
  "todo" | "doing" | "done" | "failed" | "stopped";

/** One item of a `MessagePlan`. */
export interface MessagePlanItem {
  /** A stable key; the item's position when omitted. @default undefined */
  id?: string;
  /** What the item is: "Match lines 10–20". */
  label: React.ReactNode;
  /** Where it stands. */
  state: MessagePlanItemState;
}

/** Props accepted by `MessagePlan`. */
export interface MessagePlanProps extends React.ComponentProps<"ol"> {
  /** The checklist, in order; the agent updates it in place. */
  items: readonly MessagePlanItem[];
  /**
   * The words a screen reader hears for each state, since the icon is what shows it.
   * @default { todo: "To do", doing: "In progress", done: "Done", failed: "Didn't finish", stopped: "Stopped" }
   */
  stateLabels?: Partial<Record<MessagePlanItemState, string>>;
}

const PLAN_STATE_LABELS: Record<MessagePlanItemState, string> = {
  todo: "To do",
  doing: "In progress",
  done: "Done",
  failed: "Didn't finish",
  stopped: "Stopped",
};

const PLAN_ICONS: Record<MessagePlanItemState, React.ReactNode> = {
  todo: <Circle aria-hidden className="text-muted-foreground" />,
  doing: (
    <Spinner
      aria-hidden
      role={undefined}
      aria-label={undefined}
      className="size-3.5"
    />
  ),
  done: <CircleCheck aria-hidden className="text-check" />,
  failed: <CircleX aria-hidden className="text-muted-foreground" />,
  stopped: <CircleMinus aria-hidden className="text-muted-foreground" />,
};

/**
 * `MessagePlan` — the agent's checklist, edited in place as it works. Pass the whole list each time;
 * the item in hand spins, the finished ones go quiet.
 *
 * @example
 * <MessagePlan items={[
 *   { label: "Read the BOQ sheet", state: "done" },
 *   { label: "Match lines 10–20", state: "doing" },
 *   { label: "Update the rows", state: "todo" },
 * ]} />
 */
export function MessagePlan({
  items,
  stateLabels,
  className,
  ...props
}: MessagePlanProps) {
  return (
    <ol
      data-slot="message-plan"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    >
      {items.map((item, index) => (
        <li
          key={item.id ?? index}
          data-slot="message-plan-item"
          data-state={item.state}
          className="flex min-w-0 items-start gap-2 text-sm data-[state=done]:text-muted-foreground data-[state=stopped]:text-muted-foreground data-[state=todo]:text-muted-foreground"
        >
          <span
            aria-hidden
            className="inline-flex h-5 shrink-0 items-center [&_svg:not([class*='size-'])]:size-3.5"
          >
            {PLAN_ICONS[item.state]}
          </span>
          <span className="sr-only">
            {stateLabels?.[item.state] ?? PLAN_STATE_LABELS[item.state]}:
          </span>
          <span className="min-w-0">{item.label}</span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageStatus, MessageNotice
 * ----------------------------------------------------------------------------------------------*/

/**
 * `MessageStatus` — the one line that says what the agent is doing now, replaced as it moves on and
 * gone when the text starts. `StatusLine`, defaulting to `progress`; `status="error"` with an
 * `action` is how a failed turn offers Retry. Not a live region: the host announces (see above).
 *
 * @example
 * <MessageStatus>Reading 2 meeting notes…</MessageStatus>
 */
export function MessageStatus({
  status = "progress",
  live = false,
  children,
  ...props
}: StatusLineProps) {
  return (
    <StatusLine
      data-slot="message-status"
      status={status}
      live={live}
      {...props}
    >
      {/* MOT-19: what the agent is doing now ("Reading 2 meeting notes…") carries the live sweep;
          an error or a notice is plain ink. */}
      {status === "progress" ? (
        <span className="shimmer-live">{children}</span>
      ) : (
        children
      )}
    </StatusLine>
  );
}

/** Props accepted by `MessageNotice`. */
export type MessageNoticeProps = Omit<StatusLineProps, "status">;

/**
 * `MessageNotice` — a quiet ⓘ line about the answer, with its one action.
 *
 * @example
 * <MessageNotice action={<Button size="xs" variant="outline">Reply privately</Button>}>
 *   1 more source is private to you.
 * </MessageNotice>
 */
export function MessageNotice({ live = false, ...props }: MessageNoticeProps) {
  return (
    <StatusLine
      data-slot="message-notice"
      status="info"
      live={live}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageChange
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageChange`. */
export interface MessageChangeProps extends React.ComponentProps<"div"> {
  /** Replaces the check. @default undefined */
  icon?: React.ReactNode;
  /** The row's action, at its end: a small `Button` such as Undo. @default undefined */
  action?: React.ReactNode;
}

/**
 * `MessageChange` — one thing the agent changed: what it did, and Undo at the end of the row.
 *
 * @example
 * <MessageChange action={<Button size="xs" variant="ghost">Undo</Button>}>
 *   Created task SR-41 Test 3000 K samples
 * </MessageChange>
 */
export function MessageChange({
  icon,
  action,
  className,
  children,
  ...props
}: MessageChangeProps) {
  return (
    <div
      data-slot="message-change"
      className={cn("flex min-w-0 items-start gap-2 text-sm", className)}
      {...props}
    >
      <span
        aria-hidden
        className="inline-flex h-5 shrink-0 items-center text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5"
      >
        {icon ?? <Check />}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {action ? (
        <span
          data-slot="message-change-action"
          className="-my-0.5 inline-flex shrink-0 items-center gap-1"
        >
          {action}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageAsk
 * ----------------------------------------------------------------------------------------------*/

/**
 * `MessageAsk` — the divider where one agent asks another to take part of the work ("Asked").
 *
 * @example
 * <MessageAsk>Assistant asked BOQ processor</MessageAsk>
 */
export function MessageAsk({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-ask"
      className={cn(
        "flex min-w-0 items-center gap-2 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    >
      <CornerDownRight aria-hidden className="size-3.5 shrink-0" />
      <span className="min-w-0">{children}</span>
      <Separator aria-hidden className="min-w-4 flex-1" />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageSources
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageSources`. */
export interface MessageSourcesProps extends React.ComponentProps<"div"> {
  /** The word before the chips, which also names the group. @default "Sources" */
  label?: string;
}

/**
 * `MessageSources` — the row of records the answer came from. Pass `Citation` children, in the
 * order the answer's `[n]` markers cite them.
 *
 * @example
 * <MessageSources>
 *   <Citation href="/meetings/28">Range review 28 Oct</Citation>
 * </MessageSources>
 */
export function MessageSources({
  label = "Sources",
  className,
  children,
  ...props
}: MessageSourcesProps) {
  return (
    <div
      data-slot="message-sources"
      role="group"
      aria-label={label}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-2",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="text-xs text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageDisclaimer
 * ----------------------------------------------------------------------------------------------*/

/**
 * `MessageDisclaimer` — the muted line under an AI answer.
 *
 * @example
 * <MessageDisclaimer>Generated by AI · can make mistakes</MessageDisclaimer>
 */
export function MessageDisclaimer({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="message-disclaimer"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * ReplyRow
 * ----------------------------------------------------------------------------------------------*/

/** A rating of a reply: 👍 (`up`), 👎 (`down`), or none. */
export type ReplyRating = "up" | "down" | null;

/** Props accepted by `ReplyRow`. */
export interface ReplyRowProps extends React.ComponentProps<"div"> {
  /**
   * `always` — the latest answer's row, in view. `hover` — an older reply's: the whole row shows
   * while the pointer is over the reply (a `Message`, or any element carrying `group/thread-reply`)
   * or focus is inside it, and always on a touch screen. Either way the row is in the flow, 34px in
   * all (6 under the content, then 28), so showing it moves nothing; the thread takes an older
   * row's 34px back from the turn gap under it (`-mb-8.5` on the item).
   * @default "always"
   */
  reveal?: "hover" | "always";
  /**
   * The side the row's glyphs line up on: `start` with an agent's text, `end` with the right edge of
   * your own bubble, where `time` comes first.
   * @default "start"
   */
  align?: "start" | "end";
  /** When it was sent, in small muted type on the glyphs' centre line. @default undefined */
  time?: React.ReactNode;
  /**
   * What the answer took ("1 min · 2.4M tokens"), after `time` on the same line. Where the row has no
   * room for all of it, it is not on the row, and ⋯ says it. With `align="start"` only.
   * @default undefined
   */
  usage?: React.ReactNode;
  /** Names the group of buttons. @default "Reply actions" */
  label?: string;
  /** The reply's text, as Markdown, for Copy (chips copy as the reader sees them); none, or blank, hides Copy. @default undefined */
  text?: string;
  /** Asks the agent for this answer again. Without it, Try again is not shown. @default undefined */
  onRetry?: () => void;
  /** The reader's rating, pressing 👍 or 👎. @default null */
  rating?: ReplyRating;
  /**
   * Rates the reply (`null` takes the rating back). Without it, 👍 and 👎 are not shown, so a reader
   * who may not rate never sees them; a host with its own rating flow passes its toggles as children.
   * @default undefined
   */
  onRate?: (next: ReplyRating) => void;
  /** ⋯ › Quote: quotes the reply into the composer (`ComposerQuote`). @default undefined */
  onQuote?: () => void;
  /** ⋯ › React: reacts with the picked emoji. @default undefined */
  onReact?: (emoji: string) => void;
  /** ⋯ › Add to page: keeps the answer on a page. @default undefined */
  onAddToPage?: () => void;
  /** ⋯'s last lines, muted: who answered ("Answered by Sonnet 5.5 · Medium"), then `usage`. @default undefined */
  model?: React.ReactNode;
  /**
   * A write is in flight (a rating saving, a retry starting): Try again, 👍 and 👎 hold disabled;
   * Copy and ⋯ stay.
   * @default false
   */
  pending?: boolean;
  /** More actions, in the ratings' place (a host's own 👍 · 👎 with a "What went wrong?" step). @default undefined */
  children?: React.ReactNode;
}

/**
 * Shown while the pointer is over the `Message` or focus is inside it, always on a touch screen —
 * `ReplyRow reveal="hover"` and `MessageTime reveal="hover"`. The place is kept while hidden.
 */
const REVEAL_ON_HOVER =
  "opacity-0 transition-opacity duration-quick ease-enter group-hover/message:opacity-100 group-focus-within/message:opacity-100 hover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

/** The same for a reply whose root isn't a `Message`: any element carrying `group/thread-reply`. */
const REVEAL_ON_REPLY_HOVER =
  "group-hover/thread-reply:opacity-100 group-focus-within/thread-reply:opacity-100";

/**
 * One size for every action in the row, the host's own included (a `Button`, `CopyButton` or
 * `Toggle` of any size, bare or in a trigger): a 28px square, a 16px glyph, stroke 1.5. A button is
 * an action here when it is named by `aria-label`; one with its words in view keeps its own size.
 */
const ONE_ACTION =
  "[&_button[aria-label]:not([data-label-visible])]:size-7 [&_button[aria-label]:not([data-label-visible])]:min-w-7 [&_button[aria-label]:not([data-label-visible])]:rounded-icon [&_button[aria-label]:not([data-label-visible])]:px-0 [&_button[aria-label]_svg]:size-4 [&_button[aria-label]_svg]:stroke-[1.5]";

/** An icon-only action's word, on hover and focus. */
function RowTip({
  label,
  children,
}: {
  label: string;
  children: React.ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * `ReplyRow` — an agent reply's one action row, on its last message: Copy · Try again · 👍 · 👎 · ⋯
 * (Quote, React, Add to page, who answered and what it took). It sits 6 under the content. The row pulls itself
 * back by the buttons' 6px inset, so the first glyph is flush with the text: place it straight under
 * the text, with no inset of your own, and leave 6px beside it wherever the item clips. The latest
 * answer's row is in view (`reveal="always"`); an older reply's shows on hover and on focus
 * (`reveal="hover"`), its place kept. Every action is 28px with a 16px glyph, 4px apart, whatever
 * size a host's own button has, and its word is in its tooltip.
 * An action without its handler is not shown, so a reader who may not act sees only Copy; `pending`
 * holds the writes while one is in flight.
 *
 * @example
 * <ReplyRow text={reply.text} onRetry={retry} rating={rating} onRate={rate}
 *   onQuote={quote} model="Answered by Sonnet 5.5 · Medium" />
 */
export function ReplyRow({
  reveal = "always",
  align = "start",
  time,
  usage,
  label = "Reply actions",
  text,
  onRetry,
  rating = null,
  onRate,
  onQuote,
  onReact,
  onAddToPage,
  model,
  pending = false,
  className,
  children,
  ...props
}: ReplyRowProps) {
  const chipResolver = useInlineChipResolver();
  const took = align === "start" && usage ? usage : null;
  const more = Boolean(onQuote || onReact || onAddToPage || model || took);
  const sent =
    time === undefined || time === null ? null : (
      <span
        data-slot="reply-row-time"
        className="mx-1 shrink-0 text-xs whitespace-nowrap tabular-nums"
      >
        {time}
      </span>
    );
  return (
    <div
      data-slot="reply-row"
      data-reveal={reveal}
      data-align={align}
      role="group"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn(
        "mt-1.5 flex min-h-7 min-w-0 flex-wrap items-center gap-x-1 text-muted-foreground",
        align === "end" ? "-me-1.5 justify-end" : "-ms-1.5",
        ONE_ACTION,
        reveal === "hover" && [REVEAL_ON_HOVER, REVEAL_ON_REPLY_HOVER],
        className,
      )}
      {...props}
    >
      {align === "end" ? sent : null}
      {text?.trim() ? (
        <RowTip label="Copy">
          <CopyButton
            value={markdownAsShown(text, chipResolver)}
            variant="ghost"
            size="icon-sm"
            copyLabel="Copy"
          />
        </RowTip>
      ) : null}
      {onRetry ? (
        <RowTip label="Try again">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Try again"
            disabled={pending}
            onClick={onRetry}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
        </RowTip>
      ) : null}
      {onRate ? (
        <>
          <RowTip label="Helpful">
            <Toggle
              size="sm"
              aria-label="Helpful"
              pressed={rating === "up"}
              disabled={pending}
              onPressedChange={(on) => onRate(on ? "up" : null)}
            >
              <ThumbsUp aria-hidden="true" />
            </Toggle>
          </RowTip>
          <RowTip label="Not helpful">
            <Toggle
              size="sm"
              aria-label="Not helpful"
              pressed={rating === "down"}
              disabled={pending}
              onPressedChange={(on) => onRate(on ? "down" : null)}
            >
              <ThumbsDown aria-hidden="true" />
            </Toggle>
          </RowTip>
        </>
      ) : null}
      {children}
      {more ? (
        <DropdownMenu>
          <RowTip label="More">
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="More" />
              }
            >
              <Ellipsis aria-hidden="true" />
            </DropdownMenuTrigger>
          </RowTip>
          <DropdownMenuContent align="start" className="w-56">
            {onQuote ? (
              <DropdownMenuItem onClick={onQuote}>
                <Quote aria-hidden="true" />
                Quote
              </DropdownMenuItem>
            ) : null}
            {onReact ? (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <SmilePlus aria-hidden="true" />
                  React
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {QUICK_REACTIONS.map((emoji) => (
                    <DropdownMenuItem
                      key={emoji}
                      onClick={() => onReact(emoji)}
                    >
                      {emoji}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : null}
            {onAddToPage ? (
              <DropdownMenuItem onClick={onAddToPage}>
                <FilePlus2 aria-hidden="true" />
                Add to page
              </DropdownMenuItem>
            ) : null}
            {model || took ? (
              <>
                {onQuote || onReact || onAddToPage ? (
                  <DropdownMenuSeparator />
                ) : null}
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                    {model}
                    {model && took ? <br /> : null}
                    {took}
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {align === "end" ? null : sent}
      {took ? (
        // One line high: with no room for all of it after the empty first item, it wraps out of sight.
        <span
          data-slot="reply-row-usage"
          className="flex h-7 min-w-0 flex-1 flex-wrap overflow-hidden text-xs leading-7 whitespace-nowrap tabular-nums"
        >
          <span className="h-7" />
          <span>
            {sent ? <span aria-hidden>· </span> : null}
            {took}
          </span>
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageVersionSwitch
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageVersionSwitch`. */
export interface MessageVersionSwitchProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The version on screen, counting from 1. */
  current: number;
  /** How many versions there are. */
  total: number;
  /** Go to the earlier version. @default undefined */
  onPrevious?: () => void;
  /** Go to the later version. @default undefined */
  onNext?: () => void;
  /** Names the control. @default "Versions" */
  label?: string;
  /** The ‹ button's name. @default "Previous version" */
  previousLabel?: string;
  /** The › button's name. @default "Next version" */
  nextLabel?: string;
  /** The position between the buttons. @default (current, total) => `${current} of ${total}` */
  formatPosition?: (current: number, total: number) => string;
}

/**
 * `MessageVersionSwitch` — "‹ 1 of 2 ›" on an answer that was retried, so the earlier one is never
 * lost. Renders nothing until there are two versions. Each arrow turns off at its end.
 *
 * @example
 * <MessageVersionSwitch current={version} total={2} onPrevious={back} onNext={forward} />
 */
export function MessageVersionSwitch({
  current,
  total,
  onPrevious,
  onNext,
  label = "Versions",
  previousLabel = "Previous version",
  nextLabel = "Next version",
  formatPosition = (position, count) => `${position} of ${count}`,
  className,
  ...props
}: MessageVersionSwitchProps) {
  if (total < 2) return null;
  const at = Math.min(Math.max(current, 1), total);
  return (
    <div
      data-slot="message-version-switch"
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    >
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={previousLabel}
        disabled={at <= 1}
        onClick={onPrevious}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <span
        data-slot="message-version-switch-position"
        className="tabular-nums"
      >
        {formatPosition(at, total)}
      </span>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={nextLabel}
        disabled={at >= total}
        onClick={onNext}
      >
        <ChevronRight aria-hidden />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageBubble
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageBubble`. */
export type MessageBubbleProps = Omit<
  React.ComponentProps<typeof Bubble>,
  "variant"
>;

/**
 * `MessageBubble` — a person's own message in a conversation, the one filled shape in it (API-52):
 * `Bubble` on the muted surface with foreground text, the line breaks they typed kept, at the same
 * reading size and leading as the answer beside it (`proseReading.root`, the reading scale's body).
 * The agent's reply beside it is plain text. End-aligned by default.
 *
 * @example
 * <Message align="end">
 *   <MessageContent>
 *     <MessageBubble>{"Search the web for TM-21\nand LM-80."}</MessageBubble>
 *   </MessageContent>
 * </Message>
 */
export function MessageBubble({
  align = "end",
  children,
  ...props
}: MessageBubbleProps) {
  return (
    <Bubble data-message-bubble="" variant="muted" align={align} {...props}>
      <BubbleContent
        className={cn("whitespace-pre-wrap text-foreground", proseReading.root)}
      >
        {children}
      </BubbleContent>
    </Bubble>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageSystemNote
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageSystemNote`. */
export type MessageSystemNoteProps = React.ComponentProps<"p">;

/**
 * `MessageSystemNote` — something that happened in the conversation rather than something someone
 * said: one small muted line centred on the column, with no bubble and no avatar (API-52).
 *
 * @example
 * <MessageSystemNote>Asha added Ravi to this chat</MessageSystemNote>
 */
export function MessageSystemNote({
  className,
  ...props
}: MessageSystemNoteProps) {
  return (
    <p
      data-slot="message-system-note"
      className={cn(
        "w-full min-w-0 text-center text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageTime
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageTime`. */
export interface MessageTimeProps extends RelativeTimeProps {
  /**
   * `always` — a person's message: the time is always there. `hover` — an answer: shown while the
   * pointer is over the `Message` or focus is inside it, and always on a touch screen.
   * @default "always"
   */
  reveal?: "always" | "hover";
}

/**
 * `MessageTime` — when a message was sent: `RelativeTime` ("2m ago") in small muted type, with the
 * full date in its tooltip. Put it under the bubble or beside the answer's actions.
 *
 * @example
 * <MessageTime date={message.createdAt} />
 * <MessageTime date={answer.createdAt} reveal="hover" />
 */
export function MessageTime({
  reveal = "always",
  className,
  ...props
}: MessageTimeProps) {
  return (
    <RelativeTime
      data-slot="message-time"
      data-reveal={reveal}
      className={cn(
        "text-xs text-muted-foreground tabular-nums",
        reveal === "hover" && REVEAL_ON_HOVER,
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * Sources — what MessageActivityResults lists
 * ----------------------------------------------------------------------------------------------*/

/** A web page an answer cites or a search found. */
export interface MessageSource {
  /** The page's address; the row links to it in a new tab. */
  href: string;
  /** The page's title. Absent: the site stands in. @default undefined */
  title?: string | null;
  /** The site, as people read it: "ies.org". */
  site: string;
  /**
   * The site's icon, served by the host (a favicon proxy on the app's own origin, so the reader's
   * browser never calls the cited site). Absent, or failing to load: a neutral globe.
   * @default undefined
   */
  icon?: string | null;
}

/* ------------------------------------------------------------------------------------------------
 * MessageActivity
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MessageActivity`. */
export interface MessageActivityProps extends Omit<
  React.ComponentProps<typeof Collapsible>,
  "className" | "children"
> {
  /**
   * The closed line. While running, the current note or step ("Searching the web"); when done, a
   * summary ("Searched the web · 2 searches", "Worked").
   */
  summary: React.ReactNode;
  /**
   * A part of the closed line that needs a look, after the summary in warning ink: "1 didn't
   * finish". It stays on the line while the timeline is closed, so a problem is never hidden.
   * @default undefined
   */
  warning?: React.ReactNode;
  /**
   * How many steps were left out of the timeline (a long run keeps its first ones). The timeline
   * ends with a muted "+12 more steps" row.
   * @default undefined
   */
  omitted?: number;
  /** Words for the left-out steps. @default (n) => `+${n} more step(s)` */
  omittedLabel?: (count: number) => string;
  /**
   * The turn is still working: the line shimmers and a live timer counts. Uncontrolled, the block
   * opens when work starts and closes once, a second after it ends; once the reader closes it, it
   * never opens by itself again.
   * @default false
   */
  running?: boolean;
  /** When the work started, for the live timer while `running` (the server's time, so a reload agrees). @default undefined */
  startedAt?: Date | number | string;
  /** How long the work took, in milliseconds, after the summary once done ("· 14s"). @default undefined */
  ms?: number | null;
  /** Words for a duration in milliseconds. @default (ms) => formatDuration(ms, { unit: "milliseconds" }) → "14s" */
  formatDuration?: (ms: number) => string;
  /** Leads the closed line. @default undefined */
  icon?: React.ReactNode;
  /** Names the open timeline. @default "Activity" */
  label?: string;
  /** The timeline: `MessageActivityNote` and `MessageActivityStep` items, in order. @default undefined */
  children?: React.ReactNode;
  /** Classes for the root. @default undefined */
  className?: string;
}

const formatMs = (ms: number) => formatDuration(ms, { unit: "milliseconds" });

const omittedWords = (count: number) =>
  `+${count} more ${count === 1 ? "step" : "steps"}`;

/**
 * A step's own time in the activity's words. The default words give tenths under a second
 * ("0.4s"), which whole seconds would round to "0s" or "1s"; a caller's `formatDuration` is used
 * as is.
 */
function stepTime(ms: number, format: (ms: number) => string): string {
  return format === formatMs && ms < 1000
    ? `${(Math.round(ms / 100) / 10).toFixed(1)}s`
    : format(ms);
}

/** The shortest time a step or note shows; anything quicker reads as instant. */
const MIN_SHOWN_MS = 500;

/** The activity's duration words, shared with its notes and steps. */
const ActivityFormat = React.createContext<(ms: number) => string>(formatMs);

/** How long a finished block stays open before it closes by itself. */
const AUTO_CLOSE_MS = 1000;

/** Milliseconds since `startedAt`, ticking each second while `running`; undefined before mount. */
function useElapsed(
  startedAt: Date | number | string | undefined,
  running: boolean,
): number | undefined {
  const [now, setNow] = React.useState<number | undefined>(undefined);
  React.useEffect(() => {
    if (!running || startedAt === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running, startedAt]);
  if (!running || startedAt === undefined || now === undefined)
    return undefined;
  return Math.max(0, now - new Date(startedAt).getTime());
}

/**
 * `MessageActivity` — what the agent thought and did on the way to its answer, above the text: one
 * disclosure. Closed, a single line: the current note or step with a shimmer and a live timer while
 * it works, a summary and the time it took once done. Open, a timeline on a thin rule: notes in
 * muted text, and steps with their markers (a spinner while running, a check or the step's icon
 * when done, a faint circle while pending, a cross when failed). A step with children opens in
 * place, indented on a rule of its own (a search's results). Every string is the caller's.
 *
 * Uncontrolled, it opens while `running` and closes once, a second after the work ends; after the
 * reader closes it, it stays closed. Pass `defaultOpen={false}` for a reader who didn't ask (another
 * person, a reloaded chat), or control it with `open` and `onOpenChange`.
 *
 * @example
 * <MessageActivity summary="Searched the web · 2 searches" ms={14000}>
 *   <MessageActivityNote>Planning a search for LM-80 and TM-21.</MessageActivityNote>
 *   <MessageActivityStep icon={<Search />} label="Searched the web" detail="TM-21 projection">
 *     <MessageActivityResults results={results} />
 *   </MessageActivityStep>
 * </MessageActivity>
 */
export function MessageActivity({
  summary,
  warning,
  omitted,
  omittedLabel = omittedWords,
  running = false,
  startedAt,
  ms,
  formatDuration: format = formatMs,
  icon,
  label = "Activity",
  open: openProp,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: MessageActivityProps) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen ?? running);
  const open = openProp ?? ownOpen;
  // The reader's own choice wins over the automatic open and close from then on.
  const touched = React.useRef(defaultOpen === false);
  const root = React.useRef<HTMLDivElement>(null);
  const wasRunning = React.useRef(running);
  React.useEffect(() => {
    const started = running && !wasRunning.current;
    const ended = !running && wasRunning.current;
    wasRunning.current = running;
    if (openProp !== undefined || touched.current) return;
    if (started) {
      setOwnOpen(true);
      return;
    }
    if (!ended) return;
    const timer = setTimeout(() => {
      // Never close under the reader's keyboard: focus inside the timeline counts as reading it.
      const focused = root.current?.contains(document.activeElement) ?? false;
      if (!touched.current && !focused) setOwnOpen(false);
    }, AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [running, openProp]);
  const elapsed = useElapsed(startedAt, running);
  const time = running
    ? elapsed !== undefined
      ? format(elapsed)
      : null
    : ms != null
      ? format(ms)
      : null;
  return (
    <Collapsible
      ref={root}
      data-slot="message-activity"
      data-running={running ? "" : undefined}
      open={open}
      onOpenChange={(next, details) => {
        touched.current = true;
        setOwnOpen(next);
        onOpenChange?.(next, details);
      }}
      className={cn(
        "@container/message-activity flex w-full min-w-0 flex-col items-start gap-1",
        className,
      )}
      {...props}
    >
      <CollapsibleTrigger
        data-slot="message-activity-trigger"
        render={
          <Button
            data-disclosure=""
            variant="ghost"
            size="sm"
            className={cn(
              disclosureTriggerClasses,
              "group/message-activity -ms-2 max-w-full min-w-0 gap-1.5 text-sm font-normal text-muted-foreground hover:text-foreground aria-expanded:not-hover:text-muted-foreground",
            )}
          />
        }
      >
        {icon ? (
          <span
            aria-hidden
            className="inline-flex shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <span
          data-slot="message-activity-summary"
          className={cn(
            "min-w-0 truncate",
            // MOT-19: the live sweep while it works; plain muted ink once it ends.
            running && "shimmer-live",
          )}
        >
          {summary}
        </span>
        {warning != null ? (
          <span
            data-slot="message-activity-warning"
            className="shrink-0 text-warning-text"
          >
            {`· `}
            {warning}
          </span>
        ) : null}
        {time ? (
          <span
            data-slot="message-activity-time"
            aria-hidden={running ? true : undefined}
            className="shrink-0 tabular-nums"
          >
            {`· ${time}`}
          </span>
        ) : null}
        <ChevronRight
          aria-hidden
          className="transition-transform group-aria-expanded/message-activity:rotate-90"
        />
      </CollapsibleTrigger>
      <CollapsibleContent
        data-slot="message-activity-content"
        className="w-full min-w-0"
      >
        <ActivityFormat.Provider value={format}>
          <ol aria-label={label} className="flex min-w-0 flex-col pt-0.5">
            {children}
            {omitted ? (
              <li
                data-slot="message-activity-omitted"
                className={cn(TIMELINE_ITEM, "pb-1")}
              >
                <span aria-hidden className={cn(TIMELINE_MARKER, "h-6")}>
                  <span className="size-1 rounded-full bg-muted-foreground/60" />
                </span>
                <span className="min-w-0 flex-1 text-sm/6 text-muted-foreground">
                  {omittedLabel(omitted)}
                </span>
              </li>
            ) : null}
          </ol>
        </ActivityFormat.Provider>
      </CollapsibleContent>
    </Collapsible>
  );
}

/*
 * The timeline. Every item has a 16px marker column at its start; a 1px rule runs from under one
 * marker to the next item's, centred on the column, and the last item draws none. Notes take a
 * small dot as their marker, steps their icon.
 */
const TIMELINE_ITEM =
  "relative flex min-w-0 gap-2 after:absolute after:start-2 after:top-6 after:-bottom-0.5 after:w-px after:-translate-x-1/2 after:bg-border last:after:hidden rtl:after:translate-x-1/2";
const TIMELINE_MARKER =
  "relative z-10 inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5";

/** Props accepted by `MessageActivityNote`. */
export interface MessageActivityNoteProps extends Omit<
  React.ComponentProps<"li">,
  "children"
> {
  /**
   * The note: the agent's Markdown when a string, shown as plain text with its mentions as this
   * reader may see them (`useShownText`). One longer than `limit` shows its start, cut at a word,
   * and a Show more button. @default undefined
   */
  children?: React.ReactNode;
  /**
   * A muted heading over the note: "Thinking". With it, or with `ms`, the note has a heading line.
   * @default undefined
   */
  label?: React.ReactNode;
  /** How long the note took, after the heading ("Thinking · 3s"); shown from half a second. @default undefined */
  ms?: number | null;
  /** How many characters of a string note show before Show more. @default 1200 */
  limit?: number;
  /** @default "Show more" */
  showMoreLabel?: string;
  /** @default "Show less" */
  showLessLabel?: string;
}

/** Where a long note is cut: the last word break before `limit`, so no word is split. */
function cutNote(text: string, limit: number): string {
  const head = text.slice(0, limit);
  const space = head.search(/\s\S*$/);
  return `${(space > limit / 2 ? head.slice(0, space) : head).trimEnd()}…`;
}

/**
 * `MessageActivityNote` — a note the agent wrote while working ("Planning a search for TM-21."),
 * in muted body text on the timeline. With `label` and `ms` it is a thinking note: a heading
 * ("Thinking · 3s") over the provider's summary, cut at `limit` characters with Show more.
 *
 * @example
 * <MessageActivityNote>Planning a search for LM-80 and TM-21.</MessageActivityNote>
 * <MessageActivityNote label="Thinking" ms={3000}>
 *   I'll check what's open for Q4 first, then update the late ones.
 * </MessageActivityNote>
 */
export function MessageActivityNote({
  label,
  ms,
  limit = 1200,
  showMoreLabel = "Show more",
  showLessLabel = "Show less",
  className,
  children,
  ...props
}: MessageActivityNoteProps) {
  const format = React.useContext(ActivityFormat);
  const [open, setOpen] = React.useState(false);
  const textId = React.useId();
  // The whole note as this reader may see it first, then cut: a cut before the transform could
  // split a mention link and leave its stored label behind.
  const shownText = useShownText();
  const note = typeof children === "string" ? shownText(children) : children;
  const long = typeof note === "string" && note.length > limit;
  const time = ms != null && ms >= MIN_SHOWN_MS ? stepTime(ms, format) : null;
  return (
    <li
      data-slot="message-activity-note"
      className={cn(TIMELINE_ITEM, "pb-2", className)}
      {...props}
    >
      <span aria-hidden className={cn(TIMELINE_MARKER, "h-6")}>
        <span className="size-1.5 rounded-full bg-muted-foreground/60" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {label != null || time ? (
          <span
            data-slot="message-activity-note-label"
            className="flex min-h-6 items-center gap-1 text-sm text-muted-foreground"
          >
            {label}
            {time ? (
              <span className="tabular-nums">
                {label != null ? "· " : null}
                {time}
              </span>
            ) : null}
          </span>
        ) : null}
        <span
          id={textId}
          data-slot="message-activity-note-text"
          className="min-w-0 text-sm/6 whitespace-pre-wrap text-muted-foreground"
        >
          {long && !open ? cutNote(note, limit) : note}
        </span>
        {long ? (
          <Button
            variant="ghost"
            size="xs"
            aria-controls={textId}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            data-slot="message-activity-note-more"
            className="-ms-2 text-muted-foreground hover:text-foreground"
          >
            {open ? showLessLabel : showMoreLabel}
          </Button>
        ) : null}
      </div>
    </li>
  );
}

/** Props accepted by `MessageActivityStep`. */
export interface MessageActivityStepProps extends Omit<
  React.ComponentProps<"li">,
  "children"
> {
  /**
   * What the step did, in muted type: "Searched the web", "Updated". `verb` is the same slot under
   * the name the step words use; pass one or the other.
   * @default undefined
   */
  label?: React.ReactNode;
  /** The step's verb, present tense while running ("Searching tasks"), past once done ("Updated"). Wins over `label`. @default undefined */
  verb?: React.ReactNode;
  /** What it did it to, in body ink: the query, the page, the skill. @default undefined */
  detail?: React.ReactNode;
  /** What the step acted on, in body ink: "TTB-12", "\"Q4 launch\"". Wins over `detail`. @default undefined */
  target?: React.ReactNode;
  /** A short result after it: "8 results". @default undefined */
  meta?: React.ReactNode;
  /** The result in plain words, muted after the target: "Status → Done", "6 results". Wins over `meta`. @default undefined */
  summary?: React.ReactNode;
  /** How long the step took, at the row's end in tabular figures; shown from half a second. @default undefined */
  ms?: number | null;
  /**
   * The step's marker once done (a magnifier, a globe). Running shows a spinner, pending a faint
   * circle, failed a cross, stopped a dash.
   * @default a check
   */
  icon?: React.ReactNode;
  /** `running` is the active step; `pending` one not started yet. @default "done" */
  status?: MessageStepStatus;
  /** Why a failed step failed, under it in muted text. @default undefined */
  error?: React.ReactNode;
  /** Why the step failed, in plain words ("Gmail isn't connected for you."). Wins over `error`. @default undefined */
  reason?: React.ReactNode;
  /** The next step after the reason: a link or a small button ("Connect Gmail"). @default undefined */
  action?: React.ReactNode;
  /**
   * The words a screen reader hears for each status, read before the step.
   * @default { pending: "Not started", running: "Working", done: "Done", failed: "Didn't finish", stopped: "Stopped" }
   */
  statusLabels?: Partial<Record<MessageStepStatus, string>>;
  /**
   * What opens under the step: `MessageActivityResults`, or a `MessageActivityGroup` of nested
   * steps (Subagents, a fold). With it, the step is a disclosure.
   * @default undefined
   */
  children?: React.ReactNode;
  /** Start open. @default false */
  defaultOpen?: boolean;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when the step opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
}

/**
 * `MessageActivityStep` — one thing the agent did, on `MessageActivity`'s timeline: its marker,
 * the verb, what it acted on in ink, the result muted and its time at the end. A failed step says
 * why under it, with the next step. A step with children is a button that opens them in place — a
 * search's results, or a `MessageActivityGroup` of nested steps for Subagents — indented on a rule
 * of their own.
 *
 * @example
 * <MessageActivityStep icon={<Pencil />} verb="Updated" target="TTB-12" summary="Status → Done" ms={2000} />
 * <MessageActivityStep status="failed" icon={<Mail />} verb="Sent email to" target="ana@…"
 *   summary="didn't send" reason="Gmail isn't connected for you." action={<a href="/connect">Connect Gmail</a>} />
 */
export function MessageActivityStep({
  label,
  verb,
  detail,
  target,
  meta,
  summary,
  ms,
  icon,
  status = "done",
  error,
  reason: reasonProp,
  action,
  statusLabels,
  children,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ...props
}: MessageActivityStepProps) {
  const format = React.useContext(ActivityFormat);
  const lead = verb ?? label;
  const object = target ?? detail;
  const result = summary ?? meta;
  const why = reasonProp ?? error;
  const marker =
    status === "done" ? (icon ?? STEP_ICONS.done) : STEP_ICONS[status];
  const time = ms != null && ms >= MIN_SHOWN_MS ? stepTime(ms, format) : null;
  const words = (
    <>
      <span className="sr-only">
        {statusLabels?.[status] ?? STEP_STATUS_LABELS[status]}:
      </span>
      {lead != null ? (
        <span
          className={cn(
            "shrink-0 text-muted-foreground",
            status === "running" && "text-foreground",
          )}
        >
          {lead}
        </span>
      ) : null}
      {object != null ? (
        <span
          className={cn(
            "min-w-0 truncate text-foreground",
            status === "pending" && "text-muted-foreground",
          )}
        >
          {object}
        </span>
      ) : null}
      {result != null ? (
        // In a narrow column the object reads first: the count steps aside.
        <span className="shrink-0 text-muted-foreground @max-sm/message-activity:sr-only">
          · {result}
        </span>
      ) : null}
    </>
  );
  const timeSpan = time ? (
    <span
      data-slot="message-activity-step-time"
      className="ms-auto shrink-0 ps-2 text-xs text-muted-foreground tabular-nums"
    >
      {time}
    </span>
  ) : null;
  const reason =
    why != null || action != null ? (
      <span
        data-slot="message-activity-step-error"
        className="flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-muted-foreground"
      >
        {why != null ? <span className="min-w-0">{why}</span> : null}
        {action != null ? (
          <span
            data-slot="message-activity-step-action"
            className="inline-flex shrink-0 items-center"
          >
            {action}
          </span>
        ) : null}
      </span>
    ) : null;
  return (
    <li
      data-slot="message-activity-step"
      data-status={status}
      className={cn(TIMELINE_ITEM, "pb-1", className)}
      {...props}
    >
      <span aria-hidden className={cn(TIMELINE_MARKER, "h-7")}>
        {marker}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        {children ? (
          <Collapsible
            defaultOpen={defaultOpen}
            open={open}
            onOpenChange={onOpenChange}
            className="flex min-w-0 flex-col"
          >
            <div className="flex min-w-0 items-center">
              <CollapsibleTrigger
                data-slot="message-activity-step-trigger"
                render={
                  <Button
                    data-disclosure=""
                    variant="ghost"
                    size="sm"
                    className={cn(
                      disclosureTriggerClasses,
                      "group/message-activity-step -ms-2 max-w-full min-w-0 shrink justify-start gap-2 self-start text-sm font-normal",
                    )}
                  />
                }
              >
                {words}
                <ChevronRight
                  aria-hidden
                  className="text-muted-foreground transition-transform group-aria-expanded/message-activity-step:rotate-90"
                />
              </CollapsibleTrigger>
              {timeSpan}
            </div>
            {reason}
            <CollapsibleContent
              data-slot="message-activity-step-content"
              className="min-w-0 py-1"
            >
              {children}
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <>
            <div className="flex min-h-7 max-w-full min-w-0 items-center gap-2 text-sm">
              {words}
              {timeSpan}
            </div>
            {reason}
          </>
        )}
      </div>
    </li>
  );
}

/** Props accepted by `MessageActivityGroup`. */
export interface MessageActivityGroupProps extends React.ComponentProps<"ol"> {
  /** Names the nested list for a screen reader: "Subagents", "Records read". */
  label: string;
  /** A muted count line over the list: "Subagents: 4 of 4 done". @default undefined */
  summary?: React.ReactNode;
}

/**
 * `MessageActivityGroup` — a nested timeline inside a `MessageActivityStep`: the Subagents a step
 * started, each its own step that opens on its own steps, or the steps a fold stands for. It
 * draws the same rule and markers one level in.
 *
 * @example
 * <MessageActivityStep icon={<Users />} verb="Ran Subagents" summary="4 of 4 done">
 *   <MessageActivityGroup label="Subagents" summary="Subagents: 4 of 4 done">
 *     <MessageActivityStep verb="Triaged" target="Billing tickets" summary="12 tickets" />
 *   </MessageActivityGroup>
 * </MessageActivityStep>
 */
export function MessageActivityGroup({
  label,
  summary,
  className,
  children,
  ...props
}: MessageActivityGroupProps) {
  const id = React.useId();
  return (
    <div data-slot="message-activity-group" className="flex min-w-0 flex-col">
      {summary != null ? (
        <span
          id={id}
          data-slot="message-activity-group-summary"
          className="pb-0.5 text-xs text-muted-foreground"
        >
          {summary}
        </span>
      ) : null}
      <ol
        aria-label={label}
        aria-describedby={summary != null ? id : undefined}
        className={cn("flex min-w-0 flex-col", className)}
        {...props}
      >
        {children}
      </ol>
    </div>
  );
}

/** Props accepted by `MessageActivityFold`. */
export interface MessageActivityFoldProps extends Omit<
  MessageActivityStepProps,
  "target" | "detail" | "children"
> {
  /** The names the folded steps acted on, in order; the first `visible` show on the row. */
  names: readonly React.ReactNode[];
  /** How many names show before "+N". @default 3 */
  visible?: number;
  /** Names the nested list for a screen reader. @default "Steps" */
  groupLabel?: string;
  /** The folded steps, shown when the row opens. Without them the row is plain. @default undefined */
  children?: React.ReactNode;
}

/**
 * `MessageActivityFold` — consecutive steps of one kind folded into a single row: "Read 5
 * records · TTB-12, TTB-14, TTB-15 +2". The row opens on the steps it stands for.
 *
 * @example
 * <MessageActivityFold icon={<FileText />} verb="Read 5 records" names={["TTB-12", "TTB-14", "TTB-15", "TTB-16", "TTB-17"]}>
 *   <MessageActivityStep icon={<FileText />} verb="Read" target="TTB-12" />
 * </MessageActivityFold>
 */
export function MessageActivityFold({
  names,
  visible = 3,
  groupLabel = "Steps",
  children,
  ...props
}: MessageActivityFoldProps) {
  const shown = names.slice(0, visible);
  const rest = names.length - shown.length;
  const target = (
    <>
      {shown.map((name, index) => (
        <React.Fragment key={index}>
          {index > 0 ? ", " : null}
          {name}
        </React.Fragment>
      ))}
      {rest > 0 ? (
        <span className="text-muted-foreground">{` +${rest}`}</span>
      ) : null}
    </>
  );
  return (
    <MessageActivityStep
      data-slot="message-activity-fold"
      target={target}
      {...props}
    >
      {children ? (
        <MessageActivityGroup label={groupLabel}>
          {children}
        </MessageActivityGroup>
      ) : undefined}
    </MessageActivityStep>
  );
}

/** Props accepted by `MessageActivityResults`. */
export interface MessageActivityResultsProps extends Omit<
  React.ComponentProps<"div">,
  "results"
> {
  /** The pages the step found, each a link that opens in a new tab. */
  results: readonly MessageSource[];
  /** The caption over the list, which also names it. @default "Results" */
  label?: string;
  /** Read after each title, since it opens a new tab. @default "(opens in new tab)" */
  newTabLabel?: string;
}

/**
 * `MessageActivityResults` — what a search found, under its `MessageActivityStep`: a captioned list
 * on a light panel — the only panel in the activity — each row the site's icon, the title and the site, and each row the link.
 *
 * @example
 * <MessageActivityResults results={[{ href: "https://www.ies.org/…", title: "TM-21-21", site: "ies.org" }]} />
 */
export function MessageActivityResults({
  results,
  label = "Results",
  newTabLabel = "(opens in new tab)",
  className,
  ...props
}: MessageActivityResultsProps) {
  const captionId = React.useId();
  return (
    <div
      data-slot="message-activity-results"
      className={cn(
        "flex min-w-0 flex-col gap-0.5 rounded-block bg-muted/50 p-1",
        className,
      )}
      {...props}
    >
      <span
        id={captionId}
        className="px-2 pt-1 pb-0.5 text-xs text-muted-foreground"
      >
        {label}
      </span>
      <ul aria-labelledby={captionId} className="flex min-w-0 flex-col">
        {results.map((result, index) => (
          <li key={`${result.href}-${index}`} className="min-w-0">
            <a
              href={result.href}
              target="_blank"
              rel="noreferrer noopener"
              data-slot="message-activity-result"
              className="group/message-activity-result flex min-w-0 items-center gap-2 rounded-item px-2 py-1 text-sm no-underline state-layer"
            >
              <SiteIcon src={result.icon} name={result.site || result.title} />
              <span className="min-w-0 flex-1 truncate text-foreground">
                {result.title || result.site}
              </span>
              <span className="max-w-2/5 shrink-0 truncate text-xs text-muted-foreground">
                {result.site}
              </span>
              <span className="sr-only">{newTabLabel}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * MessageParts — one agent turn, drawn straight from its AI SDK `UIMessage` parts.
 *
 * Layout, top to bottom: the work log (`WorkLog`: the live ring and step while the turn runs, the
 * past-tense summary once the answer starts, the steps under it; a task list's tasks are its
 * steps); then, in the order they arrived, the
 * Subagents block, the answer's text (never folded), files, and the cards the app draws for data
 * parts (`renderData`); last, an error row if the turn couldn't finish.
 *
 * The reader setting decides how much work shows: Summary keeps the log closed; Normal opens it while
 * the turn runs and folds it when the answer starts; Verbose also opens the notes and each call's
 * input. A person's own toggle wins until the setting changes.
 * ----------------------------------------------------------------------------------------------*/

/**
 * The tool an agent asks another agent with — the app's `vegastack__ask_agent`. A running call
 * names the agent a turn waits on.
 */
export const ASK_AGENT_TOOL = "vegastack__ask_agent";
/** The turn's facts, under `metadata.turn` (the chat contract's `ChatMetadata`). */
export interface ChatTurn {
  state?: "running" | "paused" | "done" | "stopped" | "failed";
  /** When the turn started (ISO): the live timer. */
  startedAt?: string;
  /** Working time, waits on a person or a limit excluded; while running, as of `countedAt`. */
  workedMs?: number;
  /** When a running turn's `workedMs` was counted (ISO): the live timer counts on from it. */
  countedAt?: string;
  /** The server's settled sentence: "Worked for 41s · searched 3 times, opened 4 sites". */
  summary?: string;
  /** Why the turn couldn't finish. */
  error?: {
    code?: string;
    words: string;
    changed?: string;
    retryable?: boolean;
  };
  /** What a running turn waits on; `null` once it isn't waiting (a streamed update can't drop a key). */
  waitingOn?: "subagents" | "agents" | "person" | "limit" | "model" | null;
  /** When the last event arrived (ISO); the stuck line shows 45s later. */
  lastEventAt?: string;
}

/** A `UIMessage`, structurally: any app message whose parts are AI SDK parts fits. */
export interface ChatMessageLike {
  id: string;
  role: string;
  parts: readonly ChatPart[];
  metadata?: unknown;
}

/** A `data-*` part. */
export interface ChatDataPart extends ChatPart {
  readonly id?: string;
  readonly data: unknown;
}

/** What a {@link ChatDataRenderer} is told about the turn around its part. */
export interface ChatDataContext {
  /**
   * The turn's one progress line shows (or is about to), with the last `data-status`'s words: a
   * card that reports the same progress leaves it to that line.
   */
  liveLine: boolean;
}

/** Draws one kind of data part (a plan, a request, a question, memory…). */
export type ChatDataRenderer = (
  part: ChatDataPart,
  context: ChatDataContext,
) => React.ReactNode;

/** Props accepted by `MessageParts`. */
export interface MessagePartsProps {
  /** The agent's message. */
  message: ChatMessageLike;
  /** The agent's name, for the live line's screen-reader status ("William is working: …"). @default undefined */
  agentName?: string;
  /** The reader setting. @default "summary" */
  detail?: ChatDetail;
  /** The turn is running: the live line shows, with its spinner and timer. @default false */
  live?: boolean;
  /** The cards for data parts, keyed by part type: `{ "data-plan": (part) => <ChatPlanCard … /> }`. `data-tasklist` has a default. @default undefined */
  renderData?: Partial<Record<`data-${string}`, ChatDataRenderer>>;
  /** Draws any other part this component doesn't (sources, custom parts); return `undefined` to skip. @default undefined */
  renderPart?: (part: ChatPart, index: number) => React.ReactNode;
  /** Opens a Subagent's steps beside the chat. @default undefined */
  onOpenSubagent?: (callId: string) => void;
  /** Opens the request a waiting Subagent asked. @default undefined */
  onOpenSubagentRequest?: (callId: string) => void;
  /** Re-runs a Subagent that stopped. @default undefined */
  onRetrySubagent?: (callId: string) => void;
  /** Opens a file the agent made. @default undefined */
  onOpenFile?: (url: string, mediaType: string, filename?: string) => void;
  /** Retries the step the turn couldn't finish (only offered when the error is retryable). @default undefined */
  onRetry?: () => void;
  /** The stuck line's Stop. @default undefined */
  onStop?: () => void;
  /** The stuck line's Keep waiting. @default undefined */
  onKeepWaiting?: () => void;
  /**
   * The logo of the connected app each work-log step used (`ConnectionIcon`), before its verb;
   * `null` for VegaStack's own tools. Passed to `WorkLog`.
   * @default undefined
   */
  toolIcon?: WorkLogProps["toolIcon"];
  /**
   * What each work-log step produced, under its row: an `AttachmentPreview`, a card, a few source
   * chips; `null` for none. Passed to `WorkLog`.
   * @default undefined
   */
  renderResult?: WorkLogProps["renderResult"];
  /** Props for every answer's Markdown view (mention links, link origin). @default undefined */
  markdownProps?: Omit<
    React.ComponentProps<typeof MarkdownView>,
    "children" | "content" | "streaming"
  >;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

const turnOf = (message: ChatMessageLike): ChatTurn => {
  const meta = message.metadata;
  if (!meta || typeof meta !== "object" || !("turn" in meta)) return {};
  const turn = (meta as { turn?: unknown }).turn;
  return turn && typeof turn === "object" ? (turn as ChatTurn) : {};
};

const textOf = (part: ChatPart) =>
  (part as unknown as { text?: string }).text ?? "";

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

/**
 * The live line's words: the server's status, else the running step, else "Thinking" — and
 * whether any of that is work yet (`started`), which picks the spinner's Strike over its Pulse. A
 * status is work only in its `working` phase (or with no phase); thinking, stopping and
 * reconnecting wait.
 */
function liveLineOf(parts: readonly ChatPart[]): {
  words: string;
  started: boolean;
} {
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]!;
    if (part.type === "data-status") {
      const status = (part as ChatDataPart).data as
        { words?: string; phase?: string } | undefined;
      if (status?.words)
        return {
          words: status.words,
          started: (status.phase ?? "working") === "working",
        };
    }
  }
  const subagents = parts.filter(isSubagentPart);
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]!;
    if (!isToolPart(part) || !isToolRunning(part)) continue;
    if (isSubagentPart(part))
      return {
        words: `Running ${plural(subagents.length, "Subagent")}`,
        started: true,
      };
    const words = wordsOf(part);
    if (words.doing) return { words: words.doing, started: true };
    if (words.verb || words.subject)
      return {
        words: [words.verb, words.subject].filter(Boolean).join(" "),
        started: true,
      };
  }
  return { words: "Thinking", started: false };
}

function waitingWords(turn: ChatTurn, parts: readonly ChatPart[]) {
  switch (turn.waitingOn) {
    case "subagents": {
      const running = parts
        .filter(isSubagentPart)
        .filter((p) => isToolRunning(p)).length;
      return running ? plural(running, "helper") : "helpers";
    }
    case "agents": {
      const asked = parts
        .filter(isToolPart)
        .filter((p) => toolNameOf(p) === ASK_AGENT_TOOL && isToolRunning(p))
        .map((p) => wordsOf(p).subject)
        .filter((name): name is string => !!name);
      return asked.length === 1
        ? asked[0]
        : asked.length > 1
          ? plural(asked.length, "agent")
          : "another agent";
    }
    case "person":
      return "you";
    case "limit":
      return "a usage limit";
    case "model":
      return "the model";
    default:
      return undefined;
  }
}

/** How long the model must have been thinking again before the live line comes back. */
const THINKING_AGAIN_MS = 300;

/** Whether `on` has held for `ms` without a break; false the moment it stops. */
function useHeldFor(on: boolean, ms: number): boolean {
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => setHeld(true), ms);
    return () => {
      clearTimeout(timer);
      setHeld(false);
    };
  }, [on, ms]);
  return on && held;
}

/**
 * One agent turn from its AI SDK parts: the task list, one live line (or its settled sentence) over
 * the work log, the Subagents block, the answer (never folded), files and the app's cards. At most
 * one spinner, whatever the parts.
 *
 * @example
 * <MessageParts message={message} detail={detail} live={running}
 *   renderData={{ "data-plan": (part) => <ChatPlanCard data={part.data as PlanData} … /> }}
 *   onOpenSubagent={openBeside} />
 */
function MessageParts({
  message,
  agentName,
  detail = "summary",
  live = false,
  renderData,
  renderPart,
  onOpenSubagent,
  onOpenSubagentRequest,
  onRetrySubagent,
  onOpenFile,
  onRetry,
  onStop,
  onKeepWaiting,
  toolIcon,
  renderResult,
  markdownProps,
  className,
}: MessagePartsProps) {
  const parts = message.parts;
  const turn = turnOf(message);
  const workParts = parts.filter(isWorkPart);
  const subagents = parts.filter(isSubagentPart);

  let lastWork = -1;
  parts.forEach((part, index) => {
    if (isWorkPart(part) || isSubagentPart(part)) lastWork = index;
  });
  const answerStarted = parts.some(
    (part, index) =>
      part.type === "text" && index > lastWork && textOf(part).trim(),
  );

  // The reader setting opens the log; a person's own toggle wins until the setting changes.
  const auto = detail !== "summary" && live && !answerStarted;
  const [manual, setManual] = React.useState<boolean | null>(null);
  const [seenDetail, setSeenDetail] = React.useState(detail);
  if (seenDetail !== detail) {
    setSeenDetail(detail);
    setManual(null);
  }
  const open = manual ?? auto;

  // With interleaved thinking the model can think again after some of its reply: the turn is live,
  // its last text is done and nothing runs. Not while it waits on a person or a limit, and not once
  // the turn itself says it's over: a host's stream closes a while after that (its own records still
  // landing), so `live` alone would end every reply on "Thinking". The delay covers a host that
  // sends no `turn.state`.
  const lastText = parts.filter((part) => part.type === "text").at(-1) as
    { state?: string } | undefined;
  const thinkingAgain =
    live &&
    answerStarted &&
    (turn.state ?? "running") === "running" &&
    (turn.waitingOn ?? "model") === "model" &&
    lastText?.state !== "streaming" &&
    !parts.some(
      (part) =>
        isToolPart(part) &&
        (isToolRunning(part) || part.state === "approval-requested"),
    );
  const thinkingHeld = useHeldFor(thinkingAgain, THINKING_AGAIN_MS);
  const dataContext: ChatDataContext = {
    liveLine: live && (!answerStarted || thinkingAgain),
  };

  const taskList = parts.find((part) => part.type === "data-tasklist") as
    ChatDataPart | undefined;
  // The host may draw the task list itself (`renderData["data-tasklist"]`); otherwise its tasks are
  // the work log's steps.
  const taskListNode = taskList
    ? (renderData?.["data-tasklist"]?.(taskList, dataContext) ?? null)
    : null;
  const logParts = taskListNode
    ? workParts
    : taskList
      ? [...workParts, taskList]
      : workParts;
  // The log is live while the turn works; once the answer starts it settles into its summary.
  const showLive = live && (!answerStarted || thinkingHeld);
  const liveLine = liveLineOf(parts);
  // The settled line fades in only when it replaces a live line, never on a history load.
  const [wasLive, setWasLive] = React.useState(showLive);
  if (showLive && !wasLive) setWasLive(true);
  // A settled turn whose only work was Subagents says so once: the Subagents block's own line
  // carries the turn's summary, and no second line repeats it.
  const subagentsOnly = !live && workParts.length === 0 && subagents.length > 0;
  const showWork =
    showLive ||
    logParts.length > 0 ||
    (wasLive &&
      !subagentsOnly &&
      (subagents.length > 0 || turn.summary != null));
  const summary =
    turn.summary ??
    (workParts.length
      ? plural(workParts.length, "step")
      : `Ran ${plural(subagents.length, "Subagent")}`);

  const body: React.ReactNode[] = [];
  let subagentsPlaced = false;
  parts.forEach((part, index) => {
    const key = `${part.type}-${index}`;
    if (isSubagentPart(part)) {
      if (subagentsPlaced) return;
      subagentsPlaced = true;
      body.push(
        <HelpersBlock
          key="subagents"
          parts={subagents}
          live={live}
          summary={subagentsOnly ? (turn.summary ?? undefined) : undefined}
          onOpen={(callId) => onOpenSubagent?.(callId)}
          onOpenRequest={onOpenSubagentRequest}
          onRetry={onRetrySubagent}
        />,
      );
      return;
    }
    if (isWorkPart(part) || part === taskList) return;
    if (part.type === "text") {
      const text = textOf(part);
      if (!text.trim()) return;
      const streaming =
        live && (part as unknown as { state?: string }).state === "streaming";
      body.push(
        <MarkdownView
          key={key}
          {...markdownProps}
          streaming={streaming}
          className={cn(
            // New blocks of prose fade in while the answer streams; code and tables appear as they
            // are, and nothing fades on a history load.
            streaming &&
              "[&>:is(p,ul,ol,blockquote,h1,h2,h3,h4,h5,h6)]:animate-in [&>:is(p,ul,ol,blockquote,h1,h2,h3,h4,h5,h6)]:duration-(--duration-stream-word) [&>:is(p,ul,ol,blockquote,h1,h2,h3,h4,h5,h6)]:fade-in-0",
            markdownProps?.className,
          )}
        >
          {text}
        </MarkdownView>,
      );
      return;
    }
    if (part.type === "file") {
      const file = part as unknown as FilePartLike;
      const name = fileNameOf(file);
      body.push(
        <ThreadBlockRow
          key={key}
          verb="Made"
          subject={
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <FileText
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="truncate">{name}</span>
            </span>
          }
          onOpen={
            onOpenFile
              ? () => onOpenFile(file.url, file.mediaType, name)
              : undefined
          }
        />,
      );
      return;
    }
    if (part.type.startsWith("data-")) {
      if (part.type === "data-status") return;
      const render = renderData?.[part.type as `data-${string}`];
      const node = render?.(part as ChatDataPart, dataContext);
      if (node != null)
        body.push(<React.Fragment key={key}>{node}</React.Fragment>);
      return;
    }
    if (part.type === "step-start") return;
    const node = renderPart?.(part, index);
    if (node != null)
      body.push(<React.Fragment key={key}>{node}</React.Fragment>);
  });

  const startedAt = turn.startedAt ? Date.parse(turn.startedAt) : NaN;

  return (
    <div
      data-slot="message-parts"
      data-live={live ? "" : undefined}
      data-detail={detail}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {taskListNode}
      {showWork ? (
        <WorkLog
          parts={logParts}
          live={showLive}
          waiting={showLive && turn.waitingOn === "person" ? true : undefined}
          label={liveLine.started || thinkingAgain ? liveLine.words : undefined}
          summary={summary}
          startedAt={Number.isFinite(startedAt) ? startedAt : undefined}
          workedMs={turn.workedMs}
          countedAt={showLive ? turn.countedAt : undefined}
          open={open}
          onOpenChange={setManual}
          detail={detail}
          toolIcon={toolIcon}
          renderResult={renderResult}
          agentName={agentName}
          lastEventAt={turn.lastEventAt}
          waitingOn={waitingWords(turn, parts)}
          onStop={onStop}
          onKeepWaiting={onKeepWaiting}
        />
      ) : null}
      {body}
      {turn.error && !live ? (
        <ErrorRow
          words={turn.error.words}
          changed={turn.error.changed}
          action={
            turn.error.retryable && onRetry
              ? { label: "Try this step again", onClick: onRetry }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}

export { MessageParts };
