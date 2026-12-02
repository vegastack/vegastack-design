// @vegastack chart-spec@0.149.0 sha256-xRo6P1adTp673OYkJsD6Sv4bsPUkWmI0r5P4/AydxCU=

import { z } from "zod";

/**
 * ChartSpec v1 — the one contract for charts, stat cards and tables on web, in the phone app, on
 * the server, in exports and in agents' `create_chart` tool.
 *
 * Two layers, so numbers always come from data and never from a model:
 * - `ChartSpec` is the PRESENTATION: kind, title, a one-line summary and which fields to draw. It
 *   carries no rows, colours, functions, HTML or styles. An agent writes it; a page can write it.
 * - `ChartPayload` is what a renderer draws: the spec plus the declared `columns`, the bound
 *   `rows` and the server-derived `meta` (basis, source, range, since, observed at). The server
 *   builds it from a tool's stored result, checks it with `validateChartPayload` and stores it
 *   once; every renderer checks it again before drawing, and falls back to the table, then the
 *   summary, when it can't.
 *
 * Series take colour from the tone registry (`chart-tones`) by order, or by meaning when a series
 * names a `tone` (`success`, `danger` …), never a colour. Units travel as integers where they can:
 * `usd` cells are micro-USD (1 USD = 1 000 000), `bytes` whole bytes, `duration` seconds and
 * `percent` a fraction (0.25 is 25 %) the server computed once from whole numbers. Every number is
 * finite and within ±(2^53 − 1), so it survives JSON in every language.
 *
 * Adding a kind: add it to `CHART_KINDS` and the union below, its field rules to `checkFields`,
 * its scene to `chart-scene`, its Flutter renderer, and fixtures to `CHART_FIXTURES`; then run
 * `pnpm gen`, which republishes the JSON Schemas and fixtures. A renderer that doesn't know a kind
 * shows the table, then the summary.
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

const DATE_FORMATS = ["date:day", "date:week", "date:month"] as const;
type ChartDateFormat = (typeof DATE_FORMATS)[number];
const NUMBER_FORMATS = [
  "number",
  "percent",
  "duration",
  "bytes",
  "usd",
] as const;
const isDateFormat = (f: unknown): f is ChartDateFormat =>
  (DATE_FORMATS as readonly unknown[]).includes(f);
const isNumberFormat = (f: unknown): f is (typeof NUMBER_FORMATS)[number] =>
  (NUMBER_FORMATS as readonly unknown[]).includes(f);
/** Units whose cells are whole numbers: money in micro-USD and bytes. */
const INTEGER_UNITS = new Set<unknown>(["usd", "bytes"]);

/**
 * A series' meaning, when it has one. Without a tone a series takes the next calm categorical hue.
 * `success` finished or healthy, `warning` needs attention, `danger` failed, `info` informational,
 * `neutral` nothing happened, `unknown` a value with no basis (never drawn as zero).
 */
export const CHART_SERIES_TONES = [
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
  "unknown",
] as const;
export type ChartSeriesTone = (typeof CHART_SERIES_TONES)[number];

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

// ---------- the presentation: ChartSpec ----------

/** Names a JavaScript object treats specially: never a field, so a row can't lose its data. */
const RESERVED_FIELDS = new Set(["__proto__", "constructor", "prototype"]);
const FIELD_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const ONE_LINE = /^[^\r\n]*$/;

const field = z
  .string()
  .min(1)
  .max(CHART_LIMITS.fieldChars)
  .regex(
    FIELD_PATTERN,
    "A field name: letters, digits and _, not starting with a digit",
  )
  .refine((name) => !RESERVED_FIELDS.has(name), "A reserved name")
  .describe("A column name from the chart's data");

const label = z
  .string()
  .trim()
  .min(1)
  .max(CHART_LIMITS.labelChars)
  .regex(ONE_LINE, "One line, no line breaks");

const seriesItem = z
  .object({
    field,
    label: label
      .optional()
      .describe("The legend name; defaults to the column's label"),
    tone: z
      .enum(CHART_SERIES_TONES)
      .optional()
      .describe(
        "A meaning, only when the series has one (failed runs are danger); omit for plain categories",
      ),
  })
  .strict();

const compare = z
  .object({
    field: field.describe(
      "The previous period's values, drawn as a dashed grey line or shown as a change",
    ),
    label: label
      .optional()
      .describe('The legend name, such as "Previous 30 days"'),
  })
  .strict();

const base = {
  version: z.literal(CHART_SPEC_VERSION),
  title: z
    .string()
    .trim()
    .min(1)
    .max(CHART_LIMITS.titleChars)
    .regex(ONE_LINE, "One line, no line breaks")
    .describe('What it shows, in sentence case: "Tasks assigned each day"'),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(CHART_LIMITS.summaryChars)
    .regex(ONE_LINE, "One line, no line breaks")
    .describe(
      "The takeaway in one sentence; also the accessible description and the text-only fallback",
    ),
  format: z
    .enum(NUMBER_FORMATS)
    .optional()
    .describe(
      "How the values read; must match the columns' own unit when they declare one",
    ),
};

const measures = {
  y: field
    .optional()
    .describe("The one value to draw; give y or series, not both"),
  series: z
    .array(seriesItem)
    .min(1)
    .max(CHART_LIMITS.series)
    .optional()
    .describe(
      "Several values to draw, one per column, at most 8; give y or series, not both",
    ),
};

const xAxis = {
  x: field.describe("The category or date column along the axis"),
  xFormat: z
    .enum(DATE_FORMATS)
    .optional()
    .describe("Label a date axis by day, week or month; omit for categories"),
};

/** `bar`: one value or side-by-side values per category or date. */
const barSpec = z
  .object({
    kind: z.literal("bar"),
    ...base,
    ...xAxis,
    ...measures,
    compare: compare.optional(),
  })
  .strict();
/** `line`: change over time. */
const lineSpec = z
  .object({
    kind: z.literal("line"),
    ...base,
    ...xAxis,
    ...measures,
    compare: compare.optional(),
  })
  .strict();
/** `area`: change over time, filled; `stacked` stacks several values into a total. */
const areaSpec = z
  .object({
    kind: z.literal("area"),
    ...base,
    ...xAxis,
    ...measures,
    compare: compare.optional(),
    stacked: z.boolean().optional().describe("Stack the series into a total"),
  })
  .strict();
/** `stacked-bar`: parts of a total per category or date. */
const stackedBarSpec = z
  .object({
    kind: z.literal("stacked-bar"),
    ...base,
    ...xAxis,
    series: z
      .array(seriesItem)
      .min(2)
      .max(CHART_LIMITS.series)
      .describe("The parts, 2 to 8 columns"),
  })
  .strict();
/** `donut`: shares of one whole; past six slices the rest fold into Other. */
const donutSpec = z
  .object({
    kind: z.literal("donut"),
    ...base,
    x: field.describe("The slice name column"),
    y: field.describe("The slice value column"),
  })
  .strict();
/** `ranked`: items ordered by a value, as horizontal bars; `series` splits each bar into parts. */
const rankedSpec = z
  .object({
    kind: z.literal("ranked"),
    ...base,
    x: field.describe("The item name column"),
    ...measures,
    compare: compare.optional(),
  })
  .strict();
/** `heatmap`: a value over two categories (weekday × hour, space × week). */
const heatmapSpec = z
  .object({
    kind: z.literal("heatmap"),
    ...base,
    ...xAxis,
    row: field.describe("The row category column"),
    y: field.describe("The value column"),
  })
  .strict();
/**
 * `stats`: 1–6 stat cards, one per row: a label, a value and, with `compare`, its change. Cards may
 * differ in unit (`unit` names a column holding each card's format) and in basis (`basis`).
 */
const statsSpec = z
  .object({
    kind: z.literal("stats"),
    ...base,
    x: field.describe("The card label column"),
    y: field.describe("The card value column"),
    compare: compare.optional(),
    unit: field
      .optional()
      .describe(
        "A text column holding each card's format (number, percent, duration, bytes, usd)",
      ),
    basis: field
      .optional()
      .describe(
        "A text column holding each card's basis; without it the chart's basis applies",
      ),
    better: field
      .optional()
      .describe(
        'A text column holding which way is good for each card, "up" or "down" (cost and errors are better down); without it, up',
      ),
  })
  .strict();
/** `table`: the rows as a table. */
const tableSpec = z
  .object({
    kind: z.literal("table"),
    version: base.version,
    title: base.title,
    summary: base.summary,
    columns: z
      .array(field)
      .min(1)
      .max(CHART_LIMITS.columns)
      .optional()
      .describe("Which columns, in order; omit for all"),
  })
  .strict();

/** ChartSpec v1: the presentation only. Rows, colours and provenance never appear here. */
export const ChartSpecSchema = z.discriminatedUnion("kind", [
  barSpec,
  stackedBarSpec,
  lineSpec,
  areaSpec,
  donutSpec,
  rankedSpec,
  heatmapSpec,
  statsSpec,
  tableSpec,
]);
export type ChartSpec = z.infer<typeof ChartSpecSchema>;

// ---------- what a renderer draws: ChartPayload ----------

/** A declared column: its type and, for numbers, its unit. Comes from the data, never the model. */
export const ChartColumnSchema = z
  .object({
    field,
    label: label.describe("The column's name for people"),
    type: z.enum(CHART_COLUMN_TYPES),
    format: z
      .enum(CHART_VALUE_FORMATS)
      .optional()
      .describe(
        "The unit: a number format on a number column, a date format on a date column",
      ),
  })
  .strict();
export type ChartColumn = z.infer<typeof ChartColumnSchema>;

/** One cell: text up to 200 characters, a finite number within ±(2^53 − 1), a boolean or null. */
const cell = z.union(
  [
    z.string().max(CHART_LIMITS.cellChars),
    z.number().min(-CHART_LIMITS.maxNumber).max(CHART_LIMITS.maxNumber),
    z.boolean(),
    z.null(),
  ],
  {
    error: `A cell is text up to ${CHART_LIMITS.cellChars} characters, a finite number, true or false, or null`,
  },
);
/** One row: column field → cell. */
export const ChartRowSchema = z.record(field, cell);
export type ChartRow = z.infer<typeof ChartRowSchema>;
export type ChartCell = z.infer<typeof cell>;

/** A calendar day that exists: 2026-02-29 is refused, 2028-02-29 accepted. */
const isoDay = z.iso.date().describe("A calendar day: YYYY-MM-DD");

/** Where the numbers came from. The server derives every field; a model never writes it. */
export const ChartMetaSchema = z
  .object({
    basis: z.enum(CHART_BASES),
    source: z
      .string()
      .trim()
      .min(1)
      .max(CHART_LIMITS.sourceChars)
      .regex(ONE_LINE)
      .optional()
      .describe('The source line: "Tasks · Assigned to you"'),
    range: z
      .object({
        from: isoDay,
        to: isoDay,
        timeZone: z
          .string()
          .min(1)
          .max(64)
          .optional()
          .describe("The IANA zone days are counted in"),
      })
      .strict()
      .optional(),
    countsFrom: isoDay
      .optional()
      .describe('The first day this number was recorded: "Since 2 Dec"'),
    observedAt: z.iso
      .datetime({ offset: true })
      .optional()
      .describe('When a snapshot was taken: "As of 02:10"'),
  })
  .strict();
export type ChartMeta = z.infer<typeof ChartMetaSchema>;

/** ChartPayload v1: the spec, the declared columns, the bound rows and their provenance. */
export const ChartPayloadSchema = z
  .object({
    spec: ChartSpecSchema,
    columns: z.array(ChartColumnSchema).min(1).max(CHART_LIMITS.columns),
    rows: z.array(ChartRowSchema).max(CHART_LIMITS.rows),
    meta: ChartMetaSchema,
  })
  .strict();
export type ChartPayload = z.infer<typeof ChartPayloadSchema>;

// ---------- validation ----------

/** One problem, with a path a model or a developer can act on (`spec.series[1].field`). */
export interface ChartIssue {
  path: string;
  message: string;
}

export type ChartResult<T> =
  { ok: true; value: T } | { ok: false; issues: ChartIssue[] };

const pathOf = (path: readonly PropertyKey[]) =>
  path.reduce<string>(
    (out, key) =>
      typeof key === "number"
        ? `${out}[${key}]`
        : out
          ? `${out}.${String(key)}`
          : String(key),
    "",
  );

const issuesOf = (
  error: z.ZodError,
  prefix: readonly PropertyKey[] = [],
): ChartIssue[] =>
  error.issues.slice(0, 20).map((i) => ({
    path: pathOf([...prefix, ...i.path]) || "(root)",
    message: i.message,
  }));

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
 * counts the exact UTF-8 size `JSON.stringify` would produce and stops as soon as that passes the
 * limit. Everything after it reads the copy, so a getter or proxy can't change what was checked.
 */
function scanJson(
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
            if (RESERVED_FIELDS.has(key))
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
  const { issue, bytes } = scanJson(payload, Number.POSITIVE_INFINITY);
  return issue ? null : bytes;
}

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

/** The spec's own rules beyond its shape: y or series, compare with one value, no repeats. */
function checkSpecRules(spec: ChartSpec): ChartIssue[] {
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
 * Checks a spec on its own: what a model sends before any rows are bound. Returns the parsed spec
 * or field-level issues to send back so the model can fix them.
 */
export function parseChartSpec(input: unknown): ChartResult<ChartSpec> {
  const scan = scanJson(input, CHART_LIMITS.payloadBytes);
  if (scan.issue)
    return {
      ok: false,
      issues: [
        {
          path:
            scan.issue.path === "(root)" ? "spec" : `spec.${scan.issue.path}`,
          message: scan.issue.message,
        },
      ],
    };
  const parsed = ChartSpecSchema.safeParse(scan.copy);
  if (!parsed.success)
    return { ok: false, issues: issuesOf(parsed.error, ["spec"]) };
  const issues = checkSpecRules(parsed.data);
  return issues.length
    ? { ok: false, issues }
    : { ok: true, value: parsed.data };
}

/** An ISO date-time a renderer can read: a real day, a real time, an offset within ±14:00. */
const DATE_TIME_CELL =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d{1,9})?)?(Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/;
const DAY_CELL = /^(\d{4})-(\d{2})-(\d{2})$/;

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

/** A date cell: a calendar day or a date-time, both real. */
export function isChartDate(value: string): boolean {
  const day = DAY_CELL.exec(value);
  if (day) return realDay(day[1]!, day[2]!, day[3]!);
  const dt = DATE_TIME_CELL.exec(value);
  return !!dt && realDay(dt[1]!, dt[2]!, dt[3]!);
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
): Map<string, ChartValueFormat> {
  const byField = new Map(columns.map((c) => [c.field, c]));
  const out = new Map<string, ChartValueFormat>();
  const fields = measuresOf(spec).map((m) => m.field);
  if ("compare" in spec && spec.compare) fields.push(spec.compare.field);
  const numeric = fields
    .map((f) => byField.get(f))
    .filter((c): c is ChartColumn => c?.type === "number");
  const declared = new Set(numeric.map((c) => c.format).filter(Boolean));
  const specFormat = "format" in spec ? spec.format : undefined;
  const inherit: ChartValueFormat =
    specFormat ??
    (declared.size === 1 ? ([...declared][0] as ChartValueFormat) : "number");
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
  const units = new Set(formats.values());
  const perCardUnits = spec.kind === "stats" && !!spec.unit;
  if (units.size > 1 && !perCardUnits)
    issues.push({
      path: "spec",
      message: `The values mix units (${[...units].join(", ")}); show one unit per chart`,
    });
  const clash = [...formats.keys()]
    .map((f) => columns.get(f)?.format)
    .find(
      (own) => "format" in spec && spec.format && own && own !== spec.format,
    );
  if (clash)
    issues.push({
      path: "spec.format",
      message: `The values are ${clash}; format must be ${clash} or left out`,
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
          ? isNumberFormat(c.format)
          : c.type === "date"
            ? isDateFormat(c.format)
            : false;
      if (!fits)
        issues.push({
          path: `columns[${i}].format`,
          message: `${c.format} doesn't fit a ${c.type} column`,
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
    if (unitField && rowUnit != null && !isNumberFormat(rowUnit))
      push({
        path: `rows[${r}].${unitField}`,
        message: `A unit is one of ${NUMBER_FORMATS.join(", ")}`,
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
    // Whole numbers where the unit is money or bytes, by the format each field is read in.
    for (const [f, format] of formats) {
      const value = row[f];
      const perCard =
        spec.kind === "stats" &&
        isNumberFormat(rowUnit) &&
        (f === spec.y || f === spec.compare?.field);
      const unit = perCard ? rowUnit : format;
      if (
        typeof value === "number" &&
        INTEGER_UNITS.has(unit) &&
        !Number.isSafeInteger(value)
      )
        push({
          path: `rows[${r}].${f}`,
          message: `${unit} values are whole numbers (usd in micro-USD)`,
        });
    }
  });
  return issues;
}

/**
 * Checks a whole payload: a bounded preflight, the schema, every limit, the spec's fields against
 * the declared columns and every cell against its column and unit. The server runs it after
 * binding rows and before storing; renderers run it before drawing.
 */
export function validateChartPayload(
  input: unknown,
): ChartResult<ChartPayload> {
  const scan = scanJson(input, CHART_LIMITS.payloadBytes);
  if (scan.issue) return { ok: false, issues: [scan.issue] };
  const parsed = ChartPayloadSchema.safeParse(scan.copy);
  if (!parsed.success) return { ok: false, issues: issuesOf(parsed.error) };
  const payload = parsed.data;
  const issues = [
    ...checkSpecRules(payload.spec),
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
  return issues.length ? { ok: false, issues } : { ok: true, value: payload };
}

// ---------- JSON Schema and shared fixtures ----------

type JsonObject = Record<string, unknown>;

/** The rules a JSON Schema can say that Zod's export leaves out, added to the exported schema. */
function withPortableRules(
  schema: JsonObject,
  where: "spec" | "payload",
): JsonObject {
  const specs = (
    where === "spec" ? schema : (schema.properties as JsonObject).spec
  ) as { oneOf: JsonObject[] };
  const yOrSeries = {
    oneOf: [
      { required: ["y"], not: { required: ["series"] } },
      { required: ["series"], not: { required: ["y"] } },
    ],
  };
  for (const variant of specs.oneOf) {
    const props = variant.properties as JsonObject;
    const kind = (props.kind as { const: string }).const;
    if (["bar", "line", "area", "ranked"].includes(kind)) {
      Object.assign(variant, yOrSeries);
      // A comparison goes with exactly one value.
      variant.if = { required: ["compare"] };
      variant.then = { properties: { series: { maxItems: 1 } } };
    }
    if (kind === "table" && props.columns)
      (props.columns as JsonObject).uniqueItems = true;
  }
  // A reserved name is never a field, wherever a field name appears (row keys included).
  const reserve = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(reserve);
    else if (node && typeof node === "object") {
      const o = node as JsonObject;
      if (o.pattern === FIELD_PATTERN.source)
        o.not = { enum: [...RESERVED_FIELDS] };
      Object.values(o).forEach(reserve);
    }
  };
  reserve(schema);
  if (where === "payload") {
    const props = schema.properties as JsonObject;
    // A stats set holds 1 to 6 cards.
    schema.if = {
      properties: { spec: { properties: { kind: { const: "stats" } } } },
    };
    schema.then = {
      properties: {
        rows: { minItems: 1, maxItems: CHART_LIMITS.statCards },
      },
    };
    // A column's unit fits its type.
    const column = (props.columns as { items: JsonObject }).items;
    column.allOf = [
      {
        if: { properties: { type: { const: "number" } } },
        then: { properties: { format: { enum: [...NUMBER_FORMATS] } } },
      },
      {
        if: { properties: { type: { const: "date" } } },
        then: { properties: { format: { enum: [...DATE_FORMATS] } } },
      },
      {
        if: { properties: { type: { enum: ["string", "boolean"] } } },
        then: { not: { required: ["format"] } },
      },
    ];
  }
  return schema;
}

/**
 * The JSON Schemas (draft 2020-12) for the server, the tool definition and the Flutter models.
 * `pnpm gen` writes them to `apps/docs/public/schemas/`. What a schema still can't say — that a
 * field names a declared column of the right type, units, real dates, whole money — lives in
 * `validateChartPayload`, and `CHART_FIXTURES` pins it for every other implementation.
 */
export function chartJsonSchemas() {
  return {
    spec: withPortableRules(
      z.toJSONSchema(ChartSpecSchema, {
        target: "draft-2020-12",
        io: "input",
      }) as JsonObject,
      "spec",
    ),
    payload: withPortableRules(
      z.toJSONSchema(ChartPayloadSchema, {
        target: "draft-2020-12",
        io: "input",
      }) as JsonObject,
      "payload",
    ),
  };
}

const fixtureBase: ChartPayload = {
  spec: {
    version: 1,
    kind: "line",
    title: "Tasks assigned each day",
    summary: "39 tasks in January, 6 on the busiest day.",
    x: "day",
    xFormat: "date:day",
    y: "assigned",
    compare: { field: "previous", label: "Previous 31 days" },
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "assigned", label: "Assigned", type: "number" },
    { field: "previous", label: "Previous", type: "number" },
    { field: "cost", label: "Provider cost", type: "number", format: "usd" },
    { field: "stored", label: "Stored", type: "number", format: "bytes" },
    { field: "person", label: "Person", type: "string" },
  ],
  rows: [
    { day: "2027-01-01", assigned: 2, previous: 1 },
    { day: "2027-01-02", assigned: 0, previous: null },
  ],
  meta: {
    basis: "measured",
    source: "Tasks · Assigned to you",
    range: { from: "2027-01-01", to: "2027-01-31" },
  },
};

const fx = (patch: (p: ChartPayload) => unknown): unknown =>
  patch(JSON.parse(JSON.stringify(fixtureBase)) as ChartPayload);

/**
 * Shared fixtures: each payload with the issue paths `validateChartPayload` returns for it (empty:
 * valid). Published beside the schemas so the Flutter app and the server prove the same verdicts.
 */
export const CHART_FIXTURES: readonly {
  name: string;
  payload: unknown;
  issues: readonly string[];
}[] = [
  { name: "valid line with comparison", payload: fixtureBase, issues: [] },
  {
    name: "y and series together",
    payload: fx((p) => ({
      ...p,
      spec: { ...p.spec, series: [{ field: "assigned" }] },
    })),
    issues: ["spec"],
  },
  {
    name: "a field that isn't a column",
    payload: fx((p) => ({ ...p, spec: { ...p.spec, y: "nope" } })),
    issues: ["spec.y"],
  },
  {
    name: "mixed units",
    payload: fx((p) => ({
      ...p,
      spec: { ...p.spec, y: "cost", compare: { field: "stored" } },
    })),
    issues: ["spec"],
  },
  {
    name: "money that isn't whole micro-USD",
    payload: fx((p) => ({
      ...p,
      rows: [{ day: "2027-01-01", assigned: 1, cost: 1.25 }],
    })),
    issues: ["rows[0].cost"],
  },
  {
    name: "spec format usd makes a plain column whole micro-USD",
    payload: fx((p) => ({
      ...p,
      spec: { ...p.spec, format: "usd" },
      rows: [{ day: "2027-01-01", assigned: 1.5, previous: 1 }],
    })),
    issues: ["rows[0].assigned"],
  },
  {
    name: "an impossible day",
    payload: fx((p) => ({
      ...p,
      rows: [{ day: "2026-02-29", assigned: 1 }],
    })),
    issues: ["rows[0].day"],
  },
  {
    name: "a reserved key",
    payload: JSON.parse(
      '{"spec":{"version":1,"kind":"table","title":"T","summary":"S"},"columns":[{"field":"a","label":"A","type":"number"}],"rows":[{"__proto__":1}],"meta":{"basis":"measured"}}',
    ),
    issues: ["rows[0].__proto__"],
  },
  {
    name: "a stats set with per-card units and basis",
    payload: {
      spec: {
        version: 1,
        kind: "stats",
        title: "This week",
        summary: "15 active people; $45.82 provider cost.",
        x: "label",
        y: "value",
        compare: { field: "previous" },
        unit: "unit",
        basis: "basis",
      },
      columns: [
        { field: "label", label: "Measure", type: "string" },
        { field: "value", label: "Value", type: "number" },
        { field: "previous", label: "Previous", type: "number" },
        { field: "unit", label: "Unit", type: "string" },
        { field: "basis", label: "Basis", type: "string" },
      ],
      rows: [
        {
          label: "Active people",
          value: 15,
          previous: 13,
          unit: "number",
          basis: "measured",
        },
        {
          label: "Provider cost",
          value: 45_820_000,
          previous: 38_100_000,
          unit: "usd",
          basis: "estimated",
        },
      ],
      meta: { basis: "measured" },
    },
    issues: [],
  },
  {
    name: "seven stat cards",
    payload: {
      spec: {
        version: 1,
        kind: "stats",
        title: "Too many",
        summary: "Seven cards.",
        x: "label",
        y: "value",
      },
      columns: [
        { field: "label", label: "Measure", type: "string" },
        { field: "value", label: "Value", type: "number" },
      ],
      rows: Array.from({ length: 7 }, (_, i) => ({
        label: `Card ${i + 1}`,
        value: i,
      })),
      meta: { basis: "measured" },
    },
    issues: ["rows"],
  },
];
