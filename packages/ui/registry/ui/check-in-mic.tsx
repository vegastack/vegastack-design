// @vegastack check-in-mic@0.231.8 sha256-rcfad9EXNzRYR2XLPt1yglroSQqKQq8kCmNBr6dGUtQ=

"use client";

import * as React from "react";
import { Keyboard, Mic, Square } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAnnouncer } from "@/components/ui/use-announcer";

/** The check-in mic's words. */
export interface CheckInMicLabels {
  /** Under the idle mic. @default "Tap to speak" */
  tapToSpeak?: string;
  /** Under the listening mic, after the time. @default "Tap to stop and send" */
  stopAndSend?: string;
  /**
   * Above the mic while it listens and no word has come yet, under reduced motion only (the lights
   * say it otherwise); it is always announced. @default "Listening"
   */
  listening?: string;
  /** The keyboard button's name. @default "Type instead" */
  typeInstead?: string;
  /** The idle mic's name. @default "Speak" */
  speak?: string;
  /** The listening mic's name. @default "Stop and send" */
  stop?: string;
}

/** Props accepted by `CheckInMic`. */
export interface CheckInMicProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /**
   * `idle` — the primary mic with "Tap to speak" and the keyboard switch, its lights quiet.
   * `connecting` — the loader in the mic, the lights breathing slowly. `listening` — a stop square
   * on the destructive colour, the lights rising with `level`, the words above and the time under
   * it. `stopping` — the last words settle (the loader on the same red), the lights breathing.
   */
  state: "idle" | "connecting" | "listening" | "stopping";
  /** The latest sound level, 0..1: the lights rise with it and settle at silence. @default 0 */
  level?: number;
  /** How long it has listened, for the "0:07" under the mic. @default 0 */
  elapsedMs?: number;
  /** The words settled so far, shown in the text colour. @default undefined */
  settled?: string;
  /** The words not yet settled, after them in muted ink. @default undefined */
  interim?: string;
  /** Start, or stop and send: the host owns the capture and moves `state`. */
  onToggle: () => void;
  /** The keyboard switch: type instead of speaking. */
  onKeyboard: () => void;
  /** The idle mic and the keyboard switch are off. @default false */
  disabled?: boolean;
  /** @default see `CheckInMicLabels` */
  labels?: CheckInMicLabels;
}

/** The sound level as the lights read it: 0..1, anything else clamped. */
function micLevel(level: number | undefined): number {
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level ?? 0)) : 0;
}

/** "m:ss" from milliseconds. */
function clock(ms: number): string {
  const seconds = Math.max(
    0,
    Math.floor((Number.isFinite(ms) ? ms : 0) / 1000),
  );
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * The three soft lights behind the mic, in the hero colours: where each stands (`x`, its centre;
 * `w`, `h`, shares of the lights' box), how far it climbs at full voice (`rise`, a share of its
 * height), how fast it follows the voice up and back down (ms), its opacity when quiet and the
 * period of its breath while it thinks (ms). Each follows a little later than the one before, so the
 * light breathes instead of blinking. The phone's lights use the same numbers.
 */
const LIGHTS = [
  {
    x: 0.32,
    w: 0.7,
    h: 0.82,
    rise: 0.3,
    up: 90,
    down: 420,
    rest: 0.5,
    breath: 2400,
  },
  {
    x: 0.7,
    w: 0.62,
    h: 0.72,
    rise: 0.22,
    up: 140,
    down: 540,
    rest: 0.38,
    breath: 2900,
  },
  {
    x: 0.5,
    w: 0.86,
    h: 0.56,
    rise: 0.14,
    up: 190,
    down: 680,
    rest: 0.44,
    breath: 3400,
  },
] as const;

/** Each light's ground: a soft round of one hero colour; stronger in dark, so it never reads as a hole. */
const LIGHT_PAINT = [
  "bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-a)_60%,transparent),transparent)] dark:bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-a)_72%,transparent),transparent)]",
  "bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-b)_44%,transparent),transparent)] dark:bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-b)_58%,transparent),transparent)]",
  "bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-c)_52%,transparent),transparent)] dark:bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--hero-c)_64%,transparent),transparent)]",
] as const;

/** Whether the person asked for less motion, kept current. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!query) return;
    setReduced(query.matches);
    const change = () => setReduced(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return reduced;
}

/**
 * The lights: quiet at rest, up with the voice while it listens, a slow breath while it connects or
 * the last words settle. While it is not at rest one frame loop writes each light's transform and
 * opacity; nothing re-renders. Under reduced motion they never move, only brighten a little with
 * the voice.
 */
function Lights({
  state,
  level,
  reduced,
}: {
  state: CheckInMicProps["state"];
  level: number;
  reduced: boolean;
}) {
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const latest = React.useRef(level);
  React.useEffect(() => {
    latest.current = level;
  }, [level]);
  React.useEffect(() => {
    const paint = (i: number, y: number, sx: number, sy: number, o: number) => {
      const el = refs.current[i];
      if (!el) return;
      el.style.transform = `translateY(${(y * 100).toFixed(2)}%) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      el.style.opacity = o.toFixed(3);
    };
    if (state === "idle") {
      LIGHTS.forEach((l, i) => paint(i, 0, 1, 1, l.rest));
      return;
    }
    const followed = LIGHTS.map(() => 0);
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      LIGHTS.forEach((l, i) => {
        if (reduced) {
          // Still: a little brighter with the voice, never a move.
          const v = state === "listening" ? latest.current : 0.3;
          followed[i]! += (v - followed[i]!) * (1 - Math.exp(-dt / l.down));
          paint(i, 0, 1, 1, l.rest + (1 - l.rest) * 0.5 * followed[i]!);
          return;
        }
        // Thinking: a slow breath, each light a little behind the one before.
        const target =
          state === "listening"
            ? latest.current
            : 0.22 + 0.16 * Math.sin((now / l.breath) * 2 * Math.PI - i * 0.9);
        const k = target > followed[i]! ? l.up : l.down;
        followed[i]! += (target - followed[i]!) * (1 - Math.exp(-dt / k));
        const v = followed[i]!;
        paint(
          i,
          -l.rise * v * 0.45,
          1 + 0.06 * v,
          1 + l.rise * v * 1.9,
          l.rest + (1 - l.rest) * v,
        );
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state, reduced]);
  return (
    <span
      aria-hidden
      data-slot="check-in-mic-lights"
      className="pointer-events-none absolute inset-x-[-20%] -bottom-10 -z-10 h-48 forced-colors:hidden print:hidden"
    >
      {LIGHTS.map((l, i) => (
        <span
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={cn(
            "absolute origin-bottom will-change-transform",
            LIGHT_PAINT[i],
          )}
          style={{
            left: `${(l.x - l.w / 2) * 100}%`,
            width: `${l.w * 100}%`,
            height: `${l.h * 100}%`,
            bottom: `${-l.h * 30}%`,
            opacity: l.rest,
          }}
        />
      ))}
    </span>
  );
}

/**
 * `CheckInMic` — the large mic of a check-in: 64px, primary at rest with "Tap to speak" and a
 * keyboard switch under it, over three soft lights in the hero colours. They are quiet at rest, rise
 * with the voice while it listens and breathe slowly while it connects or the last words settle:
 * they say that it hears you, so no word does (under reduced motion they only brighten, and
 * "Listening" stands above the mic before the first word). While it listens the mic is a stop square
 * on the destructive colour, the words above it as they come (settled, then the unsettled ones in
 * muted) and "0:07 · Tap to stop and send" under it. It never draws bars and never captures audio:
 * the host does, and feeds it `state`, `level` and the words.
 *
 * @example
 * <CheckInMic
 *   state={mic.state}
 *   level={mic.level}
 *   elapsedMs={mic.elapsedMs}
 *   settled={mic.settled}
 *   interim={mic.interim}
 *   onToggle={mic.toggle}
 *   onKeyboard={() => setTyping(true)}
 * />
 */
export function CheckInMic({
  state,
  level,
  elapsedMs = 0,
  settled,
  interim,
  onToggle,
  onKeyboard,
  disabled = false,
  labels,
  className,
  ...props
}: CheckInMicProps) {
  const live = state === "listening" || state === "stopping";
  const busy = state === "connecting" || state === "stopping";
  const heard = Boolean(settled || interim);
  const reduced = useReducedMotion();
  // Announced: that it listens, then each settled stretch of words; never the unsettled ones,
  // which change with every sound.
  const { announce, Announcer } = useAnnouncer();
  const said = React.useRef("");
  React.useEffect(() => {
    if (state === "listening" && !said.current && !settled)
      announce(labels?.listening ?? "Listening");
  }, [state, settled, labels?.listening, announce]);
  React.useEffect(() => {
    const now = settled ?? "";
    if (!live) {
      said.current = "";
      return;
    }
    const added = now.startsWith(said.current)
      ? now.slice(said.current.length).trim()
      : now;
    said.current = now;
    if (added) announce(added);
  }, [settled, live, announce]);
  return (
    <div
      data-slot="check-in-mic"
      data-state={state}
      className={cn(
        "relative isolate flex flex-col items-center gap-4",
        className,
      )}
      {...props}
    >
      <Lights
        state={state}
        level={state === "listening" ? micLevel(level) : 0}
        reduced={reduced}
      />
      <Announcer />
      {live && (heard || reduced) ? (
        <div
          data-slot="check-in-mic-words"
          className="max-w-prose text-center text-base text-pretty"
        >
          {heard ? (
            <>
              {settled ? (
                <span className="text-foreground">{settled}</span>
              ) : null}
              {settled && interim ? " " : null}
              {interim ? (
                <span
                  data-slot="check-in-mic-interim"
                  className="text-muted-foreground"
                >
                  {interim}
                </span>
              ) : null}
            </>
          ) : (
            <span className="text-muted-foreground">
              {labels?.listening ?? "Listening"}
            </span>
          )}
        </div>
      ) : null}
      <Button
        size="icon"
        shape="pill"
        variant="default"
        aria-label={
          live ? (labels?.stop ?? "Stop and send") : (labels?.speak ?? "Speak")
        }
        aria-busy={busy || undefined}
        data-slot="check-in-mic-button"
        data-state={state}
        disabled={!live && disabled}
        onClick={onToggle}
        className={cn(
          "size-16 [&_svg:not([class*='size-'])]:size-6",
          live &&
            "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:not-data-disabled:bg-destructive/90",
          "transition-[background-color,color] duration-quick ease-standard",
        )}
      >
        {busy ? (
          <Spinner
            aria-hidden
            role={undefined}
            aria-label={undefined}
            className="size-6"
          />
        ) : live ? (
          <Square aria-hidden className="size-5 fill-current" />
        ) : (
          <Mic aria-hidden />
        )}
      </Button>
      <div
        data-slot="check-in-mic-hint"
        className="flex min-h-6 items-center gap-2 text-xs text-muted-foreground tabular-nums"
      >
        {live ? (
          <span>
            {clock(elapsedMs)} · {labels?.stopAndSend ?? "Tap to stop and send"}
          </span>
        ) : (
          <>
            <span>{labels?.tapToSpeak ?? "Tap to speak"}</span>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={labels?.typeInstead ?? "Type instead"}
              title={labels?.typeInstead ?? "Type instead"}
              data-slot="check-in-mic-keyboard"
              disabled={disabled}
              onClick={onKeyboard}
            >
              <Keyboard aria-hidden />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
