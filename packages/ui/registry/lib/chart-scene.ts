// @vegastack chart-scene@0.249.0 sha256-iFAFtRw+S40N7EusJtOoSeChDeqiGpaY49ahtWk/djw=

import { tokens } from "@vegastack/design-tokens";
import type { DateFormat } from "@/lib/date-time";
import type { NumberFormat } from "@/lib/number-format";
import {
  checkChartPayload,
  effectiveFormats,
  isChartDateFormat,
  type ChartBasis,
  type ChartFormat,
  type ChartKind,
} from "@/lib/chart-check";
import type {
  ChartCell,
  ChartColumn,
  ChartPayload,
  ChartRow,
  ChartSpec,
} from "@/lib/chart-spec";
import {
  COMPARE_COLOR,
  SEQUENTIAL_COLORS,
  sequentialStep,
  metricSeriesColors,
  specSeriesColors,
} from "@/lib/chart-tones";
import {
  BASIS_LABELS,
  chartChange,
  formatChartDate,
  formatChartValue,
  formatPercent,
  withAmounts,
  type ChartFormatOptions,
} from "@/lib/chart-format";

/**
 * The geometry of a ChartSpec payload, computed once and drawn twice: as live SVG by `Chart`
 * (hover, keyboard, legend toggles) and as a static SVG string by `renderChartSvg` (exports to
 * PDF and Word, emails, images), so the picture is the same everywhere. Pure and deterministic:
 * the same payload and width give the same marks, on a server or in a browser.
 *
 * Nothing here adds up what the server aggregated. Stacks are drawn from the numbers given; the
 * one sum is a donut's centre, the total of the parts it shows. A donut with more than six slices
 * is drawn as ranked bars rather than folding the rest into Other.
 *
 * Widths: `chat` (560) and `page` (720, the reading column) are the two layouts; any number works.
 * Colours are token references (`var(--chart-1)`); `renderChartSvg` resolves them to the theme's
 * values so the file stands alone.
 *
 * Adding a kind: a `build<Kind>` here returning marks, hits, legend and the table, its case in
 * `buildChartScene`, and its interactive rendering in `chart-view` if it differs.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** The two layouts' widths, in CSS pixels. */
export const CHART_WIDTHS = { chat: 560, page: 720 } as const;
export type ChartWidth = keyof typeof CHART_WIDTHS | number;

/** A drawable primitive. Colours are token references (`var(--…)`) or `url(#hatch)`. */
export type ChartMark =
  | {
      t: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      /** Corner radius on the end away from the baseline. */
      r?: number;
      /** Which end is rounded: the top (columns) or the right (ranked bars). */
      round?: "top" | "right" | "all";
      stroke?: string;
      series?: string;
      index?: number;
    }
  | {
      t: "path";
      d: string;
      stroke?: string;
      fill?: string;
      width?: number;
      dash?: string;
      fillOpacity?: number;
      series?: string;
    }
  | {
      t: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      dash?: string;
      width?: number;
    }
  | {
      t: "text";
      x: number;
      y: number;
      text: string;
      anchor?: "start" | "middle" | "end";
      size: 11 | 12 | 13 | 14 | 20 | 24;
      weight?: 400 | 500 | 600;
      fill: string;
      /** Tabular figures for numbers. */
      tabular?: boolean;
    }
  | {
      t: "circle";
      cx: number;
      cy: number;
      r: number;
      fill: string;
      stroke?: string;
      series?: string;
    };

/** One legend entry: a series, the comparison, or a slice. */
export interface ChartLegendItem {
  key: string;
  label: string;
  color: string;
  mark: "line" | "dash" | "box";
  /** A line's dash pattern, so the legend matches the line (only the comparison's is dashed). */
  dash?: string;
  /** A slice's value and share, shown beside its name. */
  detail?: string;
}

/** One row of a hover tooltip. */
export interface ChartTipRow {
  key: string;
  label: string;
  value: string;
  color: string;
  dashed?: boolean;
}

/** A hover and keyboard target: a column of the plot, a bar, a slice or a cell. */
export interface ChartHit {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where a crosshair or the tooltip anchors. */
  ax: number;
  ay: number;
  title: string;
  rows: ChartTipRow[];
  /** The source row, for drill-down. */
  row: number;
  /** A line or area chart's values at this column, for the hover markers (the comparison hollow). */
  points?: { y: number; color: string; compare?: boolean }[];
  /** A donut slice's ring sector, for exact pointer targeting (radians from 12 o'clock's −π/2). */
  arc?: {
    cx: number;
    cy: number;
    r0: number;
    r1: number;
    a0: number;
    a1: number;
  };
}

/** The table view and CSV model: formatted text per cell, plus the column's unit. */
export interface ChartTableModel {
  columns: {
    field: string;
    label: string;
    align: "start" | "end";
    format?: ChartFormat;
  }[];
  rows: string[][];
}

/** A stat card, for the HTML and SVG renderers alike. */
export interface ChartStatCard {
  label: string;
  value: string;
  change?: ReturnType<typeof chartChange>;
  /** Its own basis, when it isn't the chart's. */
  basis?: ChartBasis;
}

/** Everything a renderer needs. */
export interface ChartScene {
  kind: ChartKind;
  /** What was drawn: a donut with too many slices draws as `ranked`. */
  drawn: ChartKind;
  width: number;
  height: number;
  title: string;
  summary: string;
  marks: ChartMark[];
  hits: ChartHit[];
  legend: ChartLegendItem[];
  table: ChartTableModel;
  /** Stat cards, for `stats`. */
  cards: ChartStatCard[];
  /** No value to draw at all. */
  empty: boolean;
  /** The plot area, for a crosshair. */
  plot: { x: number; y: number; w: number; h: number };
}

/** Options for `buildChartScene`. */
export interface ChartSceneOptions {
  /** @default "page" */
  width?: ChartWidth;
  /** Series keys (fields) the reader hid from the legend. */
  hidden?: ReadonlySet<string>;
  /** The workspace's date order. */
  dateFormat?: DateFormat;
  /** The number style chosen for amounts. */
  amountFormat?: NumberFormat;
  /**
   * Exact words for a value in tooltips and the table view (a cost known to the cent, "At least
   * $3.10"); `undefined` keeps the format's own text. Axis ticks and in-plot labels stay numeric.
   */
  valueText?: ChartValueText;
}

/**
 * A consumer's own text for one value of one row: `field` is the column, `row` the payload's row
 * and `index` its position in `payload.rows` (the drawn payload may be a validated copy, so map
 * back by index). Return `undefined` to keep the formatted number.
 */
export type ChartValueText = (
  field: string,
  row: ChartRow,
  index: number,
) => string | undefined;

// ---------- shared helpers ----------

const INK = "var(--foreground)";
const MUTED_INK = "var(--muted-foreground)";
const GRID = "var(--border)";
const CARD = "var(--card)";
const WELL = "var(--muted)";

/** An average glyph width for Geist at a size, for fitting labels without a DOM. */
const glyph = (size: number) => size * 0.58;
const textWidth = (text: string, size: number) => text.length * glyph(size);

/** A label cut to fit `px`, with an ellipsis. */
export function fitText(text: string, px: number, size: number): string {
  const max = Math.floor(px / glyph(size));
  if (text.length <= max) return text;
  return max <= 1 ? "…" : `${text.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Text broken at spaces into lines that fit `px`, at most `lines` of them; a word longer than a
 * line is cut, and the last line ends in an ellipsis when words are left over.
 */
export function wrapText(
  text: string,
  px: number,
  size: number,
  lines: number,
): string[] {
  const max = Math.max(1, Math.floor(px / glyph(size)));
  const words = text.split(/\s+/).filter(Boolean);
  // Every line greedily, with the index of the word each starts at.
  const all: { text: string; from: number }[] = [];
  words.forEach((word, i) => {
    const last = all[all.length - 1];
    if (last && `${last.text} ${word}`.length <= max) last.text += ` ${word}`;
    else all.push({ text: fitText(word, px, size), from: i });
  });
  const keep = Math.max(1, lines);
  if (all.length <= keep) return all.map((l) => l.text);
  // The last line takes the rest, cut with an ellipsis.
  const rest = words.slice(all[keep - 1]!.from).join(" ");
  return [
    ...all.slice(0, keep - 1).map((l) => l.text),
    fitText(rest, px, size),
  ];
}

const round1 = (v: number) => Math.round(v * 10) / 10;
const px = (width: ChartWidth | undefined) =>
  typeof width === "number"
    ? Math.max(240, Math.round(width))
    : CHART_WIDTHS[width ?? "page"];

const isNum = (v: ChartCell | undefined): v is number =>
  typeof v === "number" && Number.isFinite(v);

/**
 * A duration axis steps in whole time units — seconds, minutes, hours, days — never in raw
 * seconds ("50s, 1m 40s"): the smallest of these that keeps about four ticks.
 */
const DURATION_STEPS = [
  1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1_800, 3_600, 7_200, 10_800,
  21_600, 43_200, 86_400, 172_800, 604_800,
];

/** A nice axis top and step: 1, 2, 2.5 or 5 × 10ⁿ (bytes in binary units, durations in time units). */
function niceScale(
  min: number,
  max: number,
  format: ChartFormat,
  integers = false,
  ticks = 4,
): { lo: number; hi: number; step: number } {
  if (max <= min) max = min + 1;
  if (format === "duration") {
    const raw = (max - Math.min(0, min)) / ticks;
    const step =
      DURATION_STEPS.find((s) => s >= raw) ??
      Math.ceil(raw / 604_800) * 604_800;
    const lo = min < 0 ? Math.floor(min / step) * step : 0;
    return { lo, hi: Math.max(step, Math.ceil(max / step) * step), step };
  }
  const base =
    format === "bytes"
      ? 1024 **
        Math.max(0, Math.floor(Math.log(Math.max(max, 1)) / Math.log(1024)))
      : format === "usd"
        ? 10_000 // whole cents
        : 1;
  const span = (max - Math.min(0, min)) / base;
  const raw = span / ticks;
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  // Counts step in whole numbers: no "7.5 people" tick.
  const steps = integers && pow < 10 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10];
  const step = Math.max(
    (steps.map((k) => k * pow).find((s) => s >= raw) ?? 10 * pow) * base,
    integers ? base : 0,
  );
  const lo = min < 0 ? Math.floor(min / step) * step : 0;
  const hi = Math.max(step, Math.ceil(max / step) * step);
  return { lo, hi, step };
}

/** The label steps a date axis takes once every bucket can't have one, by bucket. */
/** Fewer points in a run than this is not a trend: no shading under the line. */
const AREA_MIN_POINTS = 3;

const CALENDAR_STEPS: Record<string, readonly number[]> = {
  "date:day": [7, 14, 28],
  "date:week": [2, 4, 8, 13],
  "date:month": [3, 6, 12],
};

/** Monotone cubic through points (no overshoot), broken at missing values. */
function linePath(
  points: readonly ({ x: number; y: number } | null)[],
): string {
  const runs: { x: number; y: number }[][] = [];
  let run: { x: number; y: number }[] = [];
  for (const p of points) {
    if (p) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs
    .map((pts) => {
      if (pts.length === 1) {
        const p = pts[0]!;
        return `M${round1(p.x - 2)} ${round1(p.y)}H${round1(p.x + 2)}`;
      }
      const n = pts.length;
      const dx = pts.slice(1).map((p, i) => p.x - pts[i]!.x);
      const slope = pts
        .slice(1)
        .map((p, i) => (p.y - pts[i]!.y) / (dx[i] || 1));
      const m = pts.map((_, i) => {
        if (i === 0) return slope[0]!;
        if (i === n - 1) return slope[n - 2]!;
        const a = slope[i - 1]!;
        const b = slope[i]!;
        return a * b <= 0
          ? 0
          : (3 * (dx[i - 1]! + dx[i]!)) /
              ((2 * dx[i]! + dx[i - 1]!) / a + (dx[i]! + 2 * dx[i - 1]!) / b);
      });
      let d = `M${round1(pts[0]!.x)} ${round1(pts[0]!.y)}`;
      for (let i = 0; i < n - 1; i++) {
        const p = pts[i]!;
        const q = pts[i + 1]!;
        const h = dx[i]! / 3;
        d += `C${round1(p.x + h)} ${round1(p.y + m[i]! * h)} ${round1(q.x - h)} ${round1(q.y - m[i + 1]! * h)} ${round1(q.x)} ${round1(q.y)}`;
      }
      return d;
    })
    .join("");
}

/** A rectangle path with rounded corners on one end. */
export function barPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  round: "top" | "right" | "all" = "top",
): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  const [X, Y, W, H] = [round1(x), round1(y), round1(w), round1(h)];
  if (!rr) return `M${X} ${Y}h${W}v${H}h${-W}z`;
  if (round === "right")
    return `M${X} ${Y}H${round1(X + W - rr)}Q${round1(X + W)} ${Y} ${round1(X + W)} ${round1(Y + rr)}V${round1(Y + H - rr)}Q${round1(X + W)} ${round1(Y + H)} ${round1(X + W - rr)} ${round1(Y + H)}H${X}z`;
  if (round === "all")
    return `M${round1(X + rr)} ${Y}H${round1(X + W - rr)}Q${round1(X + W)} ${Y} ${round1(X + W)} ${round1(Y + rr)}V${round1(Y + H - rr)}Q${round1(X + W)} ${round1(Y + H)} ${round1(X + W - rr)} ${round1(Y + H)}H${round1(X + rr)}Q${X} ${round1(Y + H)} ${X} ${round1(Y + H - rr)}V${round1(Y + rr)}Q${X} ${Y} ${round1(X + rr)} ${Y}z`;
  return `M${X} ${round1(Y + H)}V${round1(Y + rr)}Q${X} ${Y} ${round1(X + rr)} ${Y}H${round1(X + W - rr)}Q${round1(X + W)} ${Y} ${round1(X + W)} ${round1(Y + rr)}V${round1(Y + H)}z`;
}

/**
 * Line patterns by series order, kept for consumers that need lines told apart without colour (a
 * print in one ink). Charts draw every series solid and tell them apart by hue (the categorical
 * order keeps neighbours apart in both themes), with the legend, the tooltip and the table view
 * naming each one (WCAG 1.4.1); only the comparison is dashed.
 */
export const SERIES_DASHES = [
  "",
  "1 3",
  "8 3",
  "8 3 1 3",
  "2 2",
  "12 3",
  "4 1 1 1",
  "6 2 2 2 2 2",
] as const;

interface Measure {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
}

interface Ctx {
  payload: ChartPayload;
  spec: ChartSpec;
  columns: Map<string, ChartColumn>;
  formats: Map<string, ChartFormat>;
  width: number;
  hidden: ReadonlySet<string>;
  dateFormat?: DateFormat;
  amountFormat?: NumberFormat;
  text?: ChartValueText;
}

const labelOf = (ctx: Ctx, field: string) =>
  ctx.columns.get(field)?.label ?? field;

/** A date axis's bucket: the spec's `xFormat`, else the column's own date format, else a day. */
function bucketUnit(ctx: Ctx, field: string): string {
  const col = ctx.columns.get(field);
  return (
    ("xFormat" in ctx.spec && ctx.spec.xFormat) ||
    (isChartDateFormat(col?.format) ? col.format : "date:day")
  );
}

/** An x (or row) value as text, long for tooltips and tables. */
function xText(
  ctx: Ctx,
  field: string,
  value: ChartCell | undefined,
  long = false,
) {
  if (value == null) return "—";
  const col = ctx.columns.get(field);
  const fmt =
    ("xFormat" in ctx.spec && ctx.spec.xFormat) ||
    (col?.type === "date" ? (col.format ?? "date:day") : undefined);
  if (typeof value === "string" && isChartDateFormat(fmt))
    return formatChartDate(value, fmt, {
      long,
      dateFormat: ctx.dateFormat,
    });
  return formatChartValue(value, col?.format, {
    dateFormat: ctx.dateFormat,
    amountFormat: ctx.amountFormat,
    long,
  });
}

const valueText = (
  ctx: Ctx,
  field: string,
  value: ChartCell | undefined,
  compact = false,
) =>
  formatChartValue(
    value ?? null,
    ctx.formats.get(field) ?? ctx.columns.get(field)?.format,
    {
      compact,
      dateFormat: ctx.dateFormat,
      amountFormat: ctx.amountFormat,
    },
  );

/** A value as tooltips and the table view read it: the consumer's words first, else its format. */
const tipText = (ctx: Ctx, field: string, index: number) => {
  const row = ctx.payload.rows[index];
  return (
    (row && ctx.text?.(field, row, index)) ??
    valueText(ctx, field, row?.[field])
  );
};

/** The measures a spec draws, with their colours and labels. */
function measuresOf(ctx: Ctx): Measure[] {
  const spec = ctx.spec;
  if (spec.kind === "table" || spec.kind === "stats") return [];
  const list =
    "series" in spec && spec.series
      ? spec.series
      : "y" in spec && spec.y
        ? [{ field: spec.y }]
        : [];
  // R8: each measure is drawn in its metric's identity hue (stable across the app).
  const colors = metricSeriesColors(list);
  return list.map((s, i) => ({
    key: s.field,
    label: ("label" in s && s.label) || labelOf(ctx, s.field),
    color: colors[i]!,
  }));
}

function compareOf(ctx: Ctx): Measure | null {
  const c = "compare" in ctx.spec ? ctx.spec.compare : undefined;
  if (!c) return null;
  return {
    key: c.field,
    label: c.label ?? labelOf(ctx, c.field),
    color: COMPARE_COLOR,
    dashed: true,
  };
}

/** The table view and CSV model for any payload. */
export function chartTable(
  payload: ChartPayload,
  dateFormat?: DateFormat,
  text?: ChartValueText,
  amountFormat?: NumberFormat,
): ChartTableModel {
  const spec = payload.spec;
  const columns = new Map(payload.columns.map((c) => [c.field, c]));
  const ctx: Ctx = {
    payload,
    spec,
    columns,
    formats: effectiveFormats(spec, payload.columns),
    width: CHART_WIDTHS.page,
    hidden: new Set(),
    dateFormat,
    amountFormat,
    text,
  };
  let fields: string[];
  if (spec.kind === "table")
    fields = spec.columns ?? payload.columns.map((c) => c.field);
  else if (spec.kind === "stats")
    fields = [spec.x, spec.y, spec.compare?.field, spec.basis].filter(
      (f): f is string => !!f,
    );
  else {
    fields = [spec.x];
    if (spec.kind === "heatmap") fields.push(spec.row);
    fields.push(...measuresOf(ctx).map((m) => m.key));
    const c = compareOf(ctx);
    if (c) fields.push(c.key);
  }
  const unitField = spec.kind === "stats" ? spec.unit : undefined;
  return {
    columns: fields.map((f) => {
      const col = columns.get(f);
      return {
        field: f,
        label: labelOf(ctx, f),
        align: col?.type === "number" ? "end" : "start",
        format: ctx.formats.get(f) ?? col?.format,
      };
    }),
    rows: payload.rows.map((row, index) =>
      fields.map((f) => {
        const col = columns.get(f);
        if (col?.type === "number") {
          const own = text?.(f, row, index);
          if (own !== undefined) return own;
          const unit = unitField
            ? (row[unitField] as ChartFormat | undefined)
            : undefined;
          return formatChartValue(
            row[f] ?? null,
            unit ?? ctx.formats.get(f) ?? col.format,
            {
              dateFormat,
              amountFormat,
            },
          );
        }
        // "31 Jan": the weekday is the tooltip's, where one day is read at a time.
        if (col?.type === "date") return xText(ctx, f, row[f]);
        return formatChartValue(row[f] ?? null, undefined);
      }),
    ),
  };
}

// ---------- cartesian: bar, stacked-bar, line, area ----------

/** The room "Since <date>" takes above the plot, in px. */
const SINCE_STRIP = 18;

/**
 * Where the number starts (`meta.countsFrom`): the first bucket it covers and "Since <date>". Null
 * when it covers every bucket, or the x axis isn't dates.
 */
function countsStart(
  ctx: Ctx,
  x: string,
): { first: number; text: string } | null {
  const since = ctx.payload.meta.countsFrom;
  if (!since || ctx.columns.get(x)?.type !== "date") return null;
  const rows = ctx.payload.rows;
  const day = (i: number) =>
    typeof rows[i]?.[x] === "string"
      ? (rows[i]![x] as string).slice(0, 10)
      : null;
  // A bucket ends where the next begins; the last ends a step after its start.
  const unit = bucketUnit(ctx, x);
  const step = (d: string) => {
    const t = new Date(`${d}T00:00:00Z`);
    if (unit === "date:month") t.setUTCMonth(t.getUTCMonth() + 1);
    else t.setUTCDate(t.getUTCDate() + (unit === "date:week" ? 7 : 1));
    return t.toISOString().slice(0, 10);
  };
  let first = 0;
  while (first < rows.length) {
    const start = day(first);
    if (start === null) break;
    const end = day(first + 1) ?? step(start);
    if (end > since) break;
    first++;
  }
  if (first === 0) return null;
  return {
    first,
    text: `Since ${formatChartDate(since, "date:day", { dateFormat: ctx.dateFormat })}`,
  };
}

function buildCartesian(ctx: Ctx): Partial<ChartScene> {
  const spec = ctx.spec as Extract<
    ChartSpec,
    { kind: "bar" | "stacked-bar" | "line" | "area" }
  >;
  const rows = ctx.payload.rows;
  const all = measuresOf(ctx);
  const visible = all.filter((m) => !ctx.hidden.has(m.key));
  const cmp = compareOf(ctx);
  const showCmp = cmp && !ctx.hidden.has(cmp.key) ? cmp : null;
  const stacked =
    spec.kind === "stacked-bar" || (spec.kind === "area" && !!spec.stacked);
  const bars = spec.kind === "bar" || spec.kind === "stacked-bar";
  const format = ctx.formats.get(all[0]?.key ?? "") ?? "number";
  const height = ctx.width >= CHART_WIDTHS.page ? 240 : 200;

  // The value range: per row, the stack's ends or each value, and the comparison.
  let lo = 0;
  let hi = 0;
  for (const row of rows) {
    if (stacked) {
      let pos = 0;
      let neg = 0;
      for (const m of visible) {
        const v = row[m.key];
        if (isNum(v)) {
          if (v >= 0) pos += v;
          else neg += v;
        }
      }
      hi = Math.max(hi, pos);
      lo = Math.min(lo, neg);
    } else
      for (const m of visible) {
        const v = row[m.key];
        if (isNum(v)) {
          hi = Math.max(hi, v);
          lo = Math.min(lo, v);
        }
      }
    if (showCmp) {
      const v = row[showCmp.key];
      if (isNum(v)) {
        hi = Math.max(hi, v);
        lo = Math.min(lo, v);
      }
    }
  }
  const integers =
    format === "number" &&
    rows.every((row) =>
      [...visible, ...(showCmp ? [showCmp] : [])].every((m) => {
        const v = row[m.key];
        return !isNum(v) || Number.isInteger(v);
      }),
    );
  const scale = niceScale(lo, hi, format, integers);
  const ticks: number[] = [];
  for (let v = scale.lo; v <= scale.hi + scale.step / 2; v += scale.step)
    ticks.push(v);
  const tickOptions = { compact: true, amountFormat: ctx.amountFormat };
  const tickLabels = ticks.map((v) => formatChartValue(v, format, tickOptions));
  // As wide as the amounts themselves, also while they are hidden: the plot never moves.
  const tickRoom = ticks.map((v) =>
    textWidth(formatChartValue(v, format, withAmounts(tickOptions)), 11),
  );
  const axisW = Math.max(28, Math.ceil(Math.max(...tickRoom)) + 10);
  const start = countsStart(ctx, spec.x);
  // "Since <date>" takes a strip of its own, so a tall bar never runs over it.
  const top = start ? 8 + SINCE_STRIP : 8;
  const plot = {
    x: axisW,
    y: top,
    w: ctx.width - axisW - 8,
    h: height - top - 24,
  };
  const yOf = (v: number) =>
    plot.y + plot.h - ((v - scale.lo) / (scale.hi - scale.lo)) * plot.h;
  const n = Math.max(rows.length, 1);
  const band = plot.w / n;
  const cx = (i: number) => plot.x + band * i + band / 2;

  const marks: ChartMark[] = [];
  // Grid and the y labels.
  ticks.forEach((v, i) => {
    const y = round1(yOf(v));
    marks.push({
      t: "line",
      x1: plot.x,
      y1: y,
      x2: plot.x + plot.w,
      y2: y,
      stroke: GRID,
      width: 1,
    });
    marks.push({
      t: "text",
      x: axisW - 8,
      y: y + 4,
      text: tickLabels[i]!,
      anchor: "end",
      size: 11,
      fill: MUTED_INK,
      tabular: true,
    });
  });
  // The x labels: as many as fit, evenly, always the first. Days that can't all be labelled are
  // labelled a week apart (then two, four), weeks two or four apart and months a quarter apart, so
  // the labels fall in the calendar's own rhythm rather than every second or third bucket.
  const xLabels = rows.map((r) => xText(ctx, spec.x, r[spec.x]));
  const widest = Math.max(24, ...xLabels.map((t) => textWidth(t, 11) + 12));
  const fits = Math.max(1, Math.ceil(widest / band));
  const rhythm =
    ctx.columns.get(spec.x)?.type === "date"
      ? CALENDAR_STEPS[bucketUnit(ctx, spec.x)]
      : undefined;
  const every =
    fits > 1 && rhythm
      ? (rhythm.find((k) => k >= fits) ??
        Math.ceil(fits / rhythm.at(-1)!) * rhythm.at(-1)!)
      : fits;
  xLabels.forEach((t, i) => {
    if (i % every !== 0) return;
    marks.push({
      t: "text",
      x: round1(cx(i)),
      y: plot.y + plot.h + 16,
      // Within the bands it stands for and inside the chart's own width.
      text: fitText(
        t,
        Math.min(band * every, 2 * Math.min(cx(i), ctx.width - cx(i))) - 4,
        11,
      ),
      anchor: "middle",
      size: 11,
      fill: MUTED_INK,
    });
  });

  // Before the number existed: the buckets are hatched, and a dashed line marks where it starts,
  // running up to "Since <date>" in the strip above the plot.
  if (start) {
    const x1 = plot.x + band * start.first;
    marks.push({
      t: "rect",
      x: plot.x,
      y: plot.y,
      w: round1(x1 - plot.x),
      h: plot.h,
      fill: "url(#chart-hatch)",
    });
    if (start.first < rows.length)
      marks.push({
        t: "line",
        x1: round1(x1),
        y1: plot.y - SINCE_STRIP,
        x2: round1(x1),
        y2: plot.y + plot.h,
        stroke: MUTED_INK,
        dash: "3 3",
        width: 1,
      });
    // Right of the line when it fits, else left of it.
    const w = textWidth(start.text, 11);
    const right = x1 + 6 + w <= ctx.width;
    marks.push({
      t: "text",
      x: round1(right ? x1 + 6 : Math.max(w, x1 - 6)),
      y: plot.y - 8,
      text: start.text,
      anchor: right ? "start" : "end",
      size: 11,
      fill: MUTED_INK,
    });
  }

  const zero = yOf(Math.max(scale.lo, 0));
  if (bars) {
    const groups = stacked ? 1 : Math.max(visible.length, 1);
    const inner = Math.min(band * 0.72, 48 * groups);
    const bw = inner / groups;
    // Side-by-side bars keep a 2px gap only while there is room; a dense chart draws hairlines,
    // never a negative width.
    const gap = groups > 1 && bw > 6 ? 2 : 0;
    rows.forEach((row, i) => {
      let pos = 0;
      let neg = 0;
      const left = cx(i) - inner / 2;
      visible.forEach((m, k) => {
        const v = row[m.key];
        if (!isNum(v) || v === 0) return;
        let y0: number;
        let y1: number;
        if (stacked) {
          const start = v >= 0 ? pos : neg;
          const end = start + v;
          if (v >= 0) pos = end;
          else neg = end;
          y0 = yOf(start);
          y1 = yOf(end);
        } else {
          y0 = zero;
          y1 = yOf(v);
        }
        const top = Math.min(y0, y1);
        const h = Math.max(1, Math.abs(y1 - y0));
        // Only the outermost segment of a stack is rounded.
        const last =
          !stacked ||
          visible
            .slice(k + 1)
            .every((mm) => !isNum(row[mm.key]) || row[mm.key] === 0);
        marks.push({
          t: "rect",
          x: round1(stacked ? left : left + bw * k + gap / 2),
          y: round1(top),
          w: round1(Math.max(0.5, stacked ? inner : bw - gap)),
          h: round1(h),
          fill: m.color,
          r: last ? 3 : 0,
          round: "top",
          stroke: stacked ? CARD : undefined,
          series: m.key,
          index: i,
        });
      });
    });
  } else {
    // Stacks grow up from zero for positives and down for negatives, as the scale was built.
    const posBase: number[] = rows.map(() => 0);
    const negBase: number[] = rows.map(() => 0);
    visible.forEach((m) => {
      const pts = rows.map((row, i) => {
        const v = row[m.key];
        if (!isNum(v)) return null;
        let start = 0;
        if (stacked) {
          const bases = v >= 0 ? posBase : negBase;
          start = bases[i]!;
          bases[i] = start + v;
        }
        return { x: cx(i), y: yOf(start + v), y0: yOf(start) };
      });
      const d = linePath(pts);
      // A line with one series is shaded under it, as an area; the comparison never is.
      if (
        spec.kind === "area" ||
        (spec.kind === "line" && visible.length === 1)
      ) {
        // One closed fill per run of values: a missing day breaks the fill as it breaks the line.
        const runs: NonNullable<(typeof pts)[number]>[][] = [];
        let run: NonNullable<(typeof pts)[number]>[] = [];
        for (const p of pts) {
          if (p) run.push(p);
          else if (run.length) {
            runs.push(run);
            run = [];
          }
        }
        if (run.length) runs.push(run);
        // A run of one or two points is no trend: shading under it drew a solid block. It keeps
        // its line, and a lone point its dot.
        const fill = runs
          .filter((r) => r.length >= AREA_MIN_POINTS)
          .map((r) => {
            const lower = stacked
              ? linePath(
                  [...r].reverse().map((p) => ({ x: p.x, y: p.y0 })),
                ).replace(/^M/, "L")
              : `L${round1(r[r.length - 1]!.x)} ${round1(zero)}L${round1(r[0]!.x)} ${round1(zero)}`;
            return `${linePath(r)}${lower}Z`;
          })
          .join("");
        if (fill)
          marks.push({
            t: "path",
            d: fill,
            fill: m.color,
            fillOpacity: visible.length > 1 && !stacked ? 0.08 : 0.2,
            series: m.key,
          });
      }
      marks.push({
        t: "path",
        d,
        stroke: m.color,
        width: 2,
        series: m.key,
      });
      // A point with no neighbour draws no line: it gets a dot, or it would not show at all.
      let lastIndex = pts.length - 1;
      while (lastIndex >= 0 && !pts[lastIndex]) lastIndex--;
      pts.forEach((p, i) => {
        if (p && !pts[i - 1] && !pts[i + 1] && i !== lastIndex)
          marks.push({
            t: "circle",
            cx: round1(p.x),
            cy: round1(p.y),
            r: 2.5,
            fill: m.color,
            stroke: CARD,
            series: m.key,
          });
      });
      // The last point gets a dot, so the line's end reads as "now".
      const lastPt = pts[lastIndex];
      if (lastPt)
        marks.push({
          t: "circle",
          cx: round1(lastPt.x),
          cy: round1(lastPt.y),
          r: 3.5,
          fill: m.color,
          stroke: CARD,
          series: m.key,
        });
    });
  }
  if (showCmp) {
    const pts = rows.map((row, i) => {
      const v = row[showCmp.key];
      return isNum(v) ? { x: cx(i), y: yOf(v) } : null;
    });
    marks.push({
      t: "path",
      d: linePath(pts),
      stroke: COMPARE_COLOR,
      width: 1.5,
      dash: "4 4",
      series: showCmp.key,
    });
  }
  // Baseline over the bars.
  marks.push({
    t: "line",
    x1: plot.x,
    y1: round1(zero),
    x2: plot.x + plot.w,
    y2: round1(zero),
    stroke: GRID,
    width: 1,
  });

  const hits: ChartHit[] = rows.map((row, i) => ({
    index: i,
    row: i,
    x: round1(plot.x + band * i),
    y: plot.y,
    w: round1(band),
    h: plot.h,
    ax: round1(cx(i)),
    ay: round1(
      Math.min(
        ...visible.map((m) =>
          isNum(row[m.key]) ? yOf(row[m.key] as number) : plot.y + plot.h,
        ),
        plot.y + plot.h,
      ),
    ),
    title: xText(ctx, spec.x, row[spec.x], true),
    points:
      bars || stacked
        ? undefined
        : [
            ...visible.flatMap((m) =>
              isNum(row[m.key])
                ? [{ y: round1(yOf(row[m.key] as number)), color: m.color }]
                : [],
            ),
            ...(showCmp && isNum(row[showCmp.key])
              ? [
                  {
                    y: round1(yOf(row[showCmp.key] as number)),
                    color: COMPARE_COLOR,
                    compare: true,
                  },
                ]
              : []),
          ],
    rows: [
      ...visible.map((m) => ({
        key: m.key,
        label: m.label,
        value: tipText(ctx, m.key, i),
        color: m.color,
      })),
      ...(showCmp
        ? [
            {
              key: showCmp.key,
              label: showCmp.label,
              value: tipText(ctx, showCmp.key, i),
              color: COMPARE_COLOR,
              dashed: true,
            },
          ]
        : []),
    ],
  }));

  const legend: ChartLegendItem[] = [
    ...all.map((m) => ({
      key: m.key,
      label: m.label,
      color: m.color,
      mark: bars ? ("box" as const) : ("line" as const),
    })),
    ...(cmp
      ? [
          {
            key: cmp.key,
            label: cmp.label,
            color: COMPARE_COLOR,
            mark: "dash" as const,
          },
        ]
      : []),
  ];
  const empty = !rows.some((r) => all.some((m) => isNum(r[m.key])));
  // A split into named series (kinds, outcomes) keeps its key even when one series is left, so
  // the reader still sees what the colour is; one plain measure (`y`) needs none.
  const named = "series" in spec && !!spec.series?.length;
  return {
    marks,
    hits,
    legend: named || legend.length > 1 ? legend : [],
    plot,
    height,
    empty,
  };
}

// ---------- ranked ----------

/** A 12px lock (Lucide's `lock`, its 24-unit paths halved) with its top left at `x`, `y`. */
function lockPath(x: number, y: number): string {
  const p = (px: number, py: number) =>
    `${round1(x + px / 2)} ${round1(y + py / 2)}`;
  return [
    // Body: a 18 × 11 rounded box at (3, 11).
    `M${p(5, 11)}H${p(19, 11).split(" ")[0]}Q${p(21, 11)} ${p(21, 13)}V${p(21, 20).split(" ")[1]}Q${p(21, 22)} ${p(19, 22)}H${p(5, 22).split(" ")[0]}Q${p(3, 22)} ${p(3, 20)}V${p(3, 13).split(" ")[1]}Q${p(3, 11)} ${p(5, 11)}Z`,
    // Shackle.
    `M${p(7, 11)}V${p(7, 7).split(" ")[1]}A${round1(5 / 2)} ${round1(5 / 2)} 0 0 1 ${p(17, 7)}V${p(17, 11).split(" ")[1]}`,
  ].join("");
}

function buildRanked(ctx: Ctx): Partial<ChartScene> {
  const spec = ctx.spec as Extract<ChartSpec, { kind: "ranked" | "donut" }>;
  const rows = ctx.payload.rows;
  const all = measuresOf(ctx);
  const visible = all.filter((m) => !ctx.hidden.has(m.key));
  const cmp = compareOf(ctx);
  const rowH = 32;
  const gap = 8;
  const labels = rows.map((row) => xText(ctx, spec.x, row[spec.x]));
  // A locked row (a private space): a lock before its name and a muted bar.
  const markerField = spec.kind === "ranked" ? spec.marker : undefined;
  const locked = rows.map((row) =>
    markerField ? row[markerField] === "lock" : false,
  );
  const lockW = locked.some(Boolean) ? 18 : 0;
  const valueTexts = rows.map((row) =>
    all.length === 1 ? valueText(ctx, all[0]!.key, row[all[0]!.key]) : "",
  );
  const changesIn = (options: ChartFormatOptions) =>
    rows.map((row) => {
      if (!cmp || all.length !== 1) return null;
      const c = chartChange(
        row[all[0]!.key] as number,
        row[cmp.key] as number,
        ctx.formats.get(all[0]!.key),
        "up",
        options,
      );
      return c.text ? c : null;
    });
  const changes = changesIn({ amountFormat: ctx.amountFormat });
  // What the columns are measured by: the amounts themselves, also while they are hidden.
  const measured = withAmounts(ctx);
  const valueRoom =
    measured === ctx
      ? valueTexts
      : rows.map((row) =>
          all.length === 1
            ? valueText(measured, all[0]!.key, row[all[0]!.key])
            : "",
        );
  const changeRoom =
    measured === ctx
      ? changes
      : changesIn({ amountFormat: measured.amountFormat });
  // The value and the change columns are as wide as their longest text (tabular figures, set
  // flush right); the label column takes what its longest label needs from what is left, and the
  // bars keep at least a third of it, so a long name is cut only when the bars would vanish.
  const valueW = Math.max(0, ...valueRoom.map((t) => textWidth(t, 12)));
  // The change column is at least 32px, so "↑ 5" and "↓ 1" line up whatever their width.
  const anyChange = changes.some((c) => c);
  const changeW = anyChange
    ? Math.max(32, ...changeRoom.map((c) => (c ? textWidth(c.text, 12) : 0)))
    : 0;
  const rightW = (valueW ? gap + valueW : 0) + (changeW ? 12 + changeW : 0);
  const room = ctx.width - gap - rightW;
  const longest =
    Math.ceil(Math.max(0, ...labels.map((t) => textWidth(t, 13)))) + lockW;
  let labelW = Math.min(longest, room - Math.max(40, Math.round(room / 3)));
  if (labelW < 60) labelW = Math.min(longest, 60);
  // If the bars still can't have 40px, the table says it all.
  if (room - labelW < 40) return { drawn: "table" };
  const barX = labelW + gap;
  const barW = room - labelW;
  const totals = rows.map((row) =>
    visible.reduce(
      (s, m) => s + (isNum(row[m.key]) ? Math.max(0, row[m.key] as number) : 0),
      0,
    ),
  );
  const max = Math.max(...totals, 0) || 1;
  const marks: ChartMark[] = [];
  const hits: ChartHit[] = [];
  rows.forEach((row, i) => {
    const y = i * rowH;
    // No track behind the bar: the bars' ends are the comparison.
    if (locked[i])
      marks.push({
        // Lucide's lock at 12px: the shackle and the body, in the muted ink.
        t: "path",
        d: lockPath(0, y + 10),
        stroke: MUTED_INK,
        width: 1.25,
      });
    marks.push({
      t: "text",
      x: locked[i] ? lockW : 0,
      y: y + 20,
      text: fitText(labels[i]!, labelW - (locked[i] ? lockW : 0), 13),
      size: 13,
      fill: INK,
    });
    let x = barX;
    visible.forEach((m, k) => {
      const v = row[m.key];
      if (!isNum(v) || v <= 0) return;
      const w = (v / max) * barW;
      const last = visible
        .slice(k + 1)
        .every((mm) => !isNum(row[mm.key]) || (row[mm.key] as number) <= 0);
      marks.push({
        t: "rect",
        x: round1(x),
        y: y + 10,
        w: round1(Math.max(1, w)),
        h: 12,
        fill: locked[i] ? COMPARE_COLOR : m.color,
        r: last ? 4 : 0,
        round: "right",
        series: m.key,
        index: i,
      });
      x += w;
    });
    if (valueTexts[i])
      marks.push({
        t: "text",
        x: round1(barX + barW + gap + valueW),
        y: y + 20,
        text: valueTexts[i]!,
        anchor: "end",
        size: 12,
        weight: 500,
        fill: INK,
        tabular: true,
      });
    const ch = changes[i];
    if (ch)
      marks.push({
        t: "text",
        x: ctx.width,
        y: y + 20,
        text: ch.text,
        anchor: "end",
        size: 12,
        fill:
          ch.tone === "positive"
            ? "var(--success-text)"
            : ch.tone === "negative"
              ? "var(--destructive-text)"
              : MUTED_INK,
        tabular: true,
      });
    hits.push({
      index: i,
      row: i,
      x: 0,
      y,
      w: ctx.width,
      h: rowH,
      ax: round1(Math.min(x, barX + barW)),
      ay: y + 8,
      title: xText(ctx, spec.x, row[spec.x], true),
      rows: [
        ...visible.map((m) => ({
          key: m.key,
          label: m.label,
          value: tipText(ctx, m.key, i),
          color: m.color,
        })),
        ...(cmp
          ? [
              {
                key: cmp.key,
                label: cmp.label,
                value: tipText(ctx, cmp.key, i),
                color: COMPARE_COLOR,
                dashed: true,
              },
            ]
          : []),
      ],
    });
  });
  const height = Math.max(rowH, rows.length * rowH);
  return {
    marks,
    hits,
    height,
    plot: { x: barX, y: 0, w: barW, h: height },
    legend:
      all.length > 1
        ? all.map((m) => ({
            key: m.key,
            label: m.label,
            color: m.color,
            mark: "box" as const,
          }))
        : [],
    empty: !totals.some((t) => t > 0),
  };
}

// ---------- donut ----------

/** The most cells a heatmap draws; a sparser grid draws as the table. */
export const HEATMAP_MAX_CELLS = 2000;

/** The most slices a donut draws; more draws as ranked bars. */
export const DONUT_MAX_SLICES = 6;

function buildDonut(ctx: Ctx): Partial<ChartScene> {
  const spec = ctx.spec as Extract<ChartSpec, { kind: "donut" }>;
  const rows = ctx.payload.rows;
  const colors = specSeriesColors(rows.map(() => ({})));
  const slices = rows.map((row, i) => ({
    key: `slice-${i}`,
    label: xText(ctx, spec.x, row[spec.x]),
    value: isNum(row[spec.y]) ? (row[spec.y] as number) : null,
    color: colors[i]!,
    row: i,
  }));
  // Slices with no value are left out of the ring and read "—"; they are never 0.
  const shown = slices.filter(
    (s): s is typeof s & { value: number } =>
      s.value !== null && !ctx.hidden.has(s.key),
  );
  const total = shown.reduce((sum, x) => sum + x.value, 0);
  // The centre shows the parts' total only while it is exact.
  const exactTotal =
    shown.length > 0 &&
    (!shown.every((x) => Number.isInteger(x.value)) ||
      Number.isSafeInteger(total));
  const size = 200;
  const cxp = size / 2;
  const cyp = size / 2;
  const r1 = 88;
  const r0 = 62;
  const marks: ChartMark[] = [];
  const hits: ChartHit[] = [];
  marks.push({
    t: "circle",
    cx: cxp,
    cy: cyp,
    r: (r0 + r1) / 2,
    fill: "none",
    stroke: WELL,
  });
  let a = -Math.PI / 2;
  const pt = (r: number, ang: number) =>
    `${round1(cxp + r * Math.cos(ang))} ${round1(cyp + r * Math.sin(ang))}`;
  for (const s of shown) {
    if (!total || !s.value) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    const gap = shown.length > 1 ? 0.012 : 0;
    const a0 = a + gap;
    const a1 = a + sweep - gap;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d =
      sweep >= Math.PI * 2 - 0.0001
        ? `M${pt(r1, 0)}A${r1} ${r1} 0 1 1 ${pt(r1, Math.PI)}A${r1} ${r1} 0 1 1 ${pt(r1, 0)}M${pt(r0, 0)}A${r0} ${r0} 0 1 0 ${pt(r0, Math.PI)}A${r0} ${r0} 0 1 0 ${pt(r0, 0)}Z`
        : `M${pt(r1, a0)}A${r1} ${r1} 0 ${large} 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 ${large} 0 ${pt(r0, a0)}Z`;
    marks.push({ t: "path", d, fill: s.color, series: s.key });
    const mid = a + sweep / 2;
    hits.push({
      index: s.row,
      row: s.row,
      x: round1(cxp + ((r0 + r1) / 2) * Math.cos(mid) - 12),
      y: round1(cyp + ((r0 + r1) / 2) * Math.sin(mid) - 12),
      w: 24,
      h: 24,
      ax: round1(cxp + r1 * Math.cos(mid)),
      ay: round1(cyp + r1 * Math.sin(mid)),
      arc: { cx: cxp, cy: cyp, r0, r1, a0: a, a1: a + sweep },
      title: s.label,
      rows: [
        {
          key: s.key,
          label: labelOf(ctx, spec.y),
          value: `${tipText(ctx, spec.y, s.row)} · ${formatPercent(s.value / total)}`,
          color: s.color,
        },
      ],
    });
    a += sweep;
  }
  marks.push({
    t: "text",
    x: cxp,
    y: cyp + 2,
    // The exact total when it fits the hole, else its short form; the legend and table keep it exact.
    text: !exactTotal
      ? "—"
      : textWidth(valueText(ctx, spec.y, total), 20) <= r0 * 1.7
        ? valueText(ctx, spec.y, total)
        : fitText(valueText(ctx, spec.y, total, true), r0 * 1.7, 20),
    anchor: "middle",
    size: 20,
    weight: 600,
    fill: INK,
    tabular: true,
  });
  marks.push({
    t: "text",
    x: cxp,
    y: cyp + 20,
    text: fitText(labelOf(ctx, spec.y), r0 * 1.6, 11),
    anchor: "middle",
    size: 11,
    fill: MUTED_INK,
  });
  return {
    marks,
    hits,
    height: size,
    plot: { x: 0, y: 0, w: size, h: size },
    legend: slices.map((s) => ({
      key: s.key,
      label: s.label,
      color: s.color,
      mark: "box" as const,
      detail: `${valueText(ctx, spec.y, s.value)}${s.value !== null && total && !ctx.hidden.has(s.key) ? ` · ${formatPercent(s.value / total)}` : ""}`,
    })),
    empty: shown.length === 0 || total === 0,
  };
}

// ---------- heatmap ----------

/** A heatmap row or column key: one normalization for drawing and for the duplicate check. */
const heatKey = (v: ChartCell | undefined) => String(v ?? "");

function buildHeatmap(ctx: Ctx): Partial<ChartScene> {
  const spec = ctx.spec as Extract<ChartSpec, { kind: "heatmap" }>;
  const rows = ctx.payload.rows;
  const colKeys: string[] = [];
  const rowKeys: string[] = [];
  const cells = new Map<string, { v: ChartCell | undefined; row: number }>();
  rows.forEach((r, i) => {
    const c = heatKey(r[spec.x]);
    const k = heatKey(r[spec.row]);
    if (!colKeys.includes(c)) colKeys.push(c);
    if (!rowKeys.includes(k)) rowKeys.push(k);
    cells.set(`${k}\u0000${c}`, { v: r[spec.y], row: i });
  });
  const values = rows.map((r) => r[spec.y]).filter(isNum);
  const max = Math.max(0, ...values);
  const rowLabels = rowKeys.map((k) => xText(ctx, spec.row, k));
  const labelW = Math.min(
    120,
    Math.max(32, ...rowLabels.map((t) => textWidth(t, 11) + 8)),
  );
  const cellW = (ctx.width - labelW) / Math.max(colKeys.length, 1);
  const cellH = 22;
  const top = 20;
  const marks: ChartMark[] = [];
  const hits: ChartHit[] = [];
  const colLabels = colKeys.map((k) => xText(ctx, spec.x, k));
  // Columns that end on or before the number's first day were not recorded: hatched, not empty.
  const since = ctx.payload.meta.countsFrom;
  const dated = ctx.columns.get(spec.x)?.type === "date";
  const unrecorded = new Set<string>();
  if (since && dated)
    colKeys.forEach((c, j) => {
      const start = c.slice(0, 10);
      const next = colKeys[j + 1]?.slice(0, 10);
      const t = new Date(`${start}T00:00:00Z`);
      if (Number.isNaN(t.getTime())) return;
      const unit = bucketUnit(ctx, spec.x);
      if (unit === "date:month") t.setUTCMonth(t.getUTCMonth() + 1);
      else t.setUTCDate(t.getUTCDate() + (unit === "date:week" ? 7 : 1));
      if ((next ?? t.toISOString().slice(0, 10)) <= since) unrecorded.add(c);
    });
  const widest = Math.max(...colLabels.map((t) => textWidth(t, 11) + 6), 12);
  const every = Math.max(1, Math.ceil(widest / cellW));
  colLabels.forEach((t, j) => {
    const lx = labelW + cellW * j + cellW / 2;
    if (j % every === 0)
      marks.push({
        t: "text",
        x: round1(lx),
        y: 13,
        // Within its columns and inside the chart's own width on both sides.
        text: fitText(
          t,
          Math.min(cellW * every, 2 * Math.min(lx, ctx.width - lx)) - 2,
          11,
        ),
        anchor: "middle",
        size: 11,
        fill: MUTED_INK,
      });
  });
  rowKeys.forEach((k, i) => {
    const y = top + i * cellH;
    marks.push({
      t: "text",
      x: labelW - 8,
      y: y + 15,
      text: fitText(rowLabels[i]!, labelW - 8, 11),
      anchor: "end",
      size: 11,
      fill: MUTED_INK,
    });
    colKeys.forEach((c, j) => {
      const cell = cells.get(`${k}\u0000${c}`);
      const step = sequentialStep(isNum(cell?.v) ? cell!.v : null, max);
      const x = labelW + cellW * j;
      marks.push({
        t: "rect",
        x: round1(x + 1),
        y: y + 1,
        w: round1(Math.max(1, cellW - 2)),
        h: cellH - 2,
        fill: step
          ? SEQUENTIAL_COLORS[step - 1]!
          : unrecorded.has(c)
            ? "url(#chart-hatch)"
            : WELL,
        r: 3,
        round: "all",
        index: cell?.row,
      });
      if (cell)
        hits.push({
          index: hits.length,
          row: cell.row,
          x: round1(x),
          y,
          w: round1(cellW),
          h: cellH,
          ax: round1(x + cellW / 2),
          ay: y,
          title: `${rowLabels[i]} · ${colLabels[j]}`,
          rows: [
            {
              key: spec.y,
              label: labelOf(ctx, spec.y),
              value: tipText(ctx, spec.y, cell.row),
              color: step ? SEQUENTIAL_COLORS[step - 1]! : WELL,
            },
          ],
        });
    });
  });
  const gridBottom = top + rowKeys.length * cellH;
  // The key under the grid, right-aligned: "Fewer", the seven steps, "More".
  const sw = 12;
  const keyY = gridBottom + 10;
  const moreW = textWidth("More", 11);
  let kx = ctx.width - moreW;
  marks.push({
    t: "text",
    x: round1(kx),
    y: keyY + 10,
    text: "More",
    size: 11,
    fill: MUTED_INK,
  });
  kx -= 6;
  for (let k = SEQUENTIAL_COLORS.length - 1; k >= 0; k--) {
    kx -= sw;
    marks.push({
      t: "rect",
      x: round1(kx),
      y: keyY + 1,
      w: sw - 2,
      h: 10,
      fill: SEQUENTIAL_COLORS[k]!,
      r: 2,
      round: "all",
    });
  }
  marks.push({
    t: "text",
    x: round1(kx - 6),
    y: keyY + 10,
    text: "Fewer",
    anchor: "end",
    size: 11,
    fill: MUTED_INK,
  });
  const height = keyY + 14;
  return {
    marks,
    hits,
    height,
    plot: { x: labelW, y: top, w: ctx.width - labelW, h: gridBottom - top },
    legend: [],
    empty: max === 0,
  };
}

// ---------- stats and table (static drawing; the live view uses KpiCard and Table) ----------

/** The stat cards of a `stats` payload. */
export function statCards(
  payload: ChartPayload,
  dateFormat?: DateFormat,
  amountFormat?: NumberFormat,
): ChartStatCard[] {
  const spec = payload.spec;
  if (spec.kind !== "stats") return [];
  const formats = effectiveFormats(spec, payload.columns);
  return payload.rows.map((row) => {
    const unit = (spec.unit ? row[spec.unit] : undefined) as
      ChartFormat | undefined;
    const format = unit ?? formats.get(spec.y) ?? "number";
    const value = row[spec.y];
    const prev = spec.compare ? row[spec.compare.field] : undefined;
    const better = spec.better ? row[spec.better] : undefined;
    const change =
      spec.compare && isNum(value) && isNum(prev)
        ? chartChange(value, prev, format, better === "down" ? "down" : "up", {
            amountFormat,
          })
        : undefined;
    const basis = (spec.basis ? row[spec.basis] : undefined) as
      ChartBasis | undefined;
    return {
      label: String(row[spec.x] ?? ""),
      value: formatChartValue(value ?? null, format, {
        dateFormat,
        amountFormat,
      }),
      change: change?.text ? change : undefined,
      // The chart's own basis stands by its title: a card says its own only when it differs.
      basis: basis === payload.meta.basis ? undefined : basis,
    };
  });
}

function buildStats(ctx: Ctx): Partial<ChartScene> {
  const cards = statCards(ctx.payload, ctx.dateFormat, ctx.amountFormat);
  const gap = 12;
  // As many columns as the widest value fits; one a row when even that is tight.
  const widestValue = Math.max(
    0,
    ...statCards(
      ctx.payload,
      ctx.dateFormat,
      withAmounts(ctx).amountFormat,
    ).map((c) => textWidth(c.value, 24)),
  );
  let cols = Math.min(cards.length, ctx.width >= 600 ? 3 : 2) || 1;
  while (cols > 1 && (ctx.width - gap * (cols - 1)) / cols < widestValue + 32)
    cols--;
  const w = (ctx.width - gap * (cols - 1)) / cols;
  const h = 96;
  const marks: ChartMark[] = [];
  cards.forEach((c, i) => {
    const x = (i % cols) * (w + gap);
    const y = Math.floor(i / cols) * (h + gap);
    marks.push({
      t: "rect",
      x: round1(x + 0.5),
      y: y + 0.5,
      w: round1(w - 1),
      h: h - 1,
      fill: CARD,
      stroke: GRID,
      r: 12,
      round: "all",
    });
    // The basis sits top right, so the label and the change keep their width.
    const basis =
      c.basis && c.basis !== "measured" ? BASIS_LABELS[c.basis] : "";
    const basisW = basis ? Math.min(textWidth(basis, 11) + 4, (w - 32) / 2) : 0;
    marks.push({
      t: "text",
      x: x + 16,
      y: y + 26,
      text: fitText(c.label, w - 32 - basisW - (basis ? 8 : 0), 13),
      size: 13,
      fill: MUTED_INK,
    });
    if (basis)
      marks.push({
        t: "text",
        x: x + w - 16,
        y: y + 26,
        text: fitText(basis, basisW, 11),
        anchor: "end",
        size: 11,
        weight: 500,
        fill: MUTED_INK,
      });
    marks.push({
      t: "text",
      x: x + 16,
      y: y + 58,
      text: fitText(c.value, w - 32, 24),
      size: 24,
      weight: 600,
      fill: INK,
      tabular: true,
    });
    if (c.change)
      marks.push({
        t: "text",
        x: x + 16,
        y: y + 80,
        text: fitText(`${c.change.text} vs previous`, w - 32, 12),
        size: 12,
        fill:
          c.change.tone === "positive"
            ? "var(--success-text)"
            : c.change.tone === "negative"
              ? "var(--destructive-text)"
              : MUTED_INK,
      });
  });
  const height = Math.ceil(cards.length / cols) * (h + gap) - gap;
  return {
    marks,
    hits: [],
    height: Math.max(h, height),
    plot: { x: 0, y: 0, w: ctx.width, h: height },
    legend: [],
    cards,
    empty: cards.length === 0,
  };
}

/** Rows a static table draws before "and N more". */
export const STATIC_TABLE_ROWS = 20;

function buildTable(
  ctx: Ctx,
  table: ChartTableModel,
  /** The same table with amounts shown: its columns keep their places while they are hidden. */
  measured: ChartTableModel,
): Partial<ChartScene> {
  const rowH = 32;
  const cols = table.columns;
  const widths = cols.map(
    (c, j) =>
      Math.max(
        textWidth(c.label, 12),
        ...measured.rows
          .slice(0, STATIC_TABLE_ROWS)
          .map((r) => textWidth(r[j] ?? "", 13)),
      ) + 24,
  );
  const total = widths.reduce((a, b) => a + b, 0);
  const k = ctx.width / Math.max(total, 1);
  const ws = widths.map((w) => w * k);
  const xs = ws.map((_, j) => ws.slice(0, j).reduce((a, b) => a + b, 0));
  const marks: ChartMark[] = [];
  const cell = (j: number, y: number, text: string, header: boolean) => {
    const c = cols[j]!;
    const end = c.align === "end";
    marks.push({
      t: "text",
      x: round1(end ? xs[j]! + ws[j]! - 12 : xs[j]! + 12),
      y,
      text: fitText(text, ws[j]! - 24, header ? 12 : 13),
      anchor: end ? "end" : "start",
      size: header ? 12 : 13,
      weight: header ? 500 : 400,
      fill: header ? MUTED_INK : INK,
      tabular: end && !header,
    });
  };
  cols.forEach((c, j) => cell(j, 20, c.label, true));
  marks.push({
    t: "line",
    x1: 0,
    y1: rowH,
    x2: ctx.width,
    y2: rowH,
    stroke: GRID,
  });
  const shown = table.rows.slice(0, STATIC_TABLE_ROWS);
  shown.forEach((r, i) => {
    const y = rowH * (i + 1);
    r.forEach((text, j) => cell(j, y + 21, text, false));
    marks.push({
      t: "line",
      x1: 0,
      y1: y + rowH,
      x2: ctx.width,
      y2: y + rowH,
      stroke: GRID,
    });
  });
  let height = rowH * (shown.length + 1);
  if (table.rows.length > shown.length) {
    marks.push({
      t: "text",
      x: 12,
      y: height + 20,
      text: `and ${table.rows.length - shown.length} more rows`,
      size: 12,
      fill: MUTED_INK,
    });
    height += rowH;
  }
  return {
    marks,
    hits: [],
    height,
    plot: { x: 0, y: 0, w: ctx.width, h: height },
    legend: [],
    empty: table.rows.length === 0,
  };
}

// ---------- the entry point ----------

/** The scene for a validated payload at a width. */
export function buildChartScene(
  payload: ChartPayload,
  options: ChartSceneOptions = {},
): ChartScene {
  const width = px(options.width);
  const ctx: Ctx = {
    payload,
    spec: payload.spec,
    columns: new Map(payload.columns.map((c) => [c.field, c])),
    formats: effectiveFormats(payload.spec, payload.columns),
    width,
    hidden: options.hidden ?? new Set(),
    dateFormat: options.dateFormat,
    amountFormat: options.amountFormat,
    text: options.valueText,
  };
  const table = chartTable(
    payload,
    options.dateFormat,
    options.valueText,
    options.amountFormat,
  );
  const measured = options.amountFormat?.hideAmounts
    ? chartTable(
        payload,
        options.dateFormat,
        options.valueText,
        withAmounts(options).amountFormat,
      )
    : table;
  let drawn: ChartKind = payload.spec.kind;
  let part: Partial<ChartScene>;
  switch (payload.spec.kind) {
    case "bar":
    case "stacked-bar":
    case "line":
    case "area": {
      // Side-by-side bars that can't each get 2px draw as the table rather than overlap.
      const groups = payload.spec.kind === "bar" ? measuresOf(ctx).length : 1;
      const band = (width - 48) / Math.max(payload.rows.length, 1);
      if (groups > 1 && (band * 0.72) / groups < 2) {
        drawn = "table";
        part = buildTable(ctx, table, measured);
      } else part = buildCartesian(ctx);
      break;
    }
    case "ranked":
    case "donut":
    case "heatmap": {
      // Bars from zero, slices and shaded cells can't show a negative honestly, and a sparse grid
      // can't stay small: those draw as the table, with every number as written.
      const fields = measuresOf(ctx).map((m) => m.key);
      if (payload.spec.kind !== "ranked") fields.push(payload.spec.y);
      const negative = payload.rows.some((r) =>
        fields.some((f) => isNum(r[f]) && (r[f] as number) < 0),
      );
      const spec = payload.spec;
      const cells =
        spec.kind === "heatmap"
          ? new Set(payload.rows.map((r) => heatKey(r[spec.x]))).size *
            new Set(payload.rows.map((r) => heatKey(r[spec.row]))).size
          : 0;
      // Two rows for one heatmap cell can't both be drawn: the table shows both.
      const duplicate =
        spec.kind === "heatmap" &&
        new Set(
          payload.rows.map(
            (r) => `${heatKey(r[spec.row])}\u0000${heatKey(r[spec.x])}`,
          ),
        ).size !== payload.rows.length;
      if (negative || duplicate || cells > HEATMAP_MAX_CELLS) {
        drawn = "table";
        part = buildTable(ctx, table, measured);
      } else if (spec.kind === "ranked") part = buildRanked(ctx);
      else if (spec.kind === "heatmap") part = buildHeatmap(ctx);
      else if (payload.rows.length > DONUT_MAX_SLICES) {
        drawn = "ranked";
        part = buildRanked(ctx);
      } else part = buildDonut(ctx);
      break;
    }
    case "stats":
      part = buildStats(ctx);
      break;
    case "table":
      part = buildTable(ctx, table, measured);
      break;
  }
  // A builder that can't fit its data says so; the table draws instead.
  if (part.drawn === "table" && !part.marks) {
    drawn = "table";
    part = buildTable(ctx, table, measured);
  }
  return {
    kind: payload.spec.kind,
    drawn,
    width,
    height: part.height ?? 200,
    title: payload.spec.title,
    summary: payload.spec.summary,
    marks: part.marks ?? [],
    hits: part.hits ?? [],
    legend: part.legend ?? [],
    table,
    cards: part.cards ?? [],
    empty: part.empty ?? false,
    plot: part.plot ?? { x: 0, y: 0, w: width, h: part.height ?? 200 },
  };
}

// ---------- the static SVG (exports, images, email) ----------

/** OKLCH (as the token files write it) to sRGB hex, clipped to the gamut. */
function oklchToHex(value: string): string {
  const m =
    /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/.exec(
      value,
    );
  if (!m) return value;
  const [L, C, H] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ];
  const hex = lin
    .map((c) => {
      const v = Math.min(1, Math.max(0, c));
      const g = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(g * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("");
  const alpha = m[4]
    ? Math.round(Number(m[4]) * 255)
        .toString(16)
        .padStart(2, "0")
    : "";
  return `#${hex}${alpha === "ff" ? "" : alpha}`;
}

/** A token reference resolved to the theme's value, as hex. */
function resolver(theme: "light" | "dark") {
  const map = tokens[theme] as Record<string, string>;
  return (color: string | undefined): string => {
    if (!color) return "none";
    const v = /^var\(--([a-z0-9-]+)\)$/.exec(color);
    if (!v) return color;
    const raw = map[v[1]!];
    return raw ? oklchToHex(raw) : color;
  };
}

/** Text made safe for XML: escaped, and characters XML forbids (controls, lone surrogates) dropped. */
const esc = (s: string) =>
  s
    .replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/gu,
      "",
    )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Attributes as `k="v"` pairs, escaped; undefined ones left out. */
const attrs = (o: Record<string, string | number | undefined>) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}="${esc(String(v))}"`)
    .join(" ");

/** The marks as SVG elements, colours resolved. */
function marksToSvg(
  marks: readonly ChartMark[],
  color: (c?: string) => string,
  dx = 0,
  dy = 0,
): string {
  const out: string[] = [];
  const stroke = (c: string | undefined, width: number) =>
    c ? { stroke: color(c), "stroke-width": width } : {};
  for (const m of marks) {
    switch (m.t) {
      case "rect": {
        const fill = m.fill.startsWith("url(") ? m.fill : color(m.fill);
        out.push(
          m.r
            ? `<path ${attrs({ d: barPath(m.x + dx, m.y + dy, m.w, m.h, m.r, m.round), fill, ...stroke(m.stroke, 1) })}/>`
            : `<rect ${attrs({ x: round1(m.x + dx), y: round1(m.y + dy), width: m.w, height: m.h, fill, ...stroke(m.stroke, 1) })}/>`,
        );
        break;
      }
      case "path":
        out.push(
          `<path ${attrs({
            d: m.d,
            transform: dx || dy ? `translate(${dx} ${dy})` : undefined,
            fill: m.fill ? color(m.fill) : "none",
            "fill-opacity": m.fillOpacity,
            ...stroke(m.stroke, m.width ?? 1),
            "stroke-linejoin": m.stroke ? "round" : undefined,
            "stroke-linecap": m.stroke ? "round" : undefined,
            "stroke-dasharray": m.dash,
          })}/>`,
        );
        break;
      case "line":
        out.push(
          `<line ${attrs({ x1: round1(m.x1 + dx), y1: round1(m.y1 + dy), x2: round1(m.x2 + dx), y2: round1(m.y2 + dy), ...stroke(m.stroke, m.width ?? 1), "stroke-dasharray": m.dash })}/>`,
        );
        break;
      case "circle":
        out.push(
          `<circle ${attrs({ cx: round1(m.cx + dx), cy: round1(m.cy + dy), r: m.r, fill: color(m.fill), ...stroke(m.stroke, m.fill === "none" ? 26 : 1.5) })}/>`,
        );
        break;
      case "text":
        out.push(
          `<text ${attrs({
            x: round1(m.x + dx),
            y: round1(m.y + dy),
            "font-size": m.size,
            "font-weight": m.weight ?? 400,
            fill: color(m.fill),
            "text-anchor":
              m.anchor && m.anchor !== "start" ? m.anchor : undefined,
            "font-variant-numeric": m.tabular ? "tabular-nums" : undefined,
          })}>${esc(m.text)}</text>`,
        );
        break;
    }
  }
  return out.join("");
}

/**
 * An invalid payload's summary, read without running any getter: own data properties only, a
 * one-line string. `null` when there isn't one.
 */
export function safeChartSummary(input: unknown): string | null {
  try {
    if (!input || typeof input !== "object") return null;
    const spec = Reflect.getOwnPropertyDescriptor(input, "spec");
    if (
      !spec ||
      !("value" in spec) ||
      !spec.value ||
      typeof spec.value !== "object"
    )
      return null;
    const summary = Reflect.getOwnPropertyDescriptor(spec.value, "summary");
    const v = summary && "value" in summary ? summary.value : null;
    return typeof v === "string" && v.trim() ? v.slice(0, 200) : null;
  } catch {
    return null;
  }
}

/** Options for `renderChartSvg`. */
export interface RenderChartSvgOptions {
  /** @default "page" (720) */
  width?: ChartWidth;
  /** @default "light" */
  theme?: "light" | "dark";
  /** Draw the title, the summary (wrapped on up to three lines), legend and source around the chart. @default true */
  frame?: boolean;
  /** The workspace's date order. */
  dateFormat?: DateFormat;
  /** The number style chosen for amounts. */
  amountFormat?: NumberFormat;
}

/**
 * A payload as one standalone SVG document — fixed size, the theme's colours resolved to hex, no
 * scripts, no external references — for PDF and Word exports, images and email. A payload that
 * fails validation draws its summary alone (or a plain notice), never a blank image.
 */
export function renderChartSvg(
  input: unknown,
  options: RenderChartSvgOptions = {},
): { svg: string; width: number; height: number } {
  const width = px(options.width);
  const color = resolver(options.theme ?? "light");
  const frame = options.frame ?? true;
  const font = `font-family="Geist, ui-sans-serif, system-ui, sans-serif"`;
  const checked = checkChartPayload(input);
  if (!checked.ok) {
    const summary = safeChartSummary(input) ?? "This chart couldn't be drawn.";
    const height = 48;
    return {
      width,
      height,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" ${font}><rect width="${width}" height="${height}" fill="${color(CARD)}"/><text x="0" y="28" font-size="13" fill="${color(INK)}">${esc(fitText(summary, width, 13))}</text></svg>`,
    };
  }
  const payload = checked.value;
  const scene = buildChartScene(payload, {
    width,
    dateFormat: options.dateFormat,
    amountFormat: options.amountFormat,
  });
  const parts: string[] = [];
  let y = 0;
  if (frame) {
    parts.push(
      `<text x="0" y="18" font-size="14" font-weight="600" fill="${color(INK)}">${esc(fitText(scene.title, width, 14))}</text>`,
    );
    // The takeaway in full where it fits: up to three lines, 16px apart.
    const summary = wrapText(scene.summary, width, 12, 3);
    summary.forEach((line, i) =>
      parts.push(
        `<text x="0" y="${38 + i * 16}" font-size="12" fill="${color(MUTED_INK)}">${esc(line)}</text>`,
      ),
    );
    y = 56 + Math.max(0, summary.length - 1) * 16;
  }
  const bodyY = y;
  const legendBeside = scene.drawn === "donut" && width >= 480;
  parts.push(marksToSvg(scene.marks, color, 0, bodyY));
  y += scene.height;
  if (frame && scene.legend.length) {
    if (legendBeside) {
      scene.legend.forEach((l, i) => {
        const ly = bodyY + 24 + i * 24;
        parts.push(
          `<rect x="232" y="${ly - 9}" width="10" height="10" rx="2" fill="${color(l.color)}"/>`,
        );
        parts.push(
          `<text x="250" y="${ly}" font-size="12" fill="${color(INK)}">${esc(fitText(l.label, width - 250 - (l.detail ? textWidth(l.detail, 12) + 12 : 0), 12))}</text>`,
        );
        if (l.detail)
          parts.push(
            `<text x="${width}" y="${ly}" font-size="12" text-anchor="end" fill="${color(MUTED_INK)}" font-variant-numeric="tabular-nums">${esc(l.detail)}</text>`,
          );
      });
      y = Math.max(y, bodyY + 24 * scene.legend.length + 8);
    } else if (scene.drawn === "donut") {
      // Below the ring at narrow widths: one row per slice, its value and share on the right.
      scene.legend.forEach((l, i) => {
        const ly = y + 24 + i * 24;
        const detailW = l.detail ? textWidth(l.detail, 12) + 12 : 0;
        parts.push(
          `<rect x="0" y="${ly - 9}" width="10" height="10" rx="2" fill="${color(l.color)}"/>`,
          `<text x="18" y="${ly}" font-size="12" fill="${color(INK)}">${esc(fitText(l.label, width - 18 - detailW, 12))}</text>`,
        );
        if (l.detail)
          parts.push(
            `<text x="${width}" y="${ly}" font-size="12" text-anchor="end" fill="${color(MUTED_INK)}" font-variant-numeric="tabular-nums">${esc(l.detail)}</text>`,
          );
      });
      y += 24 * scene.legend.length + 8;
    } else {
      let lx = 0;
      y += 20;
      for (const l of scene.legend) {
        const w = textWidth(l.label, 12) + 26;
        if (lx + w > width) {
          lx = 0;
          y += 18;
        }
        const swatch =
          l.mark === "box"
            ? `<rect x="${lx}" y="${y - 9}" width="10" height="10" rx="2" fill="${color(l.color)}"/>`
            : `<line ${attrs({ x1: lx, y1: y - 4, x2: lx + 14, y2: y - 4, stroke: color(l.color), "stroke-width": 2, "stroke-dasharray": l.mark === "dash" ? "4 3" : l.dash })}/>`;
        parts.push(
          swatch,
          `<text x="${lx + 18}" y="${y}" font-size="12" fill="${color(INK)}">${esc(fitText(l.label, width - lx - 18, 12))}</text>`,
        );
        lx += w;
      }
    }
  }
  const meta = payload.meta;
  const foot = [
    meta.source ? `From ${meta.source}` : "",
    meta.basis === "agent"
      ? "Values written by the agent"
      : meta.basis !== "measured"
        ? BASIS_LABELS[meta.basis]
        : "",
  ]
    .filter(Boolean)
    .join(" · ");
  if (frame && foot) {
    y += 24;
    parts.push(
      `<text x="0" y="${y}" font-size="11" fill="${color(MUTED_INK)}">${esc(fitText(foot, width, 11))}</text>`,
    );
  }
  const height = Math.ceil(y + 4);
  const hatch = `<defs><pattern id="chart-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${color(CARD)}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${color(GRID)}" stroke-width="1"/></pattern></defs>`;
  return {
    width,
    height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" ${font} role="img" aria-label="${esc(`${scene.title}. ${scene.summary}`)}">${hatch}<rect width="${width}" height="${height}" fill="${color(CARD)}"/>${parts.join("")}</svg>`,
  };
}

/** Re-exported for renderers: the row type the scene reads. */
export type { ChartRow };
