// @vegastack illustration@0.183.0 sha256-j2cwC25KprF9MADQdyeYawN9GCVwiCAuGHFpGWgYfgo=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { TagHue } from "@/components/ui/icon-tile";
import {
  illustrationArt,
  ILLUSTRATION_NAMES,
  type IllustrationFamily,
  type IllustrationName,
} from "@/components/ui/illustration-art";

/* ---
`Illustration` draws one of VegaStack's hand-drawn illustrations (decision 27): the sketches for empty
and end states (`sketch-*`, roughened by one shared wobble filter, a soft accent fill 4px under the strokes),
four check-in drawings (`checkin-*`) and three thread drawings (`thread-*`, ink with one accent stroke
in the agent's colour). One ink in the foreground colour, one accent: the drawing's own tag hue, or
`accent` to change it. The set is generated from `registry/illustrations/*.svg`
(`tooling/gen-illustrations.mjs`); the phone's `AppIllustration` draws the same assets.
`animate` draws it on or erases it, once: a clip and the drawing slide against each other, so the
drawing stands still while it is uncovered. Two transforms; the sketch filter never repaints.
--- */

export { ILLUSTRATION_NAMES, type IllustrationName, type IllustrationFamily };

/** Each family's viewBox. */
const VIEW: Record<IllustrationFamily, readonly [number, number]> = {
  sketch: [160, 120],
  checkin: [64, 44],
  thread: [48, 48],
};

/**
 * The accent of a filled family (sketch, check-in): the tone's subtle fill in light, its text
 * colour at 30% in dark.
 */
const FILL_ACCENT: Record<TagHue, string> = {
  blue: "[--illustration-accent:var(--tag-blue-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-blue-text)_30%,transparent)]",
  cyan: "[--illustration-accent:var(--tag-cyan-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-cyan-text)_30%,transparent)]",
  green:
    "[--illustration-accent:var(--tag-green-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-green-text)_30%,transparent)]",
  lime: "[--illustration-accent:var(--tag-lime-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-lime-text)_30%,transparent)]",
  yellow:
    "[--illustration-accent:var(--tag-yellow-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-yellow-text)_30%,transparent)]",
  /* Dark leans the orange towards red, as the conic's warm stop: a dimmed hue-52 orange reads brown. */
  orange:
    "[--illustration-accent:var(--tag-orange-subtle)] dark:[--illustration-accent:color-mix(in_oklab,color-mix(in_oklch,var(--tag-orange-text)_40%,var(--tag-red-text))_30%,transparent)]",
  red: "[--illustration-accent:var(--tag-red-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-red-text)_30%,transparent)]",
  pink: "[--illustration-accent:var(--tag-pink-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-pink-text)_30%,transparent)]",
  magenta:
    "[--illustration-accent:var(--tag-magenta-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-magenta-text)_30%,transparent)]",
  purple:
    "[--illustration-accent:var(--tag-purple-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-purple-text)_30%,transparent)]",
  gray: "[--illustration-accent:var(--tag-gray-subtle)] dark:[--illustration-accent:color-mix(in_oklab,var(--tag-gray-text)_30%,transparent)]",
};

/** The accent of a thread drawing given a tone: a stroke, so the tone's text colour. */
const STROKE_ACCENT: Record<TagHue, string> = {
  blue: "[--illustration-accent:var(--tag-blue-text)]",
  cyan: "[--illustration-accent:var(--tag-cyan-text)]",
  green: "[--illustration-accent:var(--tag-green-text)]",
  lime: "[--illustration-accent:var(--tag-lime-text)]",
  yellow: "[--illustration-accent:var(--tag-yellow-text)]",
  orange: "[--illustration-accent:var(--tag-orange-text)]",
  red: "[--illustration-accent:var(--tag-red-text)]",
  pink: "[--illustration-accent:var(--tag-pink-text)]",
  magenta: "[--illustration-accent:var(--tag-magenta-text)]",
  purple: "[--illustration-accent:var(--tag-purple-text)]",
  gray: "[--illustration-accent:var(--tag-gray-text)]",
};

/** Props accepted by `Illustration`. */
export interface IllustrationProps extends Omit<
  React.ComponentProps<"svg">,
  "children" | "name"
> {
  /** Which drawing. */
  name: IllustrationName;
  /** Its width in px; the height follows the family's shape. @default 150 */
  size?: number;
  /**
   * The accent's tag hue. A sketch or check-in drawing has its own; a thread drawing takes the
   * agent's colour (`--agent`, else the unread blue).
   * @default the drawing's own tone
   */
  accent?: TagHue;
  /**
   * `draw`: the drawing draws itself on once as it appears, from its start edge (`duration-draw`),
   * then rests. `erase`: it runs back once as it leaves (`duration-draw-exit`) and stays hidden; take
   * it out in `onAnimateEnd`. Never loops: a re-render doesn't replay it, a remount does. For the one
   * drawing of an empty or end state. With reduced motion the finished drawing shows, or goes, at
   * once.
   * @default undefined (still)
   */
  animate?: "draw" | "erase";
  /**
   * Called once when the `animate` run ends.
   * @default undefined
   */
  onAnimateEnd?: () => void;
}

/**
 * `Illustration` — one hand-drawn illustration of the set, decorative (`aria-hidden`): the words
 * beside it carry the meaning.
 *
 * @example
 * <Illustration name="sketch-inbox" />
 * <Illustration name="thread-result" size={40} />
 * <Illustration name="sketch-people" animate="draw" />
 */
export function Illustration({
  name,
  size = 150,
  accent,
  animate,
  onAnimateEnd,
  className,
  ...props
}: IllustrationProps) {
  const art = illustrationArt(name);
  const [w, h] = VIEW[art.family];
  const filterId = `vs-sketch-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ownTone =
    art.tone === "agent" ? undefined : (art.tone as TagHue | undefined);
  const tone = accent ?? ownTone;
  const thread = art.family === "thread";
  const drawing = (
    <svg
      data-slot="illustration"
      data-name={name}
      data-family={art.family}
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={Math.round((size * h) / w)}
      aria-hidden="true"
      focusable="false"
      {...props}
      className={cn(
        "shrink-0",
        thread
          ? cn(
              "text-foreground/80",
              tone
                ? STROKE_ACCENT[tone]
                : "[--illustration-accent:var(--agent,var(--unread))]",
            )
          : cn("text-foreground", tone && FILL_ACCENT[tone]),
        // An animated drawing is placed by the box that uncovers it.
        !animate && className,
      )}
    >
      {art.family === "sketch" ? (
        <>
          <defs>
            <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
              {/* Slow, single-octave noise. The filter moves whole pixels, so busier noise steps
                  within a stroke and breaks the line on a 1x screen. */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012"
                numOctaves={1}
                seed={7}
              />
              <feDisplacementMap in="SourceGraphic" scale={3} />
            </filter>
          </defs>
          <g filter={`url(#${filterId})`}>
            <g
              data-layer="accent"
              fill="var(--illustration-accent)"
              stroke="none"
              transform="translate(4 4)"
            >
              {art.accent}
            </g>
            <g
              data-layer="ink"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {art.ink}
            </g>
          </g>
        </>
      ) : art.family === "checkin" ? (
        <>
          <g
            data-layer="accent"
            fill="var(--illustration-accent)"
            stroke="none"
          >
            {art.accent}
          </g>
          <g
            data-layer="ink"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {art.ink}
          </g>
        </>
      ) : (
        <>
          <g
            data-layer="ink"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {art.ink}
          </g>
          <g
            data-layer="accent"
            fill="none"
            stroke="var(--illustration-accent)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {art.accent}
          </g>
        </>
      )}
    </svg>
  );
  if (!animate) return drawing;
  return (
    <span
      // Switching draw to erase on a mounted drawing starts a new run, so its end is reported too.
      key={animate}
      data-slot="illustration-motion"
      data-animate={animate}
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0",
        animate === "draw" ? "motion-draw" : "motion-erase",
        className,
      )}
      // Only with a callback: a still drawing passes no handler, so a server component can draw it.
      onAnimationEnd={
        onAnimateEnd &&
        ((event) => {
          if (event.target === event.currentTarget) onAnimateEnd();
        })
      }
    >
      {drawing}
    </span>
  );
}
