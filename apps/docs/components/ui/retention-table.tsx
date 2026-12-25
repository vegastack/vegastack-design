// @vegastack retention-table@0.205.10 sha256-Y40jnayi/FCdtcuF8pe/dm86Uc09StR/sXCchdk3rNI=

import * as React from "react";
import { cn } from "@vegastack/design";
import { formatPercent } from "@/lib/chart-format";
import { sequentialStep } from "@/lib/chart-tones";

/* ------------------------------------------------------------------------------------------------
 * RetentionTable — who is still active, by when they started: one row per cohort (its name and size),
 * one column per period since, each cell the share still active, shaded on the sequential scale
 * (`--chart-seq-1…7`). A period not reached yet is an empty dashed cell, never 0 %. It is a table: the
 * percentages are text, so the shading is never the only signal.
 *
 * Text on the stronger steps flips to the page colour, which reads at AA on them in both themes.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** One cohort: its name, size and the share still active per period (`null`: not reached). */
export interface RetentionRow {
  label: string;
  size: React.ReactNode;
  /** Fractions, 0 to 1, computed by the server from whole numbers. */
  values: readonly (number | null)[];
}

/** Props for `RetentionTable`. */
export interface RetentionTableProps extends Omit<
  React.ComponentPropsWithRef<"table">,
  "children"
> {
  /** The periods since the start ("Week 1", "Week 2"). */
  periods: readonly string[];
  /** The cohorts, oldest first. */
  rows: readonly RetentionRow[];
  /**
   * The table's caption, for assistive technology ("Active by start month").
   */
  caption: string;
  /**
   * The first column's header.
   * @default "Started"
   */
  cohortLabel?: string;
  /**
   * The size column's header.
   * @default "People"
   */
  sizeLabel?: string;
}

// Literal classes so the scanner sees them: the seven steps' fills.
const STEP_FILL = [
  "bg-chart-seq-1",
  "bg-chart-seq-2",
  "bg-chart-seq-3",
  "bg-chart-seq-4",
  "bg-chart-seq-5",
  "bg-chart-seq-6",
  "bg-chart-seq-7",
] as const;

// Steps 5–7 take the page colour as text in light; in dark the scale runs light, so from step 4.
const STEP_TEXT = [
  "text-foreground",
  "text-foreground",
  "text-foreground",
  "text-foreground dark:text-background",
  "text-background",
  "text-background",
  "text-background",
] as const;

/**
 * Retention by cohort as a shaded table.
 *
 * @example
 * <RetentionTable caption="Active by start month" periods={["W1", "W2"]}
 *   rows={[{ label: "October", size: 7, values: [1, 0.86] }]} />
 */
export function RetentionTable({
  periods,
  rows,
  caption,
  cohortLabel = "Started",
  sizeLabel = "People",
  className,
  ...props
}: RetentionTableProps) {
  return (
    <div className="relative min-w-0 overflow-x-auto">
      <table
        data-slot="retention-table"
        className={cn(
          "w-full border-separate border-spacing-1 text-xs",
          className,
        )}
        {...props}
      >
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-5 pe-2 text-start font-normal text-muted-foreground"
            >
              {cohortLabel}
            </th>
            <th
              scope="col"
              className="h-5 pe-2 text-end font-normal text-muted-foreground"
            >
              {sizeLabel}
            </th>
            {periods.map((p) => (
              <th
                key={p}
                scope="col"
                className="h-5 min-w-12 truncate text-center font-normal text-muted-foreground"
              >
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th
                scope="row"
                className="pe-2 text-start font-normal whitespace-nowrap"
              >
                {row.label}
              </th>
              <td className="pe-2 text-end text-muted-foreground tabular-nums">
                {row.size}
              </td>
              {periods.map((p, j) => {
                const v = row.values[j] ?? null;
                const step = v === null ? null : sequentialStep(v, 1);
                return (
                  <td
                    key={p}
                    data-slot="retention-cell"
                    data-step={step ?? undefined}
                    className={cn(
                      "h-7 rounded-mark text-center font-medium tabular-nums",
                      v === null
                        ? "border border-dashed border-border bg-transparent"
                        : step
                          ? cn(STEP_FILL[step - 1], STEP_TEXT[step - 1])
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {v === null ? (
                      <span className="sr-only">Not reached</span>
                    ) : (
                      formatPercent(v)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
