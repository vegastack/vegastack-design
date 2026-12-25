// @vegastack first-line@0.205.10 sha256-F2A/V/qrYMH+zX9sp4/Miv256FkwPZR//Curjl9ba1g=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Sparkles } from "lucide-react";
import { DecisionsSent } from "@/components/ui/decisions-sent";
import type { Decision } from "@/components/ui/decision-line";

/* ---
`FirstLine` is a record's first activity line when it was made from a sentence: who made it and
how ("You created this from one sentence"), the time, and every decision with who made it, in the
same quiet rows as `DecisionsSent`.
--- */

/** Props accepted by `FirstLine`. */
export interface FirstLineProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Who made it and how: `<><b>You</b> created this from one sentence</>`. */
  activity: React.ReactNode;
  /** When, at the line's end. @default undefined */
  time?: React.ReactNode;
  /** What smart input decided. @default [] */
  decisions?: readonly Decision[];
}

/**
 * `FirstLine` — a record's first activity line, with its decisions.
 *
 * @example
 * <FirstLine activity={<><b>You</b> created this from one sentence</>} time="10:42" decisions={decisions} />
 */
export function FirstLine({
  activity,
  time,
  decisions = [],
  className,
  ...props
}: FirstLineProps) {
  return (
    <div
      data-slot="first-line"
      {...props}
      className={cn("flex gap-3 text-sm", className)}
    >
      <span className="flex w-6 shrink-0 justify-center self-start pt-0.75">
        <Sparkles aria-hidden className="size-3.5 text-tag-purple-text" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 leading-5">
          <span className="min-w-0 text-muted-foreground [&_b]:font-medium [&_b]:text-foreground">
            {activity}
          </span>
          <span className="flex-1" />
          {time ? (
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {time}
            </span>
          ) : null}
        </div>
        <DecisionsSent decisions={decisions} className="mt-1" />
      </div>
    </div>
  );
}
