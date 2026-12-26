// @vegastack mic-button@0.205.10 sha256-t1FUKMr75icWLhOZWFL9d92Vc2+1ob49471Nfcz1CKc=

// @vegastack mic-button

"use client";

import * as React from "react";
import { ArrowUp, Mic, MicOff, Square } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAnnouncer } from "@/components/ui/use-announcer";

/** What a mic button is doing: nothing yet, hearing, thinking about what it heard, or not allowed to hear. */
export type MicButtonState = "idle" | "listening" | "working" | "refused";

/** The mic button's words: its name in each state, which its tooltip shows too. */
export interface MicButtonLabels {
  /** @default "Speak" */
  idle?: string;
  /** @default "Stop", or "Send" with `finish="send"` */
  listening?: string;
  /** @default "Working" */
  working?: string;
  /** @default "The microphone is blocked. Allow it, then try again." */
  refused?: string;
  /** Said to a screen reader as it starts to listen, when the name is already what a press does. @default "Listening" */
  started?: string;
}

/** Props accepted by `MicButton`. */
export interface MicButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  | "children"
  | "size"
  | "variant"
  | "shape"
  | "loading"
  | "aria-label"
  | "render"
> {
  /** The host records and moves it. @default "idle" */
  state?: MicButtonState;
  /** The latest sound level, 0..1: two rings grow with it and vanish at silence. @default 0 */
  level?: number;
  /**
   * `neutral` writes down what is said, as every mic in a message box. `ai` is purple: it changes
   * what is open ("Move the visit to Thursday"). The one button that takes a colour for AI.
   * @default "neutral"
   */
  tone?: "neutral" | "ai";
  /** `soft` among other tools; `solid` where it is the way to answer, in a box of its own. @default "soft" */
  look?: "soft" | "solid";
  /** `sm` 28px for a toolbar, `default` 32px for a box, `lg` 44px for the bar on a phone. @default "default" */
  size?: "sm" | "default" | "lg";
  /** What a press does while it listens: a square stops, an arrow sends. @default "stop" */
  finish?: "stop" | "send";
  /** @default see `MicButtonLabels` */
  labels?: MicButtonLabels;
}

/** A sound level as it is drawn: 0..1, anything else silence. */
function soundLevel(level: number | undefined): number {
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level!)) : 0;
}

const SIZE = {
  sm: { button: "icon-sm", className: "" },
  default: { button: "icon", className: "" },
  lg: {
    button: "icon-lg",
    className: "size-11 [&_svg:not([class*='size-'])]:size-5",
  },
} as const;

const AI_SOLID =
  "bg-tag-purple-text text-background hover:bg-tag-purple-text/90 hover:text-background focus-visible:bg-tag-purple-text active:not-data-disabled:bg-tag-purple-text/90";
const AI_SOFT =
  "bg-tag-purple-subtle text-tag-purple-text hover:bg-tag-purple/20 hover:text-tag-purple-text active:not-data-disabled:bg-tag-purple/20";

/**
 * `MicButton` — the small round microphone of a toolbar, a box or a phone's bar. At rest a mic;
 * while it listens a stop square (or an arrow that sends) with two soft rings that follow the
 * voice; a loader while what was said is worked out; a crossed-out mic when it isn't allowed to
 * hear, and a press asks again. `tone="ai"` draws it purple: what is said changes what is open. It never
 * captures audio: the host does, and feeds it `state` and `level`.
 *
 * @example
 * <MicButton
 *   tone="ai"
 *   state={mic.state}
 *   level={mic.level}
 *   labels={{ idle: "Say what should change" }}
 *   onClick={mic.toggle}
 * />
 */
export function MicButton({
  state = "idle",
  level,
  tone = "neutral",
  look = "soft",
  size = "default",
  finish = "stop",
  labels,
  className,
  style,
  onClick,
  ...props
}: MicButtonProps) {
  const names: Record<MicButtonState, string> = {
    idle: labels?.idle ?? "Speak",
    listening: labels?.listening ?? (finish === "send" ? "Send" : "Stop"),
    working: labels?.working ?? "Working",
    refused:
      labels?.refused ?? "The microphone is blocked. Allow it, then try again.",
  };
  const name = names[state];
  const { announce, Announcer } = useAnnouncer();
  const started = labels?.started ?? "Listening";
  // From rest, so a button that comes in already listening or working (its box took the place of the
  // toolbar's) says so too: a microphone that is on is never silent. One that comes in blocked waits to be
  // asked, or every page that has it would open with a warning.
  const before = React.useRef<MicButtonState>(
    state === "refused" ? "refused" : "idle",
  );
  React.useEffect(() => {
    if (before.current === state) return;
    before.current = state;
    // Its new name says the rest: only what a press didn't ask for is said aloud.
    if (state === "listening") announce(started);
    else if (state === "refused" || state === "working") announce(name);
  }, [state, name, started, announce]);

  const live = state === "listening";
  const ai = tone === "ai";
  // Button greys a ghost's glyph unless the glyph says it has a tone of its own.
  const tint = ai ? { "data-icon-tone": "ai" } : undefined;
  const solid = live || (look === "solid" && state !== "refused");
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              {...props}
              type="button"
              shape="pill"
              size={SIZE[size].button}
              variant={solid ? "default" : "ghost"}
              aria-label={name}
              aria-busy={state === "working" || undefined}
              data-slot="mic-button"
              data-state={state}
              data-tone={tone}
              onClick={(event) => {
                // Nothing to press while it works; it stays in the tab order, so focus is kept.
                if (state !== "working") onClick?.(event);
              }}
              style={
                {
                  ...style,
                  "--mic-level": live ? soundLevel(level) : 0,
                  "--mic-ring": ai ? "var(--tag-purple)" : "var(--destructive)",
                } as React.CSSProperties
              }
              className={cn(
                SIZE[size].className,
                // Two rings at 11% and 23% of a 64px mic, never thinner than they can be seen. A
                // transition, never a loop: with reduced motion they jump to the level.
                "shadow-[0_0_0_calc(var(--mic-level)*0.25rem)_color-mix(in_oklab,var(--mic-ring)_28%,transparent),0_0_0_calc(var(--mic-level)*0.5rem)_color-mix(in_oklab,var(--mic-ring)_12%,transparent)] transition-[box-shadow,background-color,color] duration-quick ease-standard",
                live &&
                  !ai &&
                  "bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground focus-visible:bg-destructive active:not-data-disabled:bg-destructive/90",
                ai && state !== "refused" && (solid ? AI_SOLID : AI_SOFT),
                state === "refused" && "text-muted-foreground",
                className,
              )}
            >
              {state === "working" ? (
                <Spinner
                  {...tint}
                  aria-hidden
                  role={undefined}
                  aria-label={undefined}
                />
              ) : state === "refused" ? (
                <MicOff aria-hidden />
              ) : !live ? (
                <Mic {...tint} aria-hidden />
              ) : finish === "send" ? (
                <ArrowUp aria-hidden />
              ) : (
                <Square aria-hidden className="size-3 fill-current" />
              )}
            </Button>
          }
        />
        <TooltipContent>{name}</TooltipContent>
      </Tooltip>
      <Announcer />
    </>
  );
}

/** Props accepted by `MicWave`. */
export interface MicWaveProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The sound levels heard, 0..1, the newest last: one bar each. */
  levels: readonly number[];
  /** How many bars fit; older ones fall off at the start. @default 36 */
  bars?: number;
  /** The mic's own tone. @default "neutral" */
  tone?: MicButtonProps["tone"];
}

/**
 * `MicWave` — what the mic heard, as a row of small bars beside a listening `MicButton`. Silence
 * is a row of dots. Decorative: the button says that it listens.
 *
 * @example
 * <MicWave tone="ai" levels={mic.levels} />
 */
export function MicWave({
  levels,
  bars = 36,
  tone = "neutral",
  className,
  ...props
}: MicWaveProps) {
  const heard = levels.slice(-bars);
  const row = [
    ...Array.from({ length: Math.max(0, bars - heard.length) }, () => 0),
    ...heard,
  ];
  return (
    <span
      aria-hidden
      data-slot="mic-wave"
      data-tone={tone}
      className={cn(
        // The newest stands at the end, so a box too narrow for them all cuts the oldest.
        "flex h-6 min-w-0 items-center justify-end gap-0.75 overflow-hidden",
        tone === "ai" ? "text-tag-purple-text" : "text-foreground",
        className,
      )}
      {...props}
    >
      {row.map((level, index) => (
        <span
          key={index}
          className="w-0.5 shrink-0 rounded-full bg-current"
          style={{ height: `${(3 + soundLevel(level) * 21) / 16}rem` }}
        />
      ))}
    </span>
  );
}
