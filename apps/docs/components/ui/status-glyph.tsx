// @vegastack status-glyph@0.198.2 sha256-hCd1VHzBzFShBiL8Gnl96Zrh88V9wREQwLSvQxgKv+Q=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  CircleAlert,
  CircleDashed,
  CircleSlash,
  Contrast,
  Hand,
  Lightbulb,
  LoaderIcon,
  X,
  type LucideIcon,
} from "lucide-react";
import { WorkingBolt } from "@/components/ui/text-spinner";

/** The six states a chat step, task, run or request can be in. */
export type ChatStatus =
  "pending" | "running" | "done" | "skipped" | "failed" | "needs-you";

const GLYPH: Record<Exclude<ChatStatus, "done">, LucideIcon> = {
  pending: CircleDashed,
  // ◐ drawn still: a turn has one moving thing, its live line (MOT-14).
  running: Contrast,
  skipped: CircleSlash,
  failed: X,
  // ✋ the person's turn: not an error, so not ⚠ (COL-25 amended 2026-12-15).
  "needs-you": Hand,
};

/**
 * The one done mark, drawn as the phone app draws it: on a 24 grid, a disc of radius 11 with the check
 * (`M7.5 12.5 10.7 15.6 16.5 9`, stroke 2.6, round ends) cut out of it, so the surface shows through.
 * One shape, whatever box it stands in: the check's outline is a hole in the disc, never a second box.
 */
const CHECK_DISC =
  "M1 12a11 11 0 1 0 22 0a11 11 0 1 0-22 0ZM6.6 13.43 9.8 16.53A1.3 1.3 0 0 0 11.68 16.46L17.48 9.86A1.3 1.3 0 0 0 15.52 8.14L10.62 13.72 8.4 11.57A1.3 1.3 0 0 0 6.6 13.43Z";

function CheckDisc(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      // A button's hover colours its icons, but not one that says how something went.
      data-icon-tone=""
      {...props}
    >
      <path fillRule="evenodd" d={CHECK_DISC} />
    </svg>
  );
}

/** A size step where there is one, so a caller's own step still wins and a button never stretches it. */
const sizeStyle = (size: number, style?: React.CSSProperties) =>
  sizeClass(size) ? style : { width: size, height: size, ...style };
const sizeClass = (size: number) =>
  size === 12
    ? "size-3"
    : size === 14
      ? "size-3.5"
      : size === 16
        ? "size-4"
        : undefined;

// COL-25: a finished step is muted; status hues are a glyph, never a fill.
const INK: Record<ChatStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-info-text",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground",
  failed: "text-muted-foreground",
  "needs-you": "text-foreground",
};

const LABEL: Record<ChatStatus, string> = {
  pending: "Not started",
  running: "Working",
  done: "Done",
  skipped: "Skipped",
  failed: "Didn't finish",
  "needs-you": "Needs you",
};

/**
 * The state at a row's leading edge (slop 11): working (an agent at work: the dotted bolt in the
 * text's colour, filling), thinking (the same bolt, fading: before its first step, summing up a long
 * chat, reconnecting), loading (anything else that loads or saves: lucide's loader), needs you (an amber ring with a dot, decision 12), suggested (a bulb), done (a green disc, its check cut out: beside a name, on Sent;
 * a finished step is `status="done"`, the same disc muted),
 * queued (a dashed ring), failed (a red disc with a white "!"), unread (the blue dot).
 */
export type StatusGlyphState =
  | "working"
  | "thinking"
  | "loading"
  | "needs"
  | "suggested"
  | "done"
  | "queued"
  | "failed"
  | "unread";

const STATE_LABEL: Record<StatusGlyphState, string> = {
  working: "Working",
  thinking: "Thinking",
  loading: "Loading",
  needs: "Needs you",
  suggested: "Suggested",
  done: "Done",
  queued: "Queued",
  failed: "Didn't finish",
  unread: "Unread",
};

/** Props accepted by `StatusGlyph`. */
export interface StatusGlyphProps extends Omit<
  React.ComponentProps<"svg">,
  "children"
> {
  /**
   * A row's state (the refresh's glyphs). Pass this or `status`.
   * @default undefined
   */
  state?: StatusGlyphState;
  /**
   * A chat step's state (the older glyph set; kept until R2). Ignored when `state` is set.
   * @default undefined
   */
  status?: ChatStatus;
  /** The glyph's size in px: 16 in a row, 14 in a meta line. @default 16 */
  size?: number;
  /**
   * The accessible name. Defaults to the state in words ("Done", "Needs you"); pass `null` when the
   * words beside the glyph already say it, and the glyph is hidden from assistive technology.
   * @default the state's own word
   */
  label?: string | null;
}

/**
 * `StatusGlyph` — a state as a glyph, the same everywhere. `state` draws the refresh's row states
 * (an agent's working bolt, a loader for anything else that loads, needs-you amber, suggested bulb, done, queued, failed, unread dot).
 *
 * With `status`, one glyph per chat state, the same everywhere in agent UI (COL-25): ✓ done as the same disc, muted, ◌ not
 * started and ⊘ skipped muted, ◐ running in the blue accent and still, ✗ failed muted (always with
 * words beside it), ✋ needs you in the body ink (the person's turn, not an error). Lucide outline at stroke 1.5.
 *
 * @example
 * <StatusGlyph state="needs" />
 *
 * @example
 * <StatusGlyph status="done" />
 *
 * @example
 * <span className="flex items-center gap-2 text-sm">
 *   <StatusGlyph status="failed" label={null} /> Couldn't open the sheet
 * </span>
 */
function StatusGlyph({
  state,
  status = "pending",
  size = 16,
  label,
  className,
  ...props
}: StatusGlyphProps) {
  if (state) {
    const name = label === undefined ? STATE_LABEL[state] : label;
    return (
      <StateGlyph
        state={state}
        size={size}
        name={name}
        className={className}
        {...props}
      />
    );
  }
  const Glyph = status === "done" ? CheckDisc : GLYPH[status];
  const name = label === undefined ? LABEL[status] : label;
  return (
    <Glyph
      data-slot="status-glyph"
      data-status={status}
      strokeWidth={1.5}
      {...(name
        ? { role: "img", "aria-label": name }
        : { "aria-hidden": true })}
      width={size}
      height={size}
      className={cn("shrink-0", sizeClass(size), INK[status], className)}
      {...props}
    />
  );
}

/** The refresh's state glyphs, drawn as the design's `StateIcon` (`kit/patterns.tsx`). */
function StateGlyph({
  state,
  size,
  name,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"svg">, "children" | "name"> & {
  state: StatusGlyphState;
  size: number;
  name: string | null;
}) {
  const a11y = name
    ? ({ role: "img", "aria-label": name } as const)
    : ({ "aria-hidden": true } as const);
  const box = { width: size, height: size };
  const shared = {
    "data-slot": "status-glyph",
    "data-state": state,
    ...a11y,
    ...props,
  };
  const span = shared as unknown as React.ComponentProps<"span">;
  if (state === "suggested")
    return (
      <Lightbulb
        {...shared}
        width={size}
        height={size}
        strokeWidth={1.8}
        style={style}
        className={cn("shrink-0 text-muted-foreground", className)}
      />
    );
  // An agent at work, everywhere: a chat's live line, a helper's row, after a name.
  if (state === "working" || state === "thinking")
    return (
      <WorkingBolt
        {...shared}
        size={size}
        variant={state === "working" ? "working" : "waiting"}
        {...(style ? { style } : null)}
        className={cn("text-foreground", className)}
      />
    );
  if (state === "loading")
    return (
      <LoaderIcon
        {...shared}
        width={size}
        height={size}
        strokeWidth={2}
        // Inline, so a button's own icon size never stretches it.
        style={{ width: size, height: size, ...style }}
        className={cn("shrink-0 animate-spin text-foreground", className)}
      />
    );
  // COL-25 (register #1229): the design's solid disc with a white "!", drawn as a glyph in the
  // inline glyph box (ICO-10), never a bg-* box; the words "Didn't finish" name it.
  if (state === "failed")
    return (
      <CircleAlert
        {...shared}
        width={size}
        height={size}
        strokeWidth={2}
        style={style}
        className={cn(
          "shrink-0 fill-destructive text-destructive [&>line]:stroke-destructive-foreground",
          className,
        )}
      />
    );
  if (state === "done")
    return (
      <CheckDisc
        {...shared}
        width={size}
        height={size}
        style={sizeStyle(size, style)}
        className={cn("shrink-0 text-success", sizeClass(size), className)}
      />
    );
  // A ring and its dot, one drawing on the same 24 grid as the disc: the dot keeps its share of the
  // ring at every size, in whatever box it stands.
  if (state === "needs")
    return (
      <svg
        {...shared}
        data-icon-tone=""
        viewBox="0 0 24 24"
        width={size}
        height={size}
        style={sizeStyle(size, style)}
        className={cn("shrink-0 text-tag-orange", sizeClass(size), className)}
      >
        <circle
          cx="12"
          cy="12"
          r="9.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
        />
        <circle cx="12" cy="12" r="4.2" fill="currentColor" />
      </svg>
    );
  if (state === "unread")
    return (
      <span
        {...span}
        style={{ ...box, ...style }}
        className={cn("grid shrink-0 place-items-center", className)}
      >
        <span className="block size-[62.5%] rounded-full bg-unread" />
      </span>
    );
  return (
    <span
      {...span}
      style={{ ...box, ...style }}
      className={cn(
        "block shrink-0 rounded-full border-[1.5px] border-dashed border-foreground/30",
        className,
      )}
    />
  );
}

export { StatusGlyph };
