// @vegastack thread-message@0.196.0 sha256-kVgw9UO9V4YzlJrVR6s5A9jWnYZ5Ouhy1g5WHgZqHVo=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowDown, Pencil, Quote, X } from "lucide-react";

import { agentFaceFor, type AgentFaceSpec } from "@/components/ui/agent-face";
import {
  AgentName,
  PersonName,
  type Agent,
} from "@/components/ui/person-hover-card";
import { Button } from "@/components/ui/button";
import { FileGlyph, FileTile } from "@/components/ui/file-tile";
import { useShownText } from "@/components/ui/inline-chip";
import { MarkdownView } from "@/components/ui/markdown-view";
import {
  MessageScrollerButton,
  MessageScrollerProvider,
} from "@/components/ui/message-scroller";
import { ReplyRow } from "@/components/ui/message-parts";
import type { UseStickToBottomResult } from "@/components/ui/use-stick-to-bottom";
import type { Person } from "@/components/ui/person-avatar";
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
 * QuotedReplyChip is the composer's chip for a quoted reply, and ThreadDayDivider the day that stays in view while the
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

/** How many files a message shows as tiles; more stand as one pile. */
const MAX_TILES = 6;
/** How many names the opened pile lists before "and N more". */
const PILE_NAMES = 8;

/** Many files on one message: three tiles and a count, a button that opens to their names. */
function FilePile({
  files,
  own,
  onOpenFile,
}: {
  files: readonly ThreadMessageFile[];
  own: boolean;
  onOpenFile?: (file: ThreadMessageFile) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [all, setAll] = React.useState(false);
  const listId = React.useId();
  const listRef = React.useRef<HTMLUListElement>(null);
  const listed = all ? files : files.slice(0, PILE_NAMES);
  const rest = files.length - listed.length;
  return (
    <div
      data-slot="thread-message-pile"
      className={cn(
        "mb-2 flex max-w-full min-w-0 flex-col gap-2",
        own ? "items-end" : "items-start",
      )}
    >
      <Button
        variant="ghost"
        data-disclosure=""
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen(!open)}
        className="h-11 gap-2.5 rounded-item px-1.5 font-normal aria-expanded:bg-transparent"
      >
        <span aria-hidden="true" className="isolate flex">
          {files.slice(0, 3).map((file, index) => (
            <FileTile
              key={file.url}
              contentType={file.mediaType}
              name={nameOf(file)}
              size={32}
              // The first stands in front: each next one is under the one before it.
              className={cn(
                "relative shadow-[0_0_0_2px_var(--background)]",
                index === 0 ? "z-20" : index === 1 ? "z-10 -ms-2" : "-ms-2",
              )}
            />
          ))}
        </span>
        {files.length} files
      </Button>
      {open ? (
        <ul
          ref={listRef}
          id={listId}
          aria-label="Files"
          tabIndex={-1}
          className={cn(
            "outline-none w-72 max-w-full rounded-card border border-chat-hairline px-3 py-2",
            SMALL_TYPE,
          )}
        >
          {listed.map((file) => {
            const name = nameOf(file) ?? "File";
            return (
              <li key={file.url} className="min-w-0">
                {onOpenFile ? (
                  <Button
                    variant="link"
                    onClick={() => onOpenFile(file)}
                    className={cn(
                      "h-6 max-w-full justify-start rounded-inline px-0 font-normal text-foreground pointer-coarse:h-11 pointer-coarse:after:content-none",
                      SMALL_TYPE,
                    )}
                  >
                    <span className="min-w-0 truncate">{name}</span>
                  </Button>
                ) : (
                  <span className="block truncate leading-6">{name}</span>
                )}
              </li>
            );
          })}
          {rest > 0 ? (
            <li>
              <Button
                variant="inline"
                onClick={() => {
                  setAll(true);
                  // The button goes with its press: the list keeps the focus.
                  listRef.current?.focus();
                }}
                className={cn("h-6 font-normal", SMALL_TYPE)}
              >
                and {rest} more
              </Button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}

/** Props accepted by `ThreadMessage`. */
export interface ThreadMessageProps {
  /** What the person wrote, as Markdown (the composer's stored form). */
  text: string;
  /** `own` — the reader's message, on the right; `other` — someone else's, on the left under their name. @default "own" */
  side?: "own" | "other";
  /** Who wrote it; named above an `other` message. @default undefined */
  author?: Person;
  /** Files attached to the message, above it in one row, 56px high: a picture as its thumbnail, any other file as its glyph and name. More than six stand as one pile that opens to their names. @default undefined */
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
  /** Edit the message (the source goes back into the composer); own messages only. @default undefined */
  onEdit?: () => void;
  /** More actions in the message's own row, after Copy and Edit: `ReactionAdd`. The row gives each its size. @default undefined */
  actions?: React.ReactNode;
  /** The message's reactions (`Reactions showAdd={false}`): beside the row at the bubble's edge, and on touch under it. Nothing drawn takes no room. @default undefined */
  reactions?: React.ReactNode;
  /** When it was sent, already formatted ("14:02"): on hover for your own, beside the name for others. @default undefined */
  time?: React.ReactNode;
  /**
   * Sent while the agent works: a transparent bubble with a hairline, and "Answering next" under it
   * until the agent takes it.
   * @default false
   */
  queued?: boolean;
  /** Where a mention links to; passed to the Markdown view. @default undefined */
  mentionHref?: React.ComponentProps<typeof MarkdownView>["mentionHref"];
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * A person's message in a thread: their Markdown rendered (mentions as chips), its files 6 above
 * it (a picture as a 56px thumbnail, any other file named; more than six as one pile that opens to their names), in a bubble (`rounded-bubble`, 16 × 10 padding, at most 82% wide). Your own sit on
 * the right in the agent's tint (inside an `AgentScope`; the accent outside one); someone else's on
 * the left under their name, on `muted`. A long message clamps at nine lines, fading in the
 * bubble's own tint into "Show more", which opens it in place. On hover or focus your own show the
 * time, Copy and Edit 6 under the bubble, flush with its edge, without reserving a row; others' show
 * Copy. On touch the row is always there and takes its room, so nothing under it is covered.
 * `actions` puts more in that row (Add reaction) and `reactions` shows the pills; with either, the row
 * keeps its room for a mouse too, so the next message never covers it. Its root carries `data-turn="you"` for the `thread-rhythm`.
 *
 * @example
 * <ThreadMessage text={message.text} time="14:02" onEdit={edit}
 *   actions={<ReactionAdd onSelect={react} />}
 *   reactions={<Reactions reactions={message.reactions} onToggle={react} showAdd={false} />} />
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
  clampLines = 9,
  onEdit,
  actions,
  reactions,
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

  const shares = Boolean(actions || reactions);
  // The replies' own row: 6 under the bubble, its glyphs flush with its edge. For a mouse it shows in
  // the turn gap and gives its 30px back, so it never reserves a row. On touch it is always in view, so
  // it keeps its room, and 10px round it for its buttons' 44px targets.
  const row =
    text.trim() || actions || (own && (onEdit || time != null)) ? (
      <ReplyRow
        align={own ? "end" : "start"}
        label="Message actions"
        time={own ? time : undefined}
        text={text}
        className={cn(
          "pointer-coarse:my-2.5",
          shares ? "shrink-0" : "-mb-7.5",
          // For this message alone: it may stand inside an answer, whose row shows for the answer.
          "opacity-0 transition-opacity duration-quick ease-enter group-focus-within/thread-message:opacity-100 group-hover/thread-message:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100",
        )}
      >
        {own && onEdit ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit message"
                  onClick={onEdit}
                />
              }
            >
              <Pencil aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>
        ) : null}
        {actions}
      </ReplyRow>
    ) : null;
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
      {files && files.length > MAX_TILES ? (
        <FilePile files={files} own={own} onOpenFile={onOpenFile} />
      ) : files?.length ? (
        // What you attached, above the bubble on its side; each opens the viewer. A picture is the
        // composer's 56px tile and keeps its box before it loads (T2); any other file says its name,
        // as glyphs alone can't tell two sheets apart.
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
                className={cn(
                  "relative h-14 overflow-hidden rounded-(--corner-inner)",
                  picture
                    ? "w-14 p-0"
                    : "max-w-60 min-w-0 justify-start gap-2.5 bg-file-mono px-3.5 text-start font-normal whitespace-normal",
                )}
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
                  <>
                    <FileGlyph
                      contentType={file.mediaType}
                      name={name}
                      size={20}
                      className="size-5 text-file-mono-ink"
                    />
                    <span className="line-clamp-2 min-w-0 text-small wrap-anywhere">
                      {name ?? "File"}
                    </span>
                  </>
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
            "mt-1 text-muted-foreground pointer-coarse:text-chat",
            SMALL_TYPE,
          )}
        >
          Answering next
        </p>
      ) : shares ? (
        // With `actions` or `reactions` the row keeps its room for a mouse too: what follows may be 8px
        // away. One line then: the pills flush with the bubble's edge, the row beside them on hover, so
        // no hole shows. On touch the row is always in view and the pills go under it, 18px off, so no
        // two 44px targets meet.
        <div
          data-slot="thread-message-foot"
          className={cn(
            "flex w-full min-w-0 items-start gap-3 pointer-coarse:flex-col pointer-coarse:gap-0",
            own && "justify-end pointer-coarse:items-end",
          )}
        >
          {row}
          {reactions ? (
            <div
              data-slot="thread-message-reactions"
              className={cn(
                "mt-1.5 flex min-w-0 empty:hidden pointer-coarse:mt-2.5 pointer-coarse:mb-2 pointer-coarse:max-w-[82%]",
                own ? "*:justify-end" : "order-first pointer-coarse:order-none",
              )}
            >
              {reactions}
            </div>
          ) : null}
        </div>
      ) : (
        row
      )}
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
 * The composer's chip for a quoted reply, above the input inside `Composer`: a leading bar,
 * "Quoting <name>" and the reply's first words on one line, and × (Remove quote). The sent message
 * carries the quote as a Markdown blockquote; there is no chip in it.
 *
 * @example
 * <Composer …>
 *   {quote ? <QuotedReplyChip author={scout} text={quote.text} onRemove={() => setQuote(null)} /> : null}
 *   <ComposerInput />
 * </Composer>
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
  /**
   * `useStickToBottom`'s own answer, where the page or a plain box scrolls the thread: the button
   * then shows by it, and needs no `MessageScroller` around it.
   * @default undefined
   */
  atBottom?: boolean;
  /** `useStickToBottom`'s own, with `atBottom`: goes to the end, smoothly. @default undefined */
  scrollToBottom?: UseStickToBottomResult<
    HTMLElement,
    HTMLElement
  >["scrollToBottom"];
};

/**
 * Jump to latest: the message scroller's end button as a glass pill, "↓ 3 new" (the arrow alone with
 * none new), centred 8px above the scroller's foot, where the composer starts. It is named "Jump to
 * latest, 3 new", shows while the reader is away from the end and goes at it. Put it inside
 * `MessageScroller`, or give it what `useStickToBottom` returns where something else scrolls; in a
 * `ComposerDock`, at any depth, it stands 8px over the composer.
 *
 * @example
 * <MessageScroller>
 *   <MessageScrollerViewport>…</MessageScrollerViewport>
 *   <ThreadJumpToLatest count={unseen} />
 * </MessageScroller>
 *
 * @example
 * const { attachContent, atBottom, scrollToBottom } = useStickToBottom({ scroller: "page" });
 * <ComposerDock>
 *   <ThreadJumpToLatest count={unseen} atBottom={atBottom} scrollToBottom={scrollToBottom} />
 *   <Composer />
 * </ComposerDock>
 */
function ThreadJumpToLatest({
  count = 0,
  atBottom,
  scrollToBottom,
  className,
  onClick,
  ...props
}: ThreadJumpToLatestProps) {
  const own = atBottom !== undefined;
  const button = (
    <MessageScrollerButton
      aria-label={count > 0 ? `Jump to latest, ${count} new` : "Jump to latest"}
      size={count > 0 ? "sm" : "icon-sm"}
      data-count={count > 0 ? count : undefined}
      className={cn("gap-1", className)}
      {...(own
        ? {
            "data-active": !atBottom,
            inert: atBottom,
            tabIndex: atBottom ? -1 : 0,
            // On the button itself: the scroller's part hears a press only while its own engine
            // has somewhere to go, and here there is none.
            render: (
              <Button
                variant="ghost"
                size={count > 0 ? "sm" : "icon-sm"}
                onClick={(event) => {
                  onClick?.(event as React.MouseEvent<HTMLButtonElement>);
                  if (event.defaultPrevented) return;
                  // Focus is not left on a button that goes.
                  event.currentTarget.blur();
                  scrollToBottom?.({ behavior: "smooth" });
                }}
              />
            ),
          }
        : { onClick })}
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
  // The part reads a scroller's engine; an empty one of its own says nothing.
  return own ? (
    <MessageScrollerProvider>{button}</MessageScrollerProvider>
  ) : (
    button
  );
}

export {
  AgentScope,
  ThreadMessage,
  QuotedReplyChip,
  ThreadDayDivider,
  ThreadJumpToLatest,
};
