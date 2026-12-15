// @vegastack preview-card@0.173.0 sha256-r1vGMBTBH2Yk5b/smQPFIdQM9N8CUIG3YzlLN58m84A=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * MiniStages — a pipeline drawn small for a PreviewCard (L12): one segment per stage, filled in the
 * ink up to the current one, with the current stage's name under the track in small text. A deal
 * between Lead and Won, a hire, an order. Quiet ink; `accent` gives the current segment the accent
 * ink, the one accent the card may carry. Real data in, static. `MiniRoute` stays for routes.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MiniStages`. */
export interface MiniStagesProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The stages in order ("Lead", "Qualified", "Quote", "Negotiation", "Won"). */
  stages: readonly string[];
  /** The index of the current stage in `stages`; every stage up to it is filled. */
  current: number;
  /** The current segment in the accent ink. @default false */
  accent?: boolean;
  /** What a screen reader hears ("Negotiation, stage 4 of 5"). Without it the preview is decorative. @default undefined */
  label?: string;
}

/**
 * `MiniStages` — a compact stage track: one segment per stage, filled up to the current one, its
 * name in small text under the track, the next stage's name muted at the end. Static; light and
 * dark.
 *
 * @example
 * <MiniStages stages={["Lead", "Qualified", "Quote", "Negotiation", "Won"]} current={3} label="Negotiation, stage 4 of 5" />
 */
export function MiniStages({
  stages,
  current,
  accent = false,
  label,
  className,
  ref,
  ...props
}: MiniStagesProps) {
  const at = Math.min(Math.max(current, 0), stages.length - 1);
  return (
    <div
      ref={ref}
      data-slot="mini-stages"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 flex-col justify-center gap-2 px-5 select-none",
        className,
      )}
      {...props}
    >
      <div data-slot="mini-stages-track" className="flex gap-1">
        {stages.map((stage, index) => (
          <span
            key={`${stage}-${index}`}
            data-slot="mini-stages-segment"
            data-done={index < at ? "" : undefined}
            data-current={index === at ? "" : undefined}
            className={cn(
              "h-1.5 min-w-0 flex-1 rounded-full bg-foreground/10 data-done:bg-foreground/60",
              accent ? "data-current:bg-chart-1" : "data-current:bg-foreground",
            )}
          />
        ))}
      </div>
      <div className="flex min-w-0 items-baseline justify-between gap-3 text-xs">
        <span
          data-slot="mini-stages-current"
          className="min-w-0 truncate font-medium text-foreground"
        >
          {stages[at]}
        </span>
        {at < stages.length - 1 ? (
          <span className="min-w-0 truncate text-muted-foreground">
            {stages[stages.length - 1]}
          </span>
        ) : null}
      </div>
    </div>
  );
}
