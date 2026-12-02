// @vegastack analytics-range@0.148.1 sha256-PIeCW+HDca6U9FFwQm1yjsT+mB3s/wXsmCShbedjBN0=

import type { DateFormat } from "@/lib/date-time";
import { toCalendarDay } from "@/lib/date-time";
import { formatChartDate } from "@/lib/chart-format";

/**
 * The one range every analytics page, card, drill-down, export and agent tool takes (web app
 * workspace-analytics plan §19.3): a preset or a custom start and end, in calendar days of the
 * workspace's time zone, within the last 365 days, with an optional comparison to the previous
 * period of the same length. Pure, so the server and the browser resolve "Last 30 days" to the
 * same days.
 *
 * Adding a preset: one entry in `ANALYTICS_RANGE_PRESETS` and its case in `resolvePreset`.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** The longest range, in days, and how far back a range may start. */
export const MAX_RANGE_DAYS = 365;

/** The presets, in the order the picker lists them. */
export const ANALYTICS_RANGE_PRESETS = [
  { id: "last-7-days", label: "Last 7 days" },
  { id: "last-30-days", label: "Last 30 days" },
  { id: "last-90-days", label: "Last 90 days" },
  { id: "this-month", label: "This month" },
  { id: "last-month", label: "Last month" },
  { id: "this-quarter", label: "This quarter" },
  { id: "year-to-date", label: "Year to date" },
] as const;
export type AnalyticsRangePreset =
  (typeof ANALYTICS_RANGE_PRESETS)[number]["id"];

/** A range: a preset or `custom`, its days (inclusive, `YYYY-MM-DD`) and the comparison. */
export interface AnalyticsRange {
  preset: AnalyticsRangePreset | "custom";
  from: string;
  to: string;
  /** Compare to the previous period of the same length. */
  compare: boolean;
}

const DAY_MS = 86_400_000;
const toUtc = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
};
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** A day plus `n` days. */
export const addDays = (day: string, n: number) =>
  fromUtc(toUtc(day) + n * DAY_MS);

/** Days in a range, both ends included. */
export const rangeDays = (from: string, to: string) =>
  Math.round((toUtc(to) - toUtc(from)) / DAY_MS) + 1;

/** Today in a time zone, as a calendar day. */
export const todayIn = (timeZone?: string, now: number | Date = Date.now()) =>
  toCalendarDay(now, { timeZone });

/** A preset's days, counted back from `today` (the workspace's today). */
export function resolvePreset(
  preset: AnalyticsRangePreset,
  today: string,
): { from: string; to: string } {
  const r = presetDays(preset, today);
  // Never more than 365 days: Year to date on Dec 31 of a leap year starts Jan 2.
  const earliest = earliestDay(today);
  return r.from < earliest ? { from: earliest, to: r.to } : r;
}

function presetDays(
  preset: AnalyticsRangePreset,
  today: string,
): { from: string; to: string } {
  const [y, m] = today.split("-").map(Number) as [number, number];
  const first = (yy: number, mm: number) => fromUtc(Date.UTC(yy, mm - 1, 1));
  switch (preset) {
    case "last-7-days":
      return { from: addDays(today, -6), to: today };
    case "last-30-days":
      return { from: addDays(today, -29), to: today };
    case "last-90-days":
      return { from: addDays(today, -89), to: today };
    case "this-month":
      return { from: first(y, m), to: today };
    case "last-month": {
      const start = m === 1 ? first(y - 1, 12) : first(y, m - 1);
      return { from: start, to: addDays(first(y, m), -1) };
    }
    case "this-quarter":
      return { from: first(y, Math.floor((m - 1) / 3) * 3 + 1), to: today };
    case "year-to-date":
      return { from: first(y, 1), to: today };
  }
}

/** The previous period of the same length, ending the day before `from`. */
export function previousPeriod(range: { from: string; to: string }) {
  const days = rangeDays(range.from, range.to);
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) };
}

/** The earliest day a range may start, given today. */
export const earliestDay = (today: string) =>
  addDays(today, -(MAX_RANGE_DAYS - 1));

/**
 * A custom range made valid: ends in order, not after today, and within the last 365 days. Returns
 * `null` when nothing of it falls inside.
 */
export function clampRange(
  range: { from: string; to: string },
  today: string,
): { from: string; to: string } | null {
  let { from, to } =
    range.from <= range.to ? range : { from: range.to, to: range.from };
  const earliest = earliestDay(today);
  if (to > today) to = today;
  if (from < earliest) from = earliest;
  return from <= to ? { from, to } : null;
}

/** A range for people: the preset's name, or "Jan 1 – Jan 31". */
export function formatRange(
  range: Pick<AnalyticsRange, "preset" | "from" | "to">,
  dateFormat?: DateFormat,
): string {
  const preset = ANALYTICS_RANGE_PRESETS.find((p) => p.id === range.preset);
  if (preset) return preset.label;
  const a = formatChartDate(range.from, "date:day", { dateFormat });
  const b = formatChartDate(range.to, "date:day", { dateFormat });
  return a === b ? a : `${a} – ${b}`;
}

/** The default range: the last 30 days, compared with the 30 before. */
export function defaultRange(today: string): AnalyticsRange {
  return {
    preset: "last-30-days",
    ...resolvePreset("last-30-days", today),
    compare: true,
  };
}
