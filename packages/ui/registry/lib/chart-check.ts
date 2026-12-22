// @vegastack chart-check@0.185.0 sha256-7GhC3cYdE1bA3Dpwd6SR/P+HKnxN1n+eDy9co2T4AYU=

import type { ChartColumn, ChartPayload, ChartSpec } from "@/lib/chart-spec";

/**
 * The Zod-free half of ChartSpec v1: the contract's constants, the bounded JSON walk, the rule
 * checks and `checkChartPayload`, the structural checker every renderer runs before drawing.
 *
 * `chart-spec` holds the Zod schemas (the server's and the tools' source of truth, the JSON Schema
 * export, the fixtures) and re-exports everything here, so its callers never change. Renderers
 * import values from this module only, so drawing a chart never brings Zod into a client bundle.
 * `checkChartPayload` mirrors `ChartPayloadSchema` rule for rule and returns the same issue paths
 * as `validateChartPayload` (`chart-check.test.ts` proves it on every shared fixture); only the
 * messages differ. A change to the schemas in `chart-spec` changes the checker here in the same PR.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** The spec version this module reads and writes. */
export const CHART_SPEC_VERSION = 1 as const;

/** The contract's limits, enforced after binding, before storing, and again by every renderer. */
export const CHART_LIMITS = {
  /** Rows in one chart. */
  rows: 500,
  /** Declared columns in one chart. */
  columns: 12,
  /** Measures drawn at once (`series`). */
  series: 8,
  /** Characters in one text cell. */
  cellChars: 200,
  /** The whole payload as UTF-8 JSON. */
  payloadBytes: 256 * 1024,
  /** Charts one assistant turn may create (the server enforces it; renderers don't see turns). */
  chartsPerTurn: 4,
  /** Cards in one `stats` set. */
  statCards: 6,
  /** Characters in a title. */
  titleChars: 80,
  /** Characters in the one-line summary. */
  summaryChars: 200,
  /** Characters in a series or column label. */
  labelChars: 60,
  /** Characters in a field name. */
  fieldChars: 64,
  /** Characters in the source line. */
  sourceChars: 120,
  /** The largest magnitude of any number: 2^53 − 1, exact in JSON everywhere. */
  maxNumber: Number.MAX_SAFE_INTEGER,
  /** Nesting depth of a payload (payload → rows → row → cell is 4). */
  depth: 6,
} as const;

/** What a spec draws. `stats` is a set of stat cards; `table` the rows as a table. */
export const CHART_KINDS = [
  "bar",
  "stacked-bar",
  "line",
  "area",
  "donut",
  "ranked",
  "heatmap",
  "stats",
  "table",
] as const;
export type ChartKind = (typeof CHART_KINDS)[number];

/**
 * How a value reads. `usd` cells are integer micro-USD, `bytes` integer bytes, `duration` seconds,
 * `percent` a fraction (0.25 = 25 %). The three `date:` formats label a date axis by day, week
 * (starting Monday) or month.
 */
export const CHART_VALUE_FORMATS = [
  "number",
  "percent",
  "duration",
  "bytes",
  "usd",
  "date:day",
  "date:week",
  "date:month",
] as const;
export type ChartValueFormat = (typeof CHART_VALUE_FORMATS)[number];

/**
 * Money in any currency, in the currency's own units (12.5 = "$12.50"), unlike `usd`, whose cells
 * are micro-USD. `currency` is an ISO 4217 code ("INR"); a code the browser doesn't know reads as
 * the number followed by the code.
 */
export interface ChartCurrencyFormat {
  kind: "currency";
  currency: string;
}
/** Every format a value can read in: a named one, or a currency. */
export type ChartFormat = ChartValueFormat | ChartCurrencyFormat;
/** A currency code's length, at most: ISO 4217's three letters, with room for a private code. */
export const CHART_CURRENCY_CHARS = 8;
/** What a currency that isn't one is told. */
export const CHART_CURRENCY_ERROR = `A currency is { kind: "currency", currency: "INR" }`;
/** Whether a format is a currency. */
export const isChartCurrencyFormat = (f: unknown): f is ChartCurrencyFormat =>
  typeof f === "object" &&
  f !== null &&
  (f as ChartCurrencyFormat).kind === "currency" &&
  typeof (f as ChartCurrencyFormat).currency === "string";
/** A format in one word, to compare two or name one in a message: "bytes", "currency INR". */
export const chartFormatName = (f: ChartFormat): string =>
  typeof f === "string" ? f : `currency ${f.currency}`;

/** The formats that label a date axis: by day, week (starting Monday) or month. */
export const CHART_DATE_FORMATS = [
  "date:day",
  "date:week",
  "date:month",
] as const;
/** A date axis' format. */
export type ChartDateFormat = (typeof CHART_DATE_FORMATS)[number];
/** The formats a number reads in: the spec's `format`, a number column's unit, a stat card's. */
export const CHART_NUMBER_FORMATS = [
  "number",
  "percent",
  "duration",
  "bytes",
  "usd",
] as const;
/** A number's format. */
export type ChartNumberFormat = (typeof CHART_NUMBER_FORMATS)[number];

/** Whether a value is one of the date-axis formats. */
export const isChartDateFormat = (f: unknown): f is ChartDateFormat =>
  (CHART_DATE_FORMATS as readonly unknown[]).includes(f);
/** Whether a value is one of the number formats. */
export const isChartNumberFormat = (f: unknown): f is ChartNumberFormat =>
  (CHART_NUMBER_FORMATS as readonly unknown[]).includes(f);
/** Units whose cells are whole numbers: money in micro-USD and bytes. */
const INTEGER_UNITS = new Set<unknown>(["usd", "bytes"]);

/**
 * A series' meaning, when it has one. Without a tone a series takes the next calm categorical hue.
 * `success` finished or healthy, `warning` needs attention, `danger` failed, `info` informational,
 * `neutral` nothing happened, `unknown` a value with no basis (never drawn as zero). A measure
 * keeps its own hue in every chart and tile: `tokens` (`series-1`) and `cost` (`series-2`), so a
 * one-series cost chart is drawn in cost's hue, not the first category's.
 */
export const CHART_SERIES_TONES = [
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
  "unknown",
  "tokens",
  "cost",
] as const;
export type ChartSeriesTone = (typeof CHART_SERIES_TONES)[number];

/**
 * A ranked row's marker, read from the spec's `marker` column: `lock` is a row the reader can't
 * open (a private space, personal items) — a lock before its name and a muted bar.
 */
export const CHART_ROW_MARKERS = ["lock"] as const;
export type ChartRowMarker = (typeof CHART_ROW_MARKERS)[number];

/**
 * How a number was arrived at (plan P-4). `measured` counted from our records, `estimated` worked
 * out (tokens × price, a sampled share), `billed` the provider reported it, `included` covered by
 * the plan, `missing` no price yet (a set rate is reserved), `unknown` no price and nothing
 * reserved (never $0), `agent` values written by an agent, unverified.
 */
export const CHART_BASES = [
  "measured",
  "estimated",
  "billed",
  "included",
  "missing",
  "unknown",
  "agent",
] as const;
export type ChartBasis = (typeof CHART_BASES)[number];

/** A declared column's cell type. */
export const CHART_COLUMN_TYPES = [
  "number",
  "string",
  "date",
  "boolean",
] as const;
export type ChartColumnType = (typeof CHART_COLUMN_TYPES)[number];

/** Names a JavaScript object treats specially: never a field, so a row can't lose its data. */
export const CHART_RESERVED_FIELDS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);
/** A field name: letters, digits and _, not starting with a digit. */
export const CHART_FIELD_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
/** One line of text: no line breaks. */
export const CHART_ONE_LINE = /^[^\r\n]*$/;

// ---------- issues ----------

/** One problem, with a path a model or a developer can act on (`spec.series[1].field`). */
export interface ChartIssue {
  path: string;
  message: string;
}

/** A checked value, or the issues that stop it. */
export type ChartResult<T> =
  { ok: true; value: T } | { ok: false; issues: ChartIssue[] };

/** A path as keys and indices, written the way issues read: `rows[2].cost`, `(root)` for none. */
export function chartIssuePath(path: readonly PropertyKey[]): string {
  const out = path.reduce<string>(
    (out, key) =>
      typeof key === "number"
        ? `${out}[${key}]`
        : out
          ? `${out}.${String(key)}`
          : String(key),
    "",
  );
  return out || "(root)";
}

// ---------- the bounded JSON walk ----------

/** The UTF-8 size of a string as JSON writes it, quotes and escapes included. */
function jsonStringBytes(s: string): number {
  let n = 2;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x22 || c === 0x5c) n += 2;
    else if (c < 0x20)
      n += c === 8 || c === 9 || c === 10 || c === 12 || c === 13 ? 2 : 6;
    else if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) {
      const next = s.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        n += 4;
        i++;
      } else n += 6; // a lone surrogate is written as \udxxx
    } else if (c >= 0xdc00 && c <= 0xdfff) n += 6;
    else n += 3;
  }
  return n;
}

/**
 * A bounded walk over untrusted input that returns a fresh plain-JSON copy, read once: plain
 * values only (no cycles, BigInt, functions, class instances, array subclasses, accessors or
 * `toJSON` hooks, enumerable or not), at most `CHART_LIMITS.depth` deep, no reserved keys. It
 * counts the exact UTF-8 size `JSON.stringify` would produce and stops as soon as that passes
 * `limit`. Everything after it reads the copy, so a getter or proxy can't change what was checked.
 */
export function scanChartJson(
  input: unknown,
  limit: number,
): { issue: ChartIssue | null; bytes: number; copy?: unknown } {
  let bytes = 0;
  const ancestors = new Set<object>();
  const fail = (path: string, message: string): ChartIssue => ({
    path,
    message,
  });
  const tooBig = () =>
    fail("(root)", `The chart is larger than ${limit} bytes`);
  class Stop {
    issue: ChartIssue;
    constructor(issue: ChartIssue) {
      this.issue = issue;
    }
  }
  const stop = (issue: ChartIssue): never => {
    throw new Stop(issue);
  };
  const count = (n: number) => {
    bytes += n;
    if (bytes > limit) stop(tooBig());
  };

  // A data property's value, or a stop for an accessor; `toJSON` of any kind is refused.
  const ownData = (obj: object, path: string) => {
    const out: [string, unknown][] = [];
    for (const key of Reflect.ownKeys(obj)) {
      const d = Reflect.getOwnPropertyDescriptor(obj, key);
      if (!d) continue;
      if (key === "toJSON") stop(fail(path, "Only plain JSON values"));
      if (typeof key === "symbol" || !d.enumerable) continue;
      if (!("value" in d)) stop(fail(path, "Only plain JSON values"));
      out.push([key, d.value]);
    }
    return out;
  };

  const walk = (value: unknown, depth: number, path: string): unknown => {
    if (depth > CHART_LIMITS.depth)
      stop(fail(path, "Nested too deeply for a chart"));
    switch (typeof value) {
      case "string":
        if (value.length > limit) stop(tooBig());
        count(jsonStringBytes(value));
        return value;
      case "number":
        count(Number.isFinite(value) ? String(value).length : 4);
        return value;
      case "boolean":
        count(value ? 4 : 5);
        return value;
      case "undefined":
        count(4); // only reached inside arrays, where JSON writes null
        return null;
      case "object": {
        if (value === null) {
          count(4);
          return null;
        }
        if (ancestors.has(value)) stop(fail(path, "A value refers to itself"));
        ancestors.add(value);
        const proto = Object.getPrototypeOf(value);
        let copy: unknown;
        if (Array.isArray(value)) {
          if (proto !== Array.prototype)
            stop(fail(path, "Only plain JSON values"));
          // The length first, so an oversized array is refused before anything is read from it.
          const length = Reflect.getOwnPropertyDescriptor(value, "length")
            ?.value as unknown;
          if (typeof length !== "number" || !Number.isSafeInteger(length))
            stop(fail(path, "Only plain JSON values"));
          const n = length as number;
          if (Number.isFinite(limit) && n > CHART_LIMITS.rows + 1)
            stop(fail(path, "Too many items"));
          // Exactly the dense indices 0…length−1 plus `length`, nothing else, copied in order.
          if (Reflect.ownKeys(value).length !== n + 1)
            stop(fail(path, "Only plain JSON values"));
          const byKey = new Map(
            ownData(value, path).filter(([k]) => k !== "length"),
          );
          if (byKey.size !== n) stop(fail(path, "Only plain JSON values"));
          for (let i = 0; i < n; i++)
            if (!byKey.has(String(i)))
              stop(fail(path, "Only plain JSON values"));
          count(2 + Math.max(0, n - 1));
          const items: unknown[] = [];
          for (let i = 0; i < n; i++)
            items.push(walk(byKey.get(String(i)), depth + 1, `${path}[${i}]`));
          copy = items;
        } else if (proto === Object.prototype || proto === null) {
          if (Number.isFinite(limit) && Reflect.ownKeys(value).length > 64)
            stop(fail(path, "Too many keys"));
          const entries = ownData(value, path).filter(
            ([, v]) => v !== undefined,
          );
          if (Number.isFinite(limit) && entries.length > 64)
            stop(fail(path, "Too many keys"));
          count(2 + Math.max(0, entries.length - 1));
          const out: Record<string, unknown> = {};
          for (const [key, v] of entries) {
            const at = path === "(root)" ? key : `${path}.${key}`;
            if (CHART_RESERVED_FIELDS.has(key))
              stop(fail(at, `"${key}" is a reserved name`));
            count(jsonStringBytes(key) + 1);
            out[key] = walk(v, depth + 1, at);
          }
          copy = out;
        } else stop(fail(path, "Only plain JSON values"));
        ancestors.delete(value);
        return copy;
      }
      default:
        return stop(fail(path, "Only plain JSON values"));
    }
  };
  try {
    const copy = walk(input, 0, "(root)");
    return { issue: null, bytes, copy };
  } catch (e) {
    if (e instanceof Stop) return { issue: e.issue, bytes };
    // A proxy or exotic object that throws while being read.
    return {
      issue: fail("(root)", "The chart's data couldn't be read"),
      bytes,
    };
  }
}

/**
 * The payload's size as UTF-8 JSON, in bytes, counted without serialising; `null` when the input
 * isn't plain JSON within the depth limit.
 */
export function chartPayloadBytes(payload: unknown): number | null {
  const { issue, bytes } = scanChartJson(payload, Number.POSITIVE_INFINITY);
  return issue ? null : bytes;
}

// ---------- dates ----------

/** An ISO date-time a renderer can read: a real day, a real time, an offset within ±14:00. */
const DATE_TIME_CELL =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d{1,9})?)?(Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/;
const DAY_CELL = /^(\d{4})-(\d{2})-(\d{2})$/;
/** `meta.observedAt`: RFC 3339 with seconds and a `Z` or an offset, as `ChartMetaSchema` reads it. */
const OBSERVED_AT =
  /^(\d{4})-(\d{2})-(\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

/** Whether `y-m-d` names a day that exists (years 0000–9999; `Date.UTC` would shift 0–99). */
function realDay(y: string, m: string, d: string): boolean {
  const date = new Date(0);
  date.setUTCFullYear(Number(y), Number(m) - 1, Number(d));
  return (
    date.getUTCFullYear() === Number(y) &&
    date.getUTCMonth() === Number(m) - 1 &&
    date.getUTCDate() === Number(d)
  );
}

/** A calendar day that exists, as YYYY-MM-DD: 2026-02-29 is refused, 2028-02-29 accepted. */
function isChartDay(value: string): boolean {
  const day = DAY_CELL.exec(value);
  return !!day && realDay(day[1]!, day[2]!, day[3]!);
}

/** A date cell: a calendar day or a date-time, both real. */
export function isChartDate(value: string): boolean {
  if (DAY_CELL.test(value)) return isChartDay(value);
  const dt = DATE_TIME_CELL.exec(value);
  return !!dt && realDay(dt[1]!, dt[2]!, dt[3]!);
}

// ---------- the structure: ChartPayloadSchema without Zod ----------

/*
 * Each rule below mirrors one schema in `chart-spec` and reports where Zod would: a value of the
 * wrong type is one issue and stops that value's other checks, except length limits, which (as in
 * Zod) still run on anything with a length; every other failing check adds its own issue; an
 * object reports its fields in the schema's order, then any unknown keys once, at the object.
 */

type Path = readonly PropertyKey[];
interface Found {
  path: Path;
  message: string;
}
/** Checks one value at `path`, records what's wrong in `found` and returns the parsed copy. */
type Rule = (value: unknown, path: Path, found: Found[]) => unknown;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Unicode code points, as Zod counts a string's length. */
function codePoints(s: string): number {
  let n = s.length;
  for (let i = 0; i < s.length - 1; i++) {
    if (
      (s.charCodeAt(i) & 0xfc00) === 0xd800 &&
      (s.charCodeAt(i + 1) & 0xfc00) === 0xdc00
    ) {
      n--;
      i++;
    }
  }
  return n;
}

/** Length limits run on anything non-null with a `length`, typed or not, compared as JS does. */
function checkLength(
  value: unknown,
  path: Path,
  found: Found[],
  limits: { min?: number; max?: number },
  unit: "characters" | "items",
) {
  if (value === null || value === undefined) return;
  const length: unknown =
    typeof value === "string"
      ? codePoints(value)
      : (value as { length?: unknown }).length;
  if (length === undefined) return;
  const n = length as number; // a JS comparison, whatever `length` holds
  if (limits.min !== undefined && !(n >= limits.min))
    found.push({
      path,
      message:
        limits.min === 1 && unit === "characters"
          ? "Can't be empty"
          : `Needs at least ${limits.min} ${unit}`,
    });
  if (limits.max !== undefined && !(n <= limits.max))
    found.push({ path, message: `At most ${limits.max} ${unit}` });
}

/** A text rule: trimmed first when asked, then its limits, one line, a field name. */
function text(rule: {
  min?: number;
  max?: number;
  trim?: boolean;
  oneLine?: boolean;
  fieldName?: boolean;
}): Rule {
  return (value, path, found) => {
    const typed = typeof value === "string";
    if (!typed) found.push({ path, message: "Needs text" });
    const out = typed && rule.trim ? value.trim() : value;
    checkLength(out, path, found, rule, "characters");
    if (typeof out === "string") {
      if (rule.oneLine && !CHART_ONE_LINE.test(out))
        found.push({ path, message: "One line, no line breaks" });
      if (rule.fieldName && !CHART_FIELD_PATTERN.test(out))
        found.push({
          path,
          message:
            "A field name: letters, digits and _, not starting with a digit",
        });
      if (rule.fieldName && CHART_RESERVED_FIELDS.has(out))
        found.push({ path, message: "A reserved name" });
    }
    return out;
  };
}

const field = text({
  min: 1,
  max: CHART_LIMITS.fieldChars,
  fieldName: true,
});
const label = text({
  trim: true,
  min: 1,
  max: CHART_LIMITS.labelChars,
  oneLine: true,
});

/** One of a fixed set of values. */
function oneOf(values: readonly unknown[], what: string): Rule {
  return (value, path, found) => {
    if (!values.includes(value))
      found.push({ path, message: `${what} is one of ${values.join(", ")}` });
    return value;
  };
}

const boolean: Rule = (value, path, found) => {
  if (typeof value !== "boolean")
    found.push({ path, message: "Needs true or false" });
  return value;
};

/** A string matching a format; anything else is one issue. */
function formatted(test: (s: string) => boolean, message: string): Rule {
  return (value, path, found) => {
    if (typeof value !== "string" || !test(value))
      found.push({ path, message });
    return value;
  };
}
const isoDay = formatted(isChartDay, "A calendar day that exists: YYYY-MM-DD");

/** A list of items, each checked in place, then its length. */
function list(item: Rule, limits: { min?: number; max?: number }): Rule {
  return (value, path, found) => {
    const out = Array.isArray(value)
      ? value.map((v, i) => item(v, [...path, i], found))
      : undefined;
    if (!out) found.push({ path, message: "Needs a list" });
    checkLength(value, path, found, limits, "items");
    return out;
  };
}

interface Key {
  rule: Rule;
  optional?: boolean;
}
type Shape = Readonly<Record<string, Key>>;
const required = (rule: Rule): Key => ({ rule });
const optional = (rule: Rule): Key => ({ rule, optional: true });

/** A strict object: its keys in order (absent optional ones left out), unknown keys refused. */
function checkObject(
  value: unknown,
  path: Path,
  found: Found[],
  shape: Shape,
): Record<string, unknown> | undefined {
  if (!isObject(value)) {
    found.push({ path, message: "Needs an object" });
    return undefined;
  }
  const out: Record<string, unknown> = {};
  for (const [key, { rule, optional }] of Object.entries(shape)) {
    const v = Object.hasOwn(value, key) ? value[key] : undefined;
    if (v === undefined) {
      if (!optional)
        found.push({ path: [...path, key], message: `"${key}" is required` });
      continue;
    }
    out[key] = rule(v, [...path, key], found);
  }
  const unknown = Object.keys(value).filter((k) => !Object.hasOwn(shape, k));
  if (unknown.length)
    found.push({
      path,
      message: `Not part of a chart: ${unknown.map((k) => `"${k}"`).join(", ")}`,
    });
  return out;
}
const object =
  (shape: Shape): Rule =>
  (value, path, found) =>
    checkObject(value, path, found, shape);

/** One of the named formats, or a currency: `{ kind: "currency", currency: "INR" }`. */
const currencyFormat = object({
  kind: required(oneOf(["currency"], "kind")),
  currency: required(
    text({ trim: true, min: 1, max: CHART_CURRENCY_CHARS, oneLine: true }),
  ),
});
const format = (names: readonly string[], what: string): Rule => {
  const named = oneOf(names, what);
  return (value, path, found) => {
    if (!isObject(value)) return named(value, path, found);
    const issues: Found[] = [];
    const currency = currencyFormat(value, path, issues);
    if (issues.length) found.push({ path, message: CHART_CURRENCY_ERROR });
    return currency;
  };
};

// The spec: one shape per kind, keys in the schema's order.
const seriesItem = object({
  field: required(field),
  label: optional(label),
  tone: optional(oneOf(CHART_SERIES_TONES, "A tone")),
});
const compare = object({ field: required(field), label: optional(label) });
const base: Shape = {
  version: required(oneOf([CHART_SPEC_VERSION], "The spec version")),
  title: required(
    text({
      trim: true,
      min: 1,
      max: CHART_LIMITS.titleChars,
      oneLine: true,
    }),
  ),
  summary: required(
    text({
      trim: true,
      min: 1,
      max: CHART_LIMITS.summaryChars,
      oneLine: true,
    }),
  ),
  format: optional(format(CHART_NUMBER_FORMATS, "A format")),
};
const measures: Shape = {
  y: optional(field),
  series: optional(list(seriesItem, { min: 1, max: CHART_LIMITS.series })),
};
const xAxis: Shape = {
  x: required(field),
  xFormat: optional(oneOf(CHART_DATE_FORMATS, "An axis format")),
};
const kindOf = (kind: ChartKind): Shape => ({
  kind: required(oneOf([kind], "kind")),
});
const SPEC_SHAPES = new Map<unknown, Shape>([
  [
    "bar",
    {
      ...kindOf("bar"),
      ...base,
      ...xAxis,
      ...measures,
      compare: optional(compare),
    },
  ],
  [
    "stacked-bar",
    {
      ...kindOf("stacked-bar"),
      ...base,
      ...xAxis,
      series: required(list(seriesItem, { min: 2, max: CHART_LIMITS.series })),
    },
  ],
  [
    "line",
    {
      ...kindOf("line"),
      ...base,
      ...xAxis,
      ...measures,
      compare: optional(compare),
    },
  ],
  [
    "area",
    {
      ...kindOf("area"),
      ...base,
      ...xAxis,
      ...measures,
      compare: optional(compare),
      stacked: optional(boolean),
    },
  ],
  [
    "donut",
    { ...kindOf("donut"), ...base, x: required(field), y: required(field) },
  ],
  [
    "ranked",
    {
      ...kindOf("ranked"),
      ...base,
      x: required(field),
      ...measures,
      compare: optional(compare),
      marker: optional(field),
    },
  ],
  [
    "heatmap",
    {
      ...kindOf("heatmap"),
      ...base,
      ...xAxis,
      row: required(field),
      y: required(field),
    },
  ],
  [
    "stats",
    {
      ...kindOf("stats"),
      ...base,
      x: required(field),
      y: required(field),
      compare: optional(compare),
      unit: optional(field),
      basis: optional(field),
      better: optional(field),
    },
  ],
  [
    "table",
    {
      ...kindOf("table"),
      version: base.version!,
      title: base.title!,
      summary: base.summary!,
      columns: optional(list(field, { min: 1, max: CHART_LIMITS.columns })),
    },
  ],
]);

/** The spec: its `kind` picks the shape; an unknown kind is one issue, at `kind`. */
const spec: Rule = (value, path, found) => {
  if (!isObject(value)) {
    found.push({ path, message: "Needs an object" });
    return undefined;
  }
  const shape = SPEC_SHAPES.get(value.kind);
  if (!shape) {
    found.push({
      path: [...path, "kind"],
      message: `kind is one of ${CHART_KINDS.join(", ")}`,
    });
    return undefined;
  }
  return checkObject(value, path, found, shape);
};

const column = object({
  field: required(field),
  label: required(label),
  type: required(oneOf(CHART_COLUMN_TYPES, "A column type")),
  format: optional(format(CHART_VALUE_FORMATS, "A column format")),
});

/** One cell: text up to 200 characters, a finite number within ±(2^53 − 1), a boolean or null. */
const cell: Rule = (value, path, found) => {
  const fits =
    value === null ||
    typeof value === "boolean" ||
    (typeof value === "string" &&
      codePoints(value) <= CHART_LIMITS.cellChars) ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      Math.abs(value) <= CHART_LIMITS.maxNumber);
  if (!fits)
    found.push({
      path,
      message: `A cell is text up to ${CHART_LIMITS.cellChars} characters, a finite number, true or false, or null`,
    });
  return value;
};

/** One row: field name → cell; a key that isn't a field name is one issue, at that key. */
const row: Rule = (value, path, found) => {
  if (!isObject(value)) {
    found.push({ path, message: "Needs an object of column → value" });
    return undefined;
  }
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    const at = [...path, key];
    if (!isFieldName(key)) {
      found.push({ path: at, message: `"${key}" isn't a field name` });
      continue;
    }
    out[key] = cell(value[key], at, found);
  }
  return out;
};
/** Whether a row key passes the field rule. */
function isFieldName(key: string): boolean {
  const found: Found[] = [];
  field(key, [], found);
  return found.length === 0;
}

const meta = object({
  basis: required(oneOf(CHART_BASES, "A basis")),
  source: optional(
    text({
      trim: true,
      min: 1,
      max: CHART_LIMITS.sourceChars,
      oneLine: true,
    }),
  ),
  range: optional(
    object({
      from: required(isoDay),
      to: required(isoDay),
      timeZone: optional(text({ min: 1, max: 64 })),
    }),
  ),
  countsFrom: optional(isoDay),
  observedAt: optional(
    formatted((s) => {
      const m = OBSERVED_AT.exec(s);
      return !!m && realDay(m[1]!, m[2]!, m[3]!);
    }, "An ISO date-time with seconds and an offset: 2026-12-02T09:30:00+05:30"),
  ),
});

const payloadShape = object({
  spec: required(spec),
  columns: required(list(column, { min: 1, max: CHART_LIMITS.columns })),
  rows: required(list(row, { max: CHART_LIMITS.rows })),
  meta: required(meta),
});

// ---------- the rules beyond the shape ----------

/** The fields a spec draws as values, with their paths, for the cross-checks. */
function measuresOf(spec: ChartSpec): { field: string; path: string }[] {
  if (spec.kind === "table") return [];
  if ("series" in spec && spec.series)
    return spec.series.map((s, i) => ({
      field: s.field,
      path: `spec.series[${i}].field`,
    }));
  if ("y" in spec && spec.y) return [{ field: spec.y, path: "spec.y" }];
  return [];
}

/**
 * The spec's own rules beyond its shape: y or series, compare with one value, no repeats. Run on
 * a spec whose shape already passed.
 */
export function checkChartSpecRules(spec: ChartSpec): ChartIssue[] {
  const issues: ChartIssue[] = [];
  if (
    spec.kind === "bar" ||
    spec.kind === "line" ||
    spec.kind === "area" ||
    spec.kind === "ranked"
  ) {
    if (spec.y && spec.series)
      issues.push({ path: "spec", message: "Give y or series, not both" });
    if (!spec.y && !spec.series)
      issues.push({
        path: "spec",
        message: "Give y (one value) or series (several)",
      });
  }
  if ("compare" in spec && spec.compare && measuresOf(spec).length > 1)
    issues.push({
      path: "spec.compare",
      message: "A comparison needs exactly one value (y, or one series)",
    });
  const seen = new Set<string>();
  for (const m of measuresOf(spec)) {
    if (seen.has(m.field))
      issues.push({ path: m.path, message: `"${m.field}" is drawn twice` });
    seen.add(m.field);
  }
  if (spec.kind === "table" && spec.columns) {
    const cols = new Set<string>();
    spec.columns.forEach((c, i) => {
      if (cols.has(c))
        issues.push({
          path: `spec.columns[${i}]`,
          message: `"${c}" is listed twice`,
        });
      cols.add(c);
    });
  }
  return issues;
}

/**
 * The format each drawn field reads in: the column's own unit; else the spec's `format` (rows an
 * agent wrote carry plain numbers); else the one unit the other drawn columns declare (an
 * unformatted comparison reads in its value's unit); else `number`. Every check and renderer uses
 * this one resolution.
 */
export function effectiveFormats(
  spec: ChartSpec,
  columns: readonly ChartColumn[],
): Map<string, ChartFormat> {
  const byField = new Map(columns.map((c) => [c.field, c]));
  const out = new Map<string, ChartFormat>();
  const fields = measuresOf(spec).map((m) => m.field);
  if ("compare" in spec && spec.compare) fields.push(spec.compare.field);
  const numeric = fields
    .map((f) => byField.get(f))
    .filter((c): c is ChartColumn => c?.type === "number");
  // By name: two columns in the same currency declare one unit.
  const declared = new Map(
    numeric.flatMap((c) =>
      c.format ? [[chartFormatName(c.format), c.format] as const] : [],
    ),
  );
  const specFormat = "format" in spec ? spec.format : undefined;
  const inherit: ChartFormat =
    specFormat ?? (declared.size === 1 ? [...declared.values()][0]! : "number");
  for (const col of numeric) out.set(col.field, col.format ?? inherit);
  return out;
}

/** The spec's fields against the declared columns: they exist and their types fit the kind. */
function checkFields(
  spec: ChartSpec,
  columns: ReadonlyMap<string, ChartColumn>,
): ChartIssue[] {
  const issues: ChartIssue[] = [];
  const need = (
    name: string | undefined,
    path: string,
    types: readonly ChartColumnType[],
    role: string,
  ) => {
    if (!name) return undefined;
    const col = columns.get(name);
    if (!col) {
      issues.push({
        path,
        message: `"${name}" is not one of the data's columns (${[...columns.keys()].join(", ")})`,
      });
      return undefined;
    }
    if (!types.includes(col.type))
      issues.push({
        path,
        message: `"${name}" is a ${col.type} column; ${role} needs ${types.join(" or ")}`,
      });
    return col;
  };

  if (spec.kind === "table") {
    spec.columns?.forEach((c, i) =>
      need(c, `spec.columns[${i}]`, CHART_COLUMN_TYPES, "a table column"),
    );
    return issues;
  }

  // The axis or label field.
  const xTypes: readonly ChartColumnType[] =
    spec.kind === "donut" || spec.kind === "ranked" || spec.kind === "stats"
      ? ["string"]
      : ["string", "date"];
  const x = need(spec.x, "spec.x", xTypes, "the axis");
  if ("xFormat" in spec && spec.xFormat && x && x.type !== "date")
    issues.push({
      path: "spec.xFormat",
      message: `${spec.xFormat} needs a date column on the axis`,
    });
  if (spec.kind === "heatmap")
    need(spec.row, "spec.row", ["string", "date"], "the rows");
  if (spec.kind === "ranked")
    need(spec.marker, "spec.marker", ["string"], "a marker column");
  if (spec.kind === "stats") {
    need(spec.unit, "spec.unit", ["string"], "a unit column");
    need(spec.basis, "spec.basis", ["string"], "a basis column");
    need(spec.better, "spec.better", ["string"], "a direction column");
  }

  // The values share one unit: a chart never mixes cost and counts on one axis. Stat cards with a
  // `unit` column each carry their own.
  for (const m of measuresOf(spec))
    need(m.field, m.path, ["number"], "a value");
  if ("compare" in spec && spec.compare)
    need(spec.compare.field, "spec.compare.field", ["number"], "a comparison");
  const formats = effectiveFormats(spec, [...columns.values()]);
  const units = new Set([...formats.values()].map(chartFormatName));
  const perCardUnits = spec.kind === "stats" && !!spec.unit;
  if (units.size > 1 && !perCardUnits)
    issues.push({
      path: "spec",
      message: `The values mix units (${[...units].join(", ")}); show one unit per chart`,
    });
  const clash = [...formats.keys()]
    .map((f) => columns.get(f)?.format)
    .find(
      (own) =>
        "format" in spec &&
        spec.format &&
        own &&
        chartFormatName(own) !== chartFormatName(spec.format),
    );
  if (clash)
    issues.push({
      path: "spec.format",
      message: `The values are ${chartFormatName(clash)}; format must be ${chartFormatName(clash)} or left out`,
    });
  return issues;
}

/** The declared columns: unique, and each unit fits its type. */
function checkColumns(columns: readonly ChartColumn[]): ChartIssue[] {
  const issues: ChartIssue[] = [];
  const seen = new Set<string>();
  columns.forEach((c, i) => {
    if (seen.has(c.field))
      issues.push({
        path: `columns[${i}].field`,
        message: `"${c.field}" is declared twice`,
      });
    seen.add(c.field);
    if (c.format) {
      const fits =
        c.type === "number"
          ? isChartNumberFormat(c.format) || isChartCurrencyFormat(c.format)
          : c.type === "date"
            ? isChartDateFormat(c.format)
            : false;
      if (!fits)
        issues.push({
          path: `columns[${i}].format`,
          message: `${chartFormatName(c.format)} doesn't fit a ${c.type} column`,
        });
    }
  });
  return issues;
}

/** The rows against the declared columns and the spec: typed, real dates, whole money. */
function checkRows(payload: ChartPayload): ChartIssue[] {
  const issues: ChartIssue[] = [];
  const push = (issue: ChartIssue) => {
    // Twenty is plenty to fix a payload; a broken 500-row table shouldn't return 6 000 lines.
    if (issues.length < 20) issues.push(issue);
  };
  const columns = new Map(payload.columns.map((c) => [c.field, c]));
  const formats = effectiveFormats(payload.spec, payload.columns);
  for (const c of payload.columns)
    if (!formats.has(c.field) && c.format) formats.set(c.field, c.format);
  const spec = payload.spec;
  const unitField = spec.kind === "stats" ? spec.unit : undefined;
  const basisField = spec.kind === "stats" ? spec.basis : undefined;
  const betterField = spec.kind === "stats" ? spec.better : undefined;
  const markerField = spec.kind === "ranked" ? spec.marker : undefined;

  payload.rows.forEach((row, r) => {
    for (const key of Object.keys(row)) {
      const value = row[key];
      const path = `rows[${r}].${key}`;
      const col = columns.get(key);
      if (!col) {
        push({ path, message: `"${key}" is not a declared column` });
        continue;
      }
      if (value === null || value === undefined) continue;
      switch (col.type) {
        case "number":
          if (typeof value !== "number" || !Number.isFinite(value))
            push({ path, message: "Needs a finite number" });
          break;
        case "date":
          if (typeof value !== "string" || !isChartDate(value))
            push({
              path,
              message: "Needs a real ISO date (YYYY-MM-DD) or date-time",
            });
          break;
        case "boolean":
          if (typeof value !== "boolean")
            push({ path, message: "Needs true or false" });
          break;
        case "string":
          if (typeof value !== "string") push({ path, message: "Needs text" });
          break;
      }
    }
    // A stat card's own unit and basis, read from its row.
    const rowUnit = unitField ? row[unitField] : undefined;
    if (unitField && rowUnit != null && !isChartNumberFormat(rowUnit))
      push({
        path: `rows[${r}].${unitField}`,
        message: `A unit is one of ${CHART_NUMBER_FORMATS.join(", ")}`,
      });
    const rowBasis = basisField ? row[basisField] : undefined;
    if (
      basisField &&
      rowBasis != null &&
      !(CHART_BASES as readonly unknown[]).includes(rowBasis)
    )
      push({
        path: `rows[${r}].${basisField}`,
        message: `A basis is one of ${CHART_BASES.join(", ")}`,
      });
    const rowBetter = betterField ? row[betterField] : undefined;
    if (
      betterField &&
      rowBetter != null &&
      rowBetter !== "up" &&
      rowBetter !== "down"
    )
      push({
        path: `rows[${r}].${betterField}`,
        message: 'A direction is "up" or "down"',
      });
    const rowMarker = markerField ? row[markerField] : undefined;
    if (
      markerField &&
      rowMarker != null &&
      !(CHART_ROW_MARKERS as readonly unknown[]).includes(rowMarker)
    )
      push({
        path: `rows[${r}].${markerField}`,
        message: `A marker is one of ${CHART_ROW_MARKERS.join(", ")}`,
      });
    // Whole numbers where the unit is money or bytes, by the format each field is read in.
    for (const [f, format] of formats) {
      const value = row[f];
      const perCard =
        spec.kind === "stats" &&
        isChartNumberFormat(rowUnit) &&
        (f === spec.y || f === spec.compare?.field);
      const unit = perCard ? rowUnit : format;
      if (
        typeof value === "number" &&
        INTEGER_UNITS.has(unit) &&
        !Number.isSafeInteger(value)
      )
        push({
          path: `rows[${r}].${f}`,
          message: `${String(unit)} values are whole numbers (usd in micro-USD)`,
        });
    }
  });
  return issues;
}

/**
 * Every rule a payload's shape can't carry: the spec's own rules, unique columns whose units fit
 * their types, the spec's fields against the columns, every cell against its column and unit, a
 * stats set's card count and the range's order. Run on a payload whose shape already passed;
 * `validateChartPayload` and `checkChartPayload` share it.
 */
export function checkChartPayloadRules(payload: ChartPayload): ChartIssue[] {
  const issues = [
    ...checkChartSpecRules(payload.spec),
    ...checkColumns(payload.columns),
    ...checkFields(
      payload.spec,
      new Map(payload.columns.map((c) => [c.field, c])),
    ),
    ...checkRows(payload),
  ];
  if (payload.spec.kind === "stats") {
    if (payload.rows.length < 1 || payload.rows.length > CHART_LIMITS.statCards)
      issues.push({
        path: "rows",
        message: `A stats set shows 1 to ${CHART_LIMITS.statCards} cards`,
      });
  }
  if (payload.meta.range && payload.meta.range.from > payload.meta.range.to)
    issues.push({
      path: "meta.range",
      message: "The range ends before it starts",
    });
  return issues;
}

/**
 * Checks a whole payload without Zod, as every renderer does before drawing: the bounded
 * preflight, the shape (`ChartPayloadSchema`, rule for rule), every limit, the spec's fields
 * against the declared columns and every cell against its column and unit. The verdict and the
 * issue paths are `validateChartPayload`'s; on success it returns the same parsed copy, with the
 * title, summary, labels and source trimmed.
 *
 * @example
 * const checked = checkChartPayload(input);
 * if (!checked.ok) return <ChartFallback issues={checked.issues} />;
 * draw(checked.value);
 */
export function checkChartPayload(input: unknown): ChartResult<ChartPayload> {
  const scan = scanChartJson(input, CHART_LIMITS.payloadBytes);
  if (scan.issue) return { ok: false, issues: [scan.issue] };
  const found: Found[] = [];
  const parsed = payloadShape(scan.copy, [], found);
  if (found.length)
    return {
      ok: false,
      issues: found.slice(0, 20).map((f) => ({
        path: chartIssuePath(f.path),
        message: f.message,
      })),
    };
  // The shape passed rule for rule, so the copy is a ChartPayload.
  const payload = parsed as ChartPayload;
  const issues = checkChartPayloadRules(payload);
  return issues.length ? { ok: false, issues } : { ok: true, value: payload };
}
