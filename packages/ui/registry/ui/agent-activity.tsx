// @vegastack agent-activity@0.166.1 sha256-ZDwRJ0Sc9JXo/sXw111s8aCGmNqmrEuOUv/bw8vKrh4=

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
 *   needs-you  a still ✋ in the body ink and "Needs you" in weight — the person's turn, not an
 *              error and not the agent's presence (COL-25 amended)
 *   done       a muted ✓ that settles once when the work finishes, then stays still
 *   failed     a muted ✗, still
 *
 * Presence stays small (R14): the mark is the only coloured thing, the words are ink or muted in
 * Geist Sans, and a row shows one of these at most. Only thinking and working move, and only while
 * a real state is behind them; reduced motion leaves a still mark with the same words.
 * ----------------------------------------------------------------------------------------------*/

/** What an agent is doing, as `AgentActivity` shows it. */
export type AgentActivityState =
  "idle" | "thinking" | "working" | "needs-you" | "done" | "failed";

/** How much of it shows: a bare mark, the mark with its words, or the agent's face. */
export type AgentActivitySize = "dot" | "inline" | "face";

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
 * Where the presence dot sits on a face: the point of the body's own silhouette nearest its
 * lower-right corner, so the dot overlaps the edge on a star, a drop or a cloud alike instead of
 * floating at the bounding box's corner. Found once the face has drawn, by walking the diagonal
 * from the corner toward the centre until it meets the body (the face's clip paths). `null` until
 * measured: the dot waits hidden, never jumps.
 */
function useFaceDotAnchor(
  root: React.RefObject<HTMLSpanElement | null>,
  key: string,
  enabled: boolean,
): { x: number; y: number } | null {
  const [anchor, setAnchor] = React.useState<{ x: number; y: number } | null>(
    null,
  );
  React.useLayoutEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let tries = 0;
    const measure = () => {
      const host = root.current;
      const svg = host?.querySelector<SVGSVGElement>("[data-slot=agent-face]");
      if (!host || !svg) {
        // The face loads on demand: try again on the next frames, a few times.
        if (tries++ < 30) frame = requestAnimationFrame(measure);
        return;
      }
      const bodies: { shape: SVGGeometryElement; space: SVGGraphicsElement }[] =
        [];
      svg.querySelectorAll<SVGGraphicsElement>("[clip-path]").forEach((g) => {
        const id = /url\(#([^)]+)\)/.exec(
          g.getAttribute("clip-path") ?? "",
        )?.[1];
        const shape = id
          ? svg.querySelector<SVGGeometryElement>(`[id="${id}"] > path`)
          : null;
        if (shape) bodies.push({ shape, space: g });
      });
      const box = svg.getBoundingClientRect();
      const origin = host.getBoundingClientRect();
      const inside = (x: number, y: number) =>
        bodies.some(({ shape, space }) => {
          const m = space.getScreenCTM();
          if (!m) return false;
          const p = new DOMPoint(x, y).matrixTransform(m.inverse());
          return shape.isPointInFill(p);
        });
      let found = { x: box.right, y: box.bottom };
      const steps = Math.ceil(box.width / 2);
      for (let i = 0; i <= steps; i++) {
        const x = box.right - i;
        const y = box.bottom - i * (box.height / box.width);
        if (inside(x, y)) {
          found = { x, y };
          break;
        }
      }
      setAnchor({ x: found.x - origin.left, y: found.y - origin.top });
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [root, key, enabled]);
  return enabled ? anchor : null;
}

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
   * corner.
   * @default "inline"
   */
  size?: AgentActivitySize;
  /** The agent, for `face`: its face, else one picked from its name. @default undefined */
  agent?: { name: string; face?: AgentFaceSpec | null };
  /** The face's size in CSS pixels, for `face`. @default 24 */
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
 * <AgentActivity state="thinking" size="face" faceSize={48} agent={{ name: "Scout" }} />
 */
export function AgentActivity({
  state,
  label,
  size = "inline",
  agent,
  faceSize = 24,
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
        faceSize={faceSize}
        surface={surface}
        settle={settle}
        className={className}
        {...props}
      />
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
        {words}
      </span>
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
  // one 6px presence dot where its silhouette meets its lower-right corner, cut out of the surface
  // by a 2px gap — the only presence colour on the face, the same at every size. Idle, done, needs
  // you and failed are still, with no dot; the face's own pose says the rest.
  const live = isLive(state);
  const root = React.useRef<HTMLSpanElement>(null);
  const anchor = useFaceDotAnchor(
    root,
    `${agent?.name}|${agent?.face?.preset}|${faceSize}`,
    live,
  );
  return (
    <span
      ref={root}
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
          />
        </React.Suspense>
      </span>
      {live ? (
        <span
          aria-hidden="true"
          data-slot="agent-activity-face-dot"
          className={cn(
            "absolute flex size-2.5 -translate-1/2 items-center justify-center rounded-full",
            !anchor && "invisible",
          )}
          style={{
            background: surface,
            left: anchor?.x ?? faceSize,
            top: anchor?.y ?? faceSize,
          }}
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
