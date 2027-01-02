// @vegastack chart-format@0.247.0 sha256-etpEL2hCxr5muoaNCCfTVfx6jRD9ryRzh0/0bCHUemE=

import {
  DEFAULT_DATE_FORMAT,
  formatDuration,
  type DateFormat,
} from "@/lib/date-time";
import type { ChartBasis, ChartFormat } from "@/lib/chart-spec";
import {
  amountLocale,
  formatShortAmount,
  HIDDEN_AMOUNT,
  type NumberFormat,
} from "@/lib/number-format";

/**
 * Chart and analytics numbers, formatted once, at display, without losing precision (web app
 * workspace-analytics plan §19.1). Inputs are the integers the server keeps: money in micro-USD,
 * bytes in whole bytes, durations in seconds, percentages as a fraction the server computed from
 * whole numbers (or `percentOf(part, whole)` here). Rules:
 * - money reads in whole cents, and a non-zero amount under a cent reads "< $0.01": never "$0.00",
 *   which says free, and never "$0.0042", a fraction of a cent no bill shows;
 * - a non-zero percentage never reads "0%" or a partial one "100%" (it keeps up to three decimals);
 * - bytes use binary units with three significant figures ("469 MB", "4.82 GB");
 * - `compact` is for axis ticks only ("14.4K", "$1.2K"); tables, tooltips and CSV take the full
 *   figure;
 * - calendar days ("2026-12-02") are formatted as the day they name, never shifted by a zone.
 * Nothing here adds, averages or rounds twice: charts draw the numbers the server aggregated.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** Options shared by the formatters. */
export interface ChartFormatOptions {
  /** Short figures for axis ticks ("14.4K"). Never for a table, tooltip or export. */
  compact?: boolean;
  /** @default "en-US" */
  locale?: string;
  /**
   * How a currency's amounts read when no `locale` pins one: the number style that was chosen.
   * Omitted, rupees group in lakhs and crores and any other currency reads in English.
   */
  amountFormat?: NumberFormat;
}

const NO_CHOICE: NumberFormat = { style: null, language: null };

/** The options with amounts as they are, for a width or a comparison a hidden amount can't decide. */
export function withAmounts<T extends ChartFormatOptions>(options: T): T {
  const { amountFormat } = options;
  return amountFormat?.hideAmounts
    ? { ...options, amountFormat: { ...amountFormat, hideAmounts: false } }
    : options;
}

const MICRO = 1_000_000;

/**
 * Micro-USD to a dollar amount for display: "$1,234.50", "$0.05", "< $0.01". Only an exact zero
 * reads "$0.00": a positive amount under a cent (a month of storage for a small workspace, a
 * share of a price) is still a charge and reads "< $0.01" (a negative one "> -$0.01"), never a
 * fraction of a cent. Exports that need the exact figure take `microUsdDecimal` (chart-csv).
 */
export function formatUsd(
  micro: number,
  options: ChartFormatOptions = {},
): string {
  if (!Number.isFinite(micro)) return "";
  const locale = options.locale ?? "en-US";
  const sign = micro < 0 ? "-" : "";
  if (micro === 0) return "$0.00";
  const abs = Math.abs(micro);
  // Under a cent, before any rounding: a real charge never rounds up to a cent it isn't.
  if (abs < 10_000) return sign ? "> -$0.01" : "< $0.01";
  const whole = Math.round(abs);
  if (options.compact && whole >= 1_000 * MICRO) {
    const text = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(whole / MICRO);
    return sign + text;
  }
  // Whole cents by integer rounding (half up), so 1 005 000 micro is $1.01, not a float's $1.00.
  return (
    sign +
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.round(whole / 10_000) / 100)
  );
}

/** A whole-number share as a fraction, or `null` when there is no whole. */
export function percentOf(part: number, whole: number): number | null {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole === 0)
    return null;
  return part / whole;
}

/** `x` × 10^`n`, by moving the decimal point, so 0.0055 × 10² is exactly 0.55. */
function shift(x: number, n: number): number {
  const t = String(x);
  return t.includes("e") ? x * 10 ** n : Number(`${t}e${n}`);
}

/** Half-up rounding at `digits` decimals, exact for the decimal the number was written as. */
export function roundHalfUp(x: number, digits: number): number {
  const sign = x < 0 ? -1 : 1;
  return (sign * Math.round(shift(Math.abs(x), digits))) / 10 ** digits;
}

/**
 * A fraction as a percentage, rounded once: "26%", "4.2%", "0.4%", "99.6%". A non-zero share
 * never reads 0% and a partial one never 100%: near either end it keeps up to three decimals, and
 * past that says so ("<0.001%", ">99.999%"; mirrored for negatives).
 */
export function formatPercent(
  fraction: number,
  options: ChartFormatOptions = {},
): string {
  if (!Number.isFinite(fraction)) return "";
  const pct = shift(fraction, 2);
  const abs = Math.abs(pct);
  if (abs === 0) return "0%";
  const neg = pct < 0;
  let digits = abs < 10 && !options.compact ? 1 : 0;
  let rounded = roundHalfUp(abs, digits);
  while (digits < 3 && (rounded === 0 || (rounded === 100 && abs !== 100))) {
    digits++;
    rounded = roundHalfUp(abs, digits);
  }
  const text = (v: number) =>
    v.toLocaleString(options.locale ?? "en-US", {
      maximumFractionDigits: digits,
    });
  if (rounded === 0) return neg ? ">-0.001%" : "<0.001%";
  if (rounded === 100 && abs !== 100) return neg ? "<-99.999%" : ">99.999%";
  return `${neg ? "-" : ""}${text(rounded)}%`;
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"] as const;

/** Whole bytes in binary units, three significant figures: "512 B", "469 MB", "4.82 GB". */
export function formatBytes(
  bytes: number,
  options: ChartFormatOptions = {},
): string {
  if (!Number.isFinite(bytes)) return "";
  const sign = bytes < 0 ? "-" : "";
  const abs = Math.abs(bytes);
  if (abs < 1024) return `${sign}${Math.round(abs)} B`;
  const sig = options.compact ? 2 : 3;
  // The unit whose rounded figure stays under 1000, from the exact value each time: one rounding.
  let unit = Math.min(
    BYTE_UNITS.length - 1,
    Math.floor(Math.log(abs) / Math.log(1024)),
  );
  let figure = Number((abs / 1024 ** unit).toPrecision(sig));
  if (figure >= 1000 && unit < BYTE_UNITS.length - 1) {
    unit++;
    figure = Number((abs / 1024 ** unit).toPrecision(sig));
  }
  return `${sign}${figure.toLocaleString(options.locale ?? "en-US", { maximumSignificantDigits: sig })} ${BYTE_UNITS[unit]}`;
}

/** A count or a measure: "1,284", "12.5", compact "14.4K". */
export function formatNumber(
  value: number,
  options: ChartFormatOptions = {},
): string {
  if (!Number.isFinite(value)) return "";
  const locale = options.locale ?? "en-US";
  if (options.compact && Math.abs(value) >= 10_000)
    return new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/**
 * An amount in any currency's own units: "$12.50", "₹1,234", compact "$182.4K" from 10,000 as
 * `formatNumber` does. A whole amount drops the cents; any other keeps the currency's own decimals
 * (none for yen). A code `Intl` refuses reads as the number and the code ("1,234 US$"): never an
 * error in the middle of a chart. `usd` cells are micro-USD and take `formatUsd` instead.
 */
export function formatCurrency(
  value: number,
  currency: string,
  options: ChartFormatOptions = {},
): string {
  if (!Number.isFinite(value)) return "";
  const amounts = options.amountFormat ?? NO_CHOICE;
  if (amounts.hideAmounts) return HIDDEN_AMOUNT;
  const format = (digits?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(options.locale ?? amountLocale(currency, amounts), {
      style: "currency",
      currency,
      ...digits,
    });
  try {
    const own = format();
    if (options.compact && Math.abs(value) >= 10_000)
      return options.locale
        ? format({ notation: "compact", maximumFractionDigits: 1 }).format(
            value,
          )
        : formatShortAmount(value, { currency, ...amounts });
    // As it will read: 1000.001 dollars is a whole amount, and −0.001 is zero.
    const digits = own.resolvedOptions().maximumFractionDigits ?? 2;
    const shown = Number(value.toFixed(digits)) || 0;
    return Number.isInteger(shown)
      ? format({ minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(
          shown,
        )
      : own.format(value);
  } catch {
    return `${formatNumber(value, options)} ${currency}`.trim();
  }
}

/**
 * Seconds as a duration with two units at most: "42s", "1m 30s", "1h 15m", "2d 3h". Under an hour
 * the seconds stay, so a chart's 90 s never reads as a minute.
 */
export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds)) return "";
  const total = Math.round(Math.abs(seconds));
  const sign = seconds < 0 && total > 0 ? "-" : "";
  if (total >= 60 && total < 3_600 && total % 60 > 0)
    return `${sign}${Math.floor(total / 60)}m ${total % 60}s`;
  return sign + formatDuration(total);
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})(?:T[\d:.]+(?:Z|[+-]\d{2}:\d{2}))?$/;

/** A calendar day ("2026-12-02") or ISO date-time as its date, read in UTC so it never shifts. */
function dayOf(value: string): Date | undefined {
  const m = DAY.exec(value);
  if (!m) return undefined;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // Set field by field so years 0–99 stay themselves; an impossible day is refused, not rolled.
  const d = new Date(0);
  d.setUTCFullYear(y, mo - 1, da);
  return d.getUTCFullYear() === y &&
    d.getUTCMonth() === mo - 1 &&
    d.getUTCDate() === da
    ? d
    : undefined;
}

/** Options for a date axis label. */
export interface ChartDateOptions extends ChartFormatOptions {
  /** A tooltip or table: the fuller form ("Tue 19 Jan", "Week of 30 Nov", "December 2026"). */
  long?: boolean;
  /** The workspace's date order. @default DEFAULT_DATE_FORMAT (month first) */
  dateFormat?: DateFormat;
}

/** A date axis value by day, week (starting Monday) or month, in the workspace's date order. */
export function formatChartDate(
  value: string,
  format: "date:day" | "date:week" | "date:month",
  options: ChartDateOptions = {},
): string {
  const day0 = dayOf(value);
  if (!day0) return value;
  // A week is labelled by its Monday, whatever day of it the value names.
  const d =
    format === "date:week"
      ? new Date(day0.getTime() - ((day0.getUTCDay() + 6) % 7) * 86_400_000)
      : day0;
  const style = (options.dateFormat ?? DEFAULT_DATE_FORMAT).dateStyle;
  const part = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(options.locale ?? "en-US", {
      timeZone: "UTC",
      ...o,
    }).format(d);
  if (format === "date:month")
    return options.long
      ? `${part({ month: "long" })} ${d.getUTCFullYear()}`
      : part({ month: "short" });
  const day = String(d.getUTCDate());
  const month = part({ month: "short" });
  const text =
    style === "ymd"
      ? `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${day.padStart(2, "0")}`
      : style === "dmy"
        ? `${day} ${month}`
        : `${month} ${day}`;
  if (format === "date:week") return options.long ? `Week of ${text}` : text;
  return options.long ? `${part({ weekday: "short" })} ${text}` : text;
}

/** Any chart value by its format. `null` reads "—", never 0. */
export function formatChartValue(
  value: number | string | boolean | null | undefined,
  format: ChartFormat | undefined,
  options: ChartDateOptions = {},
): string {
  if (value == null) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string") {
    return typeof format === "string" && format.startsWith("date:")
      ? formatChartDate(
          value,
          format as "date:day" | "date:week" | "date:month",
          options,
        )
      : value;
  }
  if (typeof format === "object")
    return formatCurrency(value, format.currency, options);
  switch (format) {
    case "usd":
      return formatUsd(value, options);
    case "percent":
      return formatPercent(value, options);
    case "bytes":
      return formatBytes(value, options);
    case "duration":
      return formatSeconds(value);
    default:
      return formatNumber(value, options);
  }
}

/** A finite number as the exact decimal it is written as: digits × 10^−scale. */
function decimalOf(x: number): { digits: bigint; scale: number } {
  const [mant = "0", exp] = String(Math.abs(x)).split("e");
  const [whole = "0", frac = ""] = mant.split(".");
  let scale = frac.length - (exp ? Number(exp) : 0);
  let digits = `${whole}${frac}`;
  if (scale < 0) {
    digits += "0".repeat(-scale);
    scale = 0;
  }
  return { digits: BigInt(digits) * (x < 0 ? -1n : 1n), scale };
}

/** |a − b| for two fractions, in percentage points, rounded half up to one decimal, exactly. */
function pointsBetween(a: number, b: number): number {
  const x = decimalOf(a);
  const y = decimalOf(b);
  const scale = Math.max(x.scale, y.scale);
  let d =
    x.digits * 10n ** BigInt(scale - x.scale) -
    y.digits * 10n ** BigInt(scale - y.scale);
  if (d < 0n) d = -d;
  // Tenths of a point: the fraction × 1000.
  const num = d * 1000n;
  const den = 10n ** BigInt(scale);
  const q = num / den + (2n * (num % den) >= den ? 1n : 0n);
  return Number(q) / 10;
}

/** Which way a change went and whether that is good. */
export interface ChartChange {
  direction: "up" | "down" | "flat";
  /** Good, bad or neither, given which way is better. */
  tone: "positive" | "negative" | "neutral";
  /** Which way is better for the measure, as `KpiCard`'s `goodDirection` reads it. */
  better: "up" | "down";
  /** "↑ 9", "↓ $1.20", "↑ 0.31 GB", "No change", or "" when there is nothing to compare. */
  text: string;
}

/**
 * The change from `previous` to `current`, formatted in the values' own unit. `better` says which
 * way is good (cost and errors are better down). No previous value, no change shown.
 */
export function chartChange(
  current: number | null | undefined,
  previous: number | null | undefined,
  format: ChartFormat | undefined,
  better: "up" | "down" = "up",
  options: ChartFormatOptions = {},
): ChartChange {
  if (
    current == null ||
    previous == null ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  )
    return { direction: "flat", tone: "neutral", better, text: "" };
  const diff = current - previous;
  const none: ChartChange = {
    direction: "flat",
    tone: "neutral",
    better,
    text: "No change",
  };
  if (diff === 0) return none;
  const direction = diff > 0 ? "up" : "down";
  // Compared as they read when shown: hidden amounts all read the same.
  const shown = withAmounts(options);
  // A percentage's change is in points, from the exact decimals written, rounded once; anything
  // else in the values' own unit.
  const said = (as: ChartFormatOptions) =>
    format === "percent"
      ? `${formatNumber(pointsBetween(current, previous))} pts`
      : formatChartValue(Math.abs(diff), format, as);
  // Below the display precision is no change: the two figures read the same, or the amount reads
  // as a bound ("< $0.01") or as zero ("0", "0 B", "0 pts"). Never an arrow and a tone for it.
  if (
    formatChartValue(current, format, shown) ===
      formatChartValue(previous, format, shown) ||
    /^(?:[<>]|0(?![.,\d]))/.test(said(shown))
  )
    return none;
  return {
    direction,
    tone: direction === better ? "positive" : "negative",
    better,
    text: `${direction === "up" ? "↑" : "↓"} ${said(options)}`,
  };
}

/**
 * How each basis reads on its badge, in every app (canvas copy, 02-12-2026). `measured` is the
 * default and shows no badge; `agent` marks values an agent wrote, unverified.
 */
export const BASIS_LABELS: Record<ChartBasis, string> = {
  measured: "Measured",
  estimated: "Estimated",
  billed: "Billed",
  included: "Included",
  missing: "Estimated, price missing",
  unknown: "Unknown",
  agent: "Written by the agent",
};

/** What each basis means, for its info line and the docs. */
export const BASIS_DESCRIPTIONS: Record<ChartBasis, string> = {
  measured: "Counted from our own records.",
  estimated: "Worked out: tokens × price, or a sampled share.",
  billed: "The provider reported the charge.",
  included: "Covered by the plan.",
  missing: "No price yet; a set rate is reserved.",
  unknown: "No price and nothing reserved; never shown as $0.",
  agent: "Values written by the agent, not read from a source.",
};
