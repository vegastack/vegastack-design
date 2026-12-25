// @vegastack chat-card@0.205.10 sha256-zbYDXkdoe0SAkBrdksskwnqZ7jkOZZwucVhF/euu3c4=

import * as React from "react";
import { cn } from "@vegastack/design";

/** Props accepted by `ChatCard`. */
export interface ChatCardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** A ref to the card's element. @default undefined */
  ref?: React.Ref<HTMLElement>;
  /** The header's title, 14px semibold. @default undefined */
  title?: React.ReactNode;
  /** Quiet words after the title ("4 steps", "Waiting for you"). @default undefined */
  meta?: React.ReactNode;
  /** Something at the header's far end: a menu, a count, a close. @default undefined */
  aside?: React.ReactNode;
  /** The card's actions, in a row under the body. @default undefined */
  actions?: React.ReactNode;
  /** One muted line under everything ("Only you can see this"). @default undefined */
  footnote?: React.ReactNode;
  /** `section` for a card with a title, `div` inside a list. @default "section" */
  as?: "section" | "div";
}

/**
 * The one card surface in agent UI (COL-25), for something a person acts on or opens — a waiting
 * request, question or plan, the task list, a file preview. Everything else in a chat is a flat
 * line. A faint fill one step off the page and a hairline, the same in light and dark, the card
 * corner (`rounded-card`), 16px padding (12px under 640px), no shadow.
 *
 * @example
 * <ChatCard title="Send this email?" meta="Gmail · sm@vegastack.com" actions={<Button>Allow once</Button>}>
 *   Weekly summary to the sales team.
 * </ChatCard>
 */
function ChatCard({
  title,
  meta,
  aside,
  actions,
  footnote,
  as: Element = "section",
  className,
  children,
  ref,
  ...props
}: ChatCardProps) {
  const header = title != null || meta != null || aside != null;
  return (
    <Element
      ref={ref as React.Ref<HTMLDivElement>}
      data-slot="chat-card"
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-card border border-chat-hairline bg-chat-card p-4 text-sm max-sm:p-3",
        className,
      )}
      {...props}
    >
      {header ? (
        <div
          data-slot="chat-card-header"
          className="flex min-w-0 items-baseline gap-2"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {title != null ? (
              <span
                data-slot="chat-card-title"
                className="min-w-0 font-semibold text-foreground"
              >
                {title}
              </span>
            ) : null}
            {meta != null ? (
              <span
                data-slot="chat-card-meta"
                className="min-w-0 text-xs text-muted-foreground tabular-nums"
              >
                {meta}
              </span>
            ) : null}
          </div>
          {aside != null ? (
            <div
              data-slot="chat-card-aside"
              className="flex shrink-0 items-center gap-1 self-center"
            >
              {aside}
            </div>
          ) : null}
        </div>
      ) : null}
      {children != null ? (
        <div data-slot="chat-card-body" className="min-w-0">
          {children}
        </div>
      ) : null}
      {actions != null ? (
        <div
          data-slot="chat-card-actions"
          className="flex min-w-0 flex-wrap items-center gap-2"
        >
          {actions}
        </div>
      ) : null}
      {footnote != null ? (
        <p
          data-slot="chat-card-footnote"
          className="min-w-0 text-xs text-muted-foreground"
        >
          {footnote}
        </p>
      ) : null}
    </Element>
  );
}

export { ChatCard };
