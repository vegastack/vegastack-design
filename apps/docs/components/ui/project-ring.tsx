// @vegastack project-ring@0.205.10 sha256-Zd24Jj4fGntJFjeMXxJqnFQKis6nYsRQs9Kx116BMRE=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check } from "lucide-react";
import type { TagHue } from "@/components/ui/icon-tile";

/* ---
`ProjectRing` is a project's mark everywhere (decision 92): a ring in the project's hue that fills
as its tasks close, so a project never looks like a space (spaces keep their square `PlaceIcon`).
Done is a filled disc with a check; paused draws the track dashed; no tasks yet is an empty ring.
--- */

// Static literals per hue, so the class scanner sees each: the track (a soft fill, the hue at 28%),
// the progress arc and the done disc.
const TRACK: Record<TagHue, string> = {
  blue: "fill-tag-blue-subtle stroke-tag-blue/28",
  cyan: "fill-tag-cyan-subtle stroke-tag-cyan/28",
  green: "fill-tag-green-subtle stroke-tag-green/28",
  lime: "fill-tag-lime-subtle stroke-tag-lime/28",
  yellow: "fill-tag-yellow-subtle stroke-tag-yellow/28",
  orange: "fill-tag-orange-subtle stroke-tag-orange/28",
  red: "fill-tag-red-subtle stroke-tag-red/28",
  pink: "fill-tag-pink-subtle stroke-tag-pink/28",
  magenta: "fill-tag-magenta-subtle stroke-tag-magenta/28",
  purple: "fill-tag-purple-subtle stroke-tag-purple/28",
  gray: "fill-tag-gray-subtle stroke-tag-gray/28",
};
const ARC: Record<TagHue, string> = {
  blue: "stroke-tag-blue",
  cyan: "stroke-tag-cyan",
  green: "stroke-tag-green",
  lime: "stroke-tag-lime",
  yellow: "stroke-tag-yellow",
  orange: "stroke-tag-orange",
  red: "stroke-tag-red",
  pink: "stroke-tag-pink",
  magenta: "stroke-tag-magenta",
  purple: "stroke-tag-purple",
  gray: "stroke-tag-gray",
};
const DISC: Record<TagHue, string> = {
  blue: "fill-tag-blue",
  cyan: "fill-tag-cyan",
  green: "fill-tag-green",
  lime: "fill-tag-lime",
  yellow: "fill-tag-yellow",
  orange: "fill-tag-orange",
  red: "fill-tag-red",
  pink: "fill-tag-pink",
  magenta: "fill-tag-magenta",
  purple: "fill-tag-purple",
  gray: "fill-tag-gray",
};

/** Props accepted by `ProjectRing`. */
export interface ProjectRingProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** Tasks closed. @default 0 */
  done?: number;
  /** All the project's tasks. 0 draws an empty ring. @default 0 */
  total?: number;
  /** The project's hue. @default "blue" */
  hue?: TagHue;
  /** The ring's size in px: 16 in running text, 20 in a row, 36 on phone. @default 20 */
  size?: number;
  /** A paused project: the track is dashed. @default false */
  paused?: boolean;
  /**
   * The accessible name. Defaults to the progress in words ("7 of 10 done"); pass `null` when the
   * words sit beside the ring.
   * @default the progress in words
   */
  label?: string | null;
}

/**
 * `ProjectRing` — a project's mark: a ring in its hue that fills as its tasks close.
 *
 * @example
 * <ProjectRing done={7} total={10} hue="orange" />
 *
 * @example
 * <ProjectRing done={0} total={6} hue="pink" paused size={16} label={null} />
 */
export function ProjectRing({
  done = 0,
  total = 0,
  hue = "blue",
  size = 20,
  paused = false,
  label,
  className,
  style,
  ...props
}: ProjectRingProps) {
  const stroke = size <= 16 ? 2 : size <= 24 ? 2.25 : 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const complete = total > 0 && done >= total;
  const words = total > 0 ? `${done} of ${total} done` : "No tasks yet";
  const name =
    label === undefined ? (paused ? `${words}, paused` : words) : label;
  const mid = size / 2;
  return (
    <span
      data-slot="project-ring"
      data-state={complete ? "done" : paused ? "paused" : "active"}
      {...(name
        ? { role: "img", "aria-label": name }
        : { "aria-hidden": true })}
      {...props}
      style={{ width: size, height: size, ...style }}
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        className,
      )}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        {complete ? (
          <circle cx={mid} cy={mid} r={mid} className={DISC[hue]} />
        ) : (
          <>
            <circle
              cx={mid}
              cy={mid}
              r={r}
              strokeWidth={stroke}
              strokeDasharray={
                paused ? `${stroke * 1.2} ${stroke * 1.6}` : undefined
              }
              className={TRACK[hue]}
            />
            {p > 0 ? (
              <circle
                cx={mid}
                cy={mid}
                r={r}
                fill="none"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${c * p} ${c}`}
                transform={`rotate(-90 ${mid} ${mid})`}
                className={ARC[hue]}
              />
            ) : null}
          </>
        )}
      </svg>
      {complete ? (
        <Check
          aria-hidden
          className="absolute text-white"
          style={{ width: size * 0.55, height: size * 0.55 }}
          strokeWidth={3}
        />
      ) : null}
    </span>
  );
}
