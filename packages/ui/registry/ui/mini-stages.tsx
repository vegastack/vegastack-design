// @vegastack mini-stages@0.192.0 sha256-NejIpfGDDA8VuhguCpyugu0SI+9ZN1aOP+o3SPX3mbo=

import * as React from "react";
import { cn } from "@vegastack/design";
import { stageColor, type StageInput } from "@/lib/stage-color";

/* ------------------------------------------------------------------------------------------------
 * MiniStages — a pipeline drawn small for a PreviewCard (L12): the deal's stage track. One segment
 * per stage, filled in the current stage's one colour (COL-30, `stageColor`): the stages it has
 * passed at 55%, the current one full, the stages ahead a faint track. The current stage's name sits
 * under the track in the ink, the last stage's muted at the end. Real data in, static. `MiniRoute`
 * stays for routes. `variant="names"` is the same track on a deal's own page: every stage's name
 * under its segment from 1024px, the current one in the ink; below that, or where the names don't all
 * fit whole, it reads like the default.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MiniStages`. */
export interface MiniStagesProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /**
   * The pipeline in order: each stage's name, configured `hue` and won or lost `outcome`, or just
   * its name. The filled segments take the current stage's `stageColor(stage, { stages })`.
   */
  stages: readonly StageInput[];
  /** The index of the current stage in `stages`; every stage before it is passed. */
  current: number;
  /**
   * `names` puts every stage's name under its segment from 1024px (a record's page), where they all
   * fit whole; otherwise, as with `default`, only the current and the last stage are named (a
   * preview card).
   * @default "default"
   */
  variant?: "default" | "names";
  /** What a screen reader hears ("Negotiation, stage 4 of 5"). Without it the preview is decorative. @default undefined */
  label?: string;
}

const nameOf = (stage: StageInput) =>
  typeof stage === "string" ? stage : stage.name;

/**
 * `MiniStages` — a compact stage track: one segment per stage, filled in the current stage's
 * colour, the passed ones at 55%, the current one full, the ones ahead a faint track; the current stage's name under
 * it and the last stage's muted at the end. Static; light and dark.
 *
 * @example
 * <MiniStages
 *   stages={[{ name: "Lead" }, { name: "Qualified" }, { name: "Quote", hue: "purple" }, { name: "Won", outcome: "won" }]}
 *   current={2}
 *   label="Quote, stage 3 of 4"
 * />
 *
 * @example
 * <MiniStages variant="names" stages={pipeline.stages} current={2} label="Quote, stage 3 of 4" />
 */
export function MiniStages({
  stages,
  current,
  variant = "default",
  label,
  className,
  ref,
  ...props
}: MiniStagesProps) {
  const at = Math.min(Math.max(current, 0), stages.length - 1);
  const last = stages[stages.length - 1];
  const now = stages[at];
  const colour =
    now === undefined ? undefined : stageColor(now, { stages, index: at });
  return (
    <div
      ref={ref}
      data-slot="mini-stages"
      data-variant={variant}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex min-w-0 flex-col gap-2 select-none",
        variant === "names" ? "w-full" : "size-full justify-center px-5",
        className,
      )}
      {...props}
    >
      <div data-slot="mini-stages-track" className="flex gap-1">
        {stages.map((stage, index) => (
          <span
            key={`${nameOf(stage)}-${index}`}
            data-slot="mini-stages-segment"
            data-done={index < at ? "" : undefined}
            data-current={index === at ? "" : undefined}
            data-hue={index > at ? undefined : colour?.hue}
            className={cn(
              "h-1.5 min-w-0 flex-1 rounded-full",
              index > at || colour === undefined
                ? "bg-state-tile"
                : cn(colour.fill, index < at && "opacity-55"),
            )}
          />
        ))}
      </div>
      <div
        data-slot="mini-stages-words"
        // One line of words, picked by width alone: the row of every name takes the line while each
        // fits its segment's share, and wraps out of sight when one doesn't, which leaves the line to
        // the current and the last name.
        className={cn(
          "text-xs",
          variant === "names" &&
            "flex h-lh min-w-0 flex-wrap justify-end overflow-hidden",
        )}
      >
        <div
          data-slot="mini-stages-ends"
          className="flex min-w-0 flex-[1_1_0] items-baseline justify-between gap-3 overflow-hidden"
        >
          <span
            data-slot="mini-stages-current"
            className="min-w-0 truncate font-medium text-foreground"
          >
            {now !== undefined ? nameOf(now) : null}
          </span>
          {at < stages.length - 1 && last !== undefined ? (
            <span className="min-w-0 truncate text-muted-foreground">
              {nameOf(last)}
            </span>
          ) : null}
        </div>
        {variant === "names" ? (
          <div
            data-slot="mini-stages-names"
            className="hidden flex-[9999_0_max-content] auto-cols-[minmax(max-content,1fr)] grid-flow-col gap-1 whitespace-nowrap lg:grid"
          >
            {stages.map((stage, index) => (
              <span
                key={`${nameOf(stage)}-${index}`}
                data-current={index === at ? "" : undefined}
                className={
                  index === at
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                }
              >
                {nameOf(stage)}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
