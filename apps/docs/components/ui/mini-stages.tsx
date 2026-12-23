// @vegastack mini-stages@0.196.0 sha256-Fg6hkqVkuxocAs+LSjnwSB3NXhVnqwPOn0TzFxXnH9k=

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
 * fit whole, the current one keeps its place under its segment and the last is named if it fits too.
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
   * fit whole; otherwise the current one stands under its segment, and the last at the end if both
   * fit. `default` names the current and the last stage at the two ends (a preview card).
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
      {variant === "names" ? (
        <div
          data-slot="mini-stages-words"
          // One line of words, picked by width alone. The row of every name takes the line while each
          // fits its segment's share, and wraps out of sight when one doesn't. What stays is the current
          // name behind a space as wide as the segments before it: the space gives way first, so a name
          // that would run past the end stands against it. The last name wraps away in the same way.
          // A container has no width of its own content: it states one for a box sized by it.
          className="@container/words flex h-lh min-w-0 flex-wrap justify-end overflow-hidden text-xs [contain-intrinsic-inline-size:min(17.5rem,calc(100vw-4rem))]"
        >
          <div
            data-slot="mini-stages-ends"
            className="flex h-lh min-w-0 flex-[1_1_0] flex-wrap gap-x-3 overflow-hidden"
          >
            <span className="flex max-w-full min-w-0">
              <span
                aria-hidden="true"
                className="w-(--before) shrink-[9999]"
                style={
                  {
                    // A segment and the 4px gap after it, times the segments before the current one.
                    "--before": `calc((100cqi + 4px) * ${at / Math.max(stages.length, 1)})`,
                  } as React.CSSProperties
                }
              />
              <span
                data-slot="mini-stages-current"
                className="min-w-0 truncate font-medium text-foreground"
              >
                {now !== undefined ? nameOf(now) : null}
              </span>
            </span>
            {at < stages.length - 1 && last !== undefined ? (
              <span
                data-slot="mini-stages-last"
                className="ms-auto truncate text-muted-foreground"
              >
                {nameOf(last)}
              </span>
            ) : null}
          </div>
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
        </div>
      ) : (
        <div
          data-slot="mini-stages-words"
          className="flex min-w-0 items-baseline justify-between gap-3 text-xs"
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
      )}
    </div>
  );
}
