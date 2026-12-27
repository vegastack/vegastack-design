// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

import type { CoverSheet } from "@/components/ui/cover-art/kit";

/* ---
The catalogue of covers: 54 drawings of our own in nine groups, each drawn with code, 680 by 200. This
file holds only their names, so it is light enough for any page and safe on a server. The drawings
stand in `cover-art/<group>.ts` and load when one of their group is shown.
They keep their colours in light and dark, like a photograph: a cover is a picture, not a surface.
--- */

/**
 * The groups of the catalogue, in the order a picker shows them.
 *
 * @example
 * COVER_GROUPS.map(({ id, label }) => <TabsTrigger key={id} value={id}>{label}</TabsTrigger>);
 */
export const COVER_GROUPS = [
  { id: "shapes", label: "Shapes" },
  { id: "nature", label: "Nature" },
  { id: "places", label: "Places" },
  { id: "work", label: "Work" },
  { id: "people", label: "People" },
  { id: "plants", label: "Plants" },
  { id: "light", label: "Light" },
  { id: "lines", label: "Lines" },
  { id: "patterns", label: "Patterns" },
] as const;

/**
 * One group of the catalogue.
 *
 * @example
 * const group: CoverGroup = "places";
 */
export type CoverGroup = (typeof COVER_GROUPS)[number]["id"];

/**
 * Whether a picture is light or dark where words, or a phone's clock, stand over its top. On a `dark`
 * one they are white, on a `light` one black.
 *
 * @example
 * const clock = tone === "dark" ? "white" : "black";
 */
export type CoverTone = "light" | "dark";

/** Every drawing: its name, what it shows, its group, its tone and the colour that stands in for it. */
const DRAWINGS = [
  {
    name: "arches",
    label: "Arches",
    group: "shapes",
    tone: "light",
    ground: "#d9b6ca",
  },
  {
    name: "quarters",
    label: "Quarter circles",
    group: "shapes",
    tone: "light",
    ground: "#c5b39e",
  },
  {
    name: "balance",
    label: "Balance",
    group: "shapes",
    tone: "light",
    ground: "#d1b39d",
    strip: 10,
  },
  {
    name: "slats",
    label: "Sun through slats",
    group: "shapes",
    tone: "light",
    ground: "#dbb7a7",
    strip: 8,
  },
  {
    name: "totem",
    label: "Totems",
    group: "shapes",
    tone: "light",
    ground: "#d2c9b6",
  },
  {
    name: "rings",
    label: "Rings",
    group: "shapes",
    tone: "light",
    ground: "#aea8a8",
    strip: 35,
  },
  {
    name: "dunes",
    label: "Dunes",
    group: "nature",
    tone: "light",
    ground: "#d28f6c",
  },
  {
    name: "mist",
    label: "Hills in mist",
    group: "nature",
    tone: "light",
    ground: "#849fa3",
  },
  {
    name: "moonsea",
    label: "Moon over the sea",
    group: "nature",
    tone: "dark",
    ground: "#203359",
  },
  {
    name: "islands",
    label: "Islands",
    group: "nature",
    tone: "light",
    ground: "#69aeac",
  },
  {
    name: "fields",
    label: "Fields",
    group: "nature",
    tone: "light",
    ground: "#a9b05b",
  },
  {
    name: "birch",
    label: "Birch trees",
    group: "nature",
    tone: "light",
    ground: "#eab56c",
  },
  {
    name: "dusk",
    label: "City at dusk",
    group: "places",
    tone: "dark",
    ground: "#47416a",
  },
  {
    name: "piazza",
    label: "Piazza",
    group: "places",
    tone: "light",
    ground: "#a89d7b",
  },
  {
    name: "bridge",
    label: "Bridge",
    group: "places",
    tone: "light",
    ground: "#bac2c6",
  },
  {
    name: "roofs",
    label: "Roofs",
    group: "places",
    tone: "light",
    ground: "#c2b6aa",
  },
  {
    name: "site",
    label: "Building site",
    group: "places",
    tone: "light",
    ground: "#e1caa7",
  },
  {
    name: "shops",
    label: "Shops",
    group: "places",
    tone: "light",
    ground: "#beaf9b",
  },
  {
    name: "desk",
    label: "Desk",
    group: "work",
    tone: "light",
    ground: "#d5a98f",
  },
  {
    name: "tools",
    label: "Tools",
    group: "work",
    tone: "dark",
    ground: "#457774",
    strip: 8,
  },
  {
    name: "boxes",
    label: "Boxes",
    group: "work",
    tone: "light",
    ground: "#c1a781",
  },
  {
    name: "shelf",
    label: "Bookshelf",
    group: "work",
    tone: "light",
    ground: "#b5a798",
  },
  {
    name: "blueprint",
    label: "Floor plan",
    group: "work",
    tone: "dark",
    ground: "#2a589a",
  },
  {
    name: "ledger",
    label: "Rising bars",
    group: "work",
    tone: "light",
    ground: "#d1d2b8",
    strip: 12,
  },
  {
    name: "tables",
    label: "Tables",
    group: "people",
    tone: "light",
    ground: "#ccd3c8",
  },
  {
    name: "crowd",
    label: "Crowd",
    group: "people",
    tone: "light",
    ground: "#ae8c7d",
  },
  {
    name: "talk",
    label: "Conversation",
    group: "people",
    tone: "light",
    ground: "#dcb87b",
    strip: 55,
  },
  {
    name: "hands",
    label: "Raised hands",
    group: "people",
    tone: "light",
    ground: "#c7c3c2",
    strip: 12,
  },
  {
    name: "dance",
    label: "Dance",
    group: "people",
    tone: "light",
    ground: "#c3a795",
  },
  {
    name: "walkers",
    label: "Walkers",
    group: "people",
    tone: "light",
    ground: "#e8ddcd",
  },
  {
    name: "cutouts",
    label: "Paper leaves",
    group: "plants",
    tone: "light",
    ground: "#a89784",
  },
  {
    name: "citrus",
    label: "Citrus",
    group: "plants",
    tone: "light",
    ground: "#dbd4b9",
  },
  {
    name: "vases",
    label: "Vases",
    group: "plants",
    tone: "light",
    ground: "#d8bca0",
  },
  {
    name: "ferns",
    label: "Ferns",
    group: "plants",
    tone: "dark",
    ground: "#335d48",
  },
  {
    name: "poppies",
    label: "Poppies",
    group: "plants",
    tone: "light",
    ground: "#e3c3a9",
  },
  {
    name: "sill",
    label: "Window sill",
    group: "plants",
    tone: "light",
    ground: "#d6ded1",
  },
  {
    name: "lamps",
    label: "Lamps",
    group: "light",
    tone: "dark",
    ground: "#474954",
  },
  {
    name: "aurora",
    label: "Aurora",
    group: "light",
    tone: "dark",
    ground: "#346f88",
  },
  {
    name: "peach",
    label: "Peach light",
    group: "light",
    tone: "light",
    ground: "#fbc1a8",
  },
  {
    name: "sky",
    label: "Sky",
    group: "light",
    tone: "light",
    ground: "#ccdcee",
  },
  {
    name: "ember",
    label: "Embers",
    group: "light",
    tone: "dark",
    ground: "#77393f",
  },
  {
    name: "prism",
    label: "Prism",
    group: "light",
    tone: "light",
    ground: "#ded8ce",
  },
  {
    name: "contours",
    label: "Contour lines",
    group: "lines",
    tone: "light",
    ground: "#e0dfd1",
  },
  {
    name: "reeds",
    label: "Reeds",
    group: "lines",
    tone: "light",
    ground: "#c9c5b9",
  },
  {
    name: "moire",
    label: "Ripples",
    group: "lines",
    tone: "light",
    ground: "#c4b0ac",
  },
  {
    name: "flow",
    label: "Currents",
    group: "lines",
    tone: "dark",
    ground: "#2e4647",
  },
  {
    name: "strings",
    label: "Strings",
    group: "lines",
    tone: "light",
    ground: "#d6c9d8",
  },
  {
    name: "ribbon",
    label: "Ribbon",
    group: "lines",
    tone: "light",
    ground: "#f4c8b8",
  },
  {
    name: "weave",
    label: "Weave",
    group: "patterns",
    tone: "light",
    ground: "#a99a93",
  },
  {
    name: "terrazzo",
    label: "Terrazzo",
    group: "patterns",
    tone: "light",
    ground: "#e3dacf",
  },
  {
    name: "block",
    label: "Block print",
    group: "patterns",
    tone: "light",
    ground: "#bb634f",
  },
  {
    name: "tiles",
    label: "Tiles",
    group: "patterns",
    tone: "light",
    ground: "#8296a5",
  },
  {
    name: "kolam",
    label: "Kolam",
    group: "patterns",
    tone: "light",
    ground: "#ac5b4a",
  },
  {
    name: "quilt",
    label: "Quilt",
    group: "patterns",
    tone: "light",
    ground: "#bea798",
  },
] as const satisfies readonly {
  name: string;
  label: string;
  group: CoverGroup;
  tone: CoverTone;
  ground: string;
  strip?: number;
}[];

/**
 * The name of a drawing. Store this with a page.
 *
 * @example
 * const cover: CoverDrawingName = "blueprint";
 */
export type CoverDrawingName = (typeof DRAWINGS)[number]["name"];

/**
 * What the catalogue knows of a drawing.
 *
 * @example
 * const { label, tone }: CoverDrawingInfo = coverDrawing("blueprint")!;
 */
export interface CoverDrawingInfo {
  /** The name to store. */
  name: CoverDrawingName;
  /** What it shows, in words: a picker's accessible name. */
  label: string;
  /** Its group. */
  group: CoverGroup;
  /** Whether it is light or dark under words that stand over its top. */
  tone: CoverTone;
  /** Its mean colour, which stands in for it until it is drawn. */
  ground: string;
  /**
   * How far down a low strip is cut, in percent, for a drawing whose subject doesn't stand in its
   * middle. Every taller shape shows the middle.
   * @default 50
   */
  strip?: number;
}

/**
 * All 54 drawings, group after group.
 *
 * @example
 * COVER_DRAWINGS.filter((drawing) => drawing.group === "work");
 */
export const COVER_DRAWINGS: readonly CoverDrawingInfo[] = DRAWINGS;

const byName = new Map<string, CoverDrawingInfo>(
  DRAWINGS.map((drawing) => [drawing.name, drawing]),
);

/**
 * What the catalogue knows of a name, or nothing when it is none of ours. A stored name goes through
 * it, so one that left the catalogue draws no cover instead of failing.
 *
 * @example
 * const tone = coverDrawing(page.cover)?.tone ?? "light";
 */
export function coverDrawing(
  name: string | null | undefined,
): CoverDrawingInfo | undefined {
  return name ? byName.get(name) : undefined;
}

const GROUPS: Record<
  CoverGroup,
  () => Promise<Record<string, () => CoverSheet>>
> = {
  shapes: () => import("@/components/ui/cover-art/shapes"),
  nature: () => import("@/components/ui/cover-art/nature"),
  places: () => import("@/components/ui/cover-art/places"),
  work: () => import("@/components/ui/cover-art/work"),
  people: () => import("@/components/ui/cover-art/people"),
  plants: () => import("@/components/ui/cover-art/plants"),
  light: () => import("@/components/ui/cover-art/light"),
  lines: () => import("@/components/ui/cover-art/lines"),
  patterns: () => import("@/components/ui/cover-art/patterns"),
};

/**
 * A drawing as an SVG of its own, 680 by 200: for a PDF, a picture made on a server, the phone. It
 * loads the drawing's group on its first call. Any stored name may be asked for: one that is none of
 * ours gives nothing. What a drawing refers to inside is named after it, so several can stand in one
 * document.
 *
 * @example
 * const svg = await coverArtSvg("blueprint");
 */
export async function coverArtSvg(name: CoverDrawingName): Promise<string>;
export async function coverArtSvg(
  name: string | null | undefined,
): Promise<string | undefined>;
export async function coverArtSvg(
  name: string | null | undefined,
): Promise<string | undefined> {
  const known = coverDrawing(name);
  if (!known) return undefined;
  const [{ write }, drawings] = await Promise.all([
    import("@/components/ui/cover-art/kit"),
    GROUPS[known.group](),
  ]);
  return write(drawings[known.name]!(), known.name);
}

/**
 * The tone of a person's own picture, from the pixels (RGBA) of its top part: scale the picture to
 * about 64 wide and pass its upper half. Works on a canvas and on a server.
 *
 * @example
 * const { data } = context.getImageData(0, 0, 64, 10);
 * const tone = coverToneOf(data);
 */
export function coverToneOf(pixels: ArrayLike<number>): CoverTone {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  let light = 0;
  let count = 0;
  for (let i = 0; i + 2 < pixels.length; i += 4) {
    light +=
      0.2126 * channel(pixels[i]!) +
      0.7152 * channel(pixels[i + 1]!) +
      0.0722 * channel(pixels[i + 2]!);
    count += 1;
  }
  // Where white and black words read equally well.
  return count > 0 && light / count < 0.179 ? "dark" : "light";
}
