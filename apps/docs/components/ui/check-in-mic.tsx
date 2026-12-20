// @vegastack check-in-mic@0.182.1 sha256-FMzQCyzkzD+s+UgHCTKw60Oxw5reodIFxMIKCrgtbs0=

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
  /** Above the mic while it listens and no word has come yet. @default "Listening" */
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
   * `idle` — the primary mic with "Tap to speak" and the keyboard switch. `connecting` — the loader
   * in the mic. `listening` — a stop square on the destructive colour, its rings following `level`,
   * the words above and the time under it. `stopping` — the last words settle (the loader on the
   * same red).
   */
  state: "idle" | "connecting" | "listening" | "stopping";
  /** The latest sound level, 0..1: the rings grow with it and vanish at silence. @default 0 */
  level?: number;
  /** How long it has listened, for the "0:07" under the mic. @default 0 */
  elapsedMs?: number;
  /** The words settled so far, shown in the text colour. @default undefined */
  settled?: string;
  /** The words not yet settled, after them in muted italic. @default undefined */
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

/** The sound level as the rings read it: 0..1, anything else clamped. */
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
 * `CheckInMic` — the large mic of a check-in: 64px, primary at rest with "Tap to speak" and a
 * keyboard switch under it, over a soft blue-to-violet glow (45% at rest, 90% while it listens); while it listens a stop square on the destructive colour with two soft
 * rings that follow the voice, the words above it as they come (settled, then the unsettled ones in
 * muted italic) and "0:07 · Tap to stop and send" under it. It never draws bars and never captures
 * audio: the host does, and feeds it `state`, `level` and the words.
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
      {/* The glow layer: a soft blue-to-violet light rising from under the mic, at 45% at rest
          and 90% while it listens (the check-in thread's dock). Decorative. */}
      <span
        aria-hidden
        data-slot="check-in-mic-glow"
        className={cn(
          "pointer-events-none absolute inset-x-[-20%] -bottom-10 -z-10 h-45 bg-[radial-gradient(60%_70%_at_50%_100%,color-mix(in_oklab,var(--tag-blue)_45%,transparent),color-mix(in_oklab,var(--tag-purple)_25%,transparent)_45%,transparent_75%)] blur-3xl transition-opacity duration-layout ease-standard forced-colors:hidden print:hidden",
          live ? "opacity-90" : "opacity-45",
        )}
      />
      <Announcer />
      {live ? (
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
                  className="text-muted-foreground italic"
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
        style={
          {
            "--mic-level": state === "listening" ? micLevel(level) : 0,
          } as React.CSSProperties
        }
        className={cn(
          "size-16 [&_svg:not([class*='size-'])]:size-6",
          live &&
            "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:not-data-disabled:bg-destructive/85",
          // The pulse: two rings at 11% and 23% of the mic (7px and 15px at 64px), in the
          // destructive colour at 16% and 7%, spread by the level. A transition, never a loop
          // (MOT-8); reduced motion zeroes the duration, so the rings jump to the level.
          "shadow-[0_0_0_calc(var(--mic-level)*0.44rem)_color-mix(in_oklab,var(--destructive)_16%,transparent),0_0_0_calc(var(--mic-level)*0.92rem)_color-mix(in_oklab,var(--destructive)_7%,transparent)] transition-[box-shadow,background-color,color] duration-quick ease-standard",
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
