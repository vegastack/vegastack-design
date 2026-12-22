// @vegastack chart-spec@0.185.0 sha256-RNWHw6PRy2U+i8ZFw+S7VnZhglUmInhnink8BFNSU9Y=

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
 * The constants, the bounded JSON walk and the rules beyond the schemas live in `chart-check`, which
 * has no Zod: renderers check payloads with its `checkChartPayload`, so drawing a chart never
 * brings Zod into a client bundle. This module re-exports all of it, so its callers never change.
 *
 * Adding a kind: add it to `CHART_KINDS` and the union below, its shape to `chart-check`'s
 * checker, its field rules to `checkFields` there, its scene to `chart-scene`, its Flutter
 * renderer, and fixtures to `CHART_FIXTURES`; then run `pnpm gen`, which republishes the JSON
 * Schemas and fixtures. A renderer that doesn't know a kind shows the table, then the summary.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

import {
  CHART_BASES,
  CHART_COLUMN_TYPES,
  CHART_CURRENCY_CHARS,
  CHART_CURRENCY_ERROR,
  CHART_DATE_FORMATS,
  CHART_FIELD_PATTERN,
  CHART_LIMITS,
  CHART_NUMBER_FORMATS,
  CHART_ONE_LINE,
  CHART_RESERVED_FIELDS,
  CHART_SERIES_TONES,
  CHART_SPEC_VERSION,
  CHART_VALUE_FORMATS,
  chartIssuePath,
  checkChartPayloadRules,
  checkChartSpecRules,
  scanChartJson,
  type ChartIssue,
  type ChartResult,
} from "./chart-check.ts";

export {
  CHART_BASES,
  CHART_COLUMN_TYPES,
  CHART_KINDS,
  CHART_LIMITS,
  CHART_ROW_MARKERS,
  CHART_SERIES_TONES,
  CHART_SPEC_VERSION,
  CHART_VALUE_FORMATS,
  chartPayloadBytes,
  effectiveFormats,
  isChartDate,
} from "./chart-check.ts";
export type {
  ChartBasis,
  ChartColumnType,
  ChartCurrencyFormat,
  ChartFormat,
  ChartIssue,
  ChartKind,
  ChartResult,
  ChartRowMarker,
  ChartSeriesTone,
  ChartValueFormat,
} from "./chart-check.ts";

// ---------- the presentation: ChartSpec ----------

const field = z
  .string()
  .min(1)
  .max(CHART_LIMITS.fieldChars)
  .regex(
    CHART_FIELD_PATTERN,
    "A field name: letters, digits and _, not starting with a digit",
  )
  .refine((name) => !CHART_RESERVED_FIELDS.has(name), "A reserved name")
  .describe("A column name from the chart's data");

const label = z
  .string()
  .trim()
  .min(1)
  .max(CHART_LIMITS.labelChars)
  .regex(CHART_ONE_LINE, "One line, no line breaks");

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
        "A meaning, only when the series has one (failed runs are danger; a cost series is cost, a token series tokens); omit for plain categories",
      ),
  })
  .strict();

const currencyFormat = z
  .object({
    kind: z.literal("currency"),
    currency: z
      .string()
      .trim()
      // A code that breaks a rule ends there, so the union reports one issue at the format.
      .min(1, { abort: true })
      .max(CHART_CURRENCY_CHARS, { abort: true })
      .regex(CHART_ONE_LINE, { error: "One line, no line breaks", abort: true })
      .describe('The ISO 4217 code ("INR"); values are in its own units'),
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
    .regex(CHART_ONE_LINE, "One line, no line breaks")
    .describe('What it shows, in sentence case: "Tasks assigned each day"'),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(CHART_LIMITS.summaryChars)
    .regex(CHART_ONE_LINE, "One line, no line breaks")
    .describe(
      "The takeaway in one sentence; also the accessible description and the text-only fallback",
    ),
  format: z
    .union([z.enum(CHART_NUMBER_FORMATS), currencyFormat], {
      error: `A format is one of ${CHART_NUMBER_FORMATS.join(", ")}, or ${CHART_CURRENCY_ERROR}`,
    })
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
    .enum(CHART_DATE_FORMATS)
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
/**
 * `ranked`: items ordered by a value, as horizontal bars; `series` splits each bar into parts. Rows
 * draw in the order given; `marker` names a text column whose `lock` marks a row the reader can't
 * open (a lock before its name, a muted bar).
 */
const rankedSpec = z
  .object({
    kind: z.literal("ranked"),
    ...base,
    x: field.describe("The item name column"),
    ...measures,
    compare: compare.optional(),
    marker: field
      .optional()
      .describe(
        "A text column holding each row's marker: \"lock\" for a row the reader can't open (a private space); draws a lock before the name and a muted bar",
      ),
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
      .union([z.enum(CHART_VALUE_FORMATS), currencyFormat], {
        error: `A format is one of ${CHART_VALUE_FORMATS.join(", ")}, or ${CHART_CURRENCY_ERROR}`,
      })
      .optional()
      .describe(
        "The unit: a number format or a currency on a number column, a date format on a date column",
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
      .regex(CHART_ONE_LINE)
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

const issuesOf = (
  error: z.ZodError,
  prefix: readonly PropertyKey[] = [],
): ChartIssue[] =>
  error.issues.slice(0, 20).map((i) => ({
    path: chartIssuePath([...prefix, ...i.path]),
    message: i.message,
  }));

/**
 * Checks a spec on its own: what a model sends before any rows are bound. Returns the parsed spec
 * or field-level issues to send back so the model can fix them.
 */
export function parseChartSpec(input: unknown): ChartResult<ChartSpec> {
  const scan = scanChartJson(input, CHART_LIMITS.payloadBytes);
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
  const issues = checkChartSpecRules(parsed.data);
  return issues.length
    ? { ok: false, issues }
    : { ok: true, value: parsed.data };
}

/**
 * Checks a whole payload: a bounded preflight, the schema, every limit, the spec's fields against
 * the declared columns and every cell against its column and unit. The server runs it after
 * binding rows and before storing; renderers run `chart-check`'s `checkChartPayload`, the same
 * checks without Zod, before drawing.
 */
export function validateChartPayload(
  input: unknown,
): ChartResult<ChartPayload> {
  const scan = scanChartJson(input, CHART_LIMITS.payloadBytes);
  if (scan.issue) return { ok: false, issues: [scan.issue] };
  const parsed = ChartPayloadSchema.safeParse(scan.copy);
  if (!parsed.success) return { ok: false, issues: issuesOf(parsed.error) };
  const issues = checkChartPayloadRules(parsed.data);
  return issues.length
    ? { ok: false, issues }
    : { ok: true, value: parsed.data };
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
      if (o.pattern === CHART_FIELD_PATTERN.source)
        o.not = { enum: [...CHART_RESERVED_FIELDS] };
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
        then: {
          properties: {
            format: {
              anyOf: [{ enum: [...CHART_NUMBER_FORMATS] }, { type: "object" }],
            },
          },
        },
      },
      {
        if: { properties: { type: { const: "date" } } },
        then: { properties: { format: { enum: [...CHART_DATE_FORMATS] } } },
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
    name: "a currency column, in fractions of its own units",
    payload: fx((p) => ({
      ...p,
      columns: p.columns.map((c) =>
        c.field === "cost"
          ? { ...c, format: { kind: "currency" as const, currency: "INR" } }
          : c,
      ),
      spec: { ...p.spec, y: "cost" },
      rows: [{ day: "2027-01-01", assigned: 1, cost: 1.25 }],
    })),
    issues: [],
  },
  {
    name: "two currencies on one axis",
    payload: fx((p) => ({
      ...p,
      columns: p.columns.map((c) =>
        c.field === "cost" || c.field === "stored"
          ? {
              ...c,
              format: {
                kind: "currency" as const,
                currency: c.field === "cost" ? "INR" : "USD",
              },
            }
          : c,
      ),
      spec: { ...p.spec, y: "cost", compare: { field: "stored" } },
    })),
    issues: ["spec"],
  },
  {
    name: "a currency without its code",
    payload: fx((p) => ({
      ...p,
      spec: { ...p.spec, format: { kind: "currency" } as never },
    })),
    issues: ["spec.format"],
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
