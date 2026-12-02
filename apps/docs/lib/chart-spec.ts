// @vegastack chart-spec@0.148.1 sha256-iXx+XGLFYEF3ys93J9Bim9HKWD2XU4ANY2faIfmwZwk=

import { z } from "zod";

/**
 * ChartSpec v1 — the one chart contract for web, the phone app, the server and agents.
 *
 * Two layers, so numbers always come from data and never from a model:
 * - `ChartSpec` is the PRESENTATION: kind, title, a one-line summary and which fields to draw. It
 *   carries no rows, colours, functions, HTML or styles. An agent writes it; a person's page can
 *   write it too.
 * - `ChartPayload` is what a renderer draws: the spec plus the declared `columns`, the bound
 *   `rows` and the server-derived `meta` (basis, source, range, since, observed at). The server
 *   builds it from a tool's stored result, checks it with `validateChartPayload`, and stores it
 *   once; every renderer checks it again before drawing.
 *
 * Series take colour from the tone registry by order, or by meaning when a series names a `tone`
 * (`success`, `danger` …), never a colour. Units travel as integers where they can: `usd` cells
 * are micro-USD (1 USD = 1 000 000), `bytes` whole bytes, `duration` seconds, `percent` a
 * fraction (0.25 is 25 %) the server computed once from whole numbers.
 *
 * Adding a kind: add its object to `CHART_KINDS` and the union below, its field rules to
 * `checkFields`, its renderer on web (`chart.tsx` kit) and in Flutter, then regenerate the JSON
 * Schema with `pnpm gen`. Renderers that don't know a kind fall back to the table, then the summary.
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
  /** Charts one assistant turn may show (the server enforces it; renderers don't see turns). */
  chartsPerTurn: 4,
  /** Tiles in one `metric` chart. */
  metricTiles: 8,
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
} as const;

/** What a chart draws. */
export const CHART_KINDS = [
  "bar",
  "stacked-bar",
  "line",
  "area",
  "donut",
  "ranked",
  "heatmap",
  "metric",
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
const isDateFormat = (f: ChartValueFormat | undefined): f is ChartDateFormat =>
  !!f && (DATE_FORMATS as readonly string[]).includes(f);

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
    .describe(
      'What the chart shows, in sentence case: "Tasks assigned each day"',
    ),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(CHART_LIMITS.summaryChars)
    .regex(ONE_LINE, "One line, no line breaks")
    .describe(
      "The takeaway in one sentence; also the chart's accessible description",
    ),
  format: z
    .enum(CHART_VALUE_FORMATS)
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

const cartesian = <K extends string>(kind: K) =>
  z
    .object({
      kind: z.literal(kind),
      ...base,
      ...xAxis,
      ...measures,
      compare: compare.optional(),
    })
    .strict();

/** `bar`: one value or side-by-side values per category or date. */
const barSpec = cartesian("bar");
/** `line`: change over time. */
const lineSpec = cartesian("line");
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
/** `donut`: shares of one whole, six slices at most before the rest fold into Other. */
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
/** `metric`: one tile per row: a label, a value and, with `compare`, its change. */
const metricSpec = z
  .object({
    kind: z.literal("metric"),
    ...base,
    x: field.describe("The tile label column"),
    y: field.describe("The tile value column"),
    compare: compare.optional(),
    better: z
      .enum(["up", "down"])
      .optional()
      .describe(
        "Which way is good, for the change's colour (cost and errors are better down)",
      ),
  })
  .strict();
/** `table`: the rows as a table. */
const tableSpec = z
  .object({
    kind: z.literal("table"),
    ...base,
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
  metricSpec,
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
      .describe("The unit of a number or date column"),
  })
  .strict();
export type ChartColumn = z.infer<typeof ChartColumnSchema>;

/** One cell: a string, a finite number, a boolean or null (no value). */
const cell = z.union([z.string(), z.number(), z.boolean(), z.null()], {
  error: "A cell is text, a finite number, true or false, or null",
});
/** One row: column field → cell. */
export const ChartRowSchema = z.record(z.string(), cell);
export type ChartRow = z.infer<typeof ChartRowSchema>;
export type ChartCell = z.infer<typeof cell>;

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "A date: YYYY-MM-DD");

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
  error.issues.map((i) => ({
    path: pathOf([...prefix, ...i.path]) || "(root)",
    message: i.message,
  }));

/** The fields a spec draws, by role, for the cross-checks. */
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

/** The spec's own rules that a schema can't say: y or series, compare with one value, no repeats. */
function checkSpecRules(spec: ChartSpec): ChartIssue[] {
  const issues: ChartIssue[] = [];
  const hasMeasures =
    spec.kind === "bar" ||
    spec.kind === "line" ||
    spec.kind === "area" ||
    spec.kind === "ranked";
  if (hasMeasures) {
    const s = spec as { y?: string; series?: unknown[] };
    if (s.y && s.series)
      issues.push({ path: "spec", message: "Give y or series, not both" });
    if (!s.y && !s.series)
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
  const parsed = ChartSpecSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, issues: issuesOf(parsed.error, ["spec"]) };
  const issues = checkSpecRules(parsed.data);
  return issues.length
    ? { ok: false, issues }
    : { ok: true, value: parsed.data };
}

const NUMERIC_UNITS = new Set<ChartValueFormat>([
  "number",
  "percent",
  "duration",
  "bytes",
  "usd",
]);
const INTEGER_UNITS = new Set<ChartValueFormat>(["usd", "bytes"]);
const DATE_CELL =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;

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
    spec.kind === "donut" || spec.kind === "ranked" || spec.kind === "metric"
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

  // The measures, which share one unit: a chart never mixes cost and counts on one axis.
  const units = new Set<ChartValueFormat>();
  for (const m of measuresOf(spec)) {
    const col = need(m.field, m.path, ["number"], "a value");
    if (col) units.add(col.format ?? "number");
  }
  if ("compare" in spec && spec.compare) {
    const col = need(
      spec.compare.field,
      "spec.compare.field",
      ["number"],
      "a comparison",
    );
    if (col) units.add(col.format ?? "number");
  }
  if (units.size > 1)
    issues.push({
      path: "spec",
      message: `The values mix units (${[...units].join(", ")}); show one unit per chart`,
    });
  // A plain number column takes the spec's format (rows an agent wrote); a unit the data declares wins.
  const declared = [...units].filter((u) => u !== "number");
  if (spec.format) {
    if (isDateFormat(spec.format))
      issues.push({
        path: "spec.format",
        message: "format is the values' unit; use xFormat for a date axis",
      });
    else if (declared.length === 1 && spec.format !== declared[0])
      issues.push({
        path: "spec.format",
        message: `The values are ${declared[0]}; format must be ${declared[0]} or left out`,
      });
  }
  return issues;
}

/** The rows against the declared columns: scalar, typed, finite, within the cell limit. */
function checkRows(
  rows: readonly ChartRow[],
  columns: ReadonlyMap<string, ChartColumn>,
): ChartIssue[] {
  const issues: ChartIssue[] = [];
  const push = (issue: ChartIssue) => {
    // Twenty is plenty to fix a payload; a broken 500-row table shouldn't return 6 000 lines.
    if (issues.length < 20) issues.push(issue);
  };
  rows.forEach((row, r) => {
    for (const [key, value] of Object.entries(row)) {
      const path = `rows[${r}].${key}`;
      const col = columns.get(key);
      if (!col) {
        push({ path, message: `"${key}" is not a declared column` });
        continue;
      }
      if (value === null) continue;
      if (typeof value === "string" && value.length > CHART_LIMITS.cellChars)
        push({
          path,
          message: `Text longer than ${CHART_LIMITS.cellChars} characters`,
        });
      switch (col.type) {
        case "number":
          if (typeof value !== "number" || !Number.isFinite(value))
            push({ path, message: "Needs a finite number" });
          else if (
            col.format &&
            INTEGER_UNITS.has(col.format) &&
            !Number.isInteger(value)
          )
            push({
              path,
              message: `${col.format} values are whole numbers (usd in micro-USD)`,
            });
          break;
        case "date":
          if (typeof value !== "string" || !DATE_CELL.test(value))
            push({
              path,
              message: "Needs an ISO date (YYYY-MM-DD) or date-time",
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
  });
  return issues;
}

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
          ? NUMERIC_UNITS.has(c.format)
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

/** The payload's size as UTF-8 JSON, in bytes. */
export function chartPayloadBytes(payload: unknown): number {
  return new TextEncoder().encode(JSON.stringify(payload)).length;
}

/**
 * Checks a whole payload: the schema, every limit, the spec's fields against the declared columns
 * and every cell against its column. The server runs it after binding rows and before storing;
 * renderers run it before drawing and fall back to the table, then the summary, when it fails.
 */
export function validateChartPayload(
  input: unknown,
): ChartResult<ChartPayload> {
  const size = chartPayloadBytes(input);
  if (size > CHART_LIMITS.payloadBytes)
    return {
      ok: false,
      issues: [
        {
          path: "(root)",
          message: `The chart is ${size} bytes; the limit is ${CHART_LIMITS.payloadBytes}`,
        },
      ],
    };
  const parsed = ChartPayloadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, issues: issuesOf(parsed.error) };
  const payload = parsed.data;
  const columns = new Map(payload.columns.map((c) => [c.field, c]));
  const issues = [
    ...checkSpecRules(payload.spec),
    ...checkColumns(payload.columns),
    ...checkFields(payload.spec, columns),
    ...checkRows(payload.rows, columns),
  ];
  if (
    payload.spec.kind === "metric" &&
    payload.rows.length > CHART_LIMITS.metricTiles
  )
    issues.push({
      path: "rows",
      message: `A metric chart shows at most ${CHART_LIMITS.metricTiles} tiles`,
    });
  if (payload.meta.range && payload.meta.range.from > payload.meta.range.to)
    issues.push({
      path: "meta.range",
      message: "The range ends before it starts",
    });
  return issues.length ? { ok: false, issues } : { ok: true, value: payload };
}

/**
 * The JSON Schemas (draft 2020-12) for the server, the tool definition and the Flutter models.
 * `pnpm gen` writes them to `apps/docs/public/schemas/`. The cross-field rules (`y` or `series`,
 * field types, units, limits on cells) live in `validateChartPayload`, which every consumer runs.
 */
export function chartJsonSchemas() {
  return {
    spec: z.toJSONSchema(ChartSpecSchema, {
      target: "draft-2020-12",
      io: "input",
    }),
    payload: z.toJSONSchema(ChartPayloadSchema, {
      target: "draft-2020-12",
      io: "input",
    }),
  };
}
