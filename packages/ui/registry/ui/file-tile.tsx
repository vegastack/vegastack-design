// @vegastack file-tile@0.205.10 sha256-ZxrBvBsrZVYxmy/p78Lh/EhlBciaYVjs12LUPj+lXVA=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  fileGlyphOf,
  fileKindOf,
  fileLabelOf,
  fileTone,
  type FileShownKind,
} from "@/lib/file-kind";
import { IconTile, type IconTileSize } from "@/components/ui/icon-tile";

/* ---
`FileTile` is a file's or a Library item's tile: `IconTile` in its type colour with its coloured
glyph (a list of files reads by type: sheets green, PDFs red, video magenta), one look everywhere.
An image or a video shows its `thumbnail` in place of the glyph, cover-fit in the same tile; a document
keeps its glyph. `FileLine` is the tile
with the file's name and its type and size: a file in the composer and one that was sent.
`FileGlyph` is the glyph alone, in the current text colour, for running text and menus.
The kind comes from `kind`, else from `contentType` and `name` (`fileKindOf`).
--- */

function resolveKind({
  kind,
  contentType,
  name,
}: {
  kind?: FileShownKind;
  contentType?: string | null;
  name?: string | null;
}): FileShownKind {
  return kind ?? fileKindOf(contentType, name);
}

/** Props accepted by `FileTile`. */
export interface FileTileProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** An already-known kind (a classifier kind or a Library item type), which skips detection. @default undefined */
  kind?: FileShownKind;
  /** The file's MIME type; missing or generic types fall back to `name`'s extension. @default undefined */
  contentType?: string | null;
  /** The file name, read for its extension when `contentType` does not say. @default undefined */
  name?: string | null;
  /** An image's or a video's own picture, cover-fit in the tile, in place of the glyph; other kinds keep the glyph. @default undefined */
  thumbnail?: string | null;
  /** The tile's size in px. @default 40 */
  size?: IconTileSize;
}

/**
 * `FileTile` — a file's tile: its type colour and glyph.
 * Labelled with the kind ("Spreadsheet"); pass `aria-hidden` when the name sits beside it.
 *
 * @example
 * <FileTile contentType={file.contentType} name={file.name} />
 *
 * @example
 * <FileTile kind="folder" size={32} />
 */
export function FileTile({
  kind,
  contentType,
  name,
  thumbnail,
  size = 40,
  className,
  ...props
}: FileTileProps) {
  const shown = resolveKind({ kind, contentType, name });
  const Glyph = fileGlyphOf(shown);
  // A document's first page is an almost empty square at a tile's size: its glyph says more.
  const pictured = thumbnail && (shown === "image" || shown === "video");
  return (
    <IconTile
      data-slot="file-tile"
      data-kind={shown}
      label={fileLabelOf(shown)}
      size={size}
      tone={fileTone(shown)}
      icon={
        pictured ? (
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <Glyph strokeWidth={1.75} />
        )
      }
      className={className}
      {...props}
    />
  );
}

/** Props accepted by `FileLine`. */
export interface FileLineProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The file's name; it truncates to one line. */
  name: string;
  /** The file's MIME type. @default undefined */
  contentType?: string | null;
  /** Its size, after its type: "4.2 MB". @default undefined */
  size?: string;
  /** Said in place of the type and size: how far it uploaded, that it didn't. @default undefined */
  detail?: React.ReactNode;
}

/**
 * `FileLine` — a file beside its tile: the name, and under it the type and size ("PDF, 4.2 MB"), or
 * `detail`. The caller draws the card round it.
 *
 * @example
 * <FileLine name="Lobby drawings.pdf" contentType="application/pdf" size="4.2 MB" />
 */
export function FileLine({
  name,
  contentType,
  size,
  detail,
  className,
  ...props
}: FileLineProps) {
  const type = fileLabelOf(fileKindOf(contentType, name));
  return (
    <span
      data-slot="file-line"
      className={cn(
        "flex min-w-0 items-center gap-2.5 text-start font-normal",
        className,
      )}
      {...props}
    >
      <FileTile aria-hidden contentType={contentType} name={name} size={36} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-small leading-4.5 font-medium text-foreground">
          {name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {detail ?? (size ? `${type}, ${size}` : type)}
        </span>
      </span>
    </span>
  );
}

/** Props accepted by `FileGlyph`. */
export interface FileGlyphProps extends Omit<
  React.ComponentProps<"svg">,
  "children" | "ref" | "name"
> {
  /** An already-known kind, which skips detection. @default undefined */
  kind?: FileShownKind;
  /** The file's MIME type. @default undefined */
  contentType?: string | null;
  /** The file name, read for its extension. @default undefined */
  name?: string | null;
  /** The glyph's size in px. @default 16 */
  size?: number;
}

/**
 * `FileGlyph` — a file kind's glyph alone, in the current text colour (no tile). Decorative: the
 * file's name beside it says what it is.
 *
 * @example
 * <FileGlyph contentType="application/pdf" name="spec.pdf" />
 */
export function FileGlyph({
  kind,
  contentType,
  name,
  size = 16,
  className,
  ...props
}: FileGlyphProps) {
  const shown = resolveKind({ kind, contentType, name });
  const Glyph = fileGlyphOf(shown);
  return (
    <Glyph
      aria-hidden
      data-slot="file-glyph"
      data-kind={shown}
      width={size}
      height={size}
      strokeWidth={1.75}
      {...props}
      className={cn("shrink-0", className)}
    />
  );
}
