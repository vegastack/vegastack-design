// @vegastack icon-tile@0.205.10 sha256-tiAAIFqGEKGelFwxtm1h2LvnQUGqvAbrqOmHp9laLk0=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { FileTileKind } from "@/lib/file-kind";

/* ---
`IconTile` is the one tinted rounded square: a glyph (or a letter) centred on a flat fill, at
`corner-tile` (28% of its size, so a tile's corner grows with it). A tag hue for a record type, a
file's type colour (`file:<kind>`, see `fileTone`), `neutral` for a quiet glyph in a row, `accent`
for the workspace's own colour. `FileTile`, `Logo`'s monogram and every hand-built tile in the
registry draw through it, so one row of mixed tiles shares one corner and one glyph ratio.
--- */

/** The eleven tag hues (`--tag-*`), gray included. */
export type TagHue =
  | "blue"
  | "cyan"
  | "green"
  | "lime"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "magenta"
  | "purple"
  | "gray";

/** What colours a tile: a tag hue, a file's type colour, `neutral` or `accent`. */
export type IconTileTone =
  TagHue | `file:${FileTileKind}` | "neutral" | "accent";

/** The tile sizes, in px. */
export type IconTileSize = 18 | 20 | 24 | 28 | 32 | 36 | 40 | 44;

// Static literals so the class scanner sees every pair: the fill and the ink its glyph takes on it.
const TONE: Record<IconTileTone, string> = {
  neutral: "bg-state-tile text-muted-foreground",
  accent: "bg-primary/12 text-primary-text",
  blue: "bg-tag-blue-subtle text-tag-blue-text",
  cyan: "bg-tag-cyan-subtle text-tag-cyan-text",
  green: "bg-tag-green-subtle text-tag-green-text",
  lime: "bg-tag-lime-subtle text-tag-lime-text",
  yellow: "bg-tag-yellow-subtle text-tag-yellow-text",
  orange: "bg-tag-orange-subtle text-tag-orange-text",
  red: "bg-tag-red-subtle text-tag-red-text",
  pink: "bg-tag-pink-subtle text-tag-pink-text",
  magenta: "bg-tag-magenta-subtle text-tag-magenta-text",
  purple: "bg-tag-purple-subtle text-tag-purple-text",
  gray: "bg-tag-gray-subtle text-tag-gray-text",
  "file:sheet": "bg-file-sheet-subtle text-file-sheet-text",
  "file:pdf": "bg-file-pdf-subtle text-file-pdf-text",
  "file:doc": "bg-file-doc-subtle text-file-doc-text",
  "file:slides": "bg-file-slides-subtle text-file-slides-text",
  "file:image": "bg-file-image-subtle text-file-image-text",
  "file:audio": "bg-file-audio-subtle text-file-audio-text",
  "file:video": "bg-file-video-subtle text-file-video-text",
  "file:archive": "bg-file-archive-subtle text-file-archive-text",
  "file:code": "bg-file-code-subtle text-file-code-text",
  "file:other": "bg-file-other-subtle text-file-other-text",
  "file:page": "bg-file-page-subtle text-file-page-text",
  "file:table": "bg-file-table-subtle text-file-table-text",
  "file:link": "bg-file-link-subtle text-file-link-text",
  "file:folder": "bg-file-folder-subtle text-file-folder-text",
  "file:skill": "bg-file-skill-subtle text-file-skill-text",
};

// The glyph is half the tile; a letter (a monogram) takes the step that fits.
const SIZE: Record<IconTileSize, string> = {
  18: "size-4.5 text-2xs",
  20: "size-5 text-2xs",
  24: "size-6 text-xs",
  28: "size-7 text-xs",
  32: "size-8 text-sm",
  36: "size-9 text-sm",
  40: "size-10 text-base",
  44: "size-11 text-base",
};

/** Props accepted by `IconTile`. */
export interface IconTileProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The glyph (a lucide icon) or a short text, such as a monogram's letter. */
  icon: React.ReactNode;
  /**
   * The tile's colour: a tag hue, a file's type colour (`fileTone(kind)`), `neutral` or `accent`.
   * @default "neutral"
   */
  tone?: IconTileTone;
  /**
   * The tile's size in px. The glyph is half of it; the corner is `corner-tile` (28%).
   * @default 36
   */
  size?: IconTileSize;
  /**
   * What the tile stands for, when nothing beside it says so. Without it the tile is decorative.
   * @default undefined
   */
  label?: string;
}

/**
 * `IconTile` — a tinted rounded square with a centred glyph: a record type, a file kind, a
 * module's mark. Decorative unless `label` is given.
 *
 * @example
 * <IconTile icon={<ListChecksIcon />} tone="green" size={28} />
 *
 * @example
 * <IconTile icon={<FileIcon />} tone={fileTone("spreadsheet")} label="Spreadsheet" />
 */
export function IconTile({
  icon,
  tone = "neutral",
  size = 36,
  label,
  className,
  ...props
}: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      data-tone={tone}
      data-size={size}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      {...props}
      data-icon-tone=""
      className={cn(
        // `&&&`: a button, a menu row and an `ItemMedia` size and grey the icons in them, and a
        // tile's glyph is the tile's.
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-tile leading-none font-semibold select-none [&_svg]:pointer-events-none [&&&_svg]:size-1/2 [&_svg]:shrink-0 [&&&_svg:not([data-icon-tone],[class*='text-'])]:text-inherit",
        TONE[tone],
        SIZE[size],
        className,
      )}
    >
      {icon}
    </span>
  );
}
