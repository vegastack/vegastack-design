// @vegastack text-spinner@0.205.10 sha256-hQSYPAOEryh5D4we/SG/8mAtM+nIH2/uf+oEInz7azg=

import * as React from "react";
import { cn } from "@vegastack/design";

/**
 * The bolt, `[row, column]` on a 4×6 dot grid read top to bottom: the bolt of the VegaStack V,
 * drawn in 13 dots so it still reads at chat text size. An agent or AI is at work wherever it shows.
 */
const BOLT = [
  [0, 2],
  [0, 3],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
  [2, 3],
  [3, 1],
  [3, 2],
  [4, 0],
  [4, 1],
  [5, 0],
] as const;

/** Where the dots of a row and a column stand: whole pixels at 1x or 2x, in the slot they are for. */
const SLOTS = {
  // 13 tall and 8.5 wide in 14: the gaps alternate, as six even ones can't fall on whole pixels.
  14: {
    rows: [0.5, 2.5, 5, 7, 9.5, 11.5],
    columns: [2.5, 4.5, 7, 9],
  },
  // 14.5 tall and 9.5 wide in 16.
  16: {
    rows: [1, 3.5, 6, 8.5, 11, 13.5],
    columns: [3, 5.5, 8, 10.5],
  },
} as const;

/** Props accepted by `WorkingBolt`. */
export interface WorkingBoltProps extends Omit<
  React.ComponentProps<"svg">,
  "children"
> {
  /** `working`: Strike. `waiting`: Pulse. @default "working" */
  variant?: "working" | "waiting";
  /** The square it stands in, in px; without it the size is the class's. @default undefined */
  size?: number;
}

/**
 * The bolt itself, the one drawing `StatusGlyph` and `TextSpinner` share: 13 dots in the colour of
 * the words, the ones not lit at 18%, centred in a square slot so nothing beside it moves. Reach for
 * `StatusGlyph state="working"`, which names it.
 *
 * @example
 * <WorkingBolt size={14} aria-hidden />
 */
function WorkingBolt({
  variant = "working",
  size,
  className,
  style,
  ...props
}: WorkingBoltProps) {
  const working = variant === "working";
  const slot = size != null && size > 14 ? 16 : 14;
  const { rows, columns } = SLOTS[slot];
  return (
    <svg
      focusable="false"
      viewBox={`0 0 ${slot} ${slot}`}
      width={size}
      height={size}
      // Inline, so a button's own icon size never stretches it.
      style={size == null ? style : { width: size, height: size, ...style }}
      className={cn(
        "shrink-0 fill-current",
        !working && "motion-pulse",
        className,
      )}
      {...props}
    >
      {BOLT.map(([row, column]) => (
        <circle
          key={`${row}-${column}`}
          cx={columns[column] + 1}
          cy={rows[row] + 1}
          r={1}
          className={working ? "motion-strike" : undefined}
          style={
            working ? ({ "--vs-row": row } as React.CSSProperties) : undefined
          }
        />
      ))}
    </svg>
  );
}

/** Props accepted by `TextSpinner`. */
export interface TextSpinnerProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /**
   * `working` (Strike: the bolt fills top to bottom, holds, clears) is an agent at work, or its
   * message on the way. `waiting` (Pulse: the whole bolt fades slowly) is before its first step,
   * while it sums up a long chat and while the connection comes back: "Thinking", "Reconnecting".
   * @default "working"
   */
  variant?: "working" | "waiting";
  /**
   * What a screen reader hears; the bolt itself is hidden from assistive technology. Pass `""`
   * when the words beside the spinner already say it ("Searching the web").
   * @default "Working"
   */
  label?: string;
}

/**
 * The bolt at the size of the words it stands in: the mark of an agent at work where a glyph's own
 * px size doesn't fit, such as inside Send. It is `WorkingBolt` in a slot one em square, in the
 * words' colour. CSS only: `motion-strike` steps each row's dots, `motion-pulse` the whole bolt, so
 * it renders on the server and never re-renders. Both keyframes end on the full bolt, so under
 * reduced motion it is a still bolt. Only for an agent or AI at work: anything else that loads or
 * saves is `Spinner` (lucide `Loader`).
 *
 * @example
 * <p className="flex items-center gap-2 text-sm">
 *   <TextSpinner label="" /> Searching the web · 12s
 * </p>
 *
 * @example
 * <TextSpinner variant="waiting" label="Reconnecting" />
 */
function TextSpinner({
  variant = "working",
  label = "Working",
  className,
  ...props
}: TextSpinnerProps) {
  return (
    <span
      data-slot="text-spinner"
      data-variant={variant}
      className={cn(
        "inline-flex h-lh w-[1em] shrink-0 items-center justify-center align-bottom select-none",
        className,
      )}
      {...props}
    >
      <WorkingBolt
        aria-hidden="true"
        variant={variant}
        data-slot="text-spinner-bolt"
        // `size-*`, so a container's `[&_svg:not([class*='size-'])]:size-*` (a Button, a notice's
        // lead) leaves the bolt at text size.
        className="size-[1em]"
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

export { TextSpinner, WorkingBolt };
