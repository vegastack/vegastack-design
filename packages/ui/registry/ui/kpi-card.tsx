// @vegastack kpi-card@0.155.0 sha256-3FpyNq8j3Luc1uyuTzKCjW1Fl83hNyFSlBeSCXU5cTo=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Card } from "@/components/ui/card";
import { InfoHint } from "@/components/ui/info-hint";
import { Skeleton } from "@/components/ui/skeleton";
import { BasisBadge } from "@/components/ui/basis-badge";
import type { ChartBasis } from "@/lib/chart-spec";
import { BASIS_LABELS } from "@/lib/chart-format";
import {
  Stat,
  StatDelta,
  StatEmpty,
  StatLabel,
  StatSkeleton,
  StatValue,
} from "@/components/ui/stat";

/* ------------------------------------------------------------------------------------------------
 * KpiCard — one dashboard KPI tile: a `Stat size="lg"` inside the `Card` chrome, with an optional
 * delta line, an optional sparkline and an optional whole-tile link. `StatGroup` is the borderless
 * strip with one value per cell; a KPI tile needs card chrome, a spark and a delta per tile, so it
 * composes the Stat parts rather than stretching StatGroup.
 *
 * The link is a STRETCHED link: an empty, labelled `<a>` laid behind the content and covering the
 * whole tile, so the tile reads as one link while an `InfoHint` button stays a sibling of it rather
 * than a button nested inside a link. The content above it takes no pointer events, so a click
 * anywhere on the tile lands on the link; the hint takes them back.
 *
 * Server-safe: no hooks here. The InfoHint and the Stat parts own their client boundaries.
 * ----------------------------------------------------------------------------------------------*/

/** A KPI's change line. */
export interface KpiCardDelta {
  /** The change in words or with a sign ("+12% vs last week"); colour is never the only signal. */
  text: string;
  /** Which way the number moved. Sets `data-intent` on the delta line. */
  direction: "up" | "down" | "flat";
  /** Whether the move is good, bad or neither — up is not always good (errors, cost, latency). */
  tone: "positive" | "negative" | "neutral";
}

/**
 * What a KPI's number means, by a threshold the caller states once: `success` healthy, `warning`
 * attention, `danger` failing, `neutral` (the default) just a number. It inks the value and the
 * sparkline; it is never the only signal — the delta and the hint carry the words.
 */
export type KpiCardTone = "neutral" | "success" | "warning" | "danger";

/** A categorical palette slot (`--chart-1`…`8`): one measure keeps one hue across tiles and charts. */
export type KpiCardSeries = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Props for `KpiCard`. */
export interface KpiCardProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** What the number counts ("Runs", "Cost", "p95 latency"). */
  label: string;
  /**
   * The value, already formatted — a number or a short figure ("1,284", "92%", "$4.10", "3 min").
   * `null` when there is none yet: the tile shows a muted "—" and the `empty` line, never prose in
   * the value's place.
   */
  value: React.ReactNode | null;
  /**
   * Why there is no value, or what it needs, under the "—" ("Needs 5 ratings", "No runs yet").
   * Only read when `value` is `null`.
   * @default undefined
   */
  empty?: string;
  /**
   * What the number means: inks the value and the sparkline with the status family.
   * @default "neutral"
   */
  tone?: KpiCardTone;
  /**
   * The palette hue of a measure's sparkline (tokens, cost), so it matches that measure's charts.
   * A `tone` other than `neutral` wins.
   * @default undefined
   */
  series?: KpiCardSeries;
  /**
   * One sentence explaining the KPI, opened from an (i) beside the label.
   * @default undefined
   */
  hint?: React.ReactNode;
  /**
   * The change line under the value.
   * @default undefined
   */
  delta?: KpiCardDelta;
  /**
   * A trend for the sparkline under the value, one point per period (only the last 120 are drawn).
   * It draws only when at least 3 points hold data (non-zero) — fewer reads as a flat line and a
   * cliff, not a trend — as a line over a soft area, from zero, in the tile's tone or series.
   * Decorative; the value and delta carry the meaning.
   * @default undefined
   */
  spark?: readonly number[];
  /**
   * Makes the whole tile a link: your router's link with its `href` (`<Link href="/runs" />`).
   * @default undefined
   */
  linkRender?: React.ReactElement;
  /**
   * Shows the tile's skeleton while the value loads.
   * @default false
   */
  loading?: boolean;
  /**
   * How the number was arrived at (plan P-4). A badge beside the change line; `measured` shows
   * none.
   * @default undefined
   */
  basis?: ChartBasis;
  /**
   * The freshness line: "Since 2 Dec" (when the number started being recorded) or "As of 02:10"
   * (when a snapshot was observed). Muted, after the change and the basis.
   * @default undefined
   */
  note?: React.ReactNode;
}

const TONE_CLASSES: Record<KpiCardDelta["tone"], string> = {
  positive: "text-success-text",
  negative: "text-destructive-text",
  neutral: "text-muted-foreground",
};

/** The value's ink per tone: the family's `-text` ink, which holds AA on the card (A11Y-13). */
const VALUE_TONE: Record<KpiCardTone, string | undefined> = {
  neutral: undefined,
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-destructive-text",
};

/** The sparkline's ink (`currentColor`): the tone's fill, else the series hue, else one ink. */
const SPARK_TONE: Record<Exclude<KpiCardTone, "neutral">, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};
const SPARK_SERIES: Record<KpiCardSeries, string> = {
  1: "text-chart-1",
  2: "text-chart-2",
  3: "text-chart-3",
  4: "text-chart-4",
  5: "text-chart-5",
  6: "text-chart-6",
  7: "text-chart-7",
  8: "text-chart-8",
};

/**
 * In a `KpiGrid` a tile lends its four lines — label, value, delta, sparkline — to the row's
 * shared tracks (`grid-rows-subgrid`), so every value in a row sits on one line however many lines
 * a neighbour's label wraps to. On its own the tile is the same four lines, top-aligned.
 */
const TILE_GRID =
  "grid content-start [[data-slot=kpi-grid]>&]:row-span-4 [[data-slot=kpi-grid]>&]:grid-rows-subgrid";

/**
 * In a compact `KpiGrid` (`density="compact"`, a chart's stat cards) a tile has no sparkline row:
 * three lines with 6px between them, 10px above and below (12px at the sides) and a 20px value,
 * so a pair of tiles sits side by side in a chat-width card without empty height. A sparkline
 * doesn't draw in a compact tile.
 */
const TILE_COMPACT =
  "[[data-slot=kpi-grid][data-density=compact]>&]:row-span-3 [[data-slot=kpi-grid][data-density=compact]>&]:gap-1.5 [[data-slot=kpi-grid][data-density=compact]>&]:[--card-spacing:--spacing(2.5)]";

const SPARK_MAX_POINTS = 120;
const SPARK_HEIGHT = 24;
/** Fewer points with data than this is not a trend: no sparkline. */
const KPI_SPARK_MIN_POINTS = 3;

/** The sparkline's line and area paths, or `null` when there is no trend to draw. */
export function sparkPaths(
  values: readonly number[],
): { line: string; area: string; count: number } | null {
  const points = values
    .slice(-SPARK_MAX_POINTS)
    .map((v) => (Number.isFinite(v) ? v : 0));
  if (points.filter((v) => v !== 0).length < KPI_SPARK_MIN_POINTS) return null;
  // From zero, so a small change never reads as a cliff.
  const min = Math.min(0, ...points);
  const max = Math.max(0, ...points);
  const span = max - min || 1;
  // One unit of headroom top and bottom so the stroke is never clipped at the extremes.
  const usable = SPARK_HEIGHT - 2;
  const y = (v: number) =>
    Math.round((1 + usable * (1 - (v - min) / span)) * 100) / 100;
  const line = points
    .map((v, i) => `${i === 0 ? "M" : "L"}${i},${y(v)}`)
    .join(" ");
  const base = y(Math.max(min, 0));
  return {
    line,
    area: `${line} L${points.length - 1},${base} L0,${base} Z`,
    count: points.length,
  };
}

function KpiSpark({
  values,
  ink,
  className,
}: {
  values: readonly number[];
  ink: string;
  className?: string;
}) {
  const paths = sparkPaths(values);
  if (paths === null) return null;
  return (
    <svg
      aria-hidden
      focusable="false"
      data-slot="kpi-card-spark"
      viewBox={`0 0 ${paths.count - 1} ${SPARK_HEIGHT}`}
      preserveAspectRatio="none"
      className={cn("block h-6 w-full overflow-visible", ink, className)}
    >
      <path d={paths.area} className="fill-current opacity-15" stroke="none" />
      <path
        d={paths.line}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-current"
      />
    </svg>
  );
}

function valueText(value: React.ReactNode | null): string | null {
  if (value === null) return "No value";
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  return null;
}

/**
 * `KpiCard` — one KPI tile: label (with an optional hint), a large value, an optional delta line
 * and sparkline, and an optional whole-tile link. The tile is named "label: value, delta"; a value
 * that is an element rather than text is named from the rendered label, value and delta.
 *
 * @example
 * <KpiCard
 *   label="Runs"
 *   value="1,284"
 *   hint="Every agent run that started in the period."
 *   delta={{ text: "+12% vs last week", direction: "up", tone: "positive" }}
 *   spark={[3, 5, 4, 8, 6, 9, 12]}
 *   linkRender={<Link href="/agents/runs" />}
 * />
 */
export function KpiCard({
  label,
  value,
  hint,
  empty,
  tone = "neutral",
  series,
  delta,
  spark,
  linkRender,
  loading = false,
  basis,
  note,
  className,
  ref,
  ...props
}: KpiCardProps) {
  const id = React.useId();
  if (loading) {
    return (
      <Card
        ref={ref}
        size="sm"
        data-slot="kpi-card"
        data-loading=""
        role="group"
        aria-label={label}
        aria-busy
        className={cn(TILE_GRID, "gap-2 px-3", TILE_COMPACT, className)}
        {...props}
      >
        {/* The placeholders take the loaded tile's lines, so a row never shifts as tiles load. */}
        <StatSkeleton
          size="lg"
          className="contents [&>[data-slot=stat-skeleton-label]]:row-start-1 [&>[data-slot=stat-skeleton-value]]:row-start-2 in-data-[density=compact]:[&>[data-slot=stat-skeleton-value]]:h-7"
        />
        <Skeleton
          aria-hidden
          className="row-start-4 h-6 w-full self-end in-data-[density=compact]:hidden"
        />
      </Card>
    );
  }

  const text = valueText(value);
  const name = [
    text === null ? label : `${label}: ${text}`,
    value === null && empty ? empty : null,
    delta ? delta.text : null,
    basis && basis !== "measured" ? BASIS_LABELS[basis] : null,
    typeof note === "string" ? note : null,
  ]
    .filter(Boolean)
    .join(", ");

  // A value that is not plain text (a formatted element) cannot be spelled into a string, so the
  // name is then assembled from the rendered label, value and delta instead.
  const naming =
    text === null
      ? {
          "aria-labelledby": [
            `${id}-label`,
            `${id}-value`,
            delta ? `${id}-delta` : null,
          ]
            .filter(Boolean)
            .join(" "),
        }
      : { "aria-label": name };

  // A linked tile's content sits over its stretched link and lets clicks through to it.
  const part = linkRender ? "pointer-events-none relative" : undefined;
  const template = linkRender as
    React.ReactElement<{ className?: string }> | undefined;
  const link = template
    ? React.cloneElement(template, {
        "data-slot": "kpi-card-link",
        ...naming,
        className: cn(
          "absolute inset-0 rounded-card transition-colors state-layer",
          template.props.className,
        ),
      } as object)
    : null;

  return (
    <Card
      ref={ref}
      size="sm"
      data-slot="kpi-card"
      data-linked={link ? "" : undefined}
      // A plain tile is a named group; a linked tile is named by its link, so the group role
      // would only announce the same name twice.
      role={link ? undefined : "group"}
      {...(link ? {} : naming)}
      className={cn(TILE_GRID, "relative gap-2 px-3", TILE_COMPACT, className)}
      {...props}
    >
      {link}
      {/* The wrappers lend their children to the tile's grid (`contents`), each on its own line. */}
      <div data-slot="kpi-card-content" className="contents">
        <Stat size="lg" className="contents">
          {/* The label wraps rather than truncating; the hint stays on its first line. */}
          <div
            className={cn("row-start-1 flex min-w-0 items-start gap-1", part)}
          >
            <StatLabel id={`${id}-label`} className="min-w-0 wrap-break-word">
              {label}
            </StatLabel>
            {hint ? (
              <InfoHint
                label={`About ${label}`}
                className="pointer-events-auto -my-1"
              >
                {hint}
              </InfoHint>
            ) : null}
          </div>
          <div className={cn("row-start-2 flex min-w-0 flex-col gap-1", part)}>
            {value === null ? (
              // No value: a muted dash at the value's own size, and the reason under it — one rule
              // for every tile, so no tile puts a sentence where its number goes.
              <>
                <StatValue
                  id={`${id}-value`}
                  data-empty=""
                  className="text-muted-foreground in-data-[density=compact]:text-xl"
                >
                  <span aria-hidden>—</span>
                  <span className="sr-only">No value</span>
                </StatValue>
                {empty ? (
                  <StatEmpty className="text-xs">{empty}</StatEmpty>
                ) : null}
              </>
            ) : (
              // A value never truncates: a long text value wraps; a number stays on its one line.
              <StatValue
                id={`${id}-value`}
                data-tone={tone}
                className={cn(
                  "min-w-0 tabular-nums wrap-break-word in-data-[density=compact]:text-xl",
                  VALUE_TONE[tone],
                )}
              >
                {value}
              </StatValue>
            )}
          </div>
          {delta || (basis && basis !== "measured") || note ? (
            // The change, the basis and the freshness share one line, wrapping when narrow.
            <div
              data-slot="kpi-card-meta"
              className={cn(
                "row-start-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
                part,
              )}
            >
              {delta ? (
                <StatDelta
                  id={`${id}-delta`}
                  intent={delta.direction}
                  data-tone={delta.tone}
                  className={TONE_CLASSES[delta.tone]}
                >
                  {delta.text}
                </StatDelta>
              ) : null}
              {basis ? <BasisBadge basis={basis} /> : null}
              {note ? (
                <span
                  data-slot="kpi-card-note"
                  className="text-xs text-muted-foreground"
                >
                  {note}
                </span>
              ) : null}
            </div>
          ) : null}
        </Stat>
        {spark && value !== null ? (
          <KpiSpark
            className={cn(
              "row-start-4 self-end in-data-[density=compact]:hidden",
              part,
            )}
            values={spark}
            ink={
              tone !== "neutral"
                ? SPARK_TONE[tone]
                : series
                  ? SPARK_SERIES[series]
                  : "text-chart-single"
            }
          />
        ) : null}
      </div>
    </Card>
  );
}

/** Props for `KpiGrid`. */
export interface KpiGridProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * `compact` (a chart's stat cards): from 17rem two tiles a row for two to six tiles, an odd last
   * tile spanning the row until a column count that fills every row fits, and three-line tiles
   * without a sparkline row.
   * @default "default"
   */
  density?: "default" | "compact";
}

/**
 * Columns a grid of `n` tiles may take, as container-query classes: only counts that fill every
 * row (the divisors of `n`), so a row never ends in a gap. Literal strings, so Tailwind generates each. A tile is at least 10rem; the gap 0.75rem.
 */
const KPI_COLUMNS: Record<number, string> = {
  2: "@min-[20.75rem]/kpi-grid:grid-cols-2",
  3: "@min-[31.5rem]/kpi-grid:grid-cols-3",
  4: "@min-[42.25rem]/kpi-grid:grid-cols-4",
  5: "@min-[53rem]/kpi-grid:grid-cols-5",
  6: "@min-[63.75rem]/kpi-grid:grid-cols-6",
};

/** Where a compact grid's odd last tile stops spanning: the first count past two that fills every row. */
const KPI_SPAN_RESET: Record<number, string> = {
  3: "@min-[31.5rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
  5: "@min-[53rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
};

/**
 * The column classes for `n` tiles in a compact grid: two a row from 17rem (an odd last tile spans
 * the row), then the balanced counts past two. One tile, or more than six, as the default grid.
 */
export function kpiGridCompactColumns(n: number): string[] | null {
  if (n > 6) return null;
  if (n < 2) return [];
  return [
    "@min-[17rem]/kpi-grid:grid-cols-2",
    ...(n % 2
      ? [
          "@min-[17rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-2",
          KPI_SPAN_RESET[n] as string,
        ]
      : []),
    ...[3, 4, 5, 6]
      .filter((c) => c <= n && n % c === 0)
      .map((c) => KPI_COLUMNS[c] as string),
  ];
}

/** The balanced column classes for `n` tiles, or `null` past six (then the grid auto-fills). */
export function kpiGridColumns(n: number): string[] | null {
  if (n > 6) return null;
  return [2, 3, 4, 5, 6]
    .filter((c) => c <= n && n % c === 0)
    .map((c) => KPI_COLUMNS[c] as string);
}

/** How many tiles a grid holds: fragments are flattened, as they are in the grid itself. */
function tileCount(children: React.ReactNode): number {
  let n = 0;
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    n +=
      child.type === React.Fragment
        ? tileCount((child.props as { children?: React.ReactNode }).children)
        : 1;
  });
  return n;
}

/**
 * `KpiGrid` — a row of `KpiCard`s, sized by its own width rather than the viewport, and balanced:
 * up to six tiles take only column counts that fill every row (four tiles: 4, then 2 × 2, then
 * one per row; three: 3, then 1), so a row never ends in an empty slot. The columns and the gap
 * are the grid's own: `className` and `style` size the grid's box (its width is what the columns
 * measure), and nothing reaches inside to change the columns. Past six it fits as many
 * 10rem tiles as there is room for. Group tiles into rows of related numbers — key numbers in one
 * grid, secondary ones in another — rather than one long grid.
 *
 * @example
 * <KpiGrid>
 *   <KpiCard label="Runs" value="1,284" />
 *   <KpiCard label="Failures" value="12" />
 * </KpiGrid>
 */
export function KpiGrid({
  density = "default",
  className,
  style,
  children,
  ref,
  ...props
}: KpiGridProps) {
  const n = tileCount(children);
  const columns =
    density === "compact" ? kpiGridCompactColumns(n) : kpiGridColumns(n);
  // The frame is the box a consumer sizes (`className`, `style`) and the container the column
  // queries measure, so a narrowed grid takes fewer columns; the grid inside owns its columns.
  return (
    <div
      data-slot="kpi-grid-frame"
      className={cn("@container/kpi-grid min-w-0", className)}
      style={style}
    >
      <div
        ref={ref}
        data-slot="kpi-grid"
        data-density={density === "compact" ? "compact" : undefined}
        className={cn(
          "grid gap-3",
          columns
            ? ["grid-cols-1", ...columns]
            : "grid-cols-[repeat(auto-fill,minmax(min(100%,--spacing(40)),1fr))]",
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}
