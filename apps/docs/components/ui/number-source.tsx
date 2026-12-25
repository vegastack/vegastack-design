// @vegastack number-source@0.205.10 sha256-F+ML14hLgQ0PnGZdpkNjUQHAVH+uvi74tADLg/+ZnmE=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { ChartBasis } from "@/lib/chart-spec";
import { BASIS_DESCRIPTIONS, BASIS_LABELS } from "@/lib/chart-format";

/* ------------------------------------------------------------------------------------------------
 * NumberSource — how a number was arrived at, on chart cards, stat cards and cost cells (plan P-4:
 * every value carries a basis). A label, not a status: it wears a decorative tag hue, so Billed
 * never reads as "good" or Unknown as "failed". `measured` is the default and shows nothing unless
 * `showMeasured` asks for it (a key of bases, a Basis column). A borderless
 * pill, 20px tall (18px `sm`), so it sits on a title or a value line without growing it.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** Each basis's tag-hue classes (static literals, so the scanner sees them). */
const BASIS_CLASSES: Record<ChartBasis, string> = {
  measured: "bg-muted text-muted-foreground",
  estimated: "bg-tag-blue-subtle text-tag-blue-text",
  billed: "bg-tag-green-subtle text-tag-green-text",
  included: "bg-tag-purple-subtle text-tag-purple-text",
  missing: "bg-tag-yellow-subtle text-tag-yellow-text",
  unknown: "bg-tag-yellow-subtle text-tag-yellow-text",
  // An agent mark is never amber or orange (R14): the neutral tag in the body ink.
  agent: "bg-muted text-foreground",
};

/** The two heights: 20px on a title or a value line, 18px on a KPI tile's last line. */
const SIZE_CLASSES = {
  default: "h-5 px-1.5",
  sm: "h-4.5 px-1.5",
} as const;

/** Props for `NumberSource`. */
export interface NumberSourceProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** How the number was arrived at. */
  basis: ChartBasis;
  /**
   * Show the badge for `measured` too (a key of bases, a Basis column). Off, a measured number
   * shows nothing: it is the default.
   * @default false
   */
  showMeasured?: boolean;
  /**
   * `default` (20px) beside a title or in a cell; `sm` (18px) on a KPI tile's last line.
   * @default "default"
   */
  size?: "default" | "sm";
}

/**
 * A number's basis as a small label, its meaning in the title.
 *
 * @example
 * <NumberSource basis="estimated" />
 * @example
 * <NumberSource basis="measured" showMeasured />
 * @example
 * <NumberSource basis="estimated" size="sm" />
 */
export function NumberSource({
  basis,
  showMeasured = false,
  size = "default",
  className,
  ...props
}: NumberSourceProps) {
  if (basis === "measured" && !showMeasured) return null;
  return (
    <span
      data-slot="number-source"
      data-basis={basis}
      data-size={size}
      title={BASIS_DESCRIPTIONS[basis]}
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-chip text-xs font-medium whitespace-nowrap",
        SIZE_CLASSES[size],
        BASIS_CLASSES[basis],
        className,
      )}
      {...props}
    >
      {BASIS_LABELS[basis]}
    </span>
  );
}
