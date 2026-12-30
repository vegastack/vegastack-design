// @vegastack file-viewer@0.226.0 sha256-fxKP0xR/n6vRBUj11vswJaqUstCpGb5as3rjLsdaqXs=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ArrowDownIcon,
  ArrowDownRightIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CircleIcon,
  DiamondIcon,
  FlagIcon,
  FrownIcon,
  MehIcon,
  MinusIcon,
  SmileIcon,
  StarHalfIcon,
  StarIcon,
  TriangleAlertIcon,
  TriangleIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  addMatches,
  FileViewerFindBar,
  MAX_MATCHES,
  useFileFind,
  type FileMatch,
} from "@/components/ui/file-viewer-find";
import {
  FindAction,
  StageActions,
  StageZoom,
  isRefusal,
  useStageZoom,
} from "@/components/ui/file-viewer-stage";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ---
A spreadsheet as it was made: every sheet's tab, column widths, colours, borders, merged cells,
frozen panes, links, charts and pictures, with the chosen cell's full value and formula on a line of
its own. It reads the parts the host made of a workbook (`GridCopy`), a thousand rows at a time as
they come near, or rows the viewer read itself from a CSV (`GridTables`).

Only the cells near the view are in the page: a scroller over the sheet's whole size, with up to four
panes (the frozen corner, rows and columns, and the rest) that stick to its edges. A row is drawn
once and kept while it stays near, so scrolling builds only the rows that arrive.
--- */

/** [width, line, colour] of one edge. */
type Edge = readonly [number, string, string | null];
/** What a cell's format shows, with only what differs from a plain cell. */
export type GridStyle = {
  fill?: string | null;
  ink?: string | null;
  bold?: number;
  italic?: number;
  under?: number;
  strike?: number;
  font?: string;
  /** In points, as a spreadsheet counts type. */
  size?: number;
  h?: "left" | "center" | "right" | "justify";
  v?: "top" | "middle";
  wrap?: number;
  /** In pixels. */
  indent?: number;
  /** Degrees anticlockwise, 0 to 359. */
  turn?: number;
  bt?: Edge;
  br?: Edge;
  bb?: Edge;
  bl?: Edge;
};
/** Column, text as shown, kind (0 text, 1 number, 2 centred: true, false, an error), formula, link. */
export type GridCell = readonly [
  column: number,
  text: string,
  kind: number,
  formula?: string | null,
  link?: string | null,
];
/** A thousand rows: their cells, and each area's style as [style, top, left, bottom, right]. */
export type GridBlock = {
  rows: readonly (readonly [row: number, cells: readonly GridCell[]])[];
  areas: readonly (readonly [number, number, number, number, number])[];
  /** [row, column, start, end, colour, gradient, only the bar], start and end from 0 to 1. */
  bars?: readonly (readonly [
    number,
    number,
    number,
    number,
    string,
    number,
    number,
  ])[];
  /** [row, column, set, level, only the icon]. */
  icons?: readonly (readonly [number, number, string, number, number])[];
};
/** A sheet's shape. Sizes come as runs: [how many, pixels]; 0 is hidden. */
export type GridSheet = {
  widths: readonly (readonly [number, number])[];
  heights: readonly (readonly [number, number])[];
  /** [top, left, bottom, right]. */
  merges: readonly (readonly [number, number, number, number])[];
  /** Frozen rows and columns. */
  freeze: readonly [number, number];
  gridlines: boolean;
  rtl: boolean;
  styles: readonly GridStyle[];
  pictures: readonly {
    file: string;
    x: number;
    y: number;
    w: number;
    h: number;
    alt: string;
  }[];
};
/** A sheet as its tab lists it. */
export type GridSheetInfo = {
  id: string;
  name: string;
  /** The tab's colour. */
  tab?: string | null;
  rows: number;
  columns: number;
  /** Rows in the whole sheet; more than `rows` when it was cut. Null: more, and nobody counted. */
  total: number | null;
  blocks: number;
  /** It has columns past `columns`. */
  moreColumns?: boolean;
  /** It has pictures or charts that aren't in the copy. */
  morePictures?: boolean;
};
/** A workbook's viewing copy: its parts are at `<base>-<id>.json`, as the host's converter wrote them. */
export type GridCopy = {
  base: string;
  sheets: readonly GridSheetInfo[];
  /** The sheet it opens on. */
  active: number;
};
/** Rows the viewer or the app read itself: a CSV, or a workbook with no copy. */
export type GridTables = {
  tables: readonly {
    name: string;
    /** The first names the columns. */
    rows: readonly (readonly string[])[];
    /** Data rows in the whole table; null when it was cut and nobody counted. */
    total: number | null;
  }[];
};
type GridSource = {
  sheets: readonly GridSheetInfo[];
  active: number;
  /** Rows at the top of each sheet that name its columns: not counted as rows of data. */
  heads: number;
  sheet: (id: string) => Promise<GridSheet>;
  /** The `number`th thousand rows, from 1. */
  block: (id: string, number: number) => Promise<GridBlock>;
  picture: (file: string) => string;
};

const BLOCK_ROWS = 1_000;
/** Columns shown of rows the viewer read itself; a made copy stops at as many. */
const MAX_COLUMNS = 1_000;
const WIDTH = 64;
const HEIGHT = 20;
const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
/** Rows and columns drawn past each edge of the view, and the step the window moves in. */
const ROWS_AHEAD = 8;
const COLUMNS_AHEAD = 2;
/** Below this the chosen cell's line sits under the sheet, only while a cell is chosen. */
const LINE_ABOVE_FROM = 640;

function copySource({ base, ...book }: GridCopy): GridSource {
  const read = async <T,>(name: string): Promise<T> => {
    const response = await fetch(`${base}-${name}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  };
  return {
    ...book,
    heads: 0,
    sheet: (id) => read<GridSheet>(`${id}.json`),
    block: (id, number) => read<GridBlock>(`${id}-b${number}.json`),
    picture: (file) => `${base}-${file}`,
  };
}

/**
 * A cell that is an amount as a sheet shows one: an optional sign, currency mark and accounting
 * parentheses (balanced), digits plain or grouped in threes or the Indian lakh pattern, decimals,
 * then an optional percent ("1,840", "-3.5", "₹2,350", "1,00,000", "(1,234.50)", "12%", ".5").
 * Phone numbers and ids stay text: a leading zero or "+", or ten digits or more ungrouped.
 */
const AMOUNT =
  /^[-]?[₹$€£¥]?\s?(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3}|\d+)?(?:\.\d+)?%?$/;
function isAmount(raw: string): boolean {
  const paren = raw.startsWith("(") && raw.endsWith(")");
  const cell = paren ? raw.slice(1, -1).trim() : raw;
  if (!/\d/.test(cell) || /[()]/.test(cell) || cell.startsWith("+"))
    return false;
  const digits = cell.replace(/^[-]?[₹$€£¥]?\s?/, "");
  if (/^0\d/.test(digits)) return false;
  if (/^\d{10,}$/.test(digits)) return false;
  return AMOUNT.test(cell);
}

/**
 * Plain rows as sheets: the first row bold and frozen, amounts and the heads of columns of them set
 * to the right, each column as wide as its longest value needs.
 */
function tablesSource({ tables }: GridTables): GridSource {
  const shaped = tables.map(({ rows }) => {
    const widest = rows.reduce((most, row) => Math.max(most, row.length), 0);
    const columns = Math.min(widest, MAX_COLUMNS);
    const widths: [number, number][] = [];
    const numeric: boolean[] = [];
    const sample = rows.slice(0, BLOCK_ROWS);
    for (let column = 0; column < columns; column++) {
      let longest = 0;
      let filled = false;
      let amounts = true;
      sample.forEach((row, index) => {
        const text = row[column] ?? "";
        if (!text) return;
        longest = Math.max(
          longest,
          ...text
            .split("\n", 4)
            .map((line) =>
              measure(line.slice(0, 80), index === 0 ? HEAD : PLAIN),
            ),
        );
        if (index === 0) return;
        filled = true;
        amounts &&= isAmount(text.trim());
      });
      numeric.push(filled && amounts);
      widths.push([1, Math.round(clamp(longest + 16, WIDTH, 360))]);
    }
    return { rows, columns, widths, numeric, more: widest > columns };
  });
  const of = (id: string) => shaped[Number(id)]!;
  return {
    sheets: tables.map(({ name, rows, total }, index) => ({
      id: String(index),
      name,
      rows: rows.length,
      columns: shaped[index]!.columns,
      moreColumns: shaped[index]!.more,
      total: total === null ? null : rows.length ? total + 1 : 0,
      blocks: Math.max(1, Math.ceil(rows.length / BLOCK_ROWS)),
    })),
    active: 0,
    heads: 1,
    sheet: async (id) => ({
      widths: of(id).widths,
      heights: [[of(id).rows.length, HEIGHT]],
      merges: [],
      freeze: [Math.min(1, of(id).rows.length), 0],
      gridlines: true,
      rtl: false,
      styles: [PLAIN, HEAD, { ...HEAD, h: "right" }],
      pictures: [],
    }),
    block: async (id, number) => {
      const { rows, numeric, columns } = of(id);
      const top = (number - 1) * BLOCK_ROWS;
      const part = rows.slice(top, top + BLOCK_ROWS);
      return {
        rows: part.map((row, index) => [
          top + index,
          // Words in a column of amounts stay words: only an amount is held to a number's room.
          row.slice(0, columns).flatMap((text, column): GridCell[] => {
            const amount = numeric[column] && isAmount(text.trim());
            return text ? [[column, text, amount ? 1 : 0]] : [];
          }),
        ]),
        areas: [
          ...(top === 0
            ? numeric.map(
                (amounts, column) =>
                  [amounts ? 2 : 1, 0, column, 0, column] as const,
              )
            : []),
          [0, Math.max(1, top), 0, top + part.length - 1, columns - 1],
        ],
      };
    },
    picture: () => "",
  };
}

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
const PLAIN: GridStyle = { font: "Calibri", size: 11 };
const HEAD: GridStyle = { ...PLAIN, bold: 1 };

// ── Type ────────────────────────────────────────────────────────────────────────────────────────

const SERIF =
  /^(times|cambria|caladea|georgia|garamond|book antiqua|palatino|century|bodoni|constantia|liberation serif|noto serif)/i;
const MONO = /mono|courier|consolas|menlo|lucida console/i;
const stacks = new Map<string, string>();
/** A file's font, then one of the same widths when this device doesn't have it. */
function fontStack(name = "Calibri"): string {
  const known = stacks.get(name);
  if (known) return known;
  const like = MONO.test(name)
    ? '"Liberation Mono", ui-monospace, monospace'
    : SERIF.test(name)
      ? /cambria/i.test(name)
        ? "Caladea, serif"
        : "serif"
      : /arial|helvetica|liberation sans/i.test(name)
        ? "Arial, Arimo, sans-serif"
        : "Carlito, sans-serif";
  const stack = `"${name.replace(/["\\]/g, "")}", ${like}`;
  stacks.set(name, stack);
  return stack;
}

const px = (points: number | undefined) => ((points ?? 11) * 4) / 3;

let pen: CanvasRenderingContext2D | null | undefined;
const measured = new Map<string, number>();
/** How wide `text` draws at 100%, in pixels. */
function measure(text: string, style: GridStyle): number {
  if (typeof document === "undefined") return text.length * 7.5;
  pen ??= document.createElement("canvas").getContext("2d");
  if (!pen) return text.length * 7.5;
  const font = `${style.italic ? "italic " : ""}${style.bold ? "bold " : ""}${px(style.size)}px ${fontStack(style.font)}`;
  const key = `${font}|${text}`;
  const known = measured.get(key);
  if (known !== undefined) return known;
  pen.font = font;
  const { width } = pen.measureText(text);
  if (measured.size > 20_000) measured.clear();
  measured.set(key, width);
  return width;
}

let fontsLoaded = 0;
/** Counts the times fonts finished loading: text measured before that is measured again. */
function useFontsLoaded(): number {
  return React.useSyncExternalStore(
    React.useCallback((changed: () => void) => {
      const loaded = () => {
        measured.clear();
        fontsLoaded += 1;
        changed();
      };
      document.fonts.addEventListener("loadingdone", loaded);
      return () => document.fonts.removeEventListener("loadingdone", loaded);
    }, []),
    () => fontsLoaded,
    () => 0,
  );
}

/**
 * A number as its column has room for it. A clipped number reads as another number, so one that
 * doesn't fit loses decimals when it has no format of its own, and is otherwise all "#", as a
 * spreadsheet shows it; the cell's line has the whole of it.
 */
function fitNumber(text: string, room: number, style: GridStyle): string {
  // A font this device draws a little wider than the file's own is not a number that doesn't fit:
  // `squeeze` closes it up.
  const space = room * 1.06;
  if (measure(text, style) <= space) return text;
  const plain = /^-?\d+\.\d+$/.test(text) ? text : null;
  if (plain) {
    const point = plain.indexOf(".");
    for (let places = plain.length - point - 2; places >= 0; places--) {
      const shorter = Number(plain).toFixed(places);
      if (measure(shorter, style) <= space) return shorter;
    }
  }
  return "#".repeat(Math.max(1, Math.floor(room / measure("#", style))));
}

/** The space between a number's characters, in pixels, that keeps all of it, its sign too, in `room`. */
function squeeze(text: string, room: number, style: GridStyle): number {
  const over = measure(text, style) - room;
  return over > 0 && text ? -over / text.length : 0;
}

// ── Where things are ────────────────────────────────────────────────────────────────────────────

/** Where each row or column starts, at 100%; the last entry is where they end. */
type Axis = { starts: Float64Array; count: number };

/** An axis of `count` lines from their runs, then blank ones until it is `least` pixels long. */
function axisOf(
  runs: readonly (readonly [number, number])[],
  count: number,
  blank: number,
  least: number,
): Axis {
  let size = 0;
  let known = 0;
  for (const [many, each] of runs) {
    const taken = Math.min(many, count - known);
    size += taken * each;
    known += taken;
  }
  size += (count - known) * blank;
  const extra = Math.max(0, Math.ceil((least - size) / blank));
  const starts = new Float64Array(count + extra + 1);
  let at = 0;
  let line = 0;
  for (const [many, each] of runs)
    for (let i = 0; i < many && line < count; i++) {
      starts[line++] = at;
      at += each;
    }
  for (; line < count + extra; line++) {
    starts[line] = at;
    at += blank;
  }
  starts[line] = at;
  return { starts, count: count + extra };
}

/** The line `at` pixels along falls in: the last that starts at or before it. */
function lineAt({ starts, count }: Axis, at: number): number {
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid]! <= at) low = mid;
    else high = mid - 1;
  }
  return low;
}
const sizeOf = ({ starts }: Axis, line: number) =>
  starts[line + 1]! - starts[line]!;

/** A column's letters: 0 is A, 26 is AA. */
function columnName(column: number): string {
  let name = "";
  for (let n = column + 1; n > 0; n = Math.floor((n - 1) / 26))
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

type Merge = readonly [number, number, number, number];
/** A block, laid out for drawing a row at a time. */
type Laid = {
  cells: Map<number, readonly GridCell[]>;
  /** Each row's styles from left to right: [style, left, right]. */
  styles: (readonly (readonly [number, number, number])[])[];
  /** The columns each row's merged cells take: [left, right]. */
  merged: Map<number, [number, number][]>;
  bars: Map<string, NonNullable<GridBlock["bars"]>[number]>;
  icons: Map<string, NonNullable<GridBlock["icons"]>[number]>;
};

function layOut(block: GridBlock, top: number, merges: readonly Merge[]): Laid {
  const styles: [number, number, number][][] = [];
  for (const [style, from, left, to, right] of block.areas)
    for (let row = from; row <= to; row++)
      (styles[row - top] ??= []).push([style, left, right]);
  for (const row of styles) row?.sort((a, b) => a[1] - b[1]);
  const merged = new Map<number, [number, number][]>();
  for (const [from, left, to, right] of merges)
    for (
      let row = Math.max(from, top);
      row <= Math.min(to, top + BLOCK_ROWS - 1);
      row++
    ) {
      const known = merged.get(row);
      if (known) known.push([left, right]);
      else merged.set(row, [[left, right]]);
    }
  return {
    cells: new Map(block.rows),
    styles,
    merged,
    bars: new Map(block.bars?.map((bar) => [`${bar[0]}:${bar[1]}`, bar])),
    icons: new Map(block.icons?.map((icon) => [`${icon[0]}:${icon[1]}`, icon])),
  };
}

const NONE: GridStyle = {};
function styleAt(
  laid: Laid | undefined,
  row: number,
  column: number,
  styles: readonly GridStyle[],
): GridStyle {
  for (const [style, left, right] of laid?.styles[row % BLOCK_ROWS] ?? [])
    if (column >= left && column <= right) return styles[style] ?? NONE;
  return NONE;
}
const cellAt = (laid: Laid | undefined, row: number, column: number) =>
  laid?.cells.get(row)?.find((cell) => cell[0] === column);

// ── Drawing a cell ──────────────────────────────────────────────────────────────────────────────

const border = (edge: Edge | undefined, zoom: number) =>
  edge
    ? `${edge[1] === "double" ? 3 : Math.max(1, edge[0] * Math.min(1, zoom))}px ${edge[1]} ${edge[2] ?? "currentColor"}`
    : undefined;

type Box = { x: number; y: number; w: number; h: number };

/** A cell's fill and borders, over the gridlines round it. */
function CellBox({
  box: { x, y, w, h },
  style,
  far = style,
  bar,
  zoom,
}: {
  box: Box;
  style: GridStyle;
  /** The last cell of a merged one, whose right and bottom edges it takes. */
  far?: GridStyle;
  bar?: NonNullable<GridBlock["bars"]>[number];
  zoom: number;
}) {
  if (!style.fill && !style.bt && !style.bl && !far.br && !far.bb && !bar)
    return null;
  return (
    <div
      aria-hidden
      className="absolute box-border"
      style={{
        insetInlineStart: x - 1,
        top: y - 1,
        width: w + 1,
        height: h + 1,
        background: style.fill ?? undefined,
        borderTop: border(style.bt, zoom),
        borderRight: border(far.br, zoom),
        borderBottom: border(far.bb, zoom),
        borderLeft: border(style.bl, zoom),
      }}
    >
      {bar ? (
        <div
          className="absolute inset-y-0.5"
          style={{
            insetInlineStart: `${bar[2] * 100}%`,
            width: `${(bar[3] - bar[2]) * 100}%`,
            background: bar[5]
              ? `linear-gradient(to right, ${bar[4]}, color-mix(in srgb, ${bar[4]} 20%, white))`
              : bar[4],
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * Where a cell's words sit: as its format says, else a number to the right, true, false or an error
 * in the middle, and text at the side it is read from. Sides are the page's own, in a sheet laid out
 * from the right too.
 */
function sideOf(cell: GridCell | undefined, style: GridStyle) {
  if (style.h && style.h !== "justify") return style.h;
  if (cell?.[2] === 1) return "right";
  if (cell?.[2] === 2) return "center";
  return RTL.test(cell?.[1] ?? "") ? "right" : "left";
}

/** A cell's words, in the room they have. */
function CellText({
  cell,
  style,
  box: { x, y, w, h },
  icon,
  only,
  zoom,
  room = w,
}: {
  cell: GridCell | undefined;
  style: GridStyle;
  /** Where the words may show: over empty neighbours when they don't wrap. */
  box: Box;
  icon?: NonNullable<GridBlock["icons"]>[number];
  /** A bar or an icon stands in for the value. */
  only?: boolean;
  zoom: number;
  /** The cell's own width, which a number has to fit. */
  room?: number;
}) {
  const [column, raw = "", kind = 0, , link] = cell ?? [icon?.[1] ?? 0];
  const align = sideOf(cell, style);
  const indent = (style.indent ?? 0) * zoom;
  // A number stays on one line, wrapped cell or not: its last digits alone read as another number.
  const number = kind === 1 && !style.turn;
  const wrap = style.wrap && !number;
  const inner = room / zoom - 6 - (style.indent ?? 0) - (icon ? 18 : 0);
  const text = only
    ? ""
    : number
      ? fitNumber(raw, inner, style)
      : wrap
        ? raw
        : raw.replace(/\n/g, " ");
  const turn = style.turn ?? 0;
  const words = (
    <span
      className={cn(
        "min-w-0",
        wrap ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre",
        style.h === "justify" && "text-justify",
      )}
      style={
        turn === 90
          ? { writingMode: "vertical-rl", rotate: "180deg" }
          : turn === 270
            ? { writingMode: "vertical-rl" }
            : turn
              ? { rotate: `${-turn}deg` }
              : number
                ? { letterSpacing: squeeze(text, inner, style) * zoom }
                : undefined
      }
      // A cell of Arabic or Hebrew reads from its own side unless the file says where it sits.
      dir="auto"
    >
      {link && SAFE_LINK.test(link) ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          title={link}
          className="underline"
        >
          {text}
        </a>
      ) : (
        text
      )}
    </span>
  );
  return (
    <div
      role="gridcell"
      aria-colindex={column + 1}
      className="absolute box-border flex overflow-clip"
      style={{
        insetInlineStart: x,
        top: y,
        width: w,
        height: h,
        paddingLeft: 3 * zoom + (align === "right" ? 0 : indent),
        paddingRight: 3 * zoom + (align === "right" ? indent : 0),
        alignItems:
          style.v === "top"
            ? "flex-start"
            : style.v === "middle"
              ? "center"
              : "flex-end",
        justifyContent: align,
        textAlign: style.h === "justify" ? undefined : align,
        color: style.ink ?? undefined,
        fontFamily: fontStack(style.font),
        fontSize: px(style.size) * zoom,
        lineHeight: 1.22,
        fontWeight: style.bold ? 700 : undefined,
        fontStyle: style.italic ? "italic" : undefined,
        textDecorationLine:
          [style.under && "underline", style.strike && "line-through"]
            .filter(Boolean)
            .join(" ") || undefined,
      }}
    >
      {icon ? <CellIcon icon={icon} zoom={zoom} /> : null}
      {words}
    </div>
  );
}

const SAFE_LINK = /^(https?:|mailto:|tel:)/i;
const RTL = /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u;

const BAD_TO_GOOD = {
  3: ["text-destructive", "text-warning", "text-success"],
  4: ["text-destructive", "text-warning", "text-warning", "text-success"],
  5: [
    "text-destructive",
    "text-warning",
    "text-warning",
    "text-warning",
    "text-success",
  ],
} as Record<number, readonly string[]>;
const ARROWS: Record<number, readonly LucideIcon[]> = {
  3: [ArrowDownIcon, ArrowRightIcon, ArrowUpIcon],
  4: [ArrowDownIcon, ArrowDownRightIcon, ArrowUpRightIcon, ArrowUpIcon],
  5: [
    ArrowDownIcon,
    ArrowDownRightIcon,
    ArrowRightIcon,
    ArrowUpRightIcon,
    ArrowUpIcon,
  ],
};

/** The mark an icon rule puts before a value: which one, by its set and how high the value is. */
function CellIcon({
  icon: [, , set, level],
  zoom,
}: {
  icon: NonNullable<GridBlock["icons"]>[number];
  zoom: number;
}) {
  const count = Number(set[0]) || 3;
  const size = 14 * zoom;
  const colour = BAD_TO_GOOD[count]?.[level] ?? "text-black/60";
  const mark = (Icon: LucideIcon, className: string, solid = false) => (
    <Icon
      aria-hidden
      className={cn("me-auto shrink-0 self-center", className)}
      style={{ width: size, height: size }}
      fill={solid ? "currentColor" : "none"}
    />
  );
  if (/Rating|Quarters|Boxes/.test(set)) {
    // How full: bars, a pie or a box.
    const share = count > 1 ? level / (count - 1) : 1;
    return (
      <span
        aria-hidden
        className={cn(
          "me-auto shrink-0 self-center border border-black/60",
          /Quarters/.test(set) && "rounded-full",
        )}
        style={{
          width: size,
          height: size,
          background: /Quarters/.test(set)
            ? `conic-gradient(currentColor ${share * 360}deg, transparent 0)`
            : `linear-gradient(to top, currentColor ${share * 100}%, transparent 0)`,
        }}
      />
    );
  }
  if (/Arrows/.test(set))
    return mark(
      ARROWS[count]?.[level] ?? ArrowRightIcon,
      /Gray/.test(set) ? "text-black/60" : colour,
    );
  if (/Flags/.test(set)) return mark(FlagIcon, colour, true);
  if (/Signs/.test(set))
    return mark(
      [DiamondIcon, TriangleIcon, CircleIcon][level] ?? CircleIcon,
      colour,
      true,
    );
  if (/Symbols/.test(set))
    return mark(
      [XIcon, TriangleAlertIcon, CheckIcon][level] ?? CheckIcon,
      colour,
    );
  if (/Smilies/i.test(set))
    return mark([FrownIcon, MehIcon, SmileIcon][level] ?? MehIcon, colour);
  if (/Stars/.test(set))
    return mark(
      level === 1 ? StarHalfIcon : StarIcon,
      "text-warning",
      level > 0,
    );
  if (/Triangles/.test(set))
    return mark(
      level === 1 ? MinusIcon : TriangleIcon,
      cn(colour, level === 0 && "rotate-180"),
      level !== 1,
    );
  if (/RedToBlack/.test(set))
    return mark(
      CircleIcon,
      [
        "text-black",
        "text-black/40",
        "text-destructive/50",
        "text-destructive",
      ][level] ?? "text-black",
      true,
    );
  return mark(CircleIcon, colour, true);
}

// ── A row ───────────────────────────────────────────────────────────────────────────────────────

type Lines = { from: number; to: number };

const GridRow = React.memo(function GridRow({
  row,
  laid,
  columns,
  axis,
  styles,
  y,
  height,
  origin,
  zoom,
  rtl,
}: {
  row: number;
  laid: Laid | undefined;
  columns: Lines;
  axis: Axis;
  styles: readonly GridStyle[];
  y: number;
  height: number;
  /** Where the pane starts along the sheet, at 100%. */
  origin: number;
  zoom: number;
  rtl: boolean;
}) {
  if (!laid) return null;
  const cells = laid.cells.get(row) ?? [];
  const merged = laid.merged.get(row) ?? [];
  const inMerge = (column: number) =>
    merged.some(([left, right]) => column >= left && column <= right);
  const start = (column: number) => (axis.starts[column]! - origin) * zoom;

  const boxes: React.ReactNode[] = [];
  for (const [index, left, right] of laid.styles[row % BLOCK_ROWS] ?? []) {
    const style = styles[index] ?? NONE;
    if (!style.fill && !style.bt && !style.br && !style.bb && !style.bl)
      continue;
    for (
      let column = Math.max(left, columns.from);
      column <= Math.min(right, columns.to);
      column++
    ) {
      const w = sizeOf(axis, column) * zoom;
      if (!w || inMerge(column)) continue;
      boxes.push(
        <CellBox
          key={column}
          box={{ x: start(column), y, w, h: height }}
          style={style}
          zoom={zoom}
        />,
      );
    }
  }

  const texts: React.ReactNode[] = [];
  const drawn = new Set<number>();
  cells.forEach((cell, index) => {
    const [column, , kind] = cell;
    // One before the view may still run into it, over empty cells.
    const before =
      column < columns.from &&
      (cells[index + 1]?.[0] ?? Infinity) > columns.from;
    if ((column < columns.from && !before) || column > columns.to) return;
    const w = sizeOf(axis, column) * zoom;
    if (!w || inMerge(column)) return;
    drawn.add(column);
    const style = styleAt(laid, row, column, styles);
    const key = `${row}:${column}`;
    const bar = laid.bars.get(key);
    const icon = laid.icons.get(key);
    if (bar)
      boxes.push(
        <CellBox
          key={`bar${column}`}
          box={{ x: start(column), y, w, h: height }}
          style={NONE}
          bar={bar}
          zoom={zoom}
        />,
      );
    let x = start(column);
    let wide = w;
    if (kind === 0 && !style.wrap && !style.turn && style.h !== "justify") {
      // Words run over the empty cells beside them, up to the next full or merged one.
      const side = sideOf(cell, style);
      // Along the sheet, which may run from the right.
      const align =
        rtl && side !== "center" ? (side === "left" ? "right" : "left") : side;
      const stops = merged.flatMap(([left, right]) => [left, right + 1]);
      const next = Math.min(
        cells[index + 1]?.[0] ?? axis.count,
        ...stops.filter((stop) => stop > column),
      );
      const last = Math.max(
        (cells[index - 1]?.[0] ?? -1) + 1,
        ...stops.filter((stop) => stop <= column),
      );
      // No further than they reach, so the empty cells past them stay their own.
      const over = Math.max(0, measure(cell[1], style) * zoom + 8 * zoom - w);
      const ahead = Math.min(over, start(next) - x - w);
      const behind = Math.min(over, x - start(last));
      if (align === "left") wide = w + ahead;
      else if (align === "right") {
        x -= behind;
        wide = w + behind;
      } else {
        const both = Math.min(over / 2, ahead, behind);
        x -= both;
        wide = w + both * 2;
      }
    }
    texts.push(
      <CellText
        key={column}
        cell={cell}
        style={style}
        box={{ x, y, w: wide, h: height }}
        icon={icon}
        only={bar?.[6] === 1 || icon?.[4] === 1}
        zoom={zoom}
        room={w}
      />,
    );
  });
  return (
    <>
      {boxes}
      {texts.length ? (
        <div role="row" aria-rowindex={row + 1} className="contents">
          {texts}
        </div>
      ) : null}
    </>
  );
});

// ── The stage ───────────────────────────────────────────────────────────────────────────────────

/** Props for the lazily loaded grid stage. Internal to `FileViewer`. */
export interface FileViewerGridProps {
  /** A workbook's viewing copy, or tables already read. */
  source: GridCopy | GridTables;
  /** File name, for the sheet's accessible label. */
  name: string;
  /** Where "Download all" leads when a sheet was cut. */
  downloadHref: string;
  /** The viewer's zoom command slot: +/−/0 on the keyboard call it. */
  zoomRef: React.RefObject<((op: "in" | "out" | "reset") => void) | null>;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /** The viewer's key slot: arrows move the chosen cell from anywhere in the viewer. */
  keysRef: React.RefObject<((key: string) => boolean) | null>;
  /** Called when a sheet cannot be read. */
  onError: (error: unknown) => void;
  /** Shown until the first sheet is ready. */
  loading: React.ReactNode;
  /**
   * The sheet it opens on, by name in any case; a name it doesn't have opens the copy's own.
   * @default undefined
   */
  sheet?: string | null;
  /**
   * Words Find opens with on the sheet it opens on, at their first cell. @default undefined
   */
  find?: string | null;
}

/** The index of the sheet called `name`, in any case; `fallback` when none is. */
function sheetIndexOf(
  sheets: readonly { name: string }[],
  name: string | null | undefined,
  fallback: number,
): number {
  const wanted = name?.trim().toLocaleLowerCase();
  if (!wanted) return fallback;
  const index = sheets.findIndex(
    (sheet) => sheet.name.trim().toLocaleLowerCase() === wanted,
  );
  return index === -1 ? fallback : index;
}

type Chosen = readonly [row: number, column: number];
/** Where the reader was on a sheet, kept while the file is open. */
/** Where a sheet was left, at 100%. */
type Place = { top: number; left: number; chosen: Chosen | null };

/** One sheet's parts, read once. */
type SheetParts = {
  shape: Promise<GridSheet>;
  blocks: Map<number, Promise<Laid>>;
  laid: Map<number, Laid>;
  failed: Set<number>;
};

/**
 * `FileViewerGrid` — a workbook's sheets, or a CSV. Rendered by `FileViewer`; not meant to be used
 * on its own.
 *
 * @example
 * <FileViewerGrid source={{ base, sheets, active: 0 }} name="Schedule.xlsx" downloadHref={href} … />
 */
export function FileViewerGrid({
  source: from,
  name,
  downloadHref,
  zoomRef,
  findRef,
  keysRef,
  onError,
  loading,
  sheet: askedSheet,
  find: askedFind,
}: FileViewerGridProps) {
  const source = React.useMemo(
    () => ("base" in from ? copySource(from) : tablesSource(from)),
    [from],
  );
  const [active, setActive] = React.useState(() =>
    sheetIndexOf(source.sheets, askedSheet, source.active),
  );
  // The host's words go to the sheet it opens on, once: another tab opens with no find. A new
  // sheet or new words from the host open there afresh.
  const [seed, setSeed] = React.useState<{
    sheet: string | null;
    words: string | null;
    on: string | null;
    round: number;
  }>(() => ({
    sheet: askedSheet ?? null,
    words: askedFind ?? null,
    on: source.sheets[active]?.id ?? null,
    round: 0,
  }));
  if (
    seed.sheet !== (askedSheet ?? null) ||
    seed.words !== (askedFind ?? null)
  ) {
    // A name it doesn't have opens the workbook's own sheet, as on opening.
    const next = sheetIndexOf(source.sheets, askedSheet, source.active);
    setActive(next);
    setSeed({
      sheet: askedSheet ?? null,
      words: askedFind ?? null,
      on: source.sheets[next]?.id ?? null,
      round: seed.round + 1,
    });
  }
  const { zoom, step } = useStageZoom(zoomRef, STEPS);
  const info = source.sheets[active] ?? source.sheets[0]!;
  const parts = React.useRef(new Map<string, SheetParts>());
  const places = React.useRef(new Map<string, Place>());
  const [shape, setShape] = React.useState<{
    id: string;
    sheet: GridSheet;
  } | null>(null);
  const onErrorRef = React.useRef(onError);
  React.useEffect(() => {
    onErrorRef.current = onError;
  });

  const onPartError = React.useCallback(
    (error: unknown) => onErrorRef.current(error),
    [],
  );

  const partsOf = React.useCallback(
    (id: string) => {
      let known = parts.current.get(id);
      if (!known) {
        known = {
          shape: source.sheet(id),
          blocks: new Map(),
          laid: new Map(),
          failed: new Set(),
        };
        parts.current.set(id, known);
      }
      return known;
    },
    [source],
  );
  React.useEffect(() => {
    let gone = false;
    partsOf(info.id).shape.then(
      (sheet) => {
        if (!gone) setShape({ id: info.id, sheet });
      },
      (error: unknown) => {
        parts.current.delete(info.id);
        if (!gone) onErrorRef.current(error);
      },
    );
    return () => {
      gone = true;
    };
  }, [info.id, partsOf]);

  // The open sheet's tab, in view: a workbook can open on its fortieth.
  const tabRef = React.useRef<HTMLButtonElement | null>(null);
  React.useEffect(() => {
    const tab = tabRef.current;
    const list = tab?.parentElement;
    if (!tab || !list) return;
    // The strip alone: `scrollIntoView` would also move a page this viewer sits in.
    const box = tab.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    if (box.left < view.left) list.scrollLeft += box.left - view.left;
    else if (box.right > view.right) list.scrollLeft += box.right - view.right;
  }, [active]);

  const count = Math.max(0, info.rows - source.heads).toLocaleString();
  const cut = info.total === null || info.total > info.rows;
  const more = [
    ...(info.total === null
      ? [`the first ${count} rows`]
      : cut
        ? [
            `the first ${count} of ${(info.total - source.heads).toLocaleString()} rows`,
          ]
        : []),
    ...(info.moreColumns
      ? [`the first ${info.columns.toLocaleString()} columns`]
      : []),
    ...(info.morePictures ? ["some of the images"] : []),
  ];
  return (
    <div
      data-slot="file-viewer-grid"
      className="flex size-full min-h-0 flex-col bg-card text-card-foreground"
    >
      {shape?.id === info.id ? (
        <Sheet
          key={`${info.id}:${seed.on === info.id ? seed.round : ""}`}
          info={info}
          find={seed.on === info.id ? seed.words : null}
          sheet={shape.sheet}
          parts={partsOf(info.id)}
          source={source}
          label={
            source.sheets.length > 1
              ? `${name}, ${info.name}`
              : `${name} preview`
          }
          zoom={zoom}
          cut={cut}
          places={places.current}
          findRef={findRef}
          keysRef={keysRef}
          onError={onPartError}
        />
      ) : (
        <div className="relative min-h-0 flex-1">{loading}</div>
      )}
      {more.length ? (
        <div
          data-slot="file-viewer-note"
          className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-3 py-2 text-sm"
        >
          <span className="tabular-nums">Showing {more.join(", ")}</span>
          <a
            href={downloadHref}
            download
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0 pointer-coarse:h-11",
            )}
          >
            Download all
          </a>
        </div>
      ) : null}
      <div className="flex h-11 shrink-0 items-center gap-2 border-t border-border px-2 pointer-coarse:h-14">
        {source.sheets.length > 1 ? (
          <Tabs
            value={active}
            onValueChange={(value) => {
              setActive(Number(value));
              setSeed((known) => ({ ...known, on: null }));
            }}
            className="min-w-0 flex-1"
          >
            <TabsList
              data-slot="file-viewer-sheets"
              aria-label={`Sheets in ${name}`}
              className="relative max-w-full justify-start overflow-x-auto bg-transparent scrollbar-none"
            >
              {source.sheets.map((entry, index) => (
                <TabsTrigger
                  key={entry.id}
                  ref={index === active ? tabRef : undefined}
                  value={index}
                  className="shrink-0 px-3 data-active:bg-muted data-active:shadow-none"
                >
                  {entry.name}
                  {entry.tab ? (
                    <span
                      aria-hidden
                      className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full"
                      style={{ background: entry.tab }}
                    />
                  ) : null}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : (
          <span className="flex-1" />
        )}
        <div className="flex shrink-0 items-center">
          <StageZoom zoom={zoom} onStep={step} steps={STEPS} />
        </div>
      </div>
    </div>
  );
}

function Sheet({
  info,
  find: seedWords,
  sheet,
  parts,
  source,
  label,
  zoom,
  cut,
  places,
  findRef,
  keysRef,
  onError,
}: {
  info: GridSheetInfo;
  /** Words Find opens with. Read when it mounts. */
  find: string | null | undefined;
  sheet: GridSheet;
  parts: SheetParts;
  source: GridSource;
  label: string;
  zoom: number;
  cut: boolean;
  places: Map<string, Place>;
  findRef: FileViewerGridProps["findRef"];
  keysRef: FileViewerGridProps["keysRef"];
  /** Rows refused for good: the sheet can't go on. */
  onError: (error: unknown) => void;
}) {
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const place = places.get(info.id);
  const [chosen, setChosen] = React.useState<Chosen | null>(
    place?.chosen ?? null,
  );
  const [view, setView] = React.useState({
    top: (place?.top ?? 0) * zoom,
    left: (place?.left ?? 0) * zoom,
    width: 0,
    height: 0,
  });
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);

  // The scroller's size and place. Its place is set in steps, so a frame that moves the sheet by
  // less than a row draws nothing.
  const look = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const next = {
      top: el.scrollTop,
      left: Math.abs(el.scrollLeft),
      width: el.clientWidth,
      height: el.clientHeight,
    };
    setView((known) =>
      known.width === next.width &&
      known.height === next.height &&
      Math.abs(known.top - next.top) < (ROWS_AHEAD / 2) * 10 &&
      Math.abs(known.left - next.left) < WIDTH / 2 &&
      next.top !== 0 &&
      next.left !== 0
        ? known
        : known.width === next.width &&
            known.height === next.height &&
            known.top === next.top &&
            known.left === next.left
          ? known
          : next,
    );
  }, []);
  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(look);
    observer.observe(el);
    look();
    return () => observer.disconnect();
  }, [look]);

  // ── The sheet's shape ──
  const rowsEdge = (view.height || 0) / zoom;
  const columnsEdge = (view.width || 0) / zoom;
  const rows = React.useMemo(() => {
    const drawings = Math.max(0, ...sheet.pictures.map((p) => p.y + p.h + 8));
    return axisOf(
      sheet.heights,
      info.rows,
      HEIGHT,
      cut ? 0 : Math.max(rowsEdge, drawings),
    );
  }, [sheet, info.rows, cut, rowsEdge]);
  const columns = React.useMemo(() => {
    const drawings = Math.max(0, ...sheet.pictures.map((p) => p.x + p.w + 8));
    return axisOf(
      sheet.widths,
      info.columns,
      WIDTH,
      Math.max(columnsEdge, drawings),
    );
  }, [sheet, info.columns, columnsEdge]);

  const headWidth = Math.round(
    Math.max(36, String(rows.count).length * 8 + 16) * Math.max(0.75, zoom),
  );
  const headHeight = Math.round(22 * Math.max(0.75, zoom));
  // Panes that would fill the view would leave nothing to scroll (a phone): they aren't frozen then.
  const room = {
    width: (view.width - headWidth) / zoom,
    height: (view.height - headHeight) / zoom,
  };
  const frozenRows =
    rows.starts[sheet.freeze[0]]! <= room.height * 0.6 ? sheet.freeze[0] : 0;
  const frozenColumns =
    columns.starts[sheet.freeze[1]]! <= room.width * 0.6 ? sheet.freeze[1] : 0;
  const frozenHeight = rows.starts[frozenRows]!;
  const frozenWidth = columns.starts[frozenColumns]!;

  // ── What is near the view ──
  const stepped = (n: number, by: number) => Math.floor(n / by) * by;
  const nearRows: Lines = {
    from: Math.max(
      frozenRows,
      stepped(lineAt(rows, frozenHeight + view.top / zoom), 4) - ROWS_AHEAD,
    ),
    to: Math.min(
      rows.count - 1,
      stepped(lineAt(rows, (view.top + view.height) / zoom), 4) +
        4 +
        ROWS_AHEAD,
    ),
  };
  const nearColumns: Lines = {
    from: Math.max(
      frozenColumns,
      lineAt(columns, frozenWidth + view.left / zoom) - COLUMNS_AHEAD,
    ),
    to: Math.min(
      columns.count - 1,
      lineAt(columns, (view.left + view.width) / zoom) + COLUMNS_AHEAD,
    ),
  };
  const topRows = React.useMemo(
    () => ({ from: 0, to: frozenRows - 1 }),
    [frozenRows],
  );
  const sideColumns = React.useMemo(
    () => ({ from: 0, to: frozenColumns - 1 }),
    [frozenColumns],
  );
  const mainColumns = React.useMemo(
    () => ({ from: nearColumns.from, to: nearColumns.to }),
    [nearColumns.from, nearColumns.to],
  );

  // ── Its rows, a thousand at a time ──
  const load = React.useCallback(
    (number: number): Promise<Laid> => {
      const known = parts.blocks.get(number);
      if (known) return known;
      const read = source
        .block(info.id, number)
        .then((block) =>
          layOut(block, (number - 1) * BLOCK_ROWS, sheet.merges),
        );
      parts.blocks.set(number, read);
      parts.failed.delete(number);
      read.then(
        (laid) => {
          parts.laid.set(number, laid);
        },
        () => {
          parts.blocks.delete(number);
          parts.failed.add(number);
        },
      );
      return read;
    },
    [parts, source, info.id, sheet.merges],
  );
  // The blocks with a row on screen (hidden rows can put several between its first and last), and
  // both ends of a merged cell that reaches into it.
  const blocksOf = ({ from, to }: Lines): number[] =>
    Array.from(
      { length: Math.max(0, blockOf(to) - blockOf(from) + 1) },
      (_, index) => blockOf(from) + index,
    ).filter((number) => {
      const top = Math.max(from, (number - 1) * BLOCK_ROWS);
      const end = Math.min(to + 1, number * BLOCK_ROWS);
      return rows.starts[end]! > rows.starts[top]!;
    });
  const wanted = [
    ...new Set([
      ...(frozenRows ? blocksOf({ from: 0, to: frozenRows - 1 }) : []),
      ...blocksOf(nearRows),
      ...sheet.merges.flatMap(([top, , bottom]) =>
        top <= nearRows.to && bottom >= nearRows.from
          ? [blockOf(top), blockOf(bottom)]
          : [],
      ),
      ...(chosen ? [blockOf(chosen[0])] : []),
    ]),
  ].filter((number) => number <= info.blocks);
  const wantedKey = wanted.join();
  // Rows find couldn't read, and how often they were asked for again.
  const [unread, setUnread] = React.useState<readonly number[]>([]);
  const [tries, setTries] = React.useState(0);
  React.useEffect(() => {
    if (!view.height) return;
    let gone = false;
    for (const number of wantedKey.split(",").filter(Boolean).map(Number)) {
      if (parts.laid.has(number) || parts.failed.has(number)) continue;
      // Drawn by the sheet on screen now, whoever asked for the rows first.
      load(number).then(
        () => !gone && redraw(),
        (error: unknown) => {
          if (gone) return;
          // The copy was made afresh, or the file is closed to the reader now.
          if (isRefusal(error)) onError(error);
          else redraw();
        },
      );
    }
    return () => {
      gone = true;
    };
  }, [wantedKey, load, parts, view.height, tries, onError]);
  const missing = [
    ...new Set([
      ...wanted.filter((number) => parts.failed.has(number)),
      ...unread,
    ]),
  ];
  const readAgain = () => {
    for (const number of missing) parts.failed.delete(number);
    setUnread([]);
    setTries((n) => n + 1);
  };

  // ── Moving ──
  const mergeAt = React.useCallback(
    (row: number, column: number) =>
      sheet.merges.find(
        ([top, left, bottom, right]) =>
          row >= top && row <= bottom && column >= left && column <= right,
      ),
    [sheet.merges],
  );
  const show = React.useCallback(
    (row: number, column: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      const [, , bottom, right] = mergeAt(row, column) ?? [0, 0, row, column];
      const move = (
        from: number,
        to: number,
        at: number,
        size: number,
      ): number =>
        from < at ? from : to > at + size ? Math.min(from, to - size) : at;
      if (row >= frozenRows)
        el.scrollTop = move(
          (rows.starts[row]! - frozenHeight) * zoom,
          (rows.starts[bottom + 1]! - frozenHeight) * zoom,
          el.scrollTop,
          el.clientHeight - headHeight - frozenHeight * zoom,
        );
      if (column >= frozenColumns) {
        const left = move(
          (columns.starts[column]! - frozenWidth) * zoom,
          (columns.starts[right + 1]! - frozenWidth) * zoom,
          Math.abs(el.scrollLeft),
          el.clientWidth - headWidth - frozenWidth * zoom,
        );
        el.scrollLeft = sheet.rtl ? -left : left;
      }
    },
    [
      mergeAt,
      rows,
      columns,
      frozenRows,
      frozenColumns,
      frozenHeight,
      frozenWidth,
      headHeight,
      headWidth,
      zoom,
      sheet.rtl,
    ],
  );
  const showRef = React.useRef(show);
  React.useEffect(() => {
    showRef.current = show;
  });
  /** The chosen cell's line opens under the sheet on a phone: the cell shows in the room left. */
  const keepInSight = React.useCallback((cell: Chosen) => {
    requestAnimationFrame(() => showRef.current(cell[0], cell[1]));
  }, []);
  const choose = React.useCallback(
    (row: number, column: number) => {
      const merge = mergeAt(row, column);
      const next: Chosen = merge ? [merge[0], merge[1]] : [row, column];
      setChosen(next);
      show(next[0], next[1]);
      keepInSight(next);
    },
    [mergeAt, show, keepInSight],
  );
  const press = (key: string, jump = false): boolean => {
    if (!chosen) return false;
    const [row, column] = chosen;
    const [, , bottom, right] = mergeAt(row, column) ?? [0, 0, row, column];
    /** The next line that shows, past hidden ones. */
    const along = (axis: Axis, from: number, by: 1 | -1) => {
      for (let line = from + by; line >= 0 && line < axis.count; line += by)
        if (sizeOf(axis, line)) return line;
      return from;
    };
    const page = Math.max(
      1,
      Math.floor(view.height / zoom / HEIGHT) - frozenRows - 2,
    );
    const ends = {
      row: Math.max(0, info.rows - 1),
      column: Math.max(0, info.columns - 1),
    };
    const back = sheet.rtl ? "ArrowRight" : "ArrowLeft";
    const on = sheet.rtl ? "ArrowLeft" : "ArrowRight";
    switch (key) {
      case "ArrowUp":
        choose(jump ? 0 : along(rows, row, -1), column);
        return true;
      case "ArrowDown":
        choose(jump ? ends.row : along(rows, bottom, 1), column);
        return true;
      case back:
        choose(row, jump ? 0 : along(columns, column, -1));
        return true;
      case on:
        choose(row, jump ? ends.column : along(columns, right, 1));
        return true;
      case "PageUp":
        choose(Math.max(0, row - page), column);
        return true;
      case "PageDown":
        choose(Math.min(rows.count - 1, bottom + page), column);
        return true;
      case "Home":
        choose(jump ? 0 : row, 0);
        return true;
      case "End":
        choose(jump ? ends.row : row, ends.column);
        return true;
      case "Escape":
        setChosen(null);
        return true;
      default:
        return false;
    }
  };
  const pressRef = React.useRef(press);
  React.useEffect(() => {
    pressRef.current = press;
  });
  React.useEffect(() => {
    keysRef.current = (key) => {
      if (key === "Escape" || !pressRef.current(key)) return false;
      // The keys, and Copy, are the sheet's from here.
      scrollerRef.current?.focus({ preventScroll: true });
      return true;
    };
    return () => {
      keysRef.current = null;
    };
  }, [keysRef]);

  // The reader's place on this sheet, for when they come back to its tab.
  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el || !place) return;
    el.scrollTop = place.top * zoom;
    el.scrollLeft = (sheet.rtl ? -place.left : place.left) * zoom;
    // Once, as the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    places.set(info.id, {
      top: view.top / zoom,
      left: view.left / zoom,
      chosen,
    });
  }, [places, info.id, view.top, view.left, zoom, chosen]);
  // A zoom keeps the same cell at the top.
  const zoomed = React.useRef(zoom);
  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el || zoomed.current === zoom) return;
    const by = zoom / zoomed.current;
    zoomed.current = zoom;
    el.scrollTop *= by;
    el.scrollLeft *= by;
    look();
  }, [zoom, look]);

  // ── Find: one match a cell, in the sheet on screen; hidden rows and columns have none ──
  const axes = React.useRef({ rows, columns });
  React.useEffect(() => {
    axes.current = { rows, columns };
  });
  const search = React.useCallback(
    (
      query: string,
      report: (matches: FileMatch[], done: boolean) => void,
      signal: AbortSignal,
    ) => {
      const matches: FileMatch[] = [];
      let settled = false;
      void (async () => {
        // Cells per kind of match: each kind stops at the cap, and the find at the cap of cells
        // with the words together.
        const kinds = { tight: 0, inside: 0, apart: 0 };
        const lost: number[] = [];
        setUnread([]);
        for (let number = 1; number <= info.blocks; number++) {
          // sequential: in reading order, and a match on the first thousand rows shows at once.
          const laid = await load(number).catch((error: unknown) => {
            if (isRefusal(error) && !signal.aborted) onError(error);
            return isRefusal(error) ? undefined : null;
          });
          if (signal.aborted || laid === undefined) return;
          if (!laid) lost.push(number);
          const { rows, columns } = axes.current;
          const before = matches.length;
          for (const [row, cells] of laid?.cells ?? []) {
            if (!sizeOf(rows, row)) continue;
            for (const [column, text] of cells) {
              if (!sizeOf(columns, column)) continue;
              if (kinds.tight >= MAX_MATCHES) break;
              const inCell: FileMatch[] = [];
              addMatches(text, query, row, inCell);
              if (!inCell.length) continue;
              // One match a cell, of the best kind in it.
              const loose = inCell.some((each) => !each.loose)
                ? undefined
                : inCell.some((each) => each.loose === "inside")
                  ? "inside"
                  : "apart";
              const kind = loose ?? "tight";
              if (kinds[kind] >= MAX_MATCHES) continue;
              kinds[kind]++;
              matches.push({
                at: row,
                start: column,
                end: column,
                ...(loose && { loose }),
              });
            }
          }
          if (kinds.tight >= MAX_MATCHES) break;
          if (matches.length > before) report(matches, false);
        }
        setUnread(lost);
        settled = true;
        report(matches, true);
      })().catch(() => {
        // What it found stands, and the find stops searching, whatever stopped it.
        if (!settled) report(matches, true);
      });
    },
    // A search is run again once the rows it couldn't read are asked for again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [info.blocks, load, tries, onError],
  );
  const find = useFileFind(search, () => nearRows.from, { words: seedWords });
  const { show: openFind } = find;
  React.useEffect(() => {
    findRef.current = openFind;
    return () => {
      findRef.current = null;
    };
  }, [findRef, openFind]);
  const match = find.open ? find.matches[find.current] : undefined;
  const chooseRef = React.useRef(choose);
  React.useEffect(() => {
    chooseRef.current = choose;
  });
  React.useEffect(() => {
    if (match) chooseRef.current(match.at, match.start);
  }, [match]);

  // ── What a press lands on ──
  const onClick = (event: React.MouseEvent) => {
    const el = scrollerRef.current;
    if (!el) return;
    // Words being selected, not a cell being chosen.
    if (!window.getSelection()?.isCollapsed) return;
    const box = el.getBoundingClientRect();
    const x =
      (sheet.rtl
        ? box.left + el.clientWidth - event.clientX
        : event.clientX - box.left) - headWidth;
    const y = event.clientY - box.top - headHeight;
    if (x < 0 || y < 0 || y > el.clientHeight - headHeight) return;
    const row = lineAt(
      rows,
      (y < frozenHeight * zoom ? y : y + el.scrollTop) / zoom,
    );
    const column = lineAt(
      columns,
      (x < frozenWidth * zoom ? x : x + Math.abs(el.scrollLeft)) / zoom,
    );
    const merge = mergeAt(row, column);
    const next: Chosen = merge ? [merge[0], merge[1]] : [row, column];
    setChosen(next);
    if (!chosen && view.width < LINE_ABOVE_FROM) keepInSight(next);
  };

  const laidOf = (row: number) => parts.laid.get(blockOf(row));
  const cell = chosen
    ? cellAt(laidOf(chosen[0]), chosen[0], chosen[1])
    : undefined;
  const above = view.width >= LINE_ABOVE_FROM;
  const line =
    above || chosen ? (
      <CellLine
        chosen={chosen}
        cell={cell}
        unread={
          !chosen || parts.laid.has(blockOf(chosen[0]))
            ? null
            : parts.failed.has(blockOf(chosen[0]))
              ? "failed"
              : "loading"
        }
        above={above}
      />
    ) : null;

  const fonts = useFontsLoaded();
  const pane = (near: Lines, across: Lines, x: number, y: number) => ({
    fonts,
    near,
    across,
    x,
    y,
    rows,
    columns,
    sheet,
    zoom,
    laidOf,
    chosen,
    matches: find.open ? find.matches : NO_MATCHES,
    match,
    picture: source.picture,
  });
  const totalWidth = columns.starts[columns.count]!;
  const totalHeight = rows.starts[rows.count]!;
  const heads = { rows, columns, zoom, chosen, mergeAt };

  return (
    <>
      {above ? line : null}
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollerRef}
          role="grid"
          aria-label={label}
          aria-rowcount={cut && info.total === null ? -1 : (info.total ?? -1)}
          aria-colcount={info.columns}
          aria-readonly
          tabIndex={0}
          dir={sheet.rtl ? "rtl" : "ltr"}
          onScroll={look}
          onClick={onClick}
          onKeyDown={(event) => {
            const jump = event.ctrlKey || event.metaKey;
            if (event.altKey || event.shiftKey) return;
            if (jump && !/^(Arrow|Home|End)/.test(event.key)) return;
            // Escape clears the cell first, then closes the viewer.
            if (!press(event.key, jump)) {
              // The first arrow chooses the cell at the top of the view.
              if (jump || !event.key.startsWith("Arrow")) return;
              setChosen([
                lineAt(rows, frozenHeight + view.top / zoom),
                lineAt(columns, frozenWidth + view.left / zoom),
              ]);
            }
            event.preventDefault();
            event.stopPropagation();
          }}
          onCopy={(event) => {
            if (!cell || !window.getSelection()?.isCollapsed) return;
            event.clipboardData.setData("text/plain", cell[1]);
            event.preventDefault();
          }}
          className="relative isolate grid size-full overflow-auto overscroll-contain bg-white text-black select-text focus-visible:-outline-offset-2"
          style={{
            gridTemplateColumns: headWidth + totalWidth * zoom,
            gridTemplateRows: headHeight + totalHeight * zoom,
          }}
        >
          {view.width ? (
            <>
              {/* The cells that scroll both ways. */}
              <div
                className="relative overflow-clip [grid-area:1/1]"
                style={{
                  marginInlineStart: headWidth + frozenWidth * zoom,
                  marginTop: headHeight + frozenHeight * zoom,
                }}
              >
                <Pane
                  {...pane(nearRows, mainColumns, frozenWidth, frozenHeight)}
                />
              </div>
              {/* The column letters, and frozen rows under them. */}
              <div
                className={cn(
                  "sticky top-0 z-20 self-start overflow-clip bg-white [grid-area:1/1]",
                  frozenRows > 0 && "border-b border-black/30",
                )}
                style={{
                  marginInlineStart: headWidth + frozenWidth * zoom,
                  height: headHeight + frozenHeight * zoom,
                }}
              >
                <ColumnHeads
                  {...heads}
                  across={mainColumns}
                  x={frozenWidth}
                  height={headHeight}
                />
                {frozenRows ? (
                  <div
                    className="absolute inset-0 overflow-clip"
                    style={{ top: headHeight }}
                  >
                    <Pane {...pane(topRows, mainColumns, frozenWidth, 0)} />
                  </div>
                ) : null}
              </div>
              {/* The row numbers, and frozen columns beside them. */}
              <div
                className={cn(
                  "sticky start-0 z-20 justify-self-start overflow-clip bg-white [grid-area:1/1]",
                  frozenColumns > 0 && "border-e border-black/30",
                )}
                style={{
                  marginTop: headHeight + frozenHeight * zoom,
                  width: headWidth + frozenWidth * zoom,
                }}
              >
                <RowHeads
                  {...heads}
                  near={nearRows}
                  y={frozenHeight}
                  width={headWidth}
                />
                {frozenColumns ? (
                  <div
                    className="absolute inset-0 overflow-clip"
                    style={{ insetInlineStart: headWidth }}
                  >
                    <Pane {...pane(nearRows, sideColumns, 0, frozenHeight)} />
                  </div>
                ) : null}
              </div>
              {/* The corner. */}
              <div
                className={cn(
                  "sticky start-0 top-0 z-30 self-start justify-self-start overflow-clip bg-white [grid-area:1/1]",
                  frozenRows > 0 && "border-b border-black/30",
                  frozenColumns > 0 && "border-e border-black/30",
                )}
                style={{
                  width: headWidth + frozenWidth * zoom,
                  height: headHeight + frozenHeight * zoom,
                }}
              >
                <div
                  aria-hidden
                  className={cn(
                    HEAD_SHADE,
                    "absolute start-0 top-0 border-e border-b",
                  )}
                  style={{ width: headWidth, height: headHeight }}
                />
                {frozenColumns ? (
                  <div
                    className="absolute inset-0 overflow-clip"
                    style={{ insetInlineStart: headWidth }}
                  >
                    <ColumnHeads
                      {...heads}
                      across={sideColumns}
                      x={0}
                      height={headHeight}
                    />
                  </div>
                ) : null}
                {frozenRows ? (
                  <div
                    className="absolute inset-0 overflow-clip"
                    style={{ top: headHeight }}
                  >
                    <RowHeads
                      {...heads}
                      near={topRows}
                      y={0}
                      width={headWidth}
                    />
                  </div>
                ) : null}
                {frozenRows && frozenColumns ? (
                  <div
                    className="absolute inset-0 overflow-clip"
                    style={{ insetInlineStart: headWidth, top: headHeight }}
                  >
                    <Pane {...pane(topRows, sideColumns, 0, 0)} />
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
        <FileViewerFindBar find={find} stage={scrollerRef} />
        {missing.length ? (
          <div
            role="status"
            className="absolute inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-capsule border border-popover-border surface-popup bg-popover px-4 py-1.5 text-sm text-popover-foreground shadow-md"
          >
            These rows didn’t load
            <Button
              size="sm"
              className="pointer-coarse:h-11"
              onClick={readAgain}
            >
              Try again
            </Button>
          </div>
        ) : null}
      </div>
      {above ? null : line}
      <StageActions>
        <FindAction find={find} />
      </StageActions>
    </>
  );
}

const NO_MATCHES: readonly FileMatch[] = [];
const blockOf = (row: number) => Math.floor(row / BLOCK_ROWS) + 1;

/** The chosen cell: where it is, its formula and all of its value. */
function CellLine({
  chosen,
  cell,
  unread,
  above,
}: {
  chosen: Chosen | null;
  cell: GridCell | undefined;
  /** Why its rows aren't here yet; null once they are. */
  unread: "loading" | "failed" | null;
  above: boolean;
}) {
  const [, text, , formula, link] = cell ?? [];
  return (
    <div
      data-slot="file-viewer-cell"
      className={cn(
        "relative flex max-h-24 min-h-9 shrink-0 items-start gap-3 overflow-y-auto border-border px-4 py-2 text-small",
        above ? "border-b" : "border-t",
      )}
      aria-live="polite"
    >
      {chosen ? (
        <>
          <span className="min-w-8 shrink-0 font-medium tabular-nums">
            {columnName(chosen[1])}
            {chosen[0] + 1}
          </span>
          {formula ? (
            <span className="max-w-1/2 shrink-0 font-mono wrap-anywhere text-muted-foreground">
              {formula}
            </span>
          ) : null}
          <span className="min-w-0 wrap-anywhere whitespace-pre-wrap select-text">
            {text || (
              <span className="text-muted-foreground">
                {unread === "loading"
                  ? "Loading…"
                  : unread === "failed"
                    ? "Didn't load"
                    : "Empty"}
              </span>
            )}
          </span>
          {link && SAFE_LINK.test(link) ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="ms-auto min-w-0 shrink truncate text-link underline-offset-4 hover:underline"
            >
              {link.replace(/^(https?:\/\/|mailto:|tel:)/i, "")}
            </a>
          ) : null}
        </>
      ) : (
        <span className="text-muted-foreground">
          Choose a cell to see its full value or formula
        </span>
      )}
    </div>
  );
}

/** The shade of the letters and numbers, over the sheet's white: the same in either theme. */
const HEAD_SHADE =
  "border-black/15 bg-white bg-linear-to-b from-black/5 to-black/5";
const HEAD_CELL = cn(
  HEAD_SHADE,
  "absolute box-border flex items-center justify-center font-sans tabular-nums text-black/65 select-none data-chosen:from-success/20 data-chosen:to-success/20 data-chosen:text-black",
);

type Heads = {
  rows: Axis;
  columns: Axis;
  zoom: number;
  chosen: Chosen | null;
  mergeAt: (row: number, column: number) => Merge | undefined;
};

function ColumnHeads({
  columns,
  zoom,
  chosen,
  mergeAt,
  across,
  x,
  height,
}: Heads & { across: Lines; x: number; height: number }) {
  const merge = chosen && mergeAt(chosen[0], chosen[1]);
  const [from, to] = merge
    ? [merge[1], merge[3]]
    : [chosen?.[1] ?? -1, chosen?.[1] ?? -1];
  return (
    <div role="row" className="contents">
      {linesOf(across, columns).map((column) => (
        <div
          key={column}
          role="columnheader"
          aria-colindex={column + 1}
          data-chosen={column >= from && column <= to ? "" : undefined}
          className={cn(HEAD_CELL, "top-0 border-e border-b")}
          style={{
            insetInlineStart: (columns.starts[column]! - x) * zoom,
            width: sizeOf(columns, column) * zoom,
            height,
            fontSize: 12 * Math.max(0.75, zoom),
          }}
        >
          {columnName(column)}
        </div>
      ))}
    </div>
  );
}

function RowHeads({
  rows,
  zoom,
  chosen,
  mergeAt,
  near,
  y,
  width,
}: Heads & { near: Lines; y: number; width: number }) {
  const merge = chosen && mergeAt(chosen[0], chosen[1]);
  const [from, to] = merge
    ? [merge[0], merge[2]]
    : [chosen?.[0] ?? -1, chosen?.[0] ?? -1];
  return linesOf(near, rows).map((row) => (
    <div
      key={row}
      aria-hidden
      data-chosen={row >= from && row <= to ? "" : undefined}
      className={cn(HEAD_CELL, "start-0 border-e border-b")}
      style={{
        top: (rows.starts[row]! - y) * zoom,
        height: sizeOf(rows, row) * zoom,
        width,
        fontSize: 12 * Math.max(0.5, Math.min(zoom, 2)),
      }}
    >
      {row + 1}
    </div>
  ));
}

/** The lines of a stretch that show. */
function linesOf({ from, to }: Lines, axis: Axis): number[] {
  const lines: number[] = [];
  for (let line = from; line <= to; line++)
    if (sizeOf(axis, line)) lines.push(line);
  return lines;
}

/** One pane's cells: gridlines, rows, merged cells, pictures, the find's matches, the chosen cell. */
function Pane({
  near,
  across,
  x,
  y,
  rows,
  columns,
  sheet,
  zoom,
  fonts,
  laidOf,
  chosen,
  matches,
  match,
  picture,
}: {
  near: Lines;
  across: Lines;
  /** Where the pane starts along and down the sheet, at 100%. */
  x: number;
  y: number;
  rows: Axis;
  columns: Axis;
  sheet: GridSheet;
  zoom: number;
  /** Text drawn before its font loaded is drawn again (`useFontsLoaded`). */
  fonts: number;
  laidOf: (row: number) => Laid | undefined;
  chosen: Chosen | null;
  matches: readonly FileMatch[];
  match: FileMatch | undefined;
  picture: (file: string) => string;
}) {
  const boxOf = (
    top: number,
    left: number,
    bottom = top,
    right = left,
  ): Box => ({
    x: (columns.starts[left]! - x) * zoom,
    y: (rows.starts[top]! - y) * zoom,
    w: (columns.starts[right + 1]! - columns.starts[left]!) * zoom,
    h: (rows.starts[bottom + 1]! - rows.starts[top]!) * zoom,
  });
  const start = columns.starts[across.from]!;
  const width =
    (columns.starts[Math.max(across.from, across.to + 1)]! - start) * zoom;
  const top = rows.starts[near.from]!;
  const height = (rows.starts[Math.max(near.from, near.to + 1)]! - top) * zoom;
  const merges = sheet.merges.filter(
    ([from, left, to, right]) =>
      from <= near.to &&
      to >= near.from &&
      left <= across.to &&
      right >= across.from,
  );
  const chosenMerge =
    chosen &&
    merges.find(([from, left]) => from === chosen[0] && left === chosen[1]);
  const chosenBox =
    chosen &&
    (chosenMerge
      ? boxOf(...chosenMerge)
      : chosen[0] >= near.from &&
          chosen[0] <= near.to &&
          chosen[1] >= across.from &&
          chosen[1] <= across.to
        ? boxOf(chosen[0], chosen[1])
        : null);
  return (
    <>
      {sheet.gridlines ? (
        <div aria-hidden>
          {linesOf(across, columns).map((column) => (
            <div
              key={column}
              className="absolute w-px bg-black/10"
              style={{
                insetInlineStart: (columns.starts[column + 1]! - x) * zoom - 1,
                top: (top - y) * zoom,
                height,
              }}
            />
          ))}
          {linesOf(near, rows).map((row) => (
            <div
              key={row}
              className="absolute h-px bg-black/10"
              style={{
                top: (rows.starts[row + 1]! - y) * zoom - 1,
                insetInlineStart: (start - x) * zoom,
                width,
              }}
            />
          ))}
        </div>
      ) : null}
      {linesOf(near, rows).map((row) => (
        <GridRow
          key={`${fonts}-${row}`}
          row={row}
          laid={laidOf(row)}
          columns={across}
          axis={columns}
          styles={sheet.styles}
          y={(rows.starts[row]! - y) * zoom}
          height={sizeOf(rows, row) * zoom}
          origin={x}
          zoom={zoom}
          rtl={sheet.rtl}
        />
      ))}
      {merges.map((merge) => {
        const [from, left, to, right] = merge;
        const laid = laidOf(from);
        const style = styleAt(laid, from, left, sheet.styles);
        const box = boxOf(...merge);
        if (!box.w || !box.h) return null;
        const cell = cellAt(laid, from, left);
        return (
          <React.Fragment key={`${from}:${left}`}>
            {/* Over the gridlines between the cells it joins. */}
            <CellBox
              box={box}
              style={{ ...style, fill: style.fill ?? "white" }}
              far={styleAt(laidOf(to), to, right, sheet.styles)}
              zoom={zoom}
            />
            {cell ? (
              <div role="row" aria-rowindex={from + 1} className="contents">
                <CellText cell={cell} style={style} box={box} zoom={zoom} />
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {sheet.pictures.map((each) => {
        const box = {
          x: (each.x - x) * zoom,
          y: (each.y - y) * zoom,
          w: each.w * zoom,
          h: each.h * zoom,
        };
        if (
          each.x > columns.starts[across.to + 1]! ||
          each.x + each.w < start ||
          each.y > rows.starts[near.to + 1]! ||
          each.y + each.h < top
        )
          return null;
        return (
          <img
            key={each.file}
            src={picture(each.file)}
            alt={each.alt || "Picture in the sheet"}
            draggable={false}
            decoding="async"
            className="absolute max-w-none"
            style={{
              insetInlineStart: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
            }}
          />
        );
      })}
      {matches.map((each) => {
        if (
          each.at < near.from ||
          each.at > near.to ||
          each.start < across.from ||
          each.start > across.to
        )
          return null;
        const merge = merges.find(
          ([from, left]) => from === each.at && left === each.start,
        );
        const box = merge ? boxOf(...merge) : boxOf(each.at, each.start);
        return (
          <div
            key={`${each.at}:${each.start}`}
            aria-hidden
            className={cn(
              "pointer-events-none absolute mix-blend-multiply",
              each === match ? "bg-tag-yellow/60" : "bg-tag-yellow/25",
            )}
            style={{
              insetInlineStart: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
            }}
          />
        );
      })}
      {chosenBox?.w && chosenBox.h ? (
        <div
          aria-hidden
          data-slot="file-viewer-chosen"
          className="pointer-events-none absolute border-2 border-success"
          style={{
            insetInlineStart: chosenBox.x - 1,
            top: chosenBox.y - 1,
            width: chosenBox.w + 1,
            height: chosenBox.h + 1,
          }}
        />
      ) : null}
    </>
  );
}
