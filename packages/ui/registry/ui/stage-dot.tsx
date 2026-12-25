// @vegastack stage-dot@0.205.10 sha256-TTiaTjVM3ng04a0bBrYO7eIVuZMDj03SgZkZq3r/rvU=

import * as React from "react";
import { cn } from "@vegastack/design";
import { STAGE_FILL, type StageHue } from "@/lib/stage-color";

/** Props accepted by `StageDot`. */
export interface StageDotProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /**
   * The stage's colour: `stageColor(stage, { stages }).hue` (R17), or an option's tag hue. A
   * pipeline stage is never `neutral`.
   */
  hue: StageHue;
  /**
   * The stage's name, when the dot stands alone. Given, the dot is `role="img"` with this name;
   * omitted, it is decorative (`aria-hidden`) and the name beside it says the stage.
   * @default undefined
   */
  label?: string;
}

/**
 * `StageDot` — an 8px dot in a stage's colour (a deal stage, an option's colour). A stage in a list,
 * a board column header or a picker is a `StageDot` beside its name; an outlined stage chip is
 * `Badge variant="outline"` with a `StageDot` inside. A pipeline stage's colour comes from
 * `stageColor` (R17), so the same stage is the same colour everywhere. Server-safe.
 *
 * @example
 * <span className="flex items-center gap-2"><StageDot hue={stageColor(stage, { stages }).hue} />{stage.name}</span>
 */
export function StageDot({ hue, label, className, ...props }: StageDotProps) {
  return (
    <span
      data-slot="stage-dot"
      data-hue={hue}
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        STAGE_FILL[hue],
        className,
      )}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      {...props}
    />
  );
}
