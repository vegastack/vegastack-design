// @vegastack kpi-card@0.205.10 sha256-FN6X7xCzb8QwKvZ186RWXejbkS+gIvEvQH9Shkw5S/g=

import * as React from "react";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { cn } from "@vegastack/design";
import { Card } from "@/components/ui/card";
import { InfoHint } from "@/components/ui/info-hint";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/ui/truncated-text";
import { NumberSource } from "@/components/ui/number-source";
import type { ChartBasis } from "@/lib/chart-spec";
import { BASIS_LABELS } from "@/lib/chart-format";
import {
  Stat,
  StatDelta,
  StatLabel,
  StatSkeleton,
  StatValue,
  type StatGoodDirection,
} from "@/components/ui/stat";
import { metricSlot } from "@/lib/chart-tones";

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
  /** The change with a sign or an arrow ("↑ 3", "+12%", "No change"); colour is never the only signal. */
  text: string;
  /**
   * What the change is measured against, in muted ink after it ("vs previous"). Keep it out of
   * `text`, so only the change itself takes the tone's colour.
   * @default undefined
   */
  vs?: string;
  /**
   * Which way the number moved. Sets `data-intent` on the delta line. A change below the display
   * precision (an amount that reads "< $0.01" or "0") shows "No change", neutral, whatever this
   * says; `chartChange` already returns it so.
   */
  direction: "up" | "down" | "flat";
  /**
   * Which way is better for this metric: `up` (people, tasks done), `down` (failures, cost,
   * latency) or `none` (storage, a count with no better way). It alone colours the change: the
   * good way reads success, the other way destructive, and `none` or no change (`flat`) stays
   * neutral, so "No change" is never red.
   * @default "none"
   */
  goodDirection?: StatGoodDirection;
}

/**
 * What a KPI's number means now, by a threshold the caller states once: `success` healthy,
 * `warning` needs attention, `danger` failing, `neutral` (the default) just a number. It draws a
 * status glyph in the family's ink beside the label (before the notice when there is one) and puts
 * its word in the tile's name; the value stays ink and the metric hue stays the metric's.
 */
export type KpiCardTone = "neutral" | "success" | "warning" | "danger";

/** A categorical palette slot (`--chart-1`…`8`): one measure keeps one hue across tiles and charts. */
export type KpiCardSeries = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Props for `KpiCard`. */
export interface KpiCardProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * What the number counts ("Runs", "Cost", "p95 latency"). It keeps one line: a label longer than
   * the tile ends in an ellipsis and shows in full in a tooltip.
   */
  label: string;
  /**
   * The value, already formatted — a number or a short figure ("1,284", "92%", "$4.10", "< $0.01").
   * Put a unit or a qualifier in `unit` ("a month"), so the number keeps the large size alone. `null` when there is none yet: the
   * tile shows a muted "—" and the `empty` chip, never prose in the value's place.
   */
  value: React.ReactNode | null;
  /**
   * The unit or qualifier after the value, smaller and muted, on its baseline and always on the
   * value's line ("h", "GB", "of 22", "a day", "a month").
   * @default undefined
   */
  unit?: React.ReactNode;
  /**
   * Why there is no value, or what it needs ("Too few views", "No runs yet"): a chip on the change
   * line, under the dash. Only read when `value` is `null`.
   * @default undefined
   */
  empty?: string;
  /**
   * What the number means now, by a threshold: a status glyph beside the label (before the
   * notice when there is one), and its word in the tile's name ("Error rate, Failing: 12%"). The
   * value stays ink; the change's colour comes from the delta's `goodDirection`.
   * @default "neutral"
   */
  tone?: KpiCardTone;
  /**
   * The metric's stable key ("revenue", "runs", "open-deals"): its identity hue (R8, `metricTone`,
   * the same in every tile and chart across the app). Every tile carries it once: a tile with a
   * sparkline draws the line and its soft fill in it; a tile without one shows an 8px swatch
   * before the label instead; never both. Text stays ink, and a `tone` never changes the hue.
   * Give every analytics tile one; the label may change, the key does not. Without `metric` or
   * `series`, a tile in a `KpiGrid` takes the palette by its place in the grid.
   * @default undefined
   */
  metric?: string;
  /**
   * A palette slot set by hand, for a measure whose charts already fix it. Prefer `metric`, which
   * derives the slot; this wins over it when both are given.
   * @default undefined
   */
  series?: KpiCardSeries;
  /**
   * The range the number counts, when it is not the page's filter range ("Last 7 days"): muted,
   * after the label, on the label's one line. Leave it out when the tile counts the filter's range, which the page states
   * once.
   * @default undefined
   */
  range?: string;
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
   * A short state in place of a change ("Since 2 Dec" for a number too new to compare, "Comparison
   * partly counted"): muted text on the tile's last line, after the basis badge, so the badge and
   * the notice read as one line. Shown when there is no `delta`; a long one wraps at its words,
   * never cut. With no value, `empty` (else the notice) is a chip under the dash instead.
   * @default undefined
   */
  notice?: React.ReactNode;
  /**
   * A trend for the sparkline beside the value, one point per period (only the last 120 are drawn).
   * It draws only when at least 3 points hold data (non-zero) — fewer reads as a flat line and a
   * cliff, not a trend — as a line over a soft area, from zero, in the tile's tone or its metric's hue.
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
   * How the number was arrived at (plan P-4): a badge on the tile's last line for any basis but
   * `measured`, the default, which shows nothing.
   * @default undefined
   */
  basis?: ChartBasis;
  /**
   * When this tile's number was counted, already formatted ("7:00 AM", "2 Dec"), shown as
   * "As of 7:00 AM" on the tile's last line, after the basis badge and any notice. The page states
   * its own freshness once ("Updated 3m ago"); give a tile `asOf` only when its number is a
   * snapshot taken at another time (storage counted overnight). One prop, one place, every tile.
   * @default undefined
   */
  asOf?: string;
}

type KpiStatusTone = Exclude<KpiCardTone, "neutral">;

/**
 * A tone's glyph and its ink: warning and danger take the family's `-text` ink, which holds AA on
 * the card (A11Y-13); a healthy number is a circled check in the `check` ink, never green (COL-25).
 */
const TONE_GLYPH: Record<
  KpiStatusTone,
  { icon: typeof CircleAlert; ink: string }
> = {
  success: { icon: CircleCheck, ink: "text-check" },
  warning: { icon: TriangleAlert, ink: "text-warning-text" },
  danger: { icon: CircleAlert, ink: "text-destructive-text" },
};

/** A tone's word, in the tile's name. */
const TONE_WORD: Record<KpiStatusTone, string> = {
  success: "Healthy",
  warning: "Needs attention",
  danger: "Failing",
};
/** A tile's own hue, as `--kpi-hue`: its swatch or its sparkline reads it (static classes). */
const HUE_SERIES: Record<KpiCardSeries, string> = {
  1: "[--kpi-hue:var(--chart-1)]",
  2: "[--kpi-hue:var(--chart-2)]",
  3: "[--kpi-hue:var(--chart-3)]",
  4: "[--kpi-hue:var(--chart-4)]",
  5: "[--kpi-hue:var(--chart-5)]",
  6: "[--kpi-hue:var(--chart-6)]",
  7: "[--kpi-hue:var(--chart-7)]",
  8: "[--kpi-hue:var(--chart-8)]",
};

/** The tile's hue: its own, else the one its grid lends it by place, else the one ink. */
const HUE_INK =
  "text-[color:var(--kpi-hue,var(--kpi-auto-hue,var(--chart-single)))]";
const HUE_FILL = "bg-[color:var(--kpi-hue,var(--kpi-auto-hue))]";

/** A change whose amount is below the display precision ("↑ < $0.01", "↓ 0"): no change. */
const BELOW_PRECISION = /^[↑↓]\s*(?:[<>]|0(?![.,\d]))/;

/**
 * A tile is four lines with 6px between them and 16px around: the label, the value (with its unit
 * and, beside it, the sparkline), the change (or, with no value, the reason chip), and the basis
 * with the notice and the freshness. In a `KpiGrid` a tile lends those lines to its row's shared
 * tracks (`grid-rows-subgrid`), so every value in a row sits on one line whichever lines a
 * neighbour leaves out. Each row of tiles has tracks of its own, so a tall row never stretches the
 * next, and the label and the value keep one line each, so a row is only as tall as its content.
 * A value never wraps: the tile is at least as wide as its value line (`min-w-min`), while the
 * label line adds nothing to that width (`contain-inline-size`) and ends in an ellipsis instead.
 */
const TILE_GRID =
  "grid min-w-min content-start gap-1.5 px-4 [[data-slot=kpi-grid]>&]:row-span-4 [[data-slot=kpi-grid]>&]:grid-rows-subgrid";

/**
 * In a compact `KpiGrid` (`density="compact"`, a chart's stat cards) a tile has a 20px value, no
 * sparkline, and 10px above and below (12px at the sides), so a pair of tiles sits side by side in
 * a chat-width card without empty height.
 */
const TILE_COMPACT =
  "[[data-slot=kpi-grid][data-density=compact]>&]:px-3 [[data-slot=kpi-grid][data-density=compact]>&]:[--card-spacing:--spacing(2.5)]";

/** The same for a `narrow="pair"` grid's phone width: 12px at the sides. */
const TILE_PAIR =
  "[[data-slot=kpi-grid][data-narrow=pair]>&]:@max-[28.5rem]/kpi-grid:px-3 [[data-slot=kpi-grid][data-narrow=pair]>&]:@max-[28.5rem]/kpi-grid:[--card-spacing:--spacing(3)]";

/** The value: 30px semibold with the heading ramp's tracking, 20px in a compact grid, 24px in a narrow pair. */
const VALUE_CLASS =
  "text-3xl font-semibold tabular-nums in-data-[density=compact]:text-xl in-data-[narrow=pair]:@max-[28.5rem]/kpi-grid:text-2xl";

const SPARK_MAX_POINTS = 120;
const SPARK_HEIGHT = 28;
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
      className={cn(
        "block h-7 w-full max-w-18 overflow-visible",
        ink,
        className,
      )}
    >
      <path d={paths.area} className="fill-current opacity-8" stroke="none" />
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
 * `KpiCard` — one KPI tile: the label (with an optional hint); the value with its muted unit and
 * a sparkline beside it; the change ("↑ 3" in its tone, "vs previous" muted), or with no value the
 * reason chip; and the basis badge with the notice (in place of a change) and the freshness. The whole tile can be a link. The tile is named
 * "label: value unit, delta"; a value that is an element rather than text is named from the
 * rendered label, value and delta.
 *
 * @example
 * <KpiCard
 *   label="Hours recorded"
 *   value="9.6"
 *   unit="h"
 *   hint="Meeting and clip recording time in the period."
 *   delta={{ text: "↑ 2.1 h", vs: "vs previous", direction: "up", goodDirection: "up" }}
 *   basis="estimated"
 *   asOf="7:00 AM"
 *   spark={[3, 5, 4, 8, 6, 9, 12]}
 *   linkRender={<Link href="/settings/analytics/recordings" />}
 * />
 * @example
 * <KpiCard label="Active spaces" value="15" unit="of 22" notice="No comparison before 2 Dec" />
 */
export function KpiCard({
  label,
  value,
  unit,
  hint,
  empty,
  tone = "neutral",
  series,
  metric,
  range,
  delta: deltaProp,
  notice,
  spark,
  linkRender,
  loading = false,
  basis,
  asOf,
  className,
  ref,
  ...props
}: KpiCardProps) {
  const id = React.useId();
  if (loading) {
    return (
      <Card
        ref={ref}
        data-slot="kpi-card"
        data-loading=""
        role="group"
        aria-label={label}
        aria-busy
        className={cn(TILE_GRID, TILE_COMPACT, TILE_PAIR, className)}
        {...props}
      >
        {/* The placeholders take the loaded tile's lines, so a row never shifts as tiles load. */}
        <StatSkeleton
          size="lg"
          className="contents [&>[data-slot=stat-skeleton-label]]:row-start-1 [&>[data-slot=stat-skeleton-value]]:row-start-2 [&>[data-slot=stat-skeleton-label]]:h-5 [&>[data-slot=stat-skeleton-value]]:h-9.5 in-data-[density=compact]:[&>[data-slot=stat-skeleton-value]]:h-7"
        />
        <Skeleton aria-hidden className="row-start-3 h-3 w-24 self-center" />
      </Card>
    );
  }

  // A change below the display precision is no change: neutral, with no arrow.
  const delta: KpiCardDelta | undefined =
    deltaProp && BELOW_PRECISION.test(deltaProp.text)
      ? { ...deltaProp, text: "No change", direction: "flat" }
      : deltaProp;
  const text = valueText(value);
  const unitText =
    typeof unit === "string" || typeof unit === "number" ? String(unit) : null;
  const shownNotice = !delta
    ? value === null
      ? (empty ?? notice)
      : notice
    : null;
  // No value: the reason is a chip on the change line, under the dash. A value with no change:
  // the notice reads with the basis on the last line, as the design's freshness.
  const chip = value === null ? shownNotice : null;
  const lastLineNotice = value === null ? null : shownNotice;
  // Measured is the default: only another basis (Estimated, Sampled…) earns a badge.
  const shownBasis = basis === "measured" ? undefined : basis;
  const note = asOf ? `As of ${asOf}` : null;
  const status = tone === "neutral" ? null : tone;
  const title = [label, range, status ? TONE_WORD[status] : null]
    .filter(Boolean)
    .join(", ");
  const name = [
    text === null
      ? title
      : `${title}: ${text}${unitText && value !== null ? ` ${unitText}` : ""}`,
    delta ? [delta.text, delta.vs].filter(Boolean).join(" ") : null,
    typeof shownNotice === "string" ? shownNotice : null,
    shownBasis ? BASIS_LABELS[shownBasis] : null,
    note,
  ]
    .filter(Boolean)
    .join(", ");

  // A value that is not plain text (a formatted element) cannot be spelled into a string, so the
  // name is then assembled from the rendered label, value and delta instead.
  const naming =
    text === null || (unit != null && unitText === null)
      ? {
          "aria-labelledby": [
            `${id}-label`,
            status ? `${id}-status` : null,
            `${id}-value`,
            delta || shownNotice ? `${id}-change` : null,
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

  // R8: every tile carries its metric's hue once — the sparkline when one is drawn, else a
  // swatch before the label. The hue names the metric only; a tone never changes it.
  const slot =
    series ?? (metric ? (metricSlot(metric) as KpiCardSeries) : undefined);
  const drawsSpark =
    spark !== undefined && value !== null && sparkPaths(spark) !== null;
  // Without its own hue, a tile has one only in a grid, which lends it one by place.
  const swatchShown = drawsSpark
    ? // The compact grid drops the sparkline, so the swatch carries the hue there.
      "hidden in-data-[density=compact]:inline-block"
    : slot
      ? "inline-block"
      : "hidden in-data-[slot=kpi-grid]:inline-block";
  // The tone's glyph: before the notice when the tile has one, else after the label.
  const StatusMark = status ? TONE_GLYPH[status].icon : null;
  const statusMark = (place: "label" | "notice") =>
    StatusMark &&
    status &&
    (place === "notice") === (lastLineNotice != null) ? (
      <StatusMark
        id={`${id}-status`}
        role="img"
        aria-label={TONE_WORD[status]}
        data-slot="kpi-card-status"
        data-tone={status}
        className={cn(
          "size-3.5 shrink-0 self-center",
          place === "label" && "ms-1.5",
          TONE_GLYPH[status].ink,
        )}
      />
    ) : null;

  return (
    <Card
      ref={ref}
      data-slot="kpi-card"
      data-linked={link ? "" : undefined}
      // A plain tile is a named group; a linked tile is named by its link, so the group role
      // would only announce the same name twice.
      role={link ? undefined : "group"}
      {...(link ? {} : naming)}
      className={cn(
        TILE_GRID,
        "relative",
        TILE_COMPACT,
        TILE_PAIR,
        slot && HUE_SERIES[slot],
        className,
      )}
      {...props}
    >
      {link}
      {/* The wrappers lend their children to the tile's grid (`contents`), each on its own line. */}
      <div data-slot="kpi-card-content" className="contents">
        <Stat size="lg" className="contents">
          {/* The label takes a second line before it is cut (two tiles across a phone leave a label
              some 80px), and a longer one still has its tooltip. The grid's rows are shared, so the
              values of a row stay on one line. The hint follows the label, and its hit area hangs
              into the margins. */}
          <div
            className={cn(
              "row-start-1 flex min-w-0 items-baseline text-sm contain-inline-size",
              part,
            )}
          >
            {/* An 8px squircle on the label's baseline, in the tile's hue. */}
            <span
              aria-hidden="true"
              data-slot="kpi-card-swatch"
              className={cn(
                "me-1.5 size-2 shrink-0 rounded-tile",
                HUE_FILL,
                swatchShown,
              )}
            />
            <StatLabel
              id={`${id}-label`}
              className="min-w-0 text-sm font-normal"
            >
              {/* The truncation's 24px target floor hangs into the line gaps, so the line stays
                  the label's own height. */}
              <TruncatedText lines={2} className="-my-0.5">
                {label}
                {range ? (
                  <span
                    data-slot="kpi-card-range"
                    className="text-xs text-muted-foreground"
                  >
                    {"\u00a0· "}
                    {range}
                  </span>
                ) : null}
              </TruncatedText>
            </StatLabel>
            {statusMark("label")}
            {hint ? (
              <InfoHint
                label={`About ${label}`}
                className="pointer-events-auto -my-1 ms-0.5 -me-1 inline-flex shrink-0 self-center"
              >
                {hint}
              </InfoHint>
            ) : null}
          </div>
          <div
            className={cn(
              "row-start-2 flex min-h-9.5 items-end justify-between gap-3 in-data-[density=compact]:min-h-7",
              part,
            )}
          >
            {value === null ? (
              // No value: a muted dash at the value's own size; the reason is the chip below — one
              // rule for every tile, so no tile puts a sentence where its number goes.
              <StatValue
                id={`${id}-value`}
                data-empty=""
                className={cn(VALUE_CLASS, "text-muted-foreground")}
              >
                <span aria-hidden>—</span>
                <span className="sr-only">No value</span>
              </StatValue>
            ) : (
              // A value never truncates or wraps, and its unit stays on its line: the tile grows
              // to hold it, and the sparkline gives way first.
              <StatValue
                id={`${id}-value`}
                className={cn(
                  VALUE_CLASS,
                  "flex shrink-0 items-baseline gap-x-1 whitespace-nowrap",
                )}
              >
                <span>{value}</span>
                {unit != null ? (
                  <span
                    data-slot="kpi-card-unit"
                    className="shrink-0 text-sm font-normal whitespace-nowrap text-muted-foreground"
                  >
                    {unit}
                  </span>
                ) : null}
              </StatValue>
            )}
            {drawsSpark ? (
              // The room beside the value is the sparkline's container (never the tile: a
              // container on a subgrid tile breaks the row's shared tracks). The spark shrinks to
              // make room and is gone where less than 3rem is left.
              <div className="@container/kpi-spark mb-1 flex min-w-0 flex-1 justify-end in-data-[density=compact]:hidden">
                <KpiSpark
                  className="hidden @[3rem]/kpi-spark:block"
                  values={spark as readonly number[]}
                  ink={HUE_INK}
                />
              </div>
            ) : null}
          </div>
          {delta || chip ? (
            <div
              id={`${id}-change`}
              data-slot="kpi-card-change"
              className={cn(
                "row-start-3 flex min-h-4.5 min-w-0 flex-wrap content-start items-center gap-x-1.5 gap-y-0.5 text-xs",
                part,
              )}
            >
              {delta ? (
                <>
                  <StatDelta
                    id={`${id}-delta`}
                    intent={delta.direction}
                    goodDirection={delta.goodDirection}
                    // The change is short ("↑ < $0.01"): it never breaks inside itself.
                    className="min-w-0 whitespace-nowrap"
                  >
                    {delta.text}
                  </StatDelta>
                  {delta.vs ? (
                    <span className="min-w-0 wrap-break-word text-muted-foreground">
                      {delta.vs}
                    </span>
                  ) : null}
                </>
              ) : (
                <span
                  data-slot="kpi-card-notice"
                  // A chip keeps its words: a long one wraps, never ellipsised. `item` is a pill round one
                  // line and a rounded rectangle round two, where a pill would cut into the words.
                  className="inline-flex min-h-4.5 min-w-0 items-center rounded-item bg-muted px-1.5 py-px font-medium text-pretty text-muted-foreground"
                >
                  {chip}
                </span>
              )}
            </div>
          ) : null}
          {shownBasis || note || lastLineNotice ? (
            // The last line: the basis badge, then the notice and the freshness in muted text —
            // one line where they fit, wrapping at word gaps where they don't. Nothing is cut.
            <div
              data-slot="kpi-card-meta"
              className={cn(
                "row-start-4 flex min-h-4.5 min-w-0 flex-wrap content-start items-center gap-x-0.75 gap-y-0.5",
                part,
              )}
            >
              {shownBasis ? (
                <NumberSource basis={shownBasis} size="sm" />
              ) : null}
              {statusMark("notice")}
              {lastLineNotice ? (
                <span
                  id={`${id}-change`}
                  data-slot="kpi-card-notice"
                  className="min-w-0 text-xs text-pretty text-muted-foreground"
                >
                  {typeof lastLineNotice === "string"
                    ? lastLineNotice.trimEnd()
                    : lastLineNotice}
                  {/* The separator ends the notice's line, held to its last word by a no-break
                      space, so a wrapped note never starts with it. */}
                  {note ? <span aria-hidden>{"\u00a0·"}</span> : null}
                </span>
              ) : null}
              {note ? (
                <span
                  data-slot="kpi-card-note"
                  // The freshness is never cut: it wraps under the badge when the tile is narrow.
                  className="min-w-0 text-xs text-pretty text-muted-foreground"
                >
                  {note}
                </span>
              ) : null}
            </div>
          ) : null}
        </Stat>
      </div>
    </Card>
  );
}

/** Props for `KpiGrid`. */
export interface KpiGridProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * `compact` (a chart's stat cards): 8.5rem tiles, from 17rem two tiles a row for two to six
   * tiles, an odd last tile spanning the row until a column count that fills every row fits, and
   * three-line tiles without a sparkline row.
   * @default "default"
   */
  density?: "default" | "compact";
  /**
   * What a grid too narrow for two 13.75rem tiles does: `stack` gives each tile the row, `pair`
   * keeps two a row from 19rem (an odd last tile spans it), with a 24px value, less padding and
   * the sparkline kept. For short values: a count, a percentage. Not with `compact`, which pairs
   * already. @default "stack"
   */
  narrow?: "stack" | "pair";
  /**
   * What every tile in the grid shares, said once in a muted line above the tiles ("Estimated · as
   * of 7:00 AM"). Tiles then leave out the `basis` and `asOf` it states; a tile keeps its own only
   * where it differs.
   * @default undefined
   */
  note?: React.ReactNode;
}

/**
 * The hue a grid lends a tile with no `metric` or `series`, by its place: the palette's calm order
 * (1, 2, 7, 3, 8, 4, as `seriesTone`), never a red. Static classes, so Tailwind generates each.
 */
const KPI_AUTO_HUE = [
  "[&>:nth-child(6n+1)]:[--kpi-auto-hue:var(--chart-1)]",
  "[&>:nth-child(6n+2)]:[--kpi-auto-hue:var(--chart-2)]",
  "[&>:nth-child(6n+3)]:[--kpi-auto-hue:var(--chart-7)]",
  "[&>:nth-child(6n+4)]:[--kpi-auto-hue:var(--chart-3)]",
  "[&>:nth-child(6n+5)]:[--kpi-auto-hue:var(--chart-8)]",
  "[&>:nth-child(6n)]:[--kpi-auto-hue:var(--chart-4)]",
];

/**
 * Columns a grid of `n` tiles may take, as container-query classes: only counts that fill every
 * row (the divisors of `n`), so a row never ends in a gap. A tile is at least 13.75rem (220px,
 * `--spacing(55)`), wide enough for a label, a value with its unit ("< $0.01 a month") and a
 * change ("↑ < $0.01 vs previous") on one line each; each threshold is `c` tiles and `c − 1`
 * 1rem gaps. A column is never narrower than its widest value (`min-content`), so a long number
 * widens its column rather than spilling into the next tile. Literal strings, so Tailwind
 * generates each.
 */
const KPI_COLUMNS: Record<number, string> = {
  2: "@min-[28.5rem]/kpi-grid:grid-cols-[repeat(2,minmax(min-content,1fr))]",
  3: "@min-[43.25rem]/kpi-grid:grid-cols-[repeat(3,minmax(min-content,1fr))]",
  4: "@min-[58rem]/kpi-grid:grid-cols-[repeat(4,minmax(min-content,1fr))]",
  5: "@min-[72.75rem]/kpi-grid:grid-cols-[repeat(5,minmax(min-content,1fr))]",
  6: "@min-[87.5rem]/kpi-grid:grid-cols-[repeat(6,minmax(min-content,1fr))]",
};

/** The same for a compact grid, whose tiles are at least 8.5rem. */
const KPI_COMPACT_COLUMNS: Record<number, string> = {
  3: "@min-[27.5rem]/kpi-grid:grid-cols-[repeat(3,minmax(min-content,1fr))]",
  4: "@min-[37rem]/kpi-grid:grid-cols-[repeat(4,minmax(min-content,1fr))]",
  5: "@min-[46.5rem]/kpi-grid:grid-cols-[repeat(5,minmax(min-content,1fr))]",
  6: "@min-[56rem]/kpi-grid:grid-cols-[repeat(6,minmax(min-content,1fr))]",
};

/** Where a compact grid's odd last tile stops spanning: the first count past two that fills every row. */
const KPI_SPAN_RESET: Record<number, string> = {
  3: "@min-[27.5rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
  5: "@min-[46.5rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
};

/** A `pair` grid's odd last tile spans the row until the first count that fills every row. */
const KPI_PAIR_SPAN_RESET: Record<number, string> = {
  3: "@min-[43.25rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
  5: "@min-[72.75rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
};

/** Two tiles a row from 19rem, ahead of the balanced counts a wider grid takes. */
function kpiGridPairColumns(n: number): string[] | null {
  const wide = kpiGridColumns(n);
  if (wide === null || n < 2) return wide;
  return [
    "@min-[19rem]/kpi-grid:grid-cols-[repeat(2,minmax(min-content,1fr))]",
    ...(n % 2
      ? [
          "@min-[19rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-2",
          KPI_PAIR_SPAN_RESET[n] as string,
        ]
      : []),
    ...wide,
  ];
}

/**
 * The column classes for `n` tiles in a compact grid: two a row from 17rem (an odd last tile spans
 * the row), then the balanced counts past two. One tile, or more than six, as the default grid.
 */
export function kpiGridCompactColumns(n: number): string[] | null {
  if (n > 6) return null;
  if (n < 2) return [];
  return [
    "@min-[17rem]/kpi-grid:grid-cols-[repeat(2,minmax(min-content,1fr))]",
    ...(n % 2
      ? [
          "@min-[17rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-2",
          KPI_SPAN_RESET[n] as string,
        ]
      : []),
    ...[3, 4, 5, 6]
      .filter((c) => c <= n && n % c === 0)
      .map((c) => KPI_COMPACT_COLUMNS[c] as string),
  ];
}

/** The balanced column classes for `n` tiles, or `null` past six (then the grid auto-fits). */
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
 * a tile is never narrower than 13.75rem (220px), and up to six tiles take only column counts
 * that fill every row (six: 6, then 3 × 2, then 2 × 3, then one per row; four: 4, then 2 × 2,
 * then one per row), so a row never ends in an empty slot. The columns and the gap are the grid's
 * own: `className` and `style` size the grid's box (its width is what the columns measure), and
 * nothing reaches inside to change the columns. Past six it fits as many 13.75rem tiles as
 * there is room for. Group tiles into rows of related numbers — key numbers in one
 * grid, secondary ones in another — rather than one long grid.
 *
 * @example
 * <KpiGrid>
 *   <KpiCard label="Runs" value="1,284" />
 *   <KpiCard label="Failures" value="12" />
 * </KpiGrid>
 * @example
 * <KpiGrid note="Estimated · as of 7:00 AM">
 *   <KpiCard label="Files and recordings" metric="storage-total" value="12.4" unit="MB" />
 *   <KpiCard label="Storage cost" metric="storage-cost" value="< $0.01" unit="a month" />
 * </KpiGrid>
 */
export function KpiGrid({
  density = "default",
  narrow = "stack",
  note,
  className,
  style,
  children,
  ref,
  ...props
}: KpiGridProps) {
  const n = tileCount(children);
  const columns =
    density === "compact"
      ? kpiGridCompactColumns(n)
      : narrow === "pair"
        ? kpiGridPairColumns(n)
        : kpiGridColumns(n);
  // The frame is the box a consumer sizes (`className`, `style`) and the container the column
  // queries measure, so a narrowed grid takes fewer columns; the grid inside owns its columns.
  return (
    <div
      data-slot="kpi-grid-frame"
      className={cn("@container/kpi-grid min-w-0", className)}
      style={style}
    >
      {note != null ? (
        <p
          data-slot="kpi-grid-note"
          className="mb-3 text-sm text-muted-foreground"
        >
          {note}
        </p>
      ) : null}
      <div
        ref={ref}
        data-slot="kpi-grid"
        data-density={density === "compact" ? "compact" : undefined}
        data-narrow={
          narrow === "pair" && density !== "compact" ? "pair" : undefined
        }
        className={cn(
          "grid gap-4",
          narrow === "pair" && "@max-[28.5rem]/kpi-grid:gap-3",
          KPI_AUTO_HUE,
          columns
            ? ["grid-cols-1", ...columns]
            : density === "compact"
              ? "grid-cols-[repeat(auto-fit,minmax(min(100%,--spacing(34)),1fr))]"
              : "grid-cols-[repeat(auto-fit,minmax(min(100%,--spacing(55)),1fr))]",
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}
