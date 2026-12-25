// @vegastack number-cells@0.205.10 sha256-rgkpSuEGXM73FKNfA6NAXZSopPKguadRaoIVkZMzS8M=

import * as React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@vegastack/design";
import type { ChartChange } from "@/lib/chart-format";

/* ------------------------------------------------------------------------------------------------
 * Data cells for analytics tables and lists (DataList, DataTable, Table):
 * - `InlineBar` — a value with a bar behind it scaled to the column's largest (days active out of
 *   30, storage by space), so a column reads at a glance and still says its number.
 * - `DeltaText` — a change against the previous period ("↑ 9", "↓ $1.20", "–"), green when the
 *   move is good and red when bad, by `chartChange`'s `better`; the arrow and the words carry it,
 *   so colour is never the only signal.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `InlineBar`. */
export interface InlineBarProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The value (a whole number or measure from the server). */
  value: number;
  /** The column's largest, or the scale's end (30 days). */
  max: number;
  /** The value as text ("24", "1.59 GB"). */
  text: React.ReactNode;
  /**
   * The bar's colour: a token reference from `chart-tones` (`var(--chart-1)`).
   * @default "var(--chart-1)"
   */
  color?: string;
}

/**
 * A number with a bar scaled to its column.
 *
 * @example
 * <InlineBar value={24} max={30} text="24" />
 */
export function InlineBar({
  value,
  max,
  text,
  color = "var(--chart-1)",
  className,
  ...props
}: InlineBarProps) {
  const share =
    max > 0 && Number.isFinite(value)
      ? Math.max(0, Math.min(1, value / max))
      : 0;
  return (
    <div
      data-slot="inline-bar"
      className={cn("flex min-w-0 items-center gap-2", className)}
      {...props}
    >
      <span className="w-10 shrink-0 text-end tabular-nums">{text}</span>
      <span
        aria-hidden
        className="h-1.5 min-w-8 flex-1 rounded-capsule bg-muted"
      >
        <span
          className="block h-full rounded-capsule"
          style={{ width: `${share * 100}%`, backgroundColor: color }}
        />
      </span>
    </div>
  );
}

const TONE: Record<ChartChange["tone"], string> = {
  positive: "text-success-text",
  negative: "text-destructive-text",
  neutral: "text-muted-foreground",
};

/** Props for `DeltaText`. */
export interface DeltaTextProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The change, from `chartChange(current, previous, format, better)`. */
  change: ChartChange;
  /**
   * Words after the change ("vs previous").
   * @default undefined
   */
  suffix?: React.ReactNode;
}

/**
 * A change against the previous period, coloured by whether it is good.
 *
 * @example
 * <DeltaText change={chartChange(31, 22, "number")} suffix="vs previous" />
 */
export function DeltaText({
  change,
  suffix,
  className,
  ...props
}: DeltaTextProps) {
  if (!change.text) return null;
  const amount = change.text.replace(/^[↑↓]\s*/u, "");
  const Icon =
    change.direction === "up"
      ? ArrowUp
      : change.direction === "down"
        ? ArrowDown
        : null;
  return (
    <span
      data-slot="delta-text"
      data-direction={change.direction}
      data-tone={change.tone}
      className={cn(
        "inline-flex items-center gap-1 text-xs whitespace-nowrap",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium tabular-nums",
          TONE[change.tone],
        )}
      >
        {Icon ? <Icon aria-hidden className="size-3" /> : null}
        <span className="sr-only">
          {change.direction === "up"
            ? "Up "
            : change.direction === "down"
              ? "Down "
              : ""}
        </span>
        {amount}
      </span>
      {suffix ? <span className="text-muted-foreground">{suffix}</span> : null}
    </span>
  );
}
