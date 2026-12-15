// @vegastack preview-card@0.173.0 sha256-5hMgHk5Qgh6Nlb96E6Z5JLX8odkX4ZKsmGQLWRfPGmc=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * MiniRoute — a from → to flow drawn small for a PreviewCard (L12): two labelled ends and an arc
 * between them, travelled solid up to a marker and dotted after it. A trip (SFO → HND), a deal
 * moving between stages, a file between systems, a handoff from one agent to another. Real data
 * in, static.
 * ----------------------------------------------------------------------------------------------*/

/** One end of a `MiniRoute`. */
export interface MiniRouteEnd {
  /** The big label ("SFO", "Lead", "Gmail"). */
  label: string;
  /** A muted line under it ("11:15 AM", "On time"). @default undefined */
  caption?: string;
}

/** Props accepted by `MiniRoute`. */
export interface MiniRouteProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Where it starts. */
  from: MiniRouteEnd;
  /** Where it ends. */
  to: MiniRouteEnd;
  /** How far along, 0 to 1: solid up to the marker, dotted after. @default 0.5 */
  progress?: number;
  /**
   * The marker at `progress`: a lucide icon (a plane, a file) drawn 14px on a small disc. Without
   * one, a dot.
   * @default undefined
   */
  marker?: React.ReactNode;
  /**
   * Turn `marker` to follow the arc (an icon drawn pointing right, such as a plane rotated to face
   * east). @default false
   */
  rotateMarker?: boolean;
  /** `default` ink · `accent` the arc and marker in the accent ink. @default "default" */
  tone?: "default" | "accent";
  /** What a screen reader hears ("SFO to HND, on time"). Without it the preview is decorative. @default undefined */
  label?: string;
}

// The arc: a quadratic curve across a 120 × 40 box, rising to its peak in the middle.
const P0 = [4, 34] as const;
const P1 = [60, -6] as const;
const P2 = [116, 34] as const;

function point(t: number) {
  const u = 1 - t;
  return [
    u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0],
    u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1],
  ] as const;
}

/** The curve split at `t` (de Casteljau): the travelled part and the rest. */
function split(t: number) {
  const a = [P0[0] + (P1[0] - P0[0]) * t, P0[1] + (P1[1] - P0[1]) * t];
  const b = [P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t];
  const m = point(t);
  const f = (n: number) => n.toFixed(2);
  return {
    done: `M${P0[0]} ${P0[1]} Q${f(a[0]!)} ${f(a[1]!)} ${f(m[0])} ${f(m[1])}`,
    rest: `M${f(m[0])} ${f(m[1])} Q${f(b[0]!)} ${f(b[1]!)} ${P2[0]} ${P2[1]}`,
    at: m,
    angle: (Math.atan2(b[1]! - a[1]!, b[0]! - a[0]!) * 180) / Math.PI,
  };
}

/**
 * A drawing on the 120 × 40 route box as a CSS mask painted in the element's ink (`bg-current`),
 * so the arc follows the tone and theme with no inline <svg> in the markup.
 */
function drawing(body: string): React.CSSProperties {
  const url = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 40' preserveAspectRatio='none'>${body}</svg>`,
  )}")`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/**
 * `MiniRoute` — two labelled ends and the arc between them, travelled to a marker. Fits a
 * PreviewCard's preview area; light and dark; static.
 *
 * @example
 * <MiniRoute from={{ label: "SFO", caption: "11:15 AM" }} to={{ label: "HND", caption: "On time" }} progress={0.55} marker={<PlaneIcon />} />
 * <MiniRoute from={{ label: "Lead" }} to={{ label: "Won" }} progress={0.7} tone="accent" />
 */
export function MiniRoute({
  from,
  to,
  progress = 0.5,
  marker,
  rotateMarker = false,
  tone = "default",
  label,
  className,
  ref,
  ...props
}: MiniRouteProps) {
  const t = Math.max(0.02, Math.min(0.98, progress));
  const { done, rest, at, angle } = split(t);
  return (
    <div
      ref={ref}
      data-slot="mini-route"
      data-tone={tone}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "grid size-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-3 px-5 pt-4 pb-5 select-none",
        className,
      )}
      {...props}
    >
      <End end={from} />
      <div
        className={cn(
          "relative mb-5 aspect-[3/1] w-full",
          tone === "accent" ? "text-primary-text" : "text-foreground",
        )}
      >
        <span
          aria-hidden
          data-slot="mini-route-travelled"
          className="absolute inset-0 bg-current"
          style={drawing(
            `<path d='${done}' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' vector-effect='non-scaling-stroke'/>`,
          )}
        />
        <span
          aria-hidden
          data-slot="mini-route-ahead"
          className="absolute inset-0 bg-current opacity-50"
          style={drawing(
            `<path d='${rest}' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-dasharray='0.1 3.5' vector-effect='non-scaling-stroke'/>`,
          )}
        />
        {[P0, P2].map(([x, y], index) => (
          <span
            key={index}
            aria-hidden
            className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
            style={{ left: `${(x / 120) * 100}%`, top: `${(y / 40) * 100}%` }}
          />
        ))}
        <span
          data-slot="mini-route-marker"
          className={cn(
            "absolute -translate-x-1/2 -translate-y-1/2",
            marker
              ? "grid size-6 place-items-center rounded-full bg-canvas [&_svg:not([class*='size-'])]:size-3.5"
              : "size-2.5 rounded-full bg-current ring-2 ring-canvas",
          )}
          style={{
            left: `${(at[0] / 120) * 100}%`,
            top: `${(at[1] / 40) * 100}%`,
            rotate:
              marker && rotateMarker ? `${angle.toFixed(1)}deg` : undefined,
          }}
        >
          {marker}
        </span>
      </div>
      <End end={to} align="end" />
    </div>
  );
}

function End({
  end,
  align = "start",
}: {
  end: MiniRouteEnd;
  align?: "start" | "end";
}) {
  return (
    <div
      data-slot="mini-route-end"
      className={cn(
        "flex min-w-0 flex-col gap-0.5",
        align === "end" ? "items-end text-end" : "items-start",
      )}
    >
      <span className="max-w-24 truncate text-2xl font-medium text-foreground">
        {end.label}
      </span>
      {end.caption ? (
        <span className="max-w-24 truncate text-xs text-muted-foreground tabular-nums">
          {end.caption}
        </span>
      ) : null}
    </div>
  );
}
