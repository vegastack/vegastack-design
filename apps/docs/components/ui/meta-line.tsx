// @vegastack meta-line@0.205.10 sha256-wWAELg6uI8mq876uAWFZPc2z3HcR1hR/a+YUqgHuOhU=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { TagHue } from "@/components/ui/icon-tile";

/** A status's state in a meta line: its colour when no `tone` is given. */
export type MetaState = "needs" | "working" | "done" | "failed" | "muted";

/** A status said in words at the start of a meta line: "Needs you · Should I hold the reply?". */
export interface MetaLineStatus {
  /** The state, which picks the word's colour (needs you amber, working the accent). @default "muted" */
  state?: MetaState;
  /** The status word ("Needs you", "In R&D"). */
  word: string;
  /** Why, after a dot, in the muted ink. @default undefined */
  reason?: React.ReactNode;
  /** A colour that overrides the state's: a semantic tone or a tag hue. @default undefined */
  tone?: "warning" | "info" | "success" | "destructive" | "muted" | TagHue;
  /** A glyph before the word (a `StatusGlyph`, an icon). @default undefined */
  icon?: React.ReactNode;
}

// Static literals, so the class scanner sees every ink.
const STATE_INK: Record<MetaState, string> = {
  needs: "text-tag-orange-text",
  working: "text-primary-text",
  done: "text-tag-green-text",
  failed: "text-destructive-text",
  muted: "text-muted-foreground",
};
const TONE_INK: Record<NonNullable<MetaLineStatus["tone"]>, string> = {
  warning: "text-warning-text",
  info: "text-info-text",
  success: "text-success-text",
  destructive: "text-destructive-text",
  muted: "text-muted-foreground",
  blue: "text-tag-blue-text",
  cyan: "text-tag-cyan-text",
  green: "text-tag-green-text",
  lime: "text-tag-lime-text",
  yellow: "text-tag-yellow-text",
  orange: "text-tag-orange-text",
  red: "text-tag-red-text",
  pink: "text-tag-pink-text",
  magenta: "text-tag-magenta-text",
  purple: "text-tag-purple-text",
  gray: "text-tag-gray-text",
};

/** The ink a status word takes: its `tone`, else its state's. */
export function metaStatusInk(
  status: Pick<MetaLineStatus, "state" | "tone">,
): string {
  return status.tone
    ? TONE_INK[status.tone]
    : STATE_INK[status.state ?? "muted"];
}

/** Props accepted by `MetaStatus`. */
export interface MetaStatusProps
  extends MetaLineStatus, Omit<React.ComponentProps<"span">, "children"> {
  /**
   * Let the words take the lines they need instead of ending in an ellipsis on one.
   * @default false
   */
  wrap?: boolean;
}

/**
 * `MetaStatus` — a status said in words: an optional glyph, the word in its colour, and the reason
 * after a dot, on one truncating line. `MetaLine`'s `status` and `StatusChip variant="meta"` draw it.
 * `wrap` lets a reason that has to be read whole take the lines it needs.
 *
 * @example
 * <MetaStatus state="needs" word="Needs you" reason="Should I hold the reply?" />
 */
export function MetaStatus({
  state,
  word,
  reason,
  tone,
  icon,
  wrap = false,
  className,
  ...props
}: MetaStatusProps) {
  return (
    <span
      data-slot="meta-status"
      data-state={state ?? "muted"}
      {...props}
      className={cn(
        "flex min-w-0 gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        wrap ? "min-h-5 items-start" : "h-5 items-center",
        className,
      )}
    >
      {icon ? (
        // One line tall, so it stays level with the first line of a status that wraps.
        <span aria-hidden className="flex h-5 shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span
        className={cn(
          "min-w-0 leading-5",
          wrap ? "text-pretty wrap-break-word" : "truncate",
        )}
      >
        <span className={cn("font-medium", metaStatusInk({ state, tone }))}>
          {word}
        </span>
        {reason ? (
          // The dot leaves with a reason that draws nothing.
          <span className="text-muted-foreground has-[>[data-slot=meta-status-reason]:empty]:hidden">
            {" · "}
            <span data-slot="meta-status-reason">{reason}</span>
          </span>
        ) : null}
      </span>
    </span>
  );
}

/** Props accepted by `MetaLine`. */
export interface MetaLineProps extends React.ComponentProps<"div"> {
  /**
   * A status in words, first on the line: `{ state, word, reason, tone, icon }` (slop 11).
   * @default undefined
   */
  status?: MetaLineStatus;
  /**
   * `MetaLineItem`s.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `MetaLine` — a wrapping line of small icon + text facts about a record (type, date and time,
 * duration, owner, status). Muted ink, one step below the title it sits under. Every item is one
 * 20px line: its leading mark — a 14px icon, a status dot or glyph, a 20px avatar — sits in a
 * 20px box centred on the text's line, so a dot, an avatar and a name share one centre line.
 *
 * @example
 * <MetaLine status={{ state: "needs", word: "Needs you", reason: "Should I hold the reply?" }} />
 *
 * @example
 * <MetaLine>
 *   <MetaLineItem icon={<Video />}>Video call</MetaLineItem>
 *   <MetaLineItem icon={<Calendar />}>25 Sep, 10:30</MetaLineItem>
 * </MetaLine>
 */
export function MetaLine({
  status,
  className,
  children,
  ...props
}: MetaLineProps) {
  return (
    <div
      data-slot="meta-line"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-muted-foreground",
        className,
      )}
      {...props}
    >
      {status ? <MetaStatus {...status} /> : null}
      {children}
    </div>
  );
}

/** Props accepted by `MetaLineItem`. */
export interface MetaLineItemProps extends React.ComponentProps<"span"> {
  /**
   * The leading mark: an icon (drawn at 14px in the muted ink), a status dot or glyph, or a 20px
   * avatar. It sits in a 20px box centred on the text's line. Decorative: the text carries the
   * meaning.
   * @default undefined
   */
  icon?: React.ReactNode;
}

/**
 * `MetaLineItem` — one fact in a `MetaLine`: an optional icon and its text.
 *
 * @example
 * <MetaLineItem icon={<Clock />}>42 min</MetaLineItem>
 */
export function MetaLineItem({
  icon,
  className,
  children,
  ...props
}: MetaLineItemProps) {
  return (
    <span
      data-slot="meta-line-item"
      className={cn(
        // One 20px line: the mark's box and the text's line box are the same height and centred,
        // so a dot, an avatar and a name never sit on different lines (polish Sales feedback).
        "flex h-5 min-w-0 items-center gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden
          data-slot="meta-line-item-mark"
          className="flex size-5 shrink-0 items-center justify-center [&_[data-slot=avatar]]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 truncate leading-5">{children}</span>
    </span>
  );
}
