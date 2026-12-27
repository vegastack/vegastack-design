// @vegastack mic-button@0.205.10 sha256-Gtq0b1Zy+Hrk2o6lk8AnmIgdxoSLkfux/6wPMlnlk4k=

// @vegastack mic-button

"use client";

import * as React from "react";
import { ArrowUp, Mic, MicOff, Square } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";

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
   * `neutral` everywhere: a message box, a record, a form. `ai` is purple, only where the screen's own
   * design draws it so: on a page someone writes, where what is said changes that page ("Move the visit
   * to Thursday"). The one button that takes a colour for AI.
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

// Keyboard focus on a fill (FOC-13): a deep shade of the fill's own hue, so red stays red and purple purple.
const AI_SOLID =
  "bg-tag-purple-text text-background hover:bg-tag-purple-text/90 hover:text-background focus-visible:bg-[color-mix(in_oklab,var(--tag-purple-text)_60%,black)] dark:focus-visible:not-active:text-foreground active:not-data-disabled:bg-tag-purple-text/90";
const AI_SOFT =
  "bg-tag-purple-subtle text-tag-purple-text hover:bg-tag-purple/20 hover:text-tag-purple-text active:not-data-disabled:bg-tag-purple/20";

/**
 * `MicButton` — the small round microphone of a toolbar, a box or a phone's bar. At rest a mic;
 * while it listens a stop square (or an arrow that sends) with two soft rings that follow the
 * voice; a loader while what was said is worked out; a crossed-out mic when it isn't allowed to
 * hear, and a press asks again. Neutral, unless a design draws it purple (`tone="ai"`). It never
 * captures audio: the host does, and feeds it `state` and `level`. In a box with one round button the
 * box puts its Send in this one's place once there is text and the mic rests.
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
                  "bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground focus-visible:bg-[color-mix(in_oklab,var(--destructive)_60%,black)] dark:focus-visible:not-active:text-foreground active:not-data-disabled:bg-destructive/90",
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
  /**
   * How many bars; older ones fall off at the start. Without it the wave fills the width it is given
   * with as many as fit, and follows that width: 320px takes 64, 1600px takes 320, and a row
   * too narrow for eight takes none. Its row needs a width of its own, not that of its content.
   * @default undefined
   */
  bars?: number;
  /** The mic's own tone. @default "neutral" */
  tone?: MicButtonProps["tone"];
}

/** Each bar and the gap after it, in rem (`w-0.5`, `gap-0.75`). */
const BAR = 0.125;
const BAR_GAP = 0.1875;
/** Fewer bars than this read as a speck: none are drawn. */
const FEWEST_BARS = 8;
/** Before the width is known: on a server, or while the row is hidden. */
const BARS_UNMEASURED = 36;

/** How many bars the element's own width holds, read when its size changes and not on each level. */
function useBarsThatFit(node: HTMLElement | null) {
  const [fit, setFit] = React.useState(BARS_UNMEASURED);
  React.useLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      // Its layout width: a dialog that grows as it opens is not a narrower row.
      const width = node.clientWidth;
      // Hidden: it keeps what it had.
      if (width === 0) return;
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const count = Math.floor(
        (width / rem + BAR_GAP) / (BAR + BAR_GAP) + 0.01,
      );
      setFit(count < FEWEST_BARS ? 0 : count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return fit;
}

/**
 * `MicWave` — what the mic heard, as a row of small bars beside a listening `MicButton`. Silence
 * is a row of dots. It fills the width it is given, the newest bar at the end. Decorative: the button
 * says that it listens.
 *
 * @example
 * <MicWave tone="ai" levels={mic.levels} />
 */
export function MicWave({
  levels,
  bars,
  tone = "neutral",
  className,
  ref,
  ...props
}: MicWaveProps) {
  const fills = bars === undefined;
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const setRef = React.useMemo(() => mergeRefs(setNode, ref), [ref]);
  const fit = useBarsThatFit(fills ? node : null);
  const count = bars ?? fit;
  const heard = count > 0 ? levels.slice(-count) : [];
  const row = [
    ...Array.from({ length: Math.max(0, count - heard.length) }, () => 0),
    ...heard,
  ];
  return (
    <span
      ref={setRef}
      aria-hidden
      data-slot="mic-wave"
      data-tone={tone}
      className={cn(
        // The newest stands at the end, so a box too narrow for them all cuts the oldest.
        "flex h-6 min-w-0 items-center justify-end gap-0.75 overflow-hidden",
        fills && "w-full",
        tone === "ai" ? "text-tag-purple-text" : "text-foreground",
        className,
      )}
      {...props}
    >
      {row.map((level, index) => (
        <span
          // Counted from the end: a wider row gets bars at its start, the others stay.
          key={row.length - index}
          className="w-0.5 shrink-0 rounded-full bg-current"
          style={{ height: `${(3 + soundLevel(level) * 21) / 16}rem` }}
        />
      ))}
    </span>
  );
}
