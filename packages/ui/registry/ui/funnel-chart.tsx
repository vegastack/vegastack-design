// @vegastack funnel-chart@0.166.1 sha256-Qzk3xhk2PwKtjLJCeN6N/2UhU1grElSnuQ91LJkhCWo=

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
  /**
   * The step's colour, as a CSS colour: a pipeline stage passes `stageColor(stage, { stages }).color`
   * (R17), so a deal funnel shows each stage in its one colour. Without it, every step is
   * `chart-1`, each later one a little lighter.
   * @default undefined
   */
  color?: string;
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
      className={cn("flex min-w-0 flex-col", className)}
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
            className="flex h-12 min-w-0 flex-col justify-center gap-1 text-sm"
            aria-label={
              rate && prev
                ? `${step.label}: ${count}, ${rate} of ${prev.label}`
                : `${step.label}: ${count}`
            }
          >
            {/* The step and its count, with the share that came through from the step before. */}
            <span aria-hidden className="flex min-w-0 justify-between gap-2">
              <span className="min-w-0 truncate">{step.label}</span>
              <span className="whitespace-nowrap tabular-nums">
                <span className="font-medium">{count}</span>
                {rate ? (
                  <span className="text-muted-foreground"> · {rate}</span>
                ) : null}
              </span>
            </span>
            {/* A stage's own colour; else each later step a little lighter, so the drop reads as one flow. */}
            <span aria-hidden className="flex h-5 rounded-e-mark bg-muted">
              <span
                data-slot="funnel-bar"
                className={cn(
                  "block h-full rounded-e-mark",
                  !step.color && "bg-chart-1",
                )}
                style={
                  step.color
                    ? { width: `${width * 100}%`, backgroundColor: step.color }
                    : {
                        width: `${width * 100}%`,
                        opacity: Math.max(0.35, 1 - i * 0.18),
                      }
                }
              />
            </span>
          </li>
        );
      })}
    </ol>
  );
}
