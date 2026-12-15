// @vegastack agent-activity@0.166.1 sha256-yCrFFSI01dbhEWTgimEDMVSLIs2ddynfPJTY9LhGy4A=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import type { AgentFaceSpec, FaceState } from "@/components/ui/agent-face";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { TextSpinner } from "@/components/ui/text-spinner";

/**
 * The face, loaded on demand (as `PersonAvatar` and `ContributorRow` load it): a row that shows
 * only the dot or the inline line never pulls the face's drawing into its bundle.
 */
const AgentFace = React.lazy(() =>
  import("@/components/ui/agent-face").then((m) => ({ default: m.AgentFace })),
);

/* ------------------------------------------------------------------------------------------------
 * AgentActivity — what an agent is doing right now, said the same way everywhere (R15): one small
 * motion vocabulary on the bolt loader (MOT-14), in the agent-presence colour (COL-32), with words.
 *
 *   idle       nothing (or, on a face, the face alone)
 *   thinking   Pulse — before the first step, and while it works out a plan
 *   working    Strike, with the real step's words: "Reading 3 files"
 *   needs-you  a still ⚠ and "Needs you" — the person's turn, in the warning ink like every
 *              "needs you" in agent UI (COL-25), never the presence colour
 *   done       a muted ✓ that settles once when the work finishes, then stays still
 *   failed     a muted ✗, still
 *
 * Presence stays small (R14): the mark is the only coloured thing, the words are muted ink, and a
 * row shows one of these at most. Only thinking and working move, and only while a real state is
 * behind them; reduced motion leaves a still mark with the same words.
 * ----------------------------------------------------------------------------------------------*/

/** What an agent is doing, as `AgentActivity` shows it. */
export type AgentActivityState =
  "idle" | "thinking" | "working" | "needs-you" | "done" | "failed";

/** How much of it shows: a bare mark, the mark with its words, or a ring on the agent's face. */
export type AgentActivitySize = "dot" | "inline" | "face-ring";

/** Each state's words when the host passes none. */
export const AGENT_ACTIVITY_LABELS: Record<AgentActivityState, string> = {
  idle: "Ready",
  thinking: "Thinking",
  working: "Working",
  "needs-you": "Needs you",
  done: "Done",
  failed: "Couldn't finish",
};

/** What the face shows for each state (`FaceState`). */
const FACE_STATE: Record<AgentActivityState, FaceState> = {
  idle: "idle",
  thinking: "thinking",
  working: "working",
  "needs-you": "needs-you",
  done: "replied",
  failed: "failed",
};

/**
 * Whether the mark should settle now: true for the render after a live state (thinking or
 * working) turned into `done`, never on mount — a run that was already done when the page opened
 * is simply still (auto-motion never fires on mount). Held in state, compared during render.
 */
function useSettle(state: AgentActivityState): boolean {
  const [previous, setPrevious] = React.useState(state);
  const [settle, setSettle] = React.useState(false);
  if (previous !== state) {
    setPrevious(state);
    setSettle(
      state === "done" && (previous === "working" || previous === "thinking"),
    );
  }
  return settle && state === "done";
}

/** Props accepted by `AgentActivityMark`. */
export interface AgentActivityMarkProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The state to draw; `idle` draws nothing. */
  state: AgentActivityState;
  /**
   * `inline` is the bolt at text height (14px glyphs); `dot` is a 6px presence dot for the
   * tightest places (a sidebar item, a card's corner), with 12px glyphs for the still states.
   * @default "inline"
   */
  size?: "dot" | "inline";
  /** Play the one settle on the done check. `AgentActivity` sets it on the change itself. @default false */
  settle?: boolean;
}

/**
 * `AgentActivityMark` — the mark alone, decorative (`aria-hidden`), for a host that writes the
 * words itself in its own layout (a badge, a live line's gutter). Most hosts want `AgentActivity`.
 *
 * @example
 * <AgentActivityMark state="working" />
 */
export function AgentActivityMark({
  state,
  size = "inline",
  settle = false,
  className,
  ...props
}: AgentActivityMarkProps) {
  if (state === "idle") return null;
  const dot = size === "dot";
  const live = state === "thinking" || state === "working";
  return (
    <span
      aria-hidden="true"
      data-slot="agent-activity-mark"
      data-state={state}
      data-size={size}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        dot ? "size-3" : "h-lh",
        className,
      )}
      {...props}
    >
      {live ? (
        dot ? (
          // One dot, on the bolt's own two rhythms: Strike's beat (lit, then a short dim) while
          // it works, Pulse's slow steps while it thinks. Both end lit, so reduced motion is a
          // still dot.
          <span
            data-slot="agent-activity-dot"
            className={cn(
              "size-1.5 rounded-full bg-presence",
              state === "working" ? "motion-strike" : "motion-pulse",
            )}
          />
        ) : (
          <TextSpinner
            variant={state === "working" ? "working" : "waiting"}
            label=""
            className="text-presence"
          />
        )
      ) : (
        <StatusGlyph
          status={state as "needs-you" | "done" | "failed"}
          size={14}
          label={null}
          className={cn(
            dot && "size-3",
            // R10: the finished and failed glyphs are neutral; only "needs you" keeps its ink.
            state !== "needs-you" && "text-muted-foreground",
            settle && "motion-check",
          )}
        />
      )}
    </span>
  );
}

/** Props accepted by `AgentActivity`. */
export interface AgentActivityProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** What the agent is doing. */
  state: AgentActivityState;
  /**
   * The words. While it works, the real step as the server says it ("Reading 3 files",
   * "Searching the web"), never a made-up loop; without one, the state's own word
   * (`AGENT_ACTIVITY_LABELS`). `dot` and `face-ring` read it to screen readers only.
   * @default the state's word
   */
  label?: string;
  /**
   * `inline` — the mark and its words, at the text size of the line it sits in (a row's status
   * slot, a card's meta line). `dot` — the mark alone, the words for screen readers. `face-ring` —
   * the agent's face (`agent`) with a presence ring while it thinks or works.
   * @default "inline"
   */
  size?: AgentActivitySize;
  /** The agent, for `face-ring`: its face, else one picked from its name. @default undefined */
  agent?: { name: string; face?: AgentFaceSpec | null };
  /** The face's size in CSS pixels, for `face-ring`. @default 24 */
  faceSize?: number;
}

/**
 * `AgentActivity` — the one way an agent shows it is alive (R15): Pulse while it thinks, Strike
 * and the real step while it works, a still ⚠ and "Needs you" when it waits on a person, one
 * settle when it finishes, a still ✗ when it couldn't. In the agent-presence colour, small: one per
 * row, nothing when idle, a still mark under reduced motion.
 *
 * It is not a live region: a list of rows would talk over itself. The host announces the one change
 * that matters (a chat turn's live line already does).
 *
 * @example
 * <AgentActivity state="working" label="Reading 3 files" />
 *
 * @example
 * <AgentActivity state="thinking" size="face-ring" agent={{ name: "Scout" }} />
 */
export function AgentActivity({
  state,
  label,
  size = "inline",
  agent,
  faceSize = 24,
  className,
  ...props
}: AgentActivityProps) {
  const settle = useSettle(state);
  const words = label || AGENT_ACTIVITY_LABELS[state];
  const live = state === "thinking" || state === "working";

  if (size === "face-ring") {
    return (
      <span
        role="img"
        aria-label={agent ? `${agent.name}, ${words}` : words}
        data-slot="agent-activity"
        data-state={state}
        data-size={size}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center rounded-full",
          settle && "motion-check",
          className,
        )}
        {...props}
      >
        <React.Suspense
          fallback={
            <span
              className="block rounded-full bg-muted"
              style={{ width: faceSize, height: faceSize }}
            />
          }
        >
          <AgentFace
            face={agent?.face}
            name={agent?.name ?? ""}
            state={FACE_STATE[state]}
            size={faceSize}
            label=""
          />
        </React.Suspense>
        {live ? (
          // The presence ring: the face itself stays still (its pose already says the state), so
          // the ring is the row's one moving thing.
          <span
            aria-hidden="true"
            data-slot="agent-activity-ring"
            className={cn(
              "pointer-events-none absolute -inset-1 rounded-full border-2 border-presence",
              state === "working" ? "motion-strike" : "motion-pulse",
            )}
          />
        ) : null}
      </span>
    );
  }

  if (state === "idle") return null;

  if (size === "dot") {
    return (
      <span
        data-slot="agent-activity"
        data-state={state}
        data-size={size}
        className={cn("inline-flex shrink-0", className)}
        {...props}
      >
        <AgentActivityMark state={state} size="dot" settle={settle} />
        <span className="sr-only">{words}</span>
      </span>
    );
  }

  return (
    <span
      data-slot="agent-activity"
      data-state={state}
      data-size={size}
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-muted-foreground",
        className,
      )}
      {...props}
    >
      <AgentActivityMark state={state} settle={settle} />
      <span
        data-slot="agent-activity-words"
        className={cn(
          "min-w-0 truncate",
          // The machine's voice while it is busy (TYP-22, L3); the person's words otherwise.
          live && "font-pixel",
          state === "needs-you" && "font-medium text-foreground",
        )}
      >
        {words}
      </span>
    </span>
  );
}
