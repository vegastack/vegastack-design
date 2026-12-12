// @vegastack stack-bar@0.160.0 sha256-e3rBXPfRZ9qQEyaNOhwWv+cRihtsHUFOmYIdcDvlgzA=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { ChartValueFormat } from "@/lib/chart-spec";
import { formatChartValue, formatPercent, percentOf } from "@/lib/chart-format";
import { seriesTone, toneColor } from "@/lib/chart-tones";
import type { ChartTone } from "@/components/ui/chart";

/* ------------------------------------------------------------------------------------------------
 * StackBar — the parts of one whole as one bar: a total line ("304 open"), a 12px bar split into
 * segments with 2px between them, and one row per part with its swatch, name, count and share
 * (right-aligned, tabular). For open tasks by status, recordings by kind, run outcomes, storage by
 * kind: wherever the parts and their sizes both matter and a donut's angles would hide them.
 *
 * Colour follows meaning, never order: a part that has one names its `tone` (finished `success`,
 * failed `danger`, stopped `warning`, a bucket the reader can't open `neutral`); the rest take the
 * calm categorical hues in list order, counted apart from the toned parts. Parts with nothing in
 * them are left out of the bar and the rows. The shares are worked out once, from whole numbers.
 *
 * A list whose items read in full ("Todo: 251, 83%"), so it needs no chart semantics.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** One part of the whole. */
export interface StackBarSegment {
  /** A stable key (the status, the kind). */
  key: string;
  /** The part's name as people read it ("In progress"). */
  label: string;
  /** Its size, a whole number from the server (a count, bytes, cents). */
  value: number;
  /**
   * The size in words, when `format` is not enough ("22.4 h", "At least $3.10").
   * @default the value in `format`
   */
  valueText?: string;
  /**
   * What the part means (`success`, `danger`, `warning`, `neutral` …), or a categorical slot. Omit
   * for plain categories: they take the calm hues in order.
   * @default the next calm hue
   */
  tone?: ChartTone;
}

/** Props for `StackBar`. */
export interface StackBarProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The parts, in the order they are read (status order, largest first). */
  segments: readonly StackBarSegment[];
  /**
   * The headline over the bar ("304 open", "41 in range").
   * @default undefined
   */
  total?: React.ReactNode;
  /**
   * How the sizes read.
   * @default "number"
   */
  format?: ChartValueFormat;
  /**
   * A muted line under the rows ("All time: 94 meetings").
   * @default undefined
   */
  foot?: React.ReactNode;
  /**
   * The bar's accessible name ("Open tasks by status").
   * @default the total, when it is text
   */
  label?: string;
}

/** Each part's colour: its tone's, else the next calm hue counted apart from the toned parts. */
export function stackBarColors(
  segments: readonly Pick<StackBarSegment, "tone">[],
): string[] {
  let plain = 0;
  return segments.map((s) => toneColor(s.tone ?? seriesTone(plain++)));
}

/**
 * Parts of a whole as one segmented bar with a row per part.
 *
 * @example
 * <StackBar
 *   total="304 open"
 *   label="Open tasks by status"
 *   segments={[
 *     { key: "backlog", label: "Backlog", value: 18, tone: "neutral" },
 *     { key: "todo", label: "Todo", value: 251 },
 *     { key: "progress", label: "In progress", value: 25 },
 *     { key: "review", label: "In review", value: 10 },
 *   ]}
 * />
 * @example
 * <StackBar
 *   total="412 runs"
 *   segments={[
 *     { key: "finished", label: "Finished", value: 380, tone: "success" },
 *     { key: "failed", label: "Failed", value: 12, tone: "danger" },
 *   ]}
 * />
 */
export function StackBar({
  segments,
  total,
  format = "number",
  foot,
  label,
  className,
  ...props
}: StackBarProps) {
  const colors = stackBarColors(segments);
  const parts = segments
    .map((s, i) => ({ ...s, color: colors[i]! }))
    .filter((s) => Number.isFinite(s.value) && s.value > 0);
  const sum = parts.reduce((a, s) => a + s.value, 0);
  const name = label ?? (typeof total === "string" ? total : undefined);
  return (
    <div
      data-slot="stack-bar"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {total != null ? (
        <span
          data-slot="stack-bar-total"
          className="flex min-h-5 items-center text-sm font-medium tabular-nums"
        >
          {total}
        </span>
      ) : null}
      <div
        aria-hidden
        data-slot="stack-bar-bar"
        className="flex h-3 min-w-0 gap-0.5"
      >
        {sum > 0 ? (
          parts.map((s) => (
            <span
              key={s.key}
              data-key={s.key}
              className="h-full min-w-1 rounded-mark"
              style={{
                flexGrow: s.value,
                flexBasis: 0,
                backgroundColor: s.color,
              }}
            />
          ))
        ) : (
          <span className="h-full flex-1 rounded-mark bg-muted" />
        )}
      </div>
      <ul
        data-slot="stack-bar-rows"
        aria-label={name}
        className="mt-1 flex min-w-0 flex-col"
      >
        {parts.map((s) => {
          const value = s.valueText ?? formatChartValue(s.value, format);
          const share = formatPercent(percentOf(s.value, sum) ?? 0);
          return (
            <li
              key={s.key}
              data-slot="stack-bar-row"
              aria-label={`${s.label}: ${value}, ${share}`}
              className="flex h-7 min-w-0 items-center gap-2 text-sm"
            >
              <svg
                aria-hidden
                width="8"
                height="8"
                viewBox="0 0 8 8"
                className="shrink-0"
              >
                <rect width="8" height="8" rx="2" fill={s.color} />
              </svg>
              <span aria-hidden className="min-w-0 flex-1 truncate">
                {s.label}
              </span>
              <span
                aria-hidden
                className="font-medium whitespace-nowrap tabular-nums"
              >
                {value}
              </span>
              <span
                aria-hidden
                className="w-10 text-end text-muted-foreground tabular-nums"
              >
                {share}
              </span>
            </li>
          );
        })}
      </ul>
      {foot ? (
        <p className="text-xs text-pretty text-muted-foreground">{foot}</p>
      ) : null}
    </div>
  );
}
