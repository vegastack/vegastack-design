// @vegastack basis-badge@0.151.0 sha256-SK0Ck93bEGrn3iNHNTscKJgq+zDFUpqwGrm7SrTxotw=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { ChartBasis } from "@/lib/chart-spec";
import { BASIS_DESCRIPTIONS, BASIS_LABELS } from "@/lib/chart-format";

/* ------------------------------------------------------------------------------------------------
 * BasisBadge — how a number was arrived at, on chart cards, stat cards and cost cells (plan P-4:
 * every value carries a basis). A label, not a status: it wears a decorative tag hue, so Billed
 * never reads as "good" or Unknown as "failed". `measured` is the default and shows nothing unless
 * `showMeasured` asks for it (a key of bases, a Basis column). 20px tall, so it sits on a title or
 * a value line without growing it.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** Each basis's tag-hue classes (static literals, so the scanner sees them). */
const BASIS_CLASSES: Record<ChartBasis, string> = {
  measured: "border-border bg-muted text-muted-foreground",
  estimated: "border-tag-blue-text/30 bg-tag-blue-subtle text-tag-blue-text",
  billed: "border-tag-green-text/30 bg-tag-green-subtle text-tag-green-text",
  included:
    "border-tag-purple-text/30 bg-tag-purple-subtle text-tag-purple-text",
  missing:
    "border-tag-yellow-text/30 bg-tag-yellow-subtle text-tag-yellow-text",
  unknown:
    "border-tag-yellow-text/30 bg-tag-yellow-subtle text-tag-yellow-text",
  agent: "border-tag-orange-text/30 bg-tag-orange-subtle text-tag-orange-text",
};

/** Props for `BasisBadge`. */
export interface BasisBadgeProps extends Omit<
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
}

/**
 * A number's basis as a small label, its meaning in the title.
 *
 * @example
 * <BasisBadge basis="estimated" />
 * @example
 * <BasisBadge basis="measured" showMeasured />
 */
export function BasisBadge({
  basis,
  showMeasured = false,
  className,
  ...props
}: BasisBadgeProps) {
  if (basis === "measured" && !showMeasured) return null;
  return (
    <span
      data-slot="basis-badge"
      data-basis={basis}
      title={BASIS_DESCRIPTIONS[basis]}
      className={cn(
        "inline-flex h-5 w-fit shrink-0 items-center rounded-chip border px-1.5 text-xs font-medium whitespace-nowrap",
        BASIS_CLASSES[basis],
        className,
      )}
      {...props}
    >
      {BASIS_LABELS[basis]}
    </span>
  );
}
