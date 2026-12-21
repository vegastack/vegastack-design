// @vegastack chart-csv@0.154.0 sha256-0T1e4AebvahmUsgopEiF+OYhCaHz1+yk8mzrwrIUQxA=

import {
  chartFormatName,
  effectiveFormats,
  type ChartFormat,
  type ChartValueFormat,
} from "@/lib/chart-check";
import type { ChartCell, ChartPayload } from "@/lib/chart-spec";

/**
 * A chart's data as CSV, exact and safe to open in a spreadsheet. Numbers keep their precision
 * and say their unit in the header: money as exact dollars from micro-USD ("Provider cost (USD)",
 * 45.82), bytes as whole bytes, durations as seconds, percentages as a percent number; dates stay
 * ISO. Every text cell goes through `csvCell`, which makes a formula inert, the same rule as the
 * web app's writer (`src/lib/csv.ts`).
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/**
 * One cell, quoted. A text cell is made inert for spreadsheets: starting with `=`, `+`, `-`, `@`,
 * a tab, a carriage return or a line feed, it gets a leading `'` (CSV injection). A number cell
 * (`text: false`) is written as it is, so "-3" stays a number.
 */
export function csvCell(value: string, opts: { text: boolean }): string {
  const safe = opts.text && /^[=+\-@\t\r\n]/u.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/gu, '""')}"`;
}

/** Micro-USD as an exact decimal dollar string: 45 820 000 → "45.82", 4 200 → "0.0042". */
export function microUsdDecimal(micro: number): string {
  const sign = micro < 0 ? "-" : "";
  const abs = BigInt(Math.abs(Math.round(micro)));
  const whole = abs / 1_000_000n;
  const frac = (abs % 1_000_000n)
    .toString()
    .padStart(6, "0")
    .replace(/0+$/u, "");
  return `${sign}${whole}${frac ? `.${frac}` : ""}`;
}

/** A number's written decimal with the point moved `n` places right, exactly. */
export function shiftDecimal(x: number, n: number): string {
  const sign = x < 0 ? "-" : "";
  const [mant = "0", exp] = String(Math.abs(x)).split("e");
  const [whole = "0", frac = ""] = mant.split(".");
  const digits = `${whole}${frac}`;
  // Position of the decimal point in `digits` after the shift.
  const point = whole.length + (exp ? Number(exp) : 0) + n;
  let intPart: string;
  let fracPart: string;
  if (point <= 0) {
    intPart = "0";
    fracPart = "0".repeat(-point) + digits;
  } else if (point >= digits.length) {
    intPart = digits + "0".repeat(point - digits.length);
    fracPart = "";
  } else {
    intPart = digits.slice(0, point);
    fracPart = digits.slice(point);
  }
  intPart = intPart.replace(/^0+(?=\d)/u, "");
  fracPart = fracPart.replace(/0+$/u, "");
  const out = fracPart ? `${intPart}.${fracPart}` : intPart;
  return out === "0" ? "0" : sign + out;
}

const UNIT_SUFFIX: Partial<Record<ChartValueFormat, string>> = {
  usd: " (USD)",
  bytes: " (bytes)",
  duration: " (seconds)",
  percent: " (%)",
};

/** What a column's header says of its unit: " (USD)" for money, in any currency. */
const unitSuffix = (format: ChartFormat | undefined): string =>
  !format
    ? ""
    : typeof format === "string"
      ? (UNIT_SUFFIX[format] ?? "")
      : ` (${format.currency})`;

function numberCell(value: number, format: ChartFormat | undefined): string {
  switch (format) {
    case "usd":
      return microUsdDecimal(value);
    case "percent":
      // A fraction as a percent number by moving the decimal point in its written digits, so no
      // digit is lost or invented: 0.256 → 25.6, 1e-7 → 0.00001.
      return shiftDecimal(value, 2);
    default:
      return String(value);
  }
}

/** The payload's rows as CSV text (RFC 4180, CRLF line ends), every declared column in order. */
export function chartCsv(payload: ChartPayload): string {
  const formats = effectiveFormats(payload.spec, payload.columns);
  const spec = payload.spec;
  const unitField = spec.kind === "stats" ? spec.unit : undefined;
  // In a stats set with a unit column, each card's value and previous value read in its own unit.
  const perCard = new Set(
    spec.kind === "stats" && spec.unit
      ? [spec.y, spec.compare?.field].filter((f): f is string => !!f)
      : [],
  );
  const fields =
    spec.kind === "table" && spec.columns
      ? spec.columns
      : payload.columns.map((c) => c.field);
  const columns = new Map(payload.columns.map((c) => [c.field, c]));
  // A stats set with per-card units writes its values plain, with the unit column beside them.
  const formatOf = (f: string) =>
    perCard.has(f) ? undefined : (formats.get(f) ?? columns.get(f)?.format);
  const header = fields.map((f) => {
    const col = columns.get(f);
    const format = col?.type === "number" ? formatOf(f) : undefined;
    return csvCell(`${col?.label ?? f}${unitSuffix(format)}`, {
      text: true,
    });
  });
  const lines = [header.join(",")];
  const UNITS = new Set<unknown>([
    "number",
    "percent",
    "duration",
    "bytes",
    "usd",
  ]);
  for (const row of payload.rows) {
    // A stat card's unit: its own, else the column's or the spec's, the same as on screen; the
    // unit column says it even when the row left it out.
    const rowUnit =
      unitField && UNITS.has(row[unitField])
        ? (row[unitField] as ChartValueFormat)
        : undefined;
    const cardUnit = (f: string) =>
      rowUnit ?? formats.get(f) ?? columns.get(f)?.format ?? "number";
    lines.push(
      fields
        .map((f) => {
          if (unitField && f === unitField && perCard.size)
            return csvCell(
              chartFormatName(cardUnit(spec.kind === "stats" ? spec.y : f)),
              {
                text: true,
              },
            );
          const v: ChartCell | undefined = row[f];
          if (v == null) return "";
          if (typeof v === "number")
            return csvCell(
              numberCell(v, perCard.has(f) ? cardUnit(f) : formatOf(f)),
              { text: false },
            );
          if (typeof v === "boolean")
            return csvCell(v ? "true" : "false", { text: false });
          return csvCell(v, { text: true });
        })
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** A file name from a chart's title: "Tasks assigned each day.csv". */
export function chartCsvFilename(title: string): string {
  const name = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
  return `${(name || "Chart").slice(0, 80)}.csv`;
}
