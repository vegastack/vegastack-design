// @vegastack file-tile@0.192.0 sha256-ABwNx4gncuvAYX9IO31XUhfSnXaL0C+kbRaUsAoLB9A=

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
glyph (a list of files reads by type: sheets green, PDFs red, video magenta), or `mono`, a soft
neutral tile with a muted silhouette glyph, where colour in a thread stays for state (the composer,
sent files, drafts). A `thumbnail` replaces the glyph with the picture, cover-fit in the same tile.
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
  /**
   * A soft neutral tile with a muted silhouette glyph (threads, the composer).
   * @default false
   */
  mono?: boolean;
  /** A picture of the file, cover-fit in the tile, in place of the glyph. @default undefined */
  thumbnail?: string | null;
  /** The tile's size in px. @default 40 */
  size?: IconTileSize;
}

/**
 * `FileTile` — a file's tile: its type colour and glyph, or `mono` in a thread.
 * Labelled with the kind ("Spreadsheet"); pass `aria-hidden` when the name sits beside it.
 *
 * @example
 * <FileTile contentType={file.contentType} name={file.name} />
 *
 * @example
 * <FileTile kind="folder" size={32} />
 *
 * @example
 * <FileTile name="brief.pdf" mono size={56} />
 */
export function FileTile({
  kind,
  contentType,
  name,
  mono = false,
  thumbnail,
  size = 40,
  className,
  ...props
}: FileTileProps) {
  const shown = resolveKind({ kind, contentType, name });
  const Glyph = fileGlyphOf(shown, { mono });
  return (
    <IconTile
      data-slot="file-tile"
      data-kind={shown}
      data-mono={mono || undefined}
      label={fileLabelOf(shown)}
      size={size}
      tone={mono ? "neutral" : fileTone(shown)}
      icon={
        thumbnail ? (
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <Glyph strokeWidth={mono ? 1.6 : 1.75} />
        )
      }
      {...props}
      className={cn(
        mono && "bg-file-mono text-file-mono-ink [&&&_svg]:size-[42%]",
        className,
      )}
    />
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
  /**
   * The silhouette family (one set in a thread); off, media shows its picture glyph.
   * @default true
   */
  mono?: boolean;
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
  mono = true,
  size = 16,
  className,
  ...props
}: FileGlyphProps) {
  const shown = resolveKind({ kind, contentType, name });
  const Glyph = fileGlyphOf(shown, { mono });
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
