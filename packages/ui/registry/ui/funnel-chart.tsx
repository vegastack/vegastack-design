// @vegastack funnel-chart@0.155.0 sha256-3whNNbn7OiU3Tuw27r+zRgb74mBxGMJk9Wm26nmma70=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { ChartValueFormat } from "@/lib/chart-spec";
import { formatChartValue, formatPercent, percentOf } from "@/lib/chart-format";

/* ------------------------------------------------------------------------------------------------
 * FunnelChart — how many reach each step (invited, joined, active in week 1, active in week 4):
 * one bar per step, each as wide as its count against the first step's, with the count and the
 * share that came through from the step before, worked out once from the whole numbers. A list
 * whose items read in full ("Joined: 24, 92% of Invited"), so it needs no chart semantics.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** One step of a funnel. */
export interface FunnelStep {
  label: string;
  /** How many reached this step (a whole number from the server). */
  value: number;
}

/** Props for `FunnelChart`. */
export interface FunnelChartProps extends Omit<
  React.ComponentPropsWithRef<"ol">,
  "children"
> {
  /** The steps, first to last. */
  steps: readonly FunnelStep[];
  /**
   * How the counts read.
   * @default "number"
   */
  format?: ChartValueFormat;
}

/**
 * Steps and how many come through each.
 *
 * @example
 * <FunnelChart steps={[{ label: "Invited", value: 26 }, { label: "Joined", value: 24 }]} />
 */
export function FunnelChart({
  steps,
  format = "number",
  className,
  ...props
}: FunnelChartProps) {
  const first = steps[0]?.value ?? 0;
  return (
    <ol
      data-slot="funnel-chart"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {steps.map((step, i) => {
        const prev = i > 0 ? steps[i - 1] : undefined;
        const share = prev ? percentOf(step.value, prev.value) : null;
        const width =
          first > 0 ? Math.max(0, Math.min(1, step.value / first)) : 0;
        const count = formatChartValue(step.value, format);
        const rate = share === null ? null : formatPercent(share);
        return (
          <li
            key={i}
            data-slot="funnel-step"
            className="grid min-w-0 grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm"
            aria-label={
              rate && prev
                ? `${step.label}: ${count}, ${rate} of ${prev.label}`
                : `${step.label}: ${count}`
            }
          >
            <span className="min-w-0 truncate">{step.label}</span>
            <span aria-hidden className="h-3 min-w-0 rounded-mark bg-muted">
              <span
                className="block h-full rounded-mark bg-chart-1"
                style={{ width: `${width * 100}%` }}
              />
            </span>
            <span
              aria-hidden
              className="flex items-baseline gap-2 tabular-nums"
            >
              <span className="font-medium">{count}</span>
              <span className="w-12 text-end text-xs text-muted-foreground">
                {rate ?? ""}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
