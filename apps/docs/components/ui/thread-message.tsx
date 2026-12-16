// @vegastack thread-message@0.174.0 sha256-A6dO383K0BAwQu+ID11rCFQcONZIzRPBTX9d1s7pzMs=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowDown, FileText, Pencil, Quote, RotateCcw, X } from "lucide-react";

import {
  AgentName,
  PersonName,
  type Agent,
} from "@/components/ui/person-hover-card";
import { Button } from "@/components/ui/button";
import { ChatChip } from "@/components/ui/chat-chip";
import { CopyButton } from "@/components/ui/copy-button";
import {
  markdownAsShown,
  useInlineChipResolver,
} from "@/components/ui/inline-chip";
import { MarkdownView } from "@/components/ui/markdown-view";
import { MessageScrollerButton } from "@/components/ui/message-scroller";
import type { Person } from "@/components/ui/person-avatar";
import { ReactionAdd } from "@/components/ui/reactions";
import {
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { dayDelta, formatLongDate, type DateInput } from "@/lib/date-time";
import { mentionLabels } from "@/lib/text-edit-grammar";

/* ------------------------------------------------------------------------------------------------
 * ThreadMessage — a person's message in a thread. Your own sit on the right, other people's on the
 * left under their name, both in the same quiet filled container. ThreadReplyActions are an agent
 * reply's actions (React, Copy, Quote, Retry), QuotedReplyChip the composer's chip for a quoted
 * reply, and ThreadDayDivider the day that stays in view while the thread scrolls.
 * ----------------------------------------------------------------------------------------------*/

/** A file the person attached: the AI SDK's `file` part, structurally. */
export interface ThreadMessageFile {
  url: string;
  mediaType: string;
  filename?: string;
  /** A thread keeps a file's name here when the part has no `filename` (a streamed `file` chunk carries none). */
  providerMetadata?: { vegastack?: { filename?: string } };
}

const nameOf = (file: ThreadMessageFile) =>
  file.filename ?? file.providerMetadata?.vegastack?.filename;

/** Props accepted by `ThreadMessage`. */
export interface ThreadMessageProps {
  /** What the person wrote, as Markdown (the composer's stored form). */
  text: string;
  /** `own` — the reader's message, on the right; `other` — someone else's, on the left under their name. @default "own" */
  side?: "own" | "other";
  /** Who wrote it; named above an `other` message. @default undefined */
  author?: Person;
  /** Files attached to the message: images as thumbnails above it, others as chips. @default undefined */
  files?: readonly ThreadMessageFile[];
  /** Opens an attached file. @default undefined */
  onOpenFile?: (file: ThreadMessageFile) => void;
  /** Lines shown before the message fades into "Show more". @default 9 */
  maxLines?: number;
  /** Edit the message (the source goes back into the composer); own messages only. @default undefined */
  onEdit?: () => void;
  /** When it was sent, already formatted ("14:02"): on hover for your own, beside the name for others. @default undefined */
  time?: React.ReactNode;
  /** Sent while the agent works: "Queued" under it until the agent takes it. @default false */
  queued?: boolean;
  /** Where a mention links to; passed to the Markdown view. @default undefined */
  mentionHref?: React.ComponentProps<typeof MarkdownView>["mentionHref"];
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * A person's message in a thread: their Markdown rendered (mentions as chips), images as thumbnails
 * above it, in a quiet filled container (`rounded-bubble`, `bg-muted`). Your own sit on the right;
 * someone else's sit on the left under their name and the time. A long message is clipped at about
 * nine lines, fading into "Show more". On hover or focus (always on touch) your own show Edit and
 * Copy, in that order; others' show Copy.
 *
 * @example
 * <ThreadMessage text={message.text} time="14:02" onEdit={edit} />
 *
 * @example
 * <ThreadMessage side="other" author={priya} text="Can you add the Pune site?" time="14:05" />
 */
function ThreadMessage({
  text,
  side = "own",
  author,
  files,
  onOpenFile,
  maxLines = 9,
  onEdit,
  time,
  queued = false,
  mentionHref,
  className,
}: ThreadMessageProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [fullHeight, setFullHeight] = React.useState<number | null>(null);
  const bodyId = React.useId();
  const chipResolver = useInlineChipResolver();
  const own = side === "own";

  React.useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => {
      const inner = body.firstElementChild as HTMLElement | null;
      const full = inner?.scrollHeight ?? body.scrollHeight;
      const lineHeight = parseFloat(getComputedStyle(body).lineHeight) || 20;
      setFullHeight(full);
      setOverflows(full > lineHeight * maxLines + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (body.firstElementChild) observer.observe(body.firstElementChild);
    return () => observer.disconnect();
  }, [text, maxLines]);

  const images = files?.filter((f) => f.mediaType.startsWith("image/")) ?? [];
  const others = files?.filter((f) => !f.mediaType.startsWith("image/")) ?? [];
  const clipped = overflows && !open;
  const align = own ? "justify-end" : "justify-start";

  return (
    <div
      data-slot="thread-message"
      data-side={side}
      data-queued={queued ? "" : undefined}
      className={cn(
        "group/thread-message flex min-w-0 flex-col gap-1.5",
        own ? "items-end" : "items-start",
        className,
      )}
    >
      {!own ? (
        <div
          data-slot="thread-message-author"
          className="flex min-w-0 items-baseline gap-2 px-1 text-xs"
        >
          <PersonName
            person={author ?? null}
            variant="compact"
            className="font-medium text-foreground"
          />
          {time != null ? (
            <span className="text-muted-foreground tabular-nums">{time}</span>
          ) : null}
        </div>
      ) : null}
      {images.length ? (
        <div
          data-slot="thread-message-images"
          className={cn("flex max-w-full flex-wrap gap-1.5", align)}
        >
          {images.map((file) => (
            <Button
              key={file.url}
              variant="ghost"
              onClick={() => onOpenFile?.(file)}
              aria-label={`Open ${nameOf(file) ?? "image"}`}
              className="size-14 overflow-hidden rounded-tile border border-chat-hairline p-0"
            >
              <img
                src={file.url}
                alt=""
                className="size-full object-cover"
                loading="lazy"
              />
            </Button>
          ))}
        </div>
      ) : null}
      {others.length ? (
        <div className={cn("flex max-w-full flex-wrap gap-1.5", align)}>
          {others.map((file) => (
            <ChatChip
              key={file.url}
              icon={<FileText aria-hidden="true" strokeWidth={1.5} />}
              label={nameOf(file) ?? file.mediaType}
              onClick={onOpenFile ? () => onOpenFile(file) : undefined}
            />
          ))}
        </div>
      ) : null}
      {text.trim() ? (
        <div
          data-slot="thread-message-content"
          className="relative max-w-[85%] min-w-0 rounded-bubble bg-muted px-3.5 py-2 text-sm text-foreground max-sm:max-w-[90%]"
        >
          <div className="relative min-w-0">
            <div
              ref={bodyRef}
              id={bodyId}
              data-slot="thread-message-body"
              data-clipped={clipped ? "" : undefined}
              // A link or mention below the fold opens the message before it takes focus's place.
              onFocus={clipped ? () => setOpen(true) : undefined}
              style={
                {
                  "--vs-bubble-lines": maxLines,
                  maxHeight:
                    open && fullHeight != null ? fullHeight : undefined,
                } as React.CSSProperties
              }
              className={cn(
                "min-w-0 overflow-hidden leading-6 transition-[max-height] duration-state ease-enter wrap-break-word",
                !open && "max-h-[calc(var(--vs-bubble-lines)*1lh)]",
              )}
            >
              <MarkdownView
                untrusted
                typeScale="compact"
                mentionHref={mentionHref}
              >
                {text}
              </MarkdownView>
            </div>
            {clipped ? (
              <div
                aria-hidden="true"
                data-slot="thread-message-fade"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-muted to-transparent"
              />
            ) : null}
          </div>
          {overflows ? (
            <Button
              variant="link"
              size="xs"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setOpen((value) => !value)}
              className="mt-1 h-7 px-0 text-muted-foreground hover:text-foreground"
              data-slot="thread-message-more"
            >
              {open ? "Show less" : "Show more"}
            </Button>
          ) : null}
        </div>
      ) : null}
      {queued ? (
        <p
          data-slot="thread-message-queued"
          className="px-1 text-xs text-muted-foreground"
        >
          Queued
        </p>
      ) : null}
      <div
        data-slot="thread-message-actions"
        className="flex items-center gap-1 text-xs text-muted-foreground opacity-0 transition-opacity duration-instant group-focus-within/thread-message:opacity-100 group-hover/thread-message:opacity-100 pointer-coarse:opacity-100"
      >
        {own && time != null ? (
          <span className="px-1 tabular-nums">{time}</span>
        ) : null}
        {own && onEdit ? (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Edit message"
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" strokeWidth={1.5} />
          </Button>
        ) : null}
        {text.trim() ? (
          <CopyButton
            value={markdownAsShown(text, chipResolver)}
            variant="ghost"
            size="icon-xs"
            copyLabel="Copy message"
          />
        ) : null}
      </div>
    </div>
  );
}

/** Props accepted by `ThreadReplyActions`. */
export interface ThreadReplyActionsProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The reply's text, as Markdown, for Copy. */
  text: string;
  /** React with an emoji. @default undefined */
  onReact?: (emoji: string) => void;
  /** Quote the reply into the composer (`QuotedReplyChip`). @default undefined */
  onQuote?: () => void;
  /** Try a reply that failed again; shown only on one that failed. @default undefined */
  onRetry?: () => void;
  /**
   * Show only on hover or focus of the reply whose root carries `group/thread-reply` (always on
   * touch); `false` keeps them in view.
   * @default true
   */
  revealOnHover?: boolean;
}

/**
 * An agent reply's actions, in their fixed order: React, Copy, Quote, and Retry on a reply that
 * failed. The caller supplies the handlers; an action without one is left out. They show on hover
 * or focus of the reply (always on touch) when the reply's root carries `group/thread-reply`.
 *
 * @example
 * <div className="group/thread-reply">
 *   <MarkdownView>{reply.text}</MarkdownView>
 *   <ThreadReplyActions text={reply.text} onReact={react} onQuote={quote} />
 * </div>
 */
function ThreadReplyActions({
  text,
  onReact,
  onQuote,
  onRetry,
  revealOnHover = true,
  className,
  ...props
}: ThreadReplyActionsProps) {
  const chipResolver = useInlineChipResolver();
  return (
    <div
      data-slot="thread-reply-actions"
      className={cn(
        "flex items-center gap-1 text-muted-foreground",
        revealOnHover &&
          "opacity-0 transition-opacity duration-instant group-focus-within/thread-reply:opacity-100 group-hover/thread-reply:opacity-100 pointer-coarse:opacity-100 has-aria-expanded:opacity-100",
        className,
      )}
      {...props}
    >
      {onReact ? <ReactionAdd onSelect={onReact} label="React" /> : null}
      <CopyButton
        value={markdownAsShown(text, chipResolver)}
        variant="ghost"
        size="icon-xs"
        copyLabel="Copy reply"
      />
      {onQuote ? (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Quote"
          onClick={onQuote}
        >
          <Quote aria-hidden="true" strokeWidth={1.5} />
        </Button>
      ) : null}
      {onRetry ? (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Retry"
          onClick={onRetry}
        >
          <RotateCcw aria-hidden="true" strokeWidth={1.5} />
        </Button>
      ) : null}
    </div>
  );
}

/** `true` for an `Agent` (DS-2), `false` for a `Person`. */
function isAgent(author: Person | Agent): author is Agent {
  return (
    !("kind" in author && author.kind !== undefined) &&
    "face" in author &&
    (author.status === "active" || author.status === "removed")
  );
}

/** Props accepted by `QuotedReplyChip`. */
export interface QuotedReplyChipProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Who wrote the quoted reply: a person (`PersonName`) or an agent (`AgentName`). */
  author: Person | Agent;
  /** The quoted reply's text: one line, cut by width, the whole of it in the tooltip. */
  text: string;
  /** Removes the quote; the composer keeps its text. */
  onRemove: () => void;
  /** Scrolls to the quoted message. @default undefined */
  onOpen?: () => void;
}

/**
 * The composer's chip for a quoted reply, above the input inside `ChatComposer`: a leading bar,
 * "Quoting <name>" and the reply's first words on one line, and × (Remove quote). The sent message
 * carries the quote as a Markdown blockquote; there is no chip in it.
 *
 * @example
 * <ChatComposer …>
 *   {quote ? <QuotedReplyChip author={scout} text={quote.text} onRemove={() => setQuote(null)} /> : null}
 *   <ChatComposerInput />
 * </ChatComposer>
 */
function QuotedReplyChip({
  author,
  text,
  onRemove,
  onOpen,
  className,
  ...props
}: QuotedReplyChipProps) {
  const name = isAgent(author) ? (
    <AgentName agent={author} variant="compact" />
  ) : (
    <PersonName person={author} variant="compact" />
  );
  // Read through the tokenizer and the provider: each mention by the words this reader may see,
  // in the line and its tooltip alike.
  const chipResolver = useInlineChipResolver();
  const shown = mentionLabels(markdownAsShown(text, chipResolver));
  const line = shown.replace(/\s+/g, " ").trim();
  return (
    <div
      data-slot="quoted-reply-chip"
      className={cn(
        "group/quoted-reply relative mx-2 mt-2 flex h-8 min-w-0 items-center gap-2 overflow-hidden rounded-control border-s-2 border-input bg-muted ps-2 pe-1 state-layer",
        className,
      )}
      {...props}
    >
      <Quote
        aria-hidden="true"
        strokeWidth={1.5}
        className="size-3.5 shrink-0 text-muted-foreground"
      />
      <span className="shrink-0 text-xs font-medium whitespace-nowrap text-foreground">
        Quoting {name}
      </span>
      {onOpen ? (
        <Button
          variant="link"
          size="xs"
          title={shown}
          onClick={onOpen}
          data-slot="quoted-reply-text"
          className="h-6 min-w-0 flex-1 justify-start px-0 font-normal text-muted-foreground hover:text-foreground"
        >
          <span className="min-w-0 truncate">{line}</span>
        </Button>
      ) : (
        <span
          data-slot="quoted-reply-text"
          title={shown}
          className="min-w-0 flex-1 truncate text-xs text-muted-foreground"
        >
          {line}
        </span>
      )}
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Remove quote"
              onClick={onRemove}
              className="shrink-0 opacity-0 transition-opacity duration-instant group-focus-within/quoted-reply:opacity-100 group-hover/quoted-reply:opacity-100 pointer-coarse:opacity-100"
            />
          }
        >
          <X aria-hidden="true" strokeWidth={1.5} />
        </TooltipTrigger>
        <TooltipContent>Remove quote</TooltipContent>
      </Tooltip>
    </div>
  );
}

/** Props accepted by `ThreadDayDivider`. */
export interface ThreadDayDividerProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Any moment of the day it heads. */
  date: DateInput;
  /**
   * The colour of the surface the thread scrolls over (`"var(--card)"` on a card). The stuck band
   * paints it and fades it out below, so messages pass cleanly under the day. @default "var(--background)"
   */
  surface?: string;
}

/**
 * The day between messages of different days: "Today", "Yesterday", then "Thursday, 24 September",
 * in the reader's zone. It sticks to the top of the message scroller, so the day of the messages on
 * screen stays in view; put it straight in `MessageScrollerContent`, not inside an item.
 *
 * @example
 * <MessageScrollerContent>
 *   <ThreadDayDivider date={day} />
 *   {messages.map((m) => <MessageScrollerItem key={m.id}>…</MessageScrollerItem>)}
 * </MessageScrollerContent>
 */
function ThreadDayDivider({
  date,
  className,
  surface = "var(--background)",
  style,
  ...props
}: ThreadDayDividerProps) {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  const options = { timeZone, dateFormat, now };
  const delta = dayDelta(date, options);
  const label =
    delta === 0
      ? "Today"
      : delta === -1
        ? "Yesterday"
        : formatLongDate(date, options);
  return (
    <div
      role="separator"
      aria-label={label}
      data-slot="thread-day-divider"
      className={cn(
        // Stuck, the band is the surface the thread scrolls over, never the page's own ground (a
        // dark band on a card), and a short fade below it lets the messages pass cleanly under.
        "sticky top-0 z-10 flex justify-center bg-(--thread-day-surface) py-1.5 text-xs font-medium text-muted-foreground",
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-3 after:bg-linear-to-b after:from-(--thread-day-surface) after:to-transparent",
        className,
      )}
      style={
        {
          "--thread-day-surface": surface,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

/** Props accepted by `ThreadJumpToLatest`. */
export type ThreadJumpToLatestProps = Omit<
  React.ComponentProps<typeof MessageScrollerButton>,
  "direction" | "children"
> & {
  /** Messages that arrived below the reader's place since they scrolled up. @default 0 */
  count?: number;
};

/**
 * Jump to latest: the message scroller's end button with the count of new messages beside the
 * arrow, named "Jump to latest, 3 new" (or "Jump to latest" with none). It shows while the reader
 * is away from the end. Put it inside `MessageScroller`.
 *
 * @example
 * <MessageScroller>
 *   <MessageScrollerViewport>…</MessageScrollerViewport>
 *   <ThreadJumpToLatest count={unseen} />
 * </MessageScroller>
 */
function ThreadJumpToLatest({
  count = 0,
  className,
  ...props
}: ThreadJumpToLatestProps) {
  const label = count > 0 ? `Jump to latest, ${count} new` : "Jump to latest";
  return (
    <MessageScrollerButton
      direction="end"
      size={count > 0 ? "sm" : "icon-sm"}
      aria-label={label}
      data-count={count > 0 ? count : undefined}
      className={cn("gap-1", className)}
      {...props}
    >
      <ArrowDown aria-hidden="true" />
      {count > 0 ? (
        <span aria-hidden="true" className="tabular-nums">
          {count}
        </span>
      ) : null}
    </MessageScrollerButton>
  );
}

export {
  ThreadMessage,
  ThreadReplyActions,
  QuotedReplyChip,
  ThreadDayDivider,
  ThreadJumpToLatest,
};
