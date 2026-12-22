// @vegastack thread-message@0.187.0 sha256-SM2VPeMt6rkyHhnsCj7DoMnUPaTP9+hrVwVSa5nA2LY=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowDown, Clock3, Pencil, Quote, RotateCcw, X } from "lucide-react";

import { agentFaceFor, type AgentFaceSpec } from "@/components/ui/agent-face";
import {
  AgentName,
  PersonName,
  type Agent,
} from "@/components/ui/person-hover-card";
import { Button } from "@/components/ui/button";
import { FileTile } from "@/components/ui/file-tile";
import { CopyButton } from "@/components/ui/copy-button";
import {
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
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

/* ------------------------------------------------------------------------------------------------
 * ThreadMessage — a person's message in a thread. Your own sit on the right in a soft tint of the
 * agent's own colour (COL-35, decision 71); other people's on the left under their name, on the
 * quiet muted ground. AgentScope sets that colour for everything inside a thread.
 * ThreadReplyActions (old, merged into `ReplyRow`) are an agent reply's actions, QuotedReplyChip the
 * composer's chip for a quoted reply, and ThreadDayDivider the day that stays in view while the
 * thread scrolls.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `AgentScope`. */
export interface AgentScopeProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * The agent whose thread this is: its face's palette (`agentFaceFor`, so an agent with no stored
   * face still has its stable one) colours what is inside. `null` leaves the accent.
   */
  agent: { name: string; face?: AgentFaceSpec | null } | null;
}

/**
 * Scopes a thread to its agent (COL-35, decision 71): it sets `--agent` (the face's deep tone, for
 * light) and `--agent-hi` (its bright tone, for dark), and your bubble, its clamp fade and the
 * line art inside take that colour. Outside a scope they fall back to the accent (`unread`). It
 * draws no box of its own (`display: contents`).
 *
 * @example
 * <AgentScope agent={agent}>
 *   <div className="thread-rhythm">
 *     <ThreadMessage text={ask} />
 *   </div>
 * </AgentScope>
 */
function AgentScope({ agent, className, style, ...props }: AgentScopeProps) {
  const palette = agent ? agentFaceFor(agent).palette : null;
  return (
    <div
      data-slot="agent-scope"
      data-palette={palette ?? undefined}
      className={cn("contents", className)}
      style={
        palette
          ? ({
              "--agent": `var(--face-${palette}-deep)`,
              "--agent-hi": `var(--face-${palette}-b)`,
              ...style,
            } as React.CSSProperties)
          : style
      }
      {...props}
    />
  );
}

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

/** The chat type (TYP-21, `text-chat`: 15/24 on web, 12 between paragraphs). */
const CHAT_TYPE = "text-chat [&_p]:my-3";
/** The quiet lines under a bubble (13/20, `text-small`). */
const SMALL_TYPE = "text-small";

/**
 * The bubble's ground (COL-35, the `bubble-tint` utility, which sets `--bubble-tint`): the agent's colour at 8% in light and 15% in dark
 * over the page, the accent (`unread`) outside an agent scope. The clamp fade reads the same
 * property, so it fades into the bubble's own tint. Someone else's message is on `muted`.
 */
const OWN_TINT = "bubble-tint";
const OTHER_TINT = "[--bubble-tint:var(--muted)] bg-(--bubble-tint)";
/** Sent while it works: no ground, a hairline; a clamp fade melts into the page. */
const QUEUED_TINT =
  "[--bubble-tint:var(--background)] bg-transparent shadow-[inset_0_0_0_1px_var(--thread-hairline)]";

/** Props accepted by `ThreadMessage`. */
export interface ThreadMessageProps {
  /** What the person wrote, as Markdown (the composer's stored form). */
  text: string;
  /** `own` — the reader's message, on the right; `other` — someone else's, on the left under their name. @default "own" */
  side?: "own" | "other";
  /** Who wrote it; named above an `other` message. @default undefined */
  author?: Person;
  /** Files attached to the message, above it in one row of 56px tiles: pictures as thumbnails, other files as neutral `FileTile mono`. @default undefined */
  files?: readonly ThreadMessageFile[];
  /** Opens an attached file. @default undefined */
  onOpenFile?: (file: ThreadMessageFile) => void;
  /**
   * `chat` — the thread's reading type (TYP-21: 15/24, 12 between paragraphs); `default` — the
   * compact 14 px body, for a dense surface.
   * @default "chat"
   */
  typeScale?: "default" | "chat";
  /** Lines shown before the message fades, in its own tint, into "Show more". @default 9 */
  clampLines?: number;
  /**
   * @deprecated Use `clampLines`; read when `clampLines` is not set. Removed in R2 (DS-3.11).
   * @default undefined
   */
  maxLines?: number;
  /** Edit the message (the source goes back into the composer); own messages only. @default undefined */
  onEdit?: () => void;
  /** When it was sent, already formatted ("14:02"): on hover for your own, beside the name for others. @default undefined */
  time?: React.ReactNode;
  /**
   * Sent while the agent works: a transparent bubble with a hairline, and "Read at its next step"
   * under it until the agent takes it.
   * @default false
   */
  queued?: boolean;
  /** Takes a queued message back; shows "Take back" beside its line. @default undefined */
  onTakeBack?: () => void;
  /** Where a mention links to; passed to the Markdown view. @default undefined */
  mentionHref?: React.ComponentProps<typeof MarkdownView>["mentionHref"];
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * A person's message in a thread: their Markdown rendered (mentions as chips), its files as 56px tiles
 * 6 above it, in a bubble (`rounded-bubble`, 16 × 10 padding, at most 82% wide). Your own sit on
 * the right in the agent's tint (inside an `AgentScope`; the accent outside one); someone else's on
 * the left under their name, on `muted`. A long message clamps at nine lines, fading in the
 * bubble's own tint into "Show more", which opens it in place. On hover or focus (always on touch)
 * your own show the time, Copy and Edit 6 under the bubble, flush with its edge, without reserving
 * a row; others' show Copy. Its root carries `data-turn="you"` for the `thread-rhythm`.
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
  typeScale = "chat",
  clampLines: clampLinesProp,
  maxLines,
  onEdit,
  time,
  queued = false,
  onTakeBack,
  mentionHref,
  className,
}: ThreadMessageProps) {
  const clampLines = clampLinesProp ?? maxLines ?? 9;
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [fullHeight, setFullHeight] = React.useState<number | null>(null);
  const bodyId = React.useId();
  const chipResolver = useInlineChipResolver();
  const own = side === "own";
  const chat = typeScale === "chat";

  React.useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => {
      const inner = body.firstElementChild as HTMLElement | null;
      const full = inner?.scrollHeight ?? body.scrollHeight;
      const lineHeight = parseFloat(getComputedStyle(body).lineHeight) || 20;
      setFullHeight(full);
      setOverflows(full > lineHeight * clampLines + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (body.firstElementChild) observer.observe(body.firstElementChild);
    return () => observer.disconnect();
  }, [text, clampLines]);

  const clipped = overflows && !open;
  const align = own ? "justify-end" : "justify-start";

  return (
    <div
      data-slot="thread-message"
      data-side={side}
      data-turn={own ? "you" : undefined}
      data-queued={queued ? "" : undefined}
      className={cn(
        "group/thread-message relative flex min-w-0 flex-col",
        own ? "items-end" : "items-start",
        className,
      )}
    >
      {!own ? (
        <div
          data-slot="thread-message-author"
          className="mb-1 flex min-w-0 items-baseline gap-2 px-1 text-xs"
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
      {files?.length ? (
        // What you attached: the composer's 56px tiles, above the bubble on its side; each opens
        // the viewer. A picture keeps its box before it loads (T2).
        <div
          data-slot="thread-message-files"
          className={cn(
            "mb-1.5 flex max-w-[82%] flex-wrap gap-2 corner-scope [--corner-outer:var(--corner-composer-inner)]",
            align,
          )}
        >
          {files.map((file) => {
            const name = nameOf(file);
            const picture = file.mediaType.startsWith("image/") && !!file.url;
            return (
              <Button
                key={file.url}
                variant="ghost"
                data-slot="thread-message-file"
                data-kind={picture ? "image" : "file"}
                onClick={onOpenFile ? () => onOpenFile(file) : undefined}
                aria-label={`Open ${name ?? (picture ? "image" : "file")}`}
                title={name}
                className="relative size-14 overflow-hidden rounded-(--corner-inner) p-0"
              >
                {picture ? (
                  <>
                    <img
                      src={file.url}
                      alt=""
                      width={56}
                      height={56}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--thread-hairline)]"
                    />
                  </>
                ) : (
                  <FileTile
                    aria-hidden
                    mono
                    contentType={file.mediaType}
                    name={name}
                    size={44}
                    className="size-full rounded-none"
                  />
                )}
              </Button>
            );
          })}
        </div>
      ) : null}
      {text.trim() ? (
        <div
          data-slot="thread-message-content"
          className={cn(
            "relative max-w-[82%] min-w-0 rounded-bubble px-(--bubble-padding-x) py-(--bubble-padding-y) text-foreground",
            queued ? QUEUED_TINT : own ? OWN_TINT : OTHER_TINT,
            chat ? CHAT_TYPE : "text-sm leading-6",
          )}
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
                  "--vs-bubble-lines": clampLines,
                  maxHeight:
                    open && fullHeight != null ? fullHeight : undefined,
                } as React.CSSProperties
              }
              className={cn(
                "min-w-0 overflow-hidden transition-[max-height] duration-state ease-enter wrap-break-word",
                !open && "max-h-[calc(var(--vs-bubble-lines)*1lh)]",
              )}
            >
              <MarkdownView
                untrusted
                typeScale="compact"
                mentionHref={mentionHref}
                className={chat ? CHAT_TYPE : undefined}
              >
                {text}
              </MarkdownView>
            </div>
            {clipped ? (
              <div
                aria-hidden="true"
                data-slot="thread-message-fade"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-(--bubble-tint) to-transparent"
              />
            ) : null}
          </div>
          {clipped ? (
            // "Show more" opens the message in place: it grows downwards, so the reader's place holds.
            <Button
              variant="link"
              size="xs"
              aria-expanded={false}
              aria-controls={bodyId}
              onClick={() => setOpen(true)}
              className={cn(
                "mt-1 h-auto px-0 font-medium text-muted-foreground no-underline hover:text-foreground",
                SMALL_TYPE,
              )}
              data-slot="thread-message-more"
            >
              Show more
            </Button>
          ) : null}
        </div>
      ) : null}
      {queued ? (
        <p
          data-slot="thread-message-queued"
          className={cn(
            "mt-1 flex items-center gap-1.5 text-muted-foreground",
            SMALL_TYPE,
          )}
        >
          <Clock3 aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
          Read at its next step
          {onTakeBack ? (
            <>
              <span aria-hidden="true">·</span>
              <Button
                variant="link"
                size="xs"
                onClick={onTakeBack}
                className={cn("h-auto px-0 text-link", SMALL_TYPE)}
                data-slot="thread-message-take-back"
              >
                Take back
              </Button>
            </>
          ) : null}
        </p>
      ) : (
        // Under the bubble, 6 below it, the glyphs flush with its edge; shown on hover or focus
        // inside the turn gap, so it never reserves a row.
        <div
          data-slot="thread-message-actions"
          className={cn(
            "absolute top-full flex items-center gap-0.5 pt-1.5 text-xs text-muted-foreground opacity-0 transition-opacity duration-instant group-focus-within/thread-message:opacity-100 group-hover/thread-message:opacity-100 pointer-coarse:opacity-100",
            own ? "end-0 -me-1.5" : "start-0 -ms-1.5",
          )}
        >
          {own && time != null ? (
            <span className="me-1 tabular-nums">{time}</span>
          ) : null}
          {text.trim() ? (
            <CopyButton
              value={markdownAsShown(text, chipResolver)}
              variant="ghost"
              size="icon-sm"
              copyLabel="Copy message"
            />
          ) : null}
          {own && onEdit ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Edit message"
              onClick={onEdit}
            >
              <Pencil aria-hidden="true" strokeWidth={1.5} />
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

/**
 * Props accepted by `ThreadReplyActions`.
 * @deprecated Use `ReplyRowProps` from message-parts (DS-2.38); retires in R2.
 */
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
 * @deprecated Merged into `ReplyRow` (message-parts, DS-2.38): Copy · Try again · 👍 · 👎 · ⋯ with
 * Quote and React; retires in R2.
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
          aria-label="Try again"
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

/**
 * Props accepted by `QuotedReplyChip`.
 * @deprecated Use `ComposerQuoteProps` (`composer`).
 */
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
 * @deprecated Use `ComposerQuote` (`composer`), which wraps the quote inside the card instead of
 * cutting it to one line in the attachments row. Kept until the apps have moved.
 *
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
  const shown = useShownText()(text);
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
  // The long date until the browser's clock is known: the server's day may not be the reader's.
  const options = { timeZone, dateFormat, now: now ?? date };
  const delta = now === undefined ? null : dayDelta(date, options);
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
 * Jump to latest: the message scroller's end button as a glass pill, "↓ 3 new" (the arrow alone with
 * none new), centred 8px above the scroller's foot, where the composer starts. It is named "Jump to
 * latest, 3 new", shows while the reader is away from the end and goes at it. Put it inside
 * `MessageScroller`.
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
          {count} new
        </span>
      ) : null}
    </MessageScrollerButton>
  );
}

export {
  AgentScope,
  ThreadMessage,
  ThreadReplyActions,
  QuotedReplyChip,
  ThreadDayDivider,
  ThreadJumpToLatest,
};
