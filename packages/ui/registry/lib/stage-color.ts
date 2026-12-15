// @vegastack stage-color@0.173.2 sha256-v38T+3nUiOirQJqV01LoawYJfP3kVLL/HjK9sGMO+L4=

import type { ChipHue } from "@/components/ui/chip";

/**
 * A pipeline stage's one colour, used for the stage everywhere it appears (R17, operator
 * 15-12-2026: "see that consistent deal stage colour is being used and shown everywhere throughout
 * without missing"): the stage track on a deal card, stage chips and dots, board column headers,
 * list cells, the stage picker, the deal header and Analytics series. Never neutral for a stage.
 *
 * The rule, in order:
 * 1. A won stage is the `check` ink (COL-25): near-black in light, near-white in dark.
 * 2. A lost stage is muted (`muted-foreground`).
 * 3. A stage with a configured colour (a tag hue, gray included per COL-29) is that hue.
 * 4. Otherwise the calm categorical chart palette by the stage's position in its pipeline, in the
 *    order `chart-tones` gives series (1, 2, 7, 3, 8, 4), so neighbours stay apart in both themes.
 *
 * The colour lives on the track, the dot or the glyph; the stage's NAME stays in the ink.
 * Deterministic: the same stage in the same pipeline is always the same colour.
 *
 * This comment sits below the first statement on purpose: `shadcn add` drops every comment
 * before a file's first statement, so a module doc placed first never reaches the consumer.
 */

/** Where a stage sits: still open, or the pipeline's won or lost end. */
export type StageOutcome = "open" | "won" | "lost";

/** A stage as the pipeline stores it, or just its name. */
export type StageInput =
  | string
  | {
      /** A stable id; matched before the name when finding the stage's place. @default undefined */
      id?: string;
      /** The stage's name. */
      name: string;
      /** The stage's configured colour; `neutral` or none falls back to the palette. @default undefined */
      hue?: ChipHue | null;
      /** A won or lost stage. @default "open" */
      outcome?: StageOutcome;
    };

/** A categorical chart hue a stage falls back to. */
export type StagePaletteHue =
  "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-7" | "chart-8";

/** Every colour a stage can take: a tag hue, a palette hue, or the won and lost inks. */
export type StageHue = ChipHue | StagePaletteHue | "won" | "lost";

/** A stage's resolved colour. */
export interface StageColor {
  /** The colour's name: pass it as `hue` to `StageDot` and `StatusIcon`. */
  hue: StageHue;
  /** The fill class for a track segment or a swatch. */
  fill: string;
  /** The glyph class (an icon drawn with `currentColor`). Never for words: a stage's name is ink. */
  ink: string;
  /** The CSS colour for a chart series or a style (`var(--chart-2)`). */
  color: string;
}

/** The calm categorical order, as `chart-tones`' `SERIES_ORDER` (a test keeps the two equal). */
export const STAGE_PALETTE = [
  "chart-1",
  "chart-2",
  "chart-7",
  "chart-3",
  "chart-8",
  "chart-4",
] as const satisfies readonly StagePaletteHue[];

/** The fill of each stage hue. Static literals, so the Tailwind scanner sees every string. */
export const STAGE_FILL: Record<StageHue, string> = {
  neutral: "bg-muted-foreground",
  blue: "bg-tag-blue",
  cyan: "bg-tag-cyan",
  green: "bg-tag-green",
  lime: "bg-tag-lime",
  yellow: "bg-tag-yellow",
  orange: "bg-tag-orange",
  red: "bg-tag-red",
  pink: "bg-tag-pink",
  magenta: "bg-tag-magenta",
  purple: "bg-tag-purple",
  gray: "bg-tag-gray",
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
  "chart-7": "bg-chart-7",
  "chart-8": "bg-chart-8",
  won: "bg-check",
  lost: "bg-muted-foreground",
};

/** The glyph ink of each stage hue: the tag's `-text` ink, a palette hue itself. */
export const STAGE_INK: Record<StageHue, string> = {
  neutral: "text-muted-foreground",
  blue: "text-tag-blue-text",
  cyan: "text-tag-cyan-text",
  green: "text-tag-green-text",
  lime: "text-tag-lime-text",
  yellow: "text-tag-yellow-text",
  orange: "text-tag-orange-text",
  red: "text-tag-red-text",
  pink: "text-tag-pink-text",
  magenta: "text-tag-magenta-text",
  purple: "text-tag-purple-text",
  gray: "text-tag-gray-text",
  "chart-1": "text-chart-1",
  "chart-2": "text-chart-2",
  "chart-3": "text-chart-3",
  "chart-4": "text-chart-4",
  "chart-7": "text-chart-7",
  "chart-8": "text-chart-8",
  won: "text-check",
  lost: "text-muted-foreground",
};

/** The CSS variable each stage hue reads. */
const STAGE_VAR: Record<StageHue, string> = {
  ...(Object.fromEntries(
    Object.keys(STAGE_FILL).map((hue) => [hue, `var(--tag-${hue})`]),
  ) as Record<StageHue, string>),
  neutral: "var(--muted-foreground)",
  "chart-1": "var(--chart-1)",
  "chart-2": "var(--chart-2)",
  "chart-3": "var(--chart-3)",
  "chart-4": "var(--chart-4)",
  "chart-7": "var(--chart-7)",
  "chart-8": "var(--chart-8)",
  won: "var(--check)",
  lost: "var(--muted-foreground)",
};

/** A stage hue's fill, ink and CSS colour. */
export function stageHueColor(hue: StageHue): StageColor {
  return {
    hue,
    fill: STAGE_FILL[hue],
    ink: STAGE_INK[hue],
    color: STAGE_VAR[hue],
  };
}

const nameOf = (stage: StageInput) =>
  typeof stage === "string" ? stage : stage.name;

/** Where `stage` sits in `stages`: by id first, then by name; -1 when it is not there. */
function positionOf(stage: StageInput, stages: readonly StageInput[]) {
  if (typeof stage !== "string" && stage.id !== undefined) {
    const byId = stages.findIndex(
      (s) => typeof s !== "string" && s.id === stage.id,
    );
    if (byId !== -1) return byId;
  }
  const name = nameOf(stage);
  return stages.findIndex((s) => nameOf(s) === name);
}

/**
 * A stage's one colour: won is `check`, lost is muted, a configured hue is itself, and anything
 * else takes the categorical palette by the stage's place in `stages` (or `index`).
 *
 * @example
 * const pipeline = [{ name: "Lead" }, { name: "Quote", hue: "purple" }, { name: "Won", outcome: "won" }];
 * stageColor(pipeline[0], { stages: pipeline }).hue; // "chart-1"
 * stageColor(pipeline[1], { stages: pipeline }).fill; // "bg-tag-purple"
 * stageColor(pipeline[2], { stages: pipeline }).color; // "var(--check)"
 */
export function stageColor(
  stage: StageInput,
  {
    stages,
    index,
  }: {
    /** The pipeline, first stage first: gives an uncoloured stage its place. @default undefined */
    stages?: readonly StageInput[];
    /** The stage's place, when `stages` is not at hand. @default the place in `stages`, else 0 */
    index?: number;
  } = {},
): StageColor {
  // The pipeline's own record of the stage (its configured hue and outcome) fills what the caller
  // left out, so a bare name ("Won") resolves exactly as its stored stage does.
  const found = stages ? positionOf(stage, stages) : -1;
  const own = typeof stage === "string" ? undefined : stage;
  const stored = found === -1 ? undefined : stages![found];
  const kept = typeof stored === "string" ? undefined : stored;
  const outcome = own?.outcome ?? kept?.outcome;
  const hue = own?.hue ?? kept?.hue;
  if (outcome === "won") return stageHueColor("won");
  if (outcome === "lost") return stageHueColor("lost");
  if (hue && hue !== "neutral") return stageHueColor(hue);
  const at = Math.max(0, Math.trunc(index ?? (found === -1 ? 0 : found)));
  return stageHueColor(STAGE_PALETTE[at % STAGE_PALETTE.length]!);
}
