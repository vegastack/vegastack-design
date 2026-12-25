// @vegastack level-meter@0.205.10 sha256-zwwy2zyaX3+1J5ukbs7wqdBjkWaDyk1Dy5wbERFVaFk=

import * as React from "react";
import { cn } from "@vegastack/design";

/** Props accepted by `LevelMeter`. */
export interface LevelMeterProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children" | "role"
> {
  /** The sound level now, 0 to 1; anything else is held to that range. Pass 0 while paused. */
  level: number;
  /** What it listens to ("Your microphone level"). Names the meter. */
  label: string;
  /** How many bars. @default 5 */
  segments?: number;
}

/**
 * `LevelMeter` — a sound level as a short row of rising bars, lit up to the level: proof that a
 * microphone or a call is heard. 12px tall; `className` sets another height. The host captures the
 * sound and passes `level`.
 *
 * Server-safe.
 *
 * @example
 * <LevelMeter level={mic.level} label="Your microphone level" />
 */
export function LevelMeter({
  level,
  label,
  segments = 5,
  className,
  ...props
}: LevelMeterProps) {
  const shown = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
  const lit = Math.round(shown * segments);
  return (
    <span
      role="meter"
      data-slot="level-meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(shown * 100)}
      className={cn("inline-flex h-3 shrink-0 items-end gap-0.5", className)}
      {...props}
    >
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          data-lit={index < lit ? "" : undefined}
          style={{ height: `${40 + (60 * (index + 1)) / segments}%` }}
          // Forced colours drop a fill: an outline for each bar, filled where it is lit.
          className="w-1 rounded-full bg-border transition-colors duration-quick ease-standard data-lit:bg-foreground forced-colors:border forced-colors:border-[CanvasText] forced-colors:data-lit:bg-[CanvasText]"
        />
      ))}
    </span>
  );
}
