// @vegastack agent-activity@0.198.2 sha256-1kGy9l7CU9LNUMRJqfvHqwRdjPQ6nvSJ5UHMJViZ4/4=

"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { cn } from "@vegastack/design";

import type { AgentFaceSpec, FaceState } from "@/components/ui/agent-face";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { faceDotAnchor } from "@/lib/agent-face-anchor";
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
 *   queued     a still clock and "Queued": it waits for its turn, behind another agent
 *   needs-you  a still ✋ in the body ink and "Needs you" in weight — the person's turn, not an
 *              error and not the agent's presence (COL-25 amended)
 *   done       a muted ✓ that settles once when the work finishes, then stays still
 *   failed     a muted ✗, still
 *
 * Beside a title the agent itself is the mark (refresh DS-3.1, decision 36 "faces"): `inline` with
 * an `agent`, and `mark`, draw its face inside a thin state ring — turning in the text's colour while it
 * works, still amber when it needs you, none otherwise — in place of the bolt.
 *
 * Presence stays small (R14): the mark is the only coloured thing, the words are ink or muted in
 * Geist Sans, and a row shows one of these at most. Only thinking and working move, and only while
 * a real state is behind them; reduced motion leaves a still mark with the same words.
 * ----------------------------------------------------------------------------------------------*/

/** What an agent is doing, as `AgentActivity` shows it. */
export type AgentActivityState =
  "idle" | "queued" | "thinking" | "working" | "needs-you" | "done" | "failed";

/**
 * How much of it shows: a bare dot, the mark with its words, the agent's face in its state ring, or
 * the breathing face.
 */
export type AgentActivitySize = "dot" | "inline" | "mark" | "face";

/** Each state's words when the host passes none. */
export const AGENT_ACTIVITY_LABELS: Record<AgentActivityState, string> = {
  idle: "Ready",
  queued: "Queued",
  thinking: "Thinking",
  working: "Working",
  "needs-you": "Needs you",
  done: "Done",
  failed: "Didn't finish",
};

/** What the face shows for each state (`FaceState`). */
const FACE_STATE: Record<AgentActivityState, FaceState> = {
  idle: "idle",
  queued: "scheduled",
  thinking: "thinking",
  working: "working",
  "needs-you": "needs-you",
  done: "replied",
  failed: "failed",
};

const isLive = (state: AgentActivityState) =>
  state === "thinking" || state === "working";

/**
 * What moves once, on this render: `settle` the done ✓ after live work turned into done, `step`
 * the words after the step changed. Never on mount (auto-motion never fires on mount): held in
 * state and compared during render.
 */
function useChange(state: AgentActivityState, words: string) {
  const [previous, setPrevious] = React.useState({ state, words });
  const [change, setChange] = React.useState({ settle: false, step: 0 });
  if (previous.state !== state || previous.words !== words) {
    setPrevious({ state, words });
    setChange((c) => ({
      settle: state === "done" && isLive(previous.state),
      step:
        isLive(state) && isLive(previous.state) && previous.words !== words
          ? c.step + 1
          : c.step,
    }));
  }
  return { settle: change.settle && state === "done", step: change.step };
}

/** Props accepted by `AgentActivityMark`. */
export interface AgentActivityMarkProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The state to draw; `idle` draws nothing. */
  state: AgentActivityState;
  /**
   * `inline` is the bolt at text height (never under 10px, so it reads in a 12px meta line);
   * `dot` is a 6px presence dot for the tightest places (a sidebar item, a card's corner), with
   * 12px glyphs for the still states.
   * @default "inline"
   */
  size?: "dot" | "inline";
  /**
   * Play the one settle on the done ✓ (`motion-check`), or the one arrival of "needs you"
   * (`motion-pop-in`). `AgentActivity` sets it on the change itself. @default false
   */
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
  return (
    <span
      aria-hidden="true"
      data-slot="agent-activity-mark"
      data-state={state}
      data-size={size}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        dot
          ? "size-3"
          : // A step up from the bolt's 0.72em in a 12px line: never under 10px tall.
            "h-lh min-w-2.5 [&_[data-slot=text-spinner-bolt]]:min-h-2.5 [&_[data-slot=text-spinner-bolt]]:min-w-2",
        className,
      )}
      {...props}
    >
      {isLive(state) ? (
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
      ) : state === "queued" ? (
        <Clock
          strokeWidth={1.5}
          className={cn("text-muted-foreground", dot ? "size-3" : "size-3.5")}
        />
      ) : (
        <StatusGlyph
          status={state as "needs-you" | "done" | "failed"}
          size={14}
          label={null}
          className={cn(
            dot && "size-3",
            // R10: done and failed are muted; "needs you" is the body ink, its weight on the words.
            state === "needs-you" ? "text-foreground" : "text-muted-foreground",
            settle &&
              (state === "needs-you" ? "motion-pop-in" : "motion-check"),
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
   * (`AGENT_ACTIVITY_LABELS`). `dot` and `face` read it to screen readers only. When the step
   * changes, the new words fade in once.
   * @default the state's word
   */
  label?: string;
  /**
   * `inline` — the mark and its words, at the text size of the line it sits in (a row's status
   * slot, a card's meta line). `dot` — the mark alone, the words for screen readers. `face` — the
   * agent's face (`agent`), breathing while it thinks or works, with a 6px presence dot at its
   * corner. `mark` — the agent's face in its state ring (`agent`), for a title, a board card or a
   * people stack: the ring turns while it works and is amber when it needs you.
   * @default "inline"
   */
  size?: AgentActivitySize;
  /**
   * The agent: its face, else one picked from its name. `inline` with it leads with the face in its
   * state ring instead of the bolt; `mark` and `face` need it.
   * @default undefined
   */
  agent?: { name: string; face?: AgentFaceSpec | null };
  /**
   * `inline` with an `agent`: put its name before the words ("Sales agent · Attaching the quote").
   * A queued agent always says its name.
   * @default false
   */
  showName?: boolean;
  /**
   * The face's size in CSS pixels, its state ring included. @default 24 for `face`, 20 otherwise
   */
  faceSize?: number;
  /**
   * The colour of the surface beneath, for `face`: the 2px gap round the presence dot and the
   * cut-out behind the face's own badge. @default "var(--background)"
   */
  surface?: string;
  /**
   * The state arrived while the person was away (a run finished, or started waiting on them,
   * since they last looked): the ✓ settles or "Needs you" arrives once, on this mount. Pass it
   * only on the first view after the change; the host knows what was seen. @default false
   */
  arrived?: boolean;
}

/**
 * `AgentActivity` — the one way an agent shows it is alive (R15): Pulse while it thinks, Strike
 * and the real step while it works, a still ✋ and "Needs you" when it waits on a person, one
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
 * <AgentActivity state="working" agent={{ name: "Sales agent" }} label="Attaching the revised quote" />
 *
 * @example
 * <AgentActivity state="needs-you" size="mark" faceSize={18} agent={{ name: "Quote check" }} />
 *
 * @example
 * <AgentActivity state="thinking" size="face" faceSize={48} agent={{ name: "Scout" }} />
 */
export function AgentActivity({
  state,
  label,
  size = "inline",
  agent,
  showName = false,
  faceSize,
  surface = "var(--background)",
  arrived = false,
  className,
  ...props
}: AgentActivityProps) {
  const words = label || AGENT_ACTIVITY_LABELS[state];
  const change = useChange(state, words);
  const settle =
    change.settle || (arrived && (state === "done" || state === "needs-you"));
  const live = isLive(state);

  if (size === "face") {
    return (
      <AgentActivityFace
        state={state}
        words={words}
        agent={agent}
        faceSize={faceSize ?? 24}
        surface={surface}
        settle={settle}
        className={className}
        {...props}
      />
    );
  }

  if (size === "mark") {
    return (
      <span
        role="img"
        aria-label={agent ? `${agent.name}, ${words}` : words}
        data-slot="agent-activity"
        data-state={state}
        data-size={size}
        className={cn("inline-flex shrink-0", className)}
        {...props}
      >
        <AgentRingFace state={state} agent={agent} size={faceSize ?? 20} />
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
      {agent ? (
        <AgentRingFace state={state} agent={agent} size={faceSize ?? 20} />
      ) : (
        <AgentActivityMark state={state} settle={settle} />
      )}
      <span
        // A new step's words fade in once (`quick`); the first words and every other state are
        // simply there. Keyed so the fade replays per step, never per render.
        key={change.step}
        data-slot="agent-activity-words"
        className={cn(
          "min-w-0 truncate",
          change.step > 0 &&
            live &&
            "animate-in duration-quick ease-enter fade-in-0",
          state === "needs-you" && "font-medium text-foreground",
        )}
      >
        {/* MOT-19: while it thinks or works the words carry the live sweep (its own span, so the
            step's fade-in and the sweep never share one animation); any other state is plain ink
            the moment it arrives. */}
        {agent ? (
          <>
            {showName || state === "queued" ? (
              `${agent.name} · `
            ) : (
              <span className="sr-only">{agent.name}, </span>
            )}
            {live ? <span className="text-working">{words}</span> : words}
          </>
        ) : live ? (
          <span className="shimmer-live">{words}</span>
        ) : (
          words
        )}
      </span>
    </span>
  );
}

/**
 * The agent's face inside its state ring, decorative: the ring turns in the text's colour while it thinks
 * or works, sits still in amber when it needs you, and is not drawn otherwise. `size` is the whole
 * mark; the face takes 78% of it, so a row's marks are one size with or without a ring.
 */
function AgentRingFace({
  state,
  agent,
  size,
}: {
  state: AgentActivityState;
  agent?: { name: string; face?: AgentFaceSpec | null };
  size: number;
}) {
  const face = Math.round(size * 0.78);
  const live = isLive(state);
  return (
    <span
      aria-hidden="true"
      data-slot="agent-activity-mark"
      data-state={state}
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <React.Suspense
        fallback={
          <span
            className="block rounded-full bg-muted"
            style={{ width: face, height: face }}
          />
        }
      >
        <AgentFace
          face={agent?.face}
          name={agent?.name ?? ""}
          state={FACE_STATE[state]}
          size={face}
          label=""
          presence={false}
        />
      </React.Suspense>
      {live || state === "needs-you" ? (
        <span
          data-slot="agent-activity-ring"
          className={cn(
            "absolute inset-0 rounded-full border-[1.5px]",
            live
              ? "animate-[spin_1.2s_linear_infinite] border-transparent border-t-foreground"
              : "border-tag-orange",
          )}
        />
      ) : null}
    </span>
  );
}

/** `AgentActivity` at `size="face"`: the face itself, breathing, with its anchored presence dot. */
function AgentActivityFace({
  state,
  words,
  agent,
  faceSize,
  surface,
  settle,
  className,
  ...props
}: Omit<AgentActivityProps, "label" | "size" | "arrived"> & {
  words: string;
  faceSize: number;
  surface: string;
  settle: boolean;
}) {
  // R15 v3 (Regent operator 2026-12-15: no ring, no background behind a face): a working or
  // thinking face breathes (its own 3% swell; 2.4s working, Pulse's 1.8s thinking) and carries
  // one 6px presence dot where its silhouette meets its lower-right corner (`faceDotAnchor`), cut out of the surface
  // by a 2px gap — the only presence colour on the face, the same at every size. Idle, done, needs
  // you and failed are still, with no dot; the face's own pose says the rest.
  const live = isLive(state);
  // The dot's spot is the preset's own (a generated map), so it renders in the server HTML where
  // it stays: no measuring, no hidden first paint.
  const anchor = faceDotAnchor(agent?.face, agent?.name ?? "", faceSize);
  return (
    <span
      role="img"
      aria-label={agent ? `${agent.name}, ${words}` : words}
      data-slot="agent-activity"
      data-state={state}
      data-size="face"
      className={cn(
        "relative inline-flex shrink-0",
        settle && state === "done" && "motion-check",
        className,
      )}
      {...props}
    >
      <span
        data-slot="agent-activity-face"
        className={cn(
          "inline-flex",
          state === "working" && "motion-breathe",
          state === "thinking" && "motion-breathe-think",
        )}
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
            ring={surface}
            label=""
            presence={false}
          />
        </React.Suspense>
      </span>
      {live ? (
        <span
          aria-hidden="true"
          data-slot="agent-activity-face-dot"
          className="absolute flex size-2.5 -translate-1/2 items-center justify-center rounded-full"
          style={{ background: surface, left: anchor.x, top: anchor.y }}
        >
          <span className="size-1.5 rounded-full bg-presence" />
        </span>
      ) : null}
    </span>
  );
}

/**
 * `useAgentActivityTitle` — while the page is in a background tab and its agent thinks, works or
 * needs the person, the document title gains a word ("Weekly sales · Working", "… · Needs you"),
 * so the person knows when to come back. Words only: no animated favicon. The title is restored
 * when the tab is shown again or the state goes quiet.
 *
 * @example
 * useAgentActivityTitle(turnState);
 */
export function useAgentActivityTitle(
  state: AgentActivityState,
  words?: Partial<Record<AgentActivityState, string>>,
): void {
  const word =
    state === "idle" || state === "done" || state === "failed"
      ? null
      : (words?.[state] ?? AGENT_ACTIVITY_LABELS[state]);
  React.useEffect(() => {
    if (!word || typeof document === "undefined") return;
    const base = document.title;
    const suffix = ` · ${word}`;
    const apply = () => {
      document.title = document.hidden ? `${base}${suffix}` : base;
    };
    apply();
    document.addEventListener("visibilitychange", apply);
    return () => {
      document.removeEventListener("visibilitychange", apply);
      document.title = base;
    };
  }, [word]);
}
