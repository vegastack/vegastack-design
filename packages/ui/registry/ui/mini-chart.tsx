// @vegastack preview-card@0.205.10 sha256-laFw45mtsWwfSwIwhQfbyE730XNstVH/SdHKMJK9Dug=

import * as React from "react";
import { cn } from "@vegastack/design";
import { metricSlot } from "@/lib/chart-tones";

/* ------------------------------------------------------------------------------------------------
 * MiniChart — a stat drawn small for a PreviewCard (L12): a headline number over a sparkline, a
 * few bars, or a ring. Plain SVG drawn as CSS masks in the tone's ink (no chart engine, so a card stays
 * server-rendered and light); real data in, static.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MiniChart`. */
export interface MiniChartProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** `sparkline` a trend · `bars` a few periods side by side · `ring` a share of a whole. */
  type: "sparkline" | "bars" | "ring";
  /** The series, oldest first (`sparkline`, `bars`). @default [] */
  data?: readonly number[];
  /** The share, 0 to 1 (`ring`). @default 0 */
  value?: number;
  /** The big number ("$48.2k", "72%"), already formatted. @default undefined */
  headline?: React.ReactNode;
  /** A muted line beside the headline ("+12% this week"). @default undefined */
  caption?: React.ReactNode;
  /**
   * The ink: `default` the single-series ink · `accent` the first chart hue · `positive` and
   * `negative` the status inks, for a trend that is good or bad news.
   * @default "default"
   */
  tone?: "default" | "accent" | "positive" | "negative";
  /**
   * The metric's stable key ("revenue", "runs"): with `tone="default"` the drawing takes the
   * metric's identity hue (R8), the same as its tiles and charts everywhere.
   * @default undefined
   */
  metric?: string;
  /** `bars`: draw the last bar solid and the rest faint (this period against the last ones). @default true */
  highlightLast?: boolean;
  /** What a screen reader hears ("Revenue up 12% this week"). Without it the preview is decorative. @default undefined */
  label?: string;
}

/** A metric's identity ink, per palette slot (static classes). */
const METRIC_INK = [
  "text-chart-1",
  "text-chart-2",
  "text-chart-3",
  "text-chart-4",
  "text-chart-5",
  "text-chart-6",
  "text-chart-7",
  "text-chart-8",
] as const;

const TONE = {
  default: "text-foreground",
  accent: "text-chart-1",
  positive: "text-success-text",
  negative: "text-destructive-text",
} as const;

function sparkPath(data: readonly number[]) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = data.length > 1 ? 100 / (data.length - 1) : 0;
  const points = data.map(
    (value, index) =>
      [index * step, 36 - ((value - min) / range) * 32] as const,
  );
  const line = points
    .map(
      ([x, y], index) => `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`,
    )
    .join(" ");
  return {
    line,
    area: `${line} L100 40 L0 40 Z`,
    last: points.at(-1) ?? ([0, 20] as const),
  };
}

/**
 * A drawing on the 100 × 40 chart box as a CSS mask, painted in the element's own colour
 * (`bg-current`): the line follows the tone and the theme with no inline <svg> in the markup, and
 * the stroke keeps its width however the box stretches.
 */
function drawing(body: string): React.CSSProperties {
  const url = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 40' preserveAspectRatio='none'>${body}</svg>`,
  )}")`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/** The ring's hole: a radial mask leaving a band 14% of the diameter wide. */
const RING_MASK = "radial-gradient(farthest-side, transparent 71%, black 72%)";

/**
 * `MiniChart` — a headline number with a sparkline, mini bars or a ring under it. Fits a
 * PreviewCard's preview area; light and dark through the chart and status tokens; static.
 *
 * @example
 * <MiniChart type="sparkline" data={[4, 6, 5, 8, 7, 11, 12]} headline="$48.2k" caption="+12% this week" tone="positive" />
 * <MiniChart type="bars" data={[3, 5, 4, 6, 8]} headline="8 won" caption="this month" />
 * <MiniChart type="ring" value={0.72} headline="72%" caption="on track" tone="accent" />
 */
export function MiniChart({
  type,
  data = [],
  value = 0,
  headline,
  caption,
  tone = "default",
  metric,
  highlightLast = true,
  label,
  className,
  ref,
  ...props
}: MiniChartProps) {
  const share = Math.max(0, Math.min(1, value));
  const ink =
    tone === "default" && metric
      ? METRIC_INK[metricSlot(metric) - 1]
      : TONE[tone];
  const words =
    headline != null || caption != null ? (
      <div
        data-slot="mini-chart-words"
        className={cn(
          "flex min-w-0",
          type === "ring" ? "flex-col gap-0.5" : "items-baseline gap-2",
        )}
      >
        {headline != null ? (
          <span className="truncate text-2xl font-medium text-foreground tabular-nums">
            {headline}
          </span>
        ) : null}
        {caption != null ? (
          <span className="truncate text-xs text-muted-foreground">
            {caption}
          </span>
        ) : null}
      </div>
    ) : null;

  let chart: React.ReactNode = null;
  if (type === "sparkline" && data.length > 0) {
    const { line, area, last } = sparkPath(data);
    chart = (
      <div className="relative min-h-0 flex-1">
        <span
          aria-hidden
          data-slot="mini-chart-area"
          className="absolute inset-0 bg-current"
          style={drawing(
            `<defs><linearGradient id='f' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-opacity='.16'/><stop offset='1' stop-opacity='0'/></linearGradient></defs><path d='${area}' fill='url(#f)'/>`,
          )}
        />
        <span
          aria-hidden
          data-slot="mini-chart-line"
          className="absolute inset-0 bg-current"
          style={drawing(
            `<path d='${line}' fill='none' stroke='black' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round' vector-effect='non-scaling-stroke'/>`,
          )}
        />
        <span
          data-slot="mini-chart-end"
          className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-canvas"
          style={{ left: `${last[0]}%`, top: `${(last[1] / 40) * 100}%` }}
        />
      </div>
    );
  } else if (type === "bars" && data.length > 0) {
    const max = Math.max(...data, 0) || 1;
    chart = (
      <div className="flex min-h-0 flex-1 items-end gap-1.5">
        {data.map((point, index) => (
          <span
            key={index}
            data-slot="mini-chart-bar"
            className={cn(
              "min-w-0 flex-1 rounded-t-mark bg-current",
              highlightLast && index !== data.length - 1 && "opacity-25",
            )}
            style={{ height: `${Math.max(4, (point / max) * 100)}%` }}
          />
        ))}
      </div>
    );
  } else if (type === "ring") {
    chart = (
      <span
        data-slot="mini-chart-ring"
        className="aspect-square h-full max-h-24 flex-none rounded-full"
        style={{
          backgroundImage: `conic-gradient(currentColor ${(share * 360).toFixed(1)}deg, var(--muted) 0)`,
          maskImage: RING_MASK,
          WebkitMaskImage: RING_MASK,
        }}
      />
    );
  }

  return (
    <div
      ref={ref}
      data-slot="mini-chart"
      data-type={type}
      data-tone={tone}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 select-none",
        type === "ring"
          ? "flex-row-reverse items-center justify-end gap-4 p-4"
          : "flex-col gap-3 p-4",
        ink,
        className,
      )}
      {...props}
    >
      {words}
      {chart}
    </div>
  );
}
