// @vegastack chart-tones@0.158.2 sha256-X5L3hQeLLQrph6K7sXTVAhYppwLRWyKltznZOxF3w4Q=

import type { ChartSeriesTone } from "@/lib/chart-spec";
import type { ChartTone } from "@/components/ui/chart";

/**
 * What a chart's colours mean, said once (operator, 11-11-2026: "charts can be red, green, blue or
 * whatever based on what the number signifies"). Every chart, tile and badge in every app reads
 * these, so one outcome, one measure and one threshold look the same everywhere. Specs and tools
 * name a meaning (`tone: "danger"`) or nothing — never a colour.
 *
 * - Outcomes by meaning: finished success, failed danger, stopped warning, waiting for approval
 *   info, nothing neutral.
 * - An open list of categories (models, triggers, spaces) takes `seriesTone(i)`: the calm hues
 *   only, in an order that keeps neighbours apart in both themes. `series-5` and `series-6` are
 *   reds beside `danger`, so nothing but a failure ever looks like one.
 * - One measure keeps one hue in tiles and charts alike: tokens `series-1`, cost `series-2`.
 * - A comparison period is `--chart-muted`, dashed; a value with no basis is `--chart-unknown`.
 * - Heatmaps and cohort grids step through `--chart-seq-1…7`; change maps through
 *   `--chart-div-1…7` (blue down, grey middle, red up).
 *
 * Adding a meaning: add it to `CHART_SERIES_TONES` in `chart-spec`, map it in `SPEC_TONE_COLORS`
 * here, and give the Flutter renderer the same token. Adding a measure: one line in `MEASURE_TONES`.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** A palette hue that is never mistaken for a failure: `series-5`, `series-6` and `danger` excluded. */
export type CalmTone = Exclude<ChartTone, "series-5" | "series-6" | "danger">;

/** A run's outcome. */
export type OutcomeBucket =
  "finished" | "failed" | "stopped" | "needsApproval" | "nothing";

/** A run's outcome: the same tone in every chart and in every list's badge. */
export const OUTCOME_TONES: Record<OutcomeBucket, ChartTone> = {
  finished: "success",
  failed: "danger",
  stopped: "warning",
  needsApproval: "info",
  nothing: "neutral",
};

/** Each outcome's name, as people read it. */
export const OUTCOME_LABELS: Record<OutcomeBucket, string> = {
  finished: "Finished",
  failed: "Failed",
  stopped: "Stopped",
  needsApproval: "Needs approval",
  nothing: "No activity",
};

/** One measure, one hue, in tiles and charts alike. */
export const MEASURE_TONES = {
  tokens: "series-1",
  cost: "series-2",
} as const satisfies Record<string, CalmTone>;

/** Token kinds: input and output in their hues, cache reads in the neutral ink (a saving, not an alert). */
export const TOKEN_TONES = {
  promptTokens: "series-1",
  outputTokens: "series-7",
  cacheReadTokens: "neutral",
} as const satisfies Record<string, CalmTone>;

/** Provider cost by kind. */
export const COST_TONES = {
  model: "series-2",
  advisor: "series-1",
  web_search: "series-3",
  other_services: "series-4",
} as const satisfies Record<string, CalmTone>;

/** The calm categorical order: 1, 2, 7, 3, 8, 4. Past six, the list folds hues again. */
export const SERIES_ORDER = [1, 2, 7, 3, 8, 4] as const;

/** The `i`th category's hue in an open list (zero-based). */
export const seriesTone = (i: number): CalmTone =>
  `series-${SERIES_ORDER[((i % SERIES_ORDER.length) + SERIES_ORDER.length) % SERIES_ORDER.length]}` as CalmTone;

/**
 * R8 (operator, 15-12-2026: "each analytics metric has its own categorical colour from the chart
 * palette, stable across the app"): a metric's identity hue. A known measure keeps its own
 * (`MEASURE_TONES`: tokens, cost); any other metric key ("revenue", "runs", "open-deals") hashes,
 * deterministically, onto the six calm hues (`SERIES_ORDER`), so the same key is the same colour
 * in every tile, sparkline and single-series chart, on every page and device. The reds
 * (`series-5`, `series-6`) are never drawn: a metric must not look like a failure. The key is the
 * metric, not its label: rename the label freely, the colour stays.
 */
export function metricTone(metric: string): CalmTone {
  const key = metric.trim().toLowerCase();
  if (key in MEASURE_TONES)
    return MEASURE_TONES[key as keyof typeof MEASURE_TONES];
  // FNV-1a over the UTF-16 units, then murmur3's finaliser so short keys spread evenly over the
  // six hues. Stable across runtimes: the Flutter app ports the same lines.
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return seriesTone((hash >>> 0) % SERIES_ORDER.length);
}

/** A metric's palette slot (1–8), for a `text-chart-N`/`bg-chart-N` utility. */
export const metricSlot = (metric: string): number =>
  Number(metricTone(metric).slice(7));

/** Success (finished out of finished and failed): healthy from 95 %, attention from 80 %. */
export const SUCCESS_THRESHOLDS = { good: 95, attention: 80 } as const;

/** A threshold tone: what a percentage means. */
export type ThresholdTone = "neutral" | "success" | "warning" | "danger";

/** A success or helpful percentage's tone (`null`: no percentage yet). */
export function successTone(pct: number | null): ThresholdTone {
  if (pct === null) return "neutral";
  if (pct >= SUCCESS_THRESHOLDS.good) return "success";
  return pct >= SUCCESS_THRESHOLDS.attention ? "warning" : "danger";
}

/** An error rate's tone: the mirror of success. */
export const errorRateTone = (pct: number | null): ThresholdTone =>
  pct === null ? "neutral" : successTone(100 - pct);

/** An allowance or quota: fine, then attention from 80 % used, then reached at 100 %. */
export const ALLOWANCE_THRESHOLDS = { attention: 80, reached: 100 } as const;

export function allowanceTone(pct: number): "success" | "warning" | "danger" {
  if (pct >= ALLOWANCE_THRESHOLDS.reached) return "danger";
  return pct >= ALLOWANCE_THRESHOLDS.attention ? "warning" : "success";
}

/** The comparison period's ink, always dashed. */
export const COMPARE_COLOR = "var(--chart-muted)";
/** A value with no basis. */
export const UNKNOWN_COLOR = "var(--chart-unknown)";

/**
 * A spec tone's colour. `unknown` has its own ink; a measure (`tokens`, `cost`) its hue from
 * `MEASURE_TONES`; the rest are the chart's status tones.
 */
export const SPEC_TONE_COLORS: Record<ChartSeriesTone, string> = {
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--destructive)",
  info: "var(--info)",
  neutral: "var(--muted-foreground)",
  unknown: UNKNOWN_COLOR,
  tokens: `var(--chart-${MEASURE_TONES.tokens.slice(7)})`,
  cost: `var(--chart-${MEASURE_TONES.cost.slice(7)})`,
};

/**
 * A tone's colour as a token reference, without the chart engine: `series-N` is `--chart-N`,
 * `single` the one-series ink, and a meaning its status colour (`neutral` the muted ink).
 */
export function toneColor(tone: ChartTone): string {
  if (tone.startsWith("series-")) return `var(--chart-${tone.slice(7)})`;
  if (tone === "single") return "var(--chart-single)";
  return SPEC_TONE_COLORS[
    tone as Exclude<ChartTone, `series-${number}` | "single">
  ];
}

/**
 * The colour of a spec's series: its meaning when it names one, else the next calm hue. `index`
 * counts only the series without a tone, so meanings don't shift the categories' hues.
 */
export function specSeriesColor(
  tone: ChartSeriesTone | undefined,
  index: number,
): string {
  if (tone) return SPEC_TONE_COLORS[tone];
  return `var(--chart-${SERIES_ORDER[index % SERIES_ORDER.length]})`;
}

/** Colours for a spec's series list, in order (categories counted apart from meanings). */
export function specSeriesColors(
  series: readonly { tone?: ChartSeriesTone }[],
): string[] {
  let plain = 0;
  return series.map((s) =>
    s.tone ? SPEC_TONE_COLORS[s.tone] : specSeriesColor(undefined, plain++),
  );
}

/**
 * R8: colours for a spec's measures by identity. A series that names a meaning keeps it; any other
 * takes its field's `metricTone`, so a column ("revenue", "assigned") is the same hue in every chart
 * and tile. Two measures of one chart that hash to one hue: the later takes the next calm hue not
 * yet used in that chart, so a legend never repeats a colour.
 */
export function metricSeriesColors(
  series: readonly { field: string; tone?: ChartSeriesTone }[],
): string[] {
  const used = new Set<string>();
  for (const s of series) if (s.tone) used.add(SPEC_TONE_COLORS[s.tone]);
  return series.map((s) => {
    if (s.tone) return SPEC_TONE_COLORS[s.tone];
    const start = SERIES_ORDER.indexOf(
      metricSlot(s.field) as (typeof SERIES_ORDER)[number],
    );
    for (let k = 0; k < SERIES_ORDER.length; k++) {
      const color = `var(--chart-${SERIES_ORDER[(start + k) % SERIES_ORDER.length]})`;
      if (!used.has(color)) {
        used.add(color);
        return color;
      }
    }
    return `var(--chart-${SERIES_ORDER[start]})`;
  });
}

/** Steps in the sequential and diverging scales. */
export const SCALE_STEPS = 7;

/** The sequential scale's tokens, faint to strong. */
export const SEQUENTIAL_COLORS = Array.from(
  { length: SCALE_STEPS },
  (_, i) => `var(--chart-seq-${i + 1})`,
);

/** The diverging scale's tokens: blue (down), the neutral middle, red (up). */
export const DIVERGING_COLORS = Array.from(
  { length: SCALE_STEPS },
  (_, i) => `var(--chart-div-${i + 1})`,
);

/**
 * The sequential step (1–7) for a value from 0 to `max`; `null` for no value or zero, which
 * draws the empty cell rather than the faintest step, so nothing reads as a little.
 */
export function sequentialStep(
  value: number | null | undefined,
  max: number,
): number | null {
  if (value == null || !Number.isFinite(value) || value <= 0 || !(max > 0))
    return null;
  return Math.min(
    SCALE_STEPS,
    Math.max(1, Math.ceil((value / max) * SCALE_STEPS)),
  );
}

/**
 * The diverging step (1–7) for a change, around 4 (no change): negative toward blue, positive
 * toward red, scaled by the largest change either way. `null` for no value.
 */
export function divergingStep(
  change: number | null | undefined,
  maxAbs: number,
): number | null {
  if (change == null || !Number.isFinite(change)) return null;
  if (change === 0 || !(maxAbs > 0)) return 4;
  const half = (SCALE_STEPS - 1) / 2;
  const k = Math.min(
    half,
    Math.max(1, Math.ceil((Math.abs(change) / maxAbs) * half)),
  );
  return change < 0 ? 4 - k : 4 + k;
}
