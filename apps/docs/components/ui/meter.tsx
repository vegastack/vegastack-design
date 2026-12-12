// @vegastack meter@0.158.7 sha256-sd3WQW9Hv92UB67A1kjY7da218OV8sZCdd5/n2P+liU=

import * as React from "react";
import { cn } from "@vegastack/design";
import { allowanceTone } from "@/lib/chart-tones";
import { formatPercent } from "@/lib/chart-format";

/* ------------------------------------------------------------------------------------------------
 * Meter — how much of an allowance or quota is used: the amount, "of" the limit, a bar and the
 * lines under it (what isn't counted, when it resets). The bar's tone follows the allowance
 * thresholds (fine, attention from 80 %, reached at 100 %) unless `tone` says otherwise; past the
 * limit the bar is full and says so in words. It is `role="meter"`, named by its label, its value
 * text spelled out for assistive technology.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** A meter's tone. */
export type MeterTone = "success" | "warning" | "danger";

const FILL: Record<MeterTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
};

/** Props for `Meter`. */
export interface MeterProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** What is measured ("Monthly allowance"). Names the meter. */
  label: string;
  /** The amount used, already formatted ("$45.82"). */
  value: React.ReactNode;
  /**
   * The limit, already formatted with its word ("of $100.00").
   * @default undefined
   */
  of?: React.ReactNode;
  /**
   * Percent used, from the server's whole numbers (may pass 100).
   */
  percent: number;
  /**
   * The bar's tone. Defaults from the allowance thresholds.
   * @default allowanceTone(percent)
   */
  tone?: MeterTone;
  /**
   * Lines under the bar: label and value ("Your key (not in allowance)", "$3.40").
   * @default undefined
   */
  rows?: readonly { label: React.ReactNode; value: React.ReactNode }[];
}

/**
 * An allowance or quota and how much of it is used.
 *
 * @example
 * <Meter label="Monthly allowance" value="$45.82" of="of $100.00" percent={46}
 *   rows={[{ label: "Resets", value: "Mar 1" }]} />
 */
export function Meter({
  label,
  value,
  of,
  percent,
  tone,
  rows,
  className,
  ...props
}: MeterProps) {
  const pct = Number.isFinite(percent) ? Math.max(0, percent) : 0;
  const shown = tone ?? allowanceTone(pct);
  const over = pct > 100;
  const valueText = [
    typeof value === "string" ? value : null,
    typeof of === "string" ? of : null,
    // Boundary-safe: 0.4 reads "0.4% used", 99.6 "99.6% used", never 0% or 100%.
    `${formatPercent(pct / 100)} used`,
    over ? "over the limit" : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div
      data-slot="meter"
      data-tone={shown}
      data-over={over ? "" : undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {of ? (
          <span className="text-sm text-muted-foreground tabular-nums">
            {of}
          </span>
        ) : null}
        {over ? (
          <span className="ms-auto text-xs font-medium text-destructive-text">
            Over the limit
          </span>
        ) : null}
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, pct)}
        aria-valuetext={valueText}
        className="h-2 w-full overflow-hidden rounded-capsule bg-muted"
      >
        <div
          data-slot="meter-fill"
          className={cn("h-full rounded-capsule", FILL[shown])}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      {rows?.length ? (
        <dl className="grid gap-1 text-sm">
          {rows.map((r, i) => (
            <div
              key={i}
              className="flex min-w-0 items-baseline justify-between gap-3"
            >
              <dt className="min-w-0 truncate text-muted-foreground">
                {r.label}
              </dt>
              <dd className="shrink-0 tabular-nums">{r.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
