// @vegastack thread-block@0.205.10 sha256-oCcUHsJu3bt4FXsCQ+7eyjn9qmrkDIUKUtfhJfNNY6o=

import * as React from "react";
import { cn } from "@vegastack/design";

import type { Agent } from "@/components/ui/person-hover-card";

/**
 * "Made by" loads the agent's name (and its card) on first use: the chat parts that share this frame
 * mostly draw none, and must not carry the agent card's weight for it. The fallback is the plain
 * name, so nothing shifts when it arrives.
 */
const AgentName = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/person-hover-card").then((m) => ({
    default: m.AgentName,
  })),
);
import { Badge } from "@/components/ui/badge";
import { StatusGlyph, type ChatStatus } from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * ThreadBlock — the one frame of a reply's blocks in a thread (a Draft, a review, a file, a plan):
 * transparent with a hairline by default (never a slab: the thread's ground shows through), or one
 * tonal step (`surface="tonal"`) where it sits over a busy ground; the card corner, a header (the app's icon,
 * the title, a kind badge, quiet meta with the agent that made it, an aside), the body, the actions
 * and a footnote. Once acted on, a block settles into one muted line with a ✓ or ✗ and what
 * happened ("Sent to Priya · 14:02"), the same way a request settles. `ThreadBlockRow`, `ThreadBlockGroup` and
 * `formatChatDuration` (the lines of work inside a reply) live in thread-block-rows and are
 * re-exported here.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ThreadBlock`. */
export interface ThreadBlockProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** A ref to the block's element. @default undefined */
  ref?: React.Ref<HTMLElement>;
  /** The header's title, 14px semibold. @default undefined */
  title?: React.ReactNode;
  /** The app's logo (`ConnectionIcon`) or the kind's icon, before the title. @default undefined */
  icon?: React.ReactNode;
  /** What kind of block it is, as an outlined badge after the title ("Email draft", "Change", "Diagram"). @default undefined */
  kindLabel?: string;
  /** Quiet words after the title ("4 steps", "Waiting for you"). @default undefined */
  meta?: React.ReactNode;
  /** The agent that made it, named in the meta (`AgentName`). @default undefined */
  madeBy?: Agent | null;
  /** Something at the header's far end: a menu, a count, a close. @default undefined */
  aside?: React.ReactNode;
  /** The block's actions, in a row under the body; buttons at 32px. @default undefined */
  actions?: React.ReactNode;
  /**
   * Where the actions row sits: `end` (right, the reply blocks' footer) or `start` (a file preview's
   * row under its body). At the end the main button is last, and on a phone they share the width. @default "end"
   */
  actionsAlign?: "start" | "end";
  /** One muted line under everything ("Only you can see this"). @default undefined */
  footnote?: React.ReactNode;
  /** `section` for a block with a title, `div` inside a list. @default "section" */
  as?: "section" | "div";
  /** `settled` folds the block into one muted line: `settledLine` after a ✓ or ✗. @default "open" */
  state?: "open" | "settled";
  /** What happened, once settled ("Sent to Priya · 14:02"). @default undefined */
  settledLine?: React.ReactNode;
  /** The settled line's glyph: ✓ `done`, ✗ `declined`. @default "done" */
  settledStatus?: "done" | "declined";
  /** Buttons at the settled line's end ("Edit", "Send" on a draft kept here). @default undefined */
  settledActions?: React.ReactNode;
  /**
   * The block's ground: `none` is transparent with a hairline (the thread's default, never a
   * slab); `tonal` is one tonal step (`bg-surface`, a BRD-14 resting surface), only for a block over a busy ground
   * (a picture, a pattern). @default "none"
   */
  surface?: "none" | "tonal";
}

/**
 * The one frame of the reply-block family: the header, body, actions and footnote of a Draft, a
 * review, a file or a plan, and the one settled line they all fold into. Transparent with a
 * hairline by default; `surface="tonal"` over a busy ground. 16px padding (12px under 640px), no
 * shadow.
 *
 * @example
 * <ThreadBlock icon={<ConnectionIcon connectionKey="gmail" />} title="Weekly summary" kindLabel="Email draft"
 *   madeBy={scout} actions={<Button>Send</Button>}>…</ThreadBlock>
 *
 * @example
 * <ThreadBlock state="settled" settledLine="Sent to Priya · 14:02" />
 *
 * @example
 * <ThreadBlock surface="tonal" title="Lobby concept">…</ThreadBlock>
 */
function ThreadBlock({
  title,
  icon,
  kindLabel,
  meta,
  madeBy,
  aside,
  actions,
  actionsAlign = "end",
  footnote,
  as: Element = "section",
  state = "open",
  settledLine,
  settledStatus = "done",
  settledActions,
  surface = "none",
  className,
  children,
  ref,
  ...props
}: ThreadBlockProps) {
  if (state === "settled") {
    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        data-slot="thread-block"
        data-state="settled"
        className={cn(
          "-mx-2 flex min-h-7 min-w-0 items-start gap-2 px-2 py-1 text-sm text-muted-foreground animate-in fade-in-0 duration-state ease-enter",
          className,
        )}
        {...props}
      >
        <StatusGlyph
          status={settledStatus === "done" ? "done" : "failed"}
          label={null}
          className="mt-0.5"
        />
        <span
          data-slot="thread-block-settled"
          className="min-w-0 flex-1 wrap-break-word"
        >
          {settledLine}
        </span>
        {settledActions != null ? (
          <span
            data-slot="thread-block-settled-actions"
            className="flex shrink-0 items-center gap-1"
          >
            {settledActions}
          </span>
        ) : null}
      </div>
    );
  }
  const hasMeta = meta != null || madeBy != null;
  const header = title != null || hasMeta || aside != null || icon != null;
  return (
    <Element
      ref={ref as React.Ref<HTMLDivElement>}
      data-slot="thread-block"
      data-state="open"
      data-ground={surface}
      // A tonal block is a resting surface (BRD-14): it draws the surface edge where tone alone is
      // too faint, and forced colours give it back its system edge.
      data-surface={surface === "tonal" ? "" : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-card border p-4 text-sm max-sm:p-3",
        surface === "tonal"
          ? "border-transparent bg-surface"
          : "border-thread-hairline bg-transparent",
        className,
      )}
      {...props}
    >
      {header ? (
        <div
          data-slot="thread-block-header"
          className="flex min-w-0 items-baseline gap-2"
        >
          {icon != null ? (
            <span
              aria-hidden="true"
              data-slot="thread-block-icon"
              className="inline-flex shrink-0 self-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
            >
              {icon}
            </span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {title != null ? (
              <span
                data-slot="thread-block-title"
                className="min-w-0 font-semibold text-foreground"
              >
                {title}
              </span>
            ) : null}
            {kindLabel ? (
              <Badge
                variant="outline"
                data-slot="thread-block-kind"
                className="self-center font-normal text-muted-foreground"
              >
                {kindLabel}
              </Badge>
            ) : null}
            {hasMeta ? (
              <span
                data-slot="thread-block-meta"
                className="min-w-0 text-xs text-muted-foreground tabular-nums"
              >
                {meta}
                {meta != null && madeBy != null ? " · " : null}
                {madeBy != null ? (
                  <React.Suspense fallback={<span>{madeBy.name}</span>}>
                    <AgentName agent={madeBy} variant="compact" />
                  </React.Suspense>
                ) : null}
              </span>
            ) : null}
          </div>
          {aside != null ? (
            <div
              data-slot="thread-block-aside"
              className="flex shrink-0 items-center gap-1 self-center"
            >
              {aside}
            </div>
          ) : null}
        </div>
      ) : null}
      {children != null ? (
        <div data-slot="thread-block-body" className="min-w-0">
          {children}
        </div>
      ) : null}
      {actions != null ? (
        <div
          data-slot="thread-block-actions"
          data-align={actionsAlign}
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-2",
            actionsAlign === "end" &&
              "justify-end max-sm:[&>:is(button,a,[data-slot=button-group])]:flex-1",
          )}
        >
          {actions}
        </div>
      ) : null}
      {footnote != null ? (
        <p
          data-slot="thread-block-footnote"
          className="min-w-0 text-xs text-muted-foreground"
        >
          {footnote}
        </p>
      ) : null}
    </Element>
  );
}

export { ThreadBlock };
export {
  ThreadBlockRow,
  ThreadBlockGroup,
  formatThreadDuration as formatChatDuration,
  ThreadLine,
  ThreadMark,
  ThreadStateLine,
  threadStateWords,
  threadLabels,
  THREAD_LABELS,
  type ThreadLabels,
  type ThreadLabelOverrides,
  type ThreadBlockRowProps,
  type ThreadBlockGroupProps,
  type ThreadLineProps,
  type ThreadMarkProps,
  type ThreadStateLineProps,
  type ThreadState,
  type ThreadChoice,
  type ThreadApproval,
  type ThreadAgent,
} from "@/components/ui/thread-block-rows";
