// @vegastack illustration@0.234.0 sha256-BoeRooqrA54Xnnj3wgiwSPH46yxvwaXAFzUqXO3TqNA=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { TagHue } from "@/components/ui/icon-tile";
import {
  illustrationArt,
  ILLUSTRATION_NAMES,
  type IllustrationArt,
  type IllustrationFamily,
  type IllustrationMove,
  type IllustrationName,
} from "@/components/ui/illustration-art";

/* ---
`Illustration` draws one of VegaStack's hand-drawn illustrations (decision 27): the sketches for empty
and end states (`sketch-*`, a hand's wobble in their paths, a soft accent fill 4px under the strokes),
four check-in drawings (`checkin-*`) and three thread drawings (`thread-*`, ink with one accent stroke
in the agent's colour). One ink in the foreground colour, one accent: the drawing's own tag hue, or
`accent` to change it. The set is generated from `registry/illustrations/*.svg`
(`tooling/gen-illustrations.mjs`); the phone's `AppIllustration` draws the same assets.
It is crisp at any size: the wobble is geometry, and the line keeps its weight when the drawing grows
past its use size. A host that shrinks one with CSS sets `--illustration-scale` (0.5 at half size).
Every sketch makes one small movement now and then: a bird lands, a flag lifts, steam rises. The moving
part, its pivot and its keys come from the set (`registry/illustrations/motion.json`), the same numbers
the phone plays. It moves a few seconds after it appears and twice more about ten seconds apart, then
rests; `still` keeps it at rest, and so does reduced motion. Only a transform and an opacity change.
`animate` draws it on or erases it, once: a clip and the drawing slide against each other, so the
drawing stands still while it is uncovered. Two transforms; nothing repaints.
Each drawing is a module of its own (`illustration-art/<name>.tsx`): a page loads the ones it draws.
--- */

export { ILLUSTRATION_NAMES, type IllustrationName, type IllustrationFamily };

/** Each family's viewBox. */
const VIEW: Record<IllustrationFamily, readonly [number, number]> = {
  sketch: [160, 120],
  checkin: [64, 44],
  thread: [48, 48],
};

/** Each family's ink weight in px, at its use size and above. */
const INK: Record<IllustrationFamily, number> = {
  sketch: 2.25,
  checkin: 1.8,
  thread: 1.6,
};

/** A layer of lines: round, unfilled. */
const LINE = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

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
  /**
   * Its width in px; the height follows the family's shape. Any size: past its use size (sketch 160,
   * check-in 64, thread 48) the picture grows and its line keeps its weight.
   * @default 150
   */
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
  /**
   * Keeps a sketch at rest: no movement now and then. For a grid of drawings (a picker) or a
   * drawing beside another that moves; reduced motion is always still.
   * @default false
   */
  still?: boolean;
}

type LoadedProps = Omit<IllustrationProps, "still"> & {
  still: boolean;
  size: number;
  family: IllustrationFamily;
  art: IllustrationArt;
};

const familyOf = (name: IllustrationName) =>
  name.slice(0, name.indexOf("-")) as IllustrationFamily;

/** The drawing's own box, with its two layers or, while they load, nothing in it. */
function Box({
  name,
  family,
  size,
  animate,
  className,
  accentClass,
  children,
  still: _still,
  ...props
}: Omit<LoadedProps, "art" | "accent" | "onAnimateEnd"> & {
  accentClass?: string;
  children?: React.ReactNode;
}) {
  const [w, h] = VIEW[family];
  return (
    <svg
      data-slot="illustration"
      data-name={name}
      data-family={family}
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={Math.round((size * h) / w)}
      aria-hidden="true"
      focusable="false"
      {...props}
      className={cn(
        "shrink-0 **:[vector-effect:non-scaling-stroke]",
        family === "thread" ? "text-foreground/80" : "text-foreground",
        accentClass,
        // An animated drawing is placed and sized by the box that uncovers it.
        animate ? "h-auto w-full" : className,
      )}
    >
      {children}
    </svg>
  );
}

/** The box that uncovers an animated drawing, at the drawing's own size. */
const motionBox = (size: number, className?: string) => ({
  className: cn("inline-flex w-(--illustration-width) shrink-0", className),
  style: { "--illustration-width": `${size}px` } as React.CSSProperties,
});

/** The sketch accent's offset under the ink, in its paths: its moving part pivots that far off too. */
const ACCENT_SHIFT = 4;

/**
 * A layer's moving part, in a group that plays the drawing's keyframes about its pivot. A still
 * drawing draws the same shapes in place.
 */
function Moving({
  name,
  move,
  shift,
  still,
  children,
}: {
  name: IllustrationName;
  move: IllustrationMove;
  shift: number;
  still: boolean;
  children: React.ReactNode;
}) {
  if (still) return children;
  return (
    <g
      data-move=""
      style={{
        transformBox: "view-box",
        transformOrigin: `${move.at[0] + shift}px ${move.at[1] + shift}px`,
        animation: `vs-illustration-${name} ${move.dur}s var(--ease-standard) ${move.plays}`,
      }}
    >
      {children}
    </g>
  );
}

function Drawing({ art, accent, onAnimateEnd, ...box }: LoadedProps) {
  const { name, family, size, animate, className, still } = box;
  const move = art.move;
  const tone =
    accent ?? (art.tone === "agent" ? undefined : (art.tone as TagHue));
  const thread = family === "thread";
  // The family's weight at its use size, thinner in step below it and never thicker above it.
  const line = (weight: number) =>
    `calc(var(--illustration-scale, ${Math.min(1, size / VIEW[family][0])}) * ${weight}px)`;
  const ink = (
    <g
      data-layer="ink"
      {...LINE}
      stroke="currentColor"
      style={{ strokeWidth: line(INK[family]) }}
    >
      {art.ink}
      {move?.ink ? (
        <Moving name={name} move={move} shift={0} still={still}>
          {move.ink}
        </Moving>
      ) : null}
    </g>
  );
  const drawing = (
    <Box
      {...box}
      accentClass={
        thread
          ? tone
            ? STROKE_ACCENT[tone]
            : "[--illustration-accent:var(--agent,var(--unread))]"
          : tone && FILL_ACCENT[tone]
      }
    >
      {thread ? ink : null}
      <g
        data-layer="accent"
        {...(thread
          ? { ...LINE, stroke: "var(--illustration-accent)" }
          : { fill: "var(--illustration-accent)", stroke: "none" })}
        style={thread ? { strokeWidth: line(2) } : undefined}
      >
        {art.accent}
        {move?.accent ? (
          <Moving name={name} move={move} shift={ACCENT_SHIFT} still={still}>
            {move.accent}
          </Moving>
        ) : null}
      </g>
      {thread ? null : ink}
    </Box>
  );
  // The keyframes once per drawing in the document's head, however many are on the page.
  const keyframes =
    move && !still ? (
      <style href={`vs-illustration-${name}`} precedence="default">
        {`@keyframes vs-illustration-${name}{${move.keyframes}}`}
      </style>
    ) : null;
  if (!animate)
    return keyframes ? (
      <>
        {keyframes}
        {drawing}
      </>
    ) : (
      drawing
    );
  return (
    <span
      // Switching draw to erase on a mounted drawing starts a new run, so its end is reported too.
      key={animate}
      data-slot="illustration-motion"
      data-animate={animate}
      aria-hidden="true"
      {...motionBox(
        size,
        cn(animate === "draw" ? "motion-draw" : "motion-erase", className),
      )}
      // Only with a callback: a still drawing passes no handler, so a server component can draw it.
      onAnimationEnd={
        onAnimateEnd &&
        ((event) => {
          if (event.target === event.currentTarget) onAnimateEnd();
        })
      }
    >
      {keyframes}
      {drawing}
    </span>
  );
}

/** How long a failed load stands: offline, a page that re-renders often asks again this rarely. */
const RETRY_MS = 5_000;

type LazyDrawing = React.ComponentType<Omit<LoadedProps, "art">>;

/**
 * Each drawing as a part that loads its own module the first time it is drawn, kept so a second one
 * shows at once. A load that fails draws nothing (its words carry the meaning) and isn't kept.
 */
const drawings = new Map<
  IllustrationName,
  React.LazyExoticComponent<LazyDrawing>
>();
function drawingOf(name: IllustrationName) {
  let part = drawings.get(name);
  if (!part) {
    part = React.lazy<LazyDrawing>(() =>
      illustrationArt(name).then(
        ({ art }) => ({
          default: (props) => <Drawing {...props} art={art} />,
        }),
        () => {
          setTimeout(() => drawings.delete(name), RETRY_MS);
          return { default: () => null };
        },
      ),
    );
    drawings.set(name, part);
  }
  return part;
}

/**
 * `Illustration` — one hand-drawn illustration of the set, decorative (`aria-hidden`): the words
 * beside it carry the meaning. It loads only the drawing it names: on the server that is in the
 * HTML; in the browser its space is kept until it arrives, so nothing moves.
 *
 * @example
 * <Illustration name="sketch-inbox" />
 * <Illustration name="thread-result" size={40} />
 * <Illustration name="sketch-people" animate="draw" />
 * <Illustration name="sketch-tasks" still />
 */
export function Illustration({
  size = 150,
  still = false,
  ...props
}: IllustrationProps) {
  const { name, animate, className } = props;
  const family = familyOf(name);
  const box = { ...props, size, family, still };
  const { accent: _accent, onAnimateEnd: _end, ...space } = box;
  return (
    <React.Suspense
      fallback={
        animate ? (
          <span aria-hidden="true" {...motionBox(size, className)}>
            <Box {...space} />
          </span>
        ) : (
          <Box {...space} />
        )
      }
    >
      {React.createElement(drawingOf(name), box)}
    </React.Suspense>
  );
}
