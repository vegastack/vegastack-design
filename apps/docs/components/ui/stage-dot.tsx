// @vegastack stage-dot@0.158.7 sha256-7wP5bNAMUXHfOK/Vlw1Rv/asILTZYYGf9bw4F0eyweY=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { ChipHue } from "@/components/ui/chip";

/** The fill of each hue. Static literals, so the Tailwind scanner sees every string. */
const HUE_FILL: Record<ChipHue, string> = {
  neutral: "bg-muted-foreground",
  blue: "bg-tag-blue",
  cyan: "bg-tag-cyan",
  green: "bg-tag-green",
  lime: "bg-tag-lime",
  yellow: "bg-tag-yellow",
  orange: "bg-tag-orange",
  red: "bg-tag-red",
  pink: "bg-tag-pink",
  magenta: "bg-tag-magenta",
  purple: "bg-tag-purple",
  gray: "bg-tag-gray",
};

/** Props accepted by `StageDot`. */
export interface StageDotProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The stage's colour: one of the tag hues, or `neutral`. */
  hue: ChipHue;
  /**
   * The stage's name, when the dot stands alone. Given, the dot is `role="img"` with this name;
   * omitted, it is decorative (`aria-hidden`) and the name beside it says the stage.
   * @default undefined
   */
  label?: string;
}

/**
 * `StageDot` — an 8px dot in a stage's hue (a deal stage, an option's colour). A stage in a list or
 * on a board card is a `StageDot` beside its name; an outlined stage badge is `Badge
 * variant="outline"` with a `StageDot` inside. Server-safe.
 *
 * @example
 * <span className="flex items-center gap-2"><StageDot hue="green" />Proposal</span>
 */
export function StageDot({ hue, label, className, ...props }: StageDotProps) {
  return (
    <span
      data-slot="stage-dot"
      data-hue={hue}
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        HUE_FILL[hue],
        className,
      )}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      {...props}
    />
  );
}
