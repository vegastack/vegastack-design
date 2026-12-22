// @vegastack side-chat@0.186.0 sha256-18dY+I/ZaPb9ZbYyYaj6o7px5ymh68Bn7ClTyhcxyZc=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  Check,
  CornerDownLeft,
  MessagesSquare,
  MoreHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerSubmit,
} from "@/components/ui/composer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MarkdownView } from "@/components/ui/markdown-view";
import { Skeleton } from "@/components/ui/skeleton";
import { ThreadMessage } from "@/components/ui/thread-message";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useOverflow } from "@/components/ui/use-overflow";

/* ------------------------------------------------------------------------------------------------
 * SideChat — a short aside with the agent about the thread, over the thread while the work carries
 * on. An agent reply's words can be added to the thread. Closed, it leaves one line ("Side thread · 3
 * messages") that reopens it. Three ways in: SideChatButton beside the composer, Start side thread
 * on the agent's AgentPromptLine, and Reply on a question.
 * ----------------------------------------------------------------------------------------------*/

/** One message in a side thread. */
export interface SideChatMessage {
  id: string;
  /** `user` — the person, on the right; `agent` — the agent's reply, as plain text. */
  role: "user" | "agent";
  /**
   * The message, as Markdown; an empty string draws no text, only `content`, and an agent reply
   * with none has no Add to main thread (it passes the words).
   */
  text: string;
  /**
   * What the message holds beyond its text, drawn by the app under it, as `MessageParts`' data
   * renderers are: a request, question, Draft or Review card (`ThreadBlock`), a file
   * (`FilePreview`). Held to the panel's width; what is wider scrolls inside it.
   * @default undefined
   */
  content?: React.ReactNode;
  /** An agent reply already added to the thread: its button reads Added. @default false */
  added?: boolean;
}

/** Props accepted by `SideChat`. */
export interface SideChatProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onSubmit"
> {
  /** Whether it is open. */
  open: boolean;
  /** Opens or closes it (the close button, Esc). */
  onOpenChange: (open: boolean) => void;
  /** The side thread's messages, oldest first. */
  messages: readonly SideChatMessage[];
  /** Sends a message; a rejection puts the text back. */
  onSend: (text: string) => void | boolean | Promise<unknown>;
  /** Adds an agent reply to the thread. */
  onAddToThread: (messageId: string) => void;
  /** A message is on its way or the agent is answering. @default false */
  pending?: boolean;
  /** The messages are loading. @default false */
  loading?: boolean;
  /** Why the last message didn't go, under the composer. @default undefined */
  error?: React.ReactNode;
}

/**
 * A floating panel over the thread, anchored to the thread view's bottom-right (put it in the
 * thread view's `relative` box): "Side thread" and close, the messages — the person's as
 * `ThreadMessage`, the agent's as plain text with Add to main thread on hover — and a compact composer.
 * 384px wide and at most 480px (70% of the viewport) tall; on a phone it spans the width less the
 * margins. Non-modal: the thread keeps working under it. Esc closes it (from the composer, the first Esc leaves
 * the text).
 *
 * @example
 * <SideChat open={open} onOpenChange={setOpen} messages={messages} onSend={send} onAddToThread={add} />
 *
 * @example
 * <SideChat open={open} onOpenChange={setOpen} onSend={send} onAddToThread={add}
 *   messages={[{ id: "a1", role: "agent", text: "", content: <ThreadRequestCard … /> }]} />
 */
function SideChat({
  open,
  onOpenChange,
  messages,
  onSend,
  onAddToThread,
  pending = false,
  loading = false,
  error,
  className,
  ...props
}: SideChatProps) {
  const titleId = React.useId();
  const endRef = React.useRef<HTMLDivElement>(null);
  // Focus goes back where it came from when the side thread closes: the button or line that opened
  // it, or, when that is gone, the closed side thread's line in the same thread.
  const wasOpen = React.useRef(false);
  const opener = React.useRef<HTMLElement | null>(null);
  const host = React.useRef<HTMLElement | null>(null);
  if (open && !wasOpen.current && typeof document !== "undefined")
    opener.current = document.activeElement as HTMLElement | null;
  React.useEffect(() => {
    if (!open && wasOpen.current) {
      const back = opener.current?.isConnected
        ? opener.current
        : host.current?.querySelector<HTMLElement>(
            '[data-slot="side-chat-line"]',
          );
      back?.focus();
    }
    wasOpen.current = open;
  }, [open]);
  React.useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [open, messages.length]);
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      data-slot="side-chat"
      ref={(node) => {
        if (node) host.current = node.parentElement;
      }}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (event.defaultPrevented) {
          // The composer spends the first Escape on leaving its text, a frame later, for nowhere:
          // focus stays in here, so the next one closes the side thread.
          const panel = event.currentTarget;
          requestAnimationFrame(() => {
            if (document.activeElement === document.body)
              panel.focus({ preventScroll: true });
          });
          return;
        }
        event.stopPropagation();
        onOpenChange(false);
      }}
      className={cn(
        "outline-none",
        "absolute end-4 bottom-4 z-50 flex max-h-[min(480px,70dvh)] w-96 max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-overlay border border-popover-border bg-popover text-popover-foreground shadow-lg surface-popup",
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-state ease-enter",
        className,
      )}
      {...props}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 ps-4 pe-2">
        <h2 id={titleId} className="flex-1 text-sm font-semibold">
          Side thread
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close side thread"
          onClick={() => onOpenChange(false)}
        >
          <X aria-hidden="true" strokeWidth={1.5} />
        </Button>
      </div>
      <div
        data-slot="side-chat-messages"
        role="log"
        aria-busy={loading || undefined}
        className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-3"
      >
        {loading ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton className="h-8 w-2/3 self-end rounded-bubble" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        ) : messages.length === 0 ? (
          <p
            data-slot="side-chat-empty"
            className="my-auto text-center text-sm text-muted-foreground"
          >
            Ask anything about this thread. The work carries on.
          </p>
        ) : (
          messages.map((message) =>
            message.role === "user" ? (
              message.content != null ? (
                <div
                  key={message.id}
                  data-slot="side-chat-message"
                  className="flex min-w-0 flex-col gap-2"
                >
                  {message.text ? (
                    <ThreadMessage side="own" text={message.text} />
                  ) : null}
                  <SideChatContent>{message.content}</SideChatContent>
                </div>
              ) : (
                <ThreadMessage
                  key={message.id}
                  side="own"
                  text={message.text}
                />
              )
            ) : (
              <div
                key={message.id}
                data-slot="side-chat-reply"
                className="group/side-chat-reply flex min-w-0 flex-col gap-1"
              >
                {message.text ? (
                  <MarkdownView typeScale="compact" untrusted>
                    {message.text}
                  </MarkdownView>
                ) : null}
                {message.content != null ? (
                  <SideChatContent>{message.content}</SideChatContent>
                ) : null}
                {/* Add to main thread passes the reply's words: one with none (a card, a file) has nothing to pass. */}
                {message.text.trim() ? (
                  <>
                    {/* Once added, the reply says so in words: a lone check reads as nothing. */}
                    {message.added ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        data-added=""
                        aria-disabled
                        className="-ms-2 self-start text-muted-foreground pointer-coarse:hidden"
                      >
                        <Check
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="text-check"
                        />
                        Added to the main thread
                      </Button>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Add to main thread"
                              onClick={() => onAddToThread(message.id)}
                              className="opacity-0 transition-opacity duration-instant group-focus-within/side-chat-reply:opacity-100 group-hover/side-chat-reply:opacity-100 pointer-coarse:hidden"
                            />
                          }
                        >
                          <CornerDownLeft
                            aria-hidden="true"
                            strokeWidth={1.5}
                          />
                        </TooltipTrigger>
                        <TooltipContent>Add to main thread</TooltipContent>
                      </Tooltip>
                    )}
                    {/* On touch there is no hover: the action lives in the message's menu. */}
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Message actions"
                            data-slot="side-chat-reply-menu"
                            className="hidden pointer-coarse:inline-flex"
                          />
                        }
                      >
                        <MoreHorizontal aria-hidden="true" strokeWidth={1.5} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem
                          disabled={message.added}
                          onClick={() => onAddToThread(message.id)}
                        >
                          {message.added ? (
                            <Check aria-hidden="true" strokeWidth={1.5} />
                          ) : (
                            <CornerDownLeft
                              aria-hidden="true"
                              strokeWidth={1.5}
                            />
                          )}
                          {message.added
                            ? "Added to the main thread"
                            : "Add to main thread"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : null}
              </div>
            ),
          )
        )}
        <div ref={endRef} />
      </div>
      <div className="shrink-0 p-2 pt-0">
        <Composer
          onSubmit={onSend}
          state={pending ? "sending" : "idle"}
          error={error}
          autoFocus
        >
          <ComposerInput placeholder="Ask about this thread…" minRows={1} />
          <ComposerActions>
            <ComposerActionsEnd>
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </Composer>
      </div>
    </div>
  );
}

/**
 * A message's rich content in the panel: a column at the panel's width. A card wider than that
 * (a table, a long unbroken line) scrolls inside it instead of widening the panel; while it
 * overflows it is a named, focusable group, so a keyboard can scroll it (Safari doesn't put a
 * scroller in the tab order by itself).
 */
function SideChatContent({ children }: { children: React.ReactNode }) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const scrollable = useOverflow(node, { axis: "inline" });
  return (
    <div
      ref={setNode}
      data-slot="side-chat-content"
      data-scrollable={scrollable ? "" : undefined}
      role={scrollable ? "group" : undefined}
      aria-label={scrollable ? "Message content" : undefined}
      tabIndex={scrollable ? 0 : undefined}
      className="relative flex max-w-full min-w-0 flex-col gap-2 overflow-x-auto focus-visible:-outline-offset-2"
    >
      {children}
    </div>
  );
}

/** Props accepted by `SideChatLine`. */
export interface SideChatLineProps extends Omit<
  React.ComponentProps<"button">,
  "children"
> {
  /** How many messages the side thread holds. */
  count: number;
}

/**
 * The closed side thread's line in the thread: "Side thread · 3 messages". A click reopens it.
 *
 * @example
 * <SideChatLine count={3} onClick={() => setOpen(true)} />
 */
function SideChatLine({ count, className, ...props }: SideChatLineProps) {
  return (
    <Button
      variant="ghost"
      data-slot="side-chat-line"
      className={cn(
        "h-8 w-fit max-w-full justify-start gap-2 rounded-control bg-muted px-3 font-normal text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    >
      <MessagesSquare aria-hidden="true" strokeWidth={1.5} />
      <span className="truncate">
        Side thread · {count === 1 ? "1 message" : `${count} messages`}
      </span>
    </Button>
  );
}

/**
 * The composer's Side thread button, in `ChatComposerActionsStart`: ghost, 32px, with its icon.
 *
 * @example
 * <ChatComposerActionsStart><SideChatButton onClick={() => setOpen(true)} /></ChatComposerActionsStart>
 */
function SideChatButton({
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "children">) {
  return (
    <Button
      variant="ghost"
      data-slot="side-chat-button"
      className={cn("text-muted-foreground", className)}
      {...props}
    >
      <MessagesSquare aria-hidden="true" strokeWidth={1.5} />
      Side thread
    </Button>
  );
}

/** Props accepted by `AgentPromptLine`. */
export interface AgentPromptLineProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The agent's one sentence ("I read this as the Pune site — say if you meant Mumbai."). */
  text: React.ReactNode;
  /**
   * Starts a side thread about it. Without it the line draws no Start side thread: the sentence alone,
   * for a reader who can't write in the thread.
   * @default undefined
   */
  onStart?: () => void;
  /** The reading it went with, once settled without a side thread: "Went with: <reading>". @default undefined */
  wentWith?: React.ReactNode;
}

/**
 * The agent's prompt in the thread: its one sentence and Start side thread, on a hairline line. When
 * the person didn't start one it settles to "Went with: <best reading>". With no `onStart` (a reader
 * who can't write) it is the sentence alone.
 *
 * @example
 * <AgentPromptLine text="I read this as the Pune site." onStart={() => openSideChat()} />
 *
 * @example
 * <AgentPromptLine text="I read this as the Pune site." />
 */
function AgentPromptLine({
  text,
  onStart,
  wentWith,
  className,
  ...props
}: AgentPromptLineProps) {
  if (wentWith != null)
    return (
      <p
        data-slot="agent-prompt-line"
        data-state="settled"
        className={cn("px-1 text-sm text-muted-foreground", className)}
        {...props}
      >
        Went with: {wentWith}
      </p>
    );
  return (
    <div
      data-slot="agent-prompt-line"
      data-state="open"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-block bg-chat-card px-3 py-2 text-sm",
        className,
      )}
      {...props}
    >
      <p className="min-w-0 flex-1 text-foreground">{text}</p>
      {onStart ? (
        <Button variant="outline" size="sm" onClick={onStart}>
          Start side thread
        </Button>
      ) : null}
    </div>
  );
}

export { SideChat, SideChatLine, SideChatButton, AgentPromptLine };
