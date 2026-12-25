// @vegastack thumbnail@0.205.10 sha256-WSZ04y/4CoA+ruIgmEna04SDUpPhPEaGJ4gZUMgFjog=

"use client";

import * as React from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@vegastack/design";
import { FileTile } from "@/components/ui/file-tile";
import type { FileShownKind } from "@/lib/file-kind";
/**
 * A tag hue a thumbnail's type takes (COL-33): the `--tag-*` palette, gray included — `Chip`'s
 * hues without `neutral`, spelled out so a thumbnail needs no chip.
 */
export type ThumbnailHue =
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

/**
 * COL-33: the type's flat fill and its icon's ink, the tag chip's own pair (`tag-{hue}-subtle` under
 * `tag-{hue}-text`, AA-gated in `contrast-check.mjs`). Static literals, so the scanner sees them.
 */
const HUE_CLASSES: Record<ThumbnailHue, string> = {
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
};

/** Props accepted by `Thumbnail`. */
export interface ThumbnailProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /**
   * The image URL. Empty, missing or failing to load shows `fallback` instead.
   * @default undefined
   */
  src?: string | null;
  /**
   * The image's text alternative. Pass `""` when the name sits right next to it (a list row, a
   * card title), so the image is decorative.
   */
  alt: string;
  /**
   * What shows when there is no image, or it fails to load — the app's brand mark, an icon.
   * @default <ImageIcon />
   */
  fallback?: React.ReactNode;
  /**
   * Candidate sources for the browser to pick from (`"a.webp 480w, b.webp 1280w"`), with `sizes`.
   * @default undefined
   */
  srcSet?: string;
  /**
   * Which `srcSet` width the thumbnail renders at.
   * @default undefined
   */
  sizes?: string;
  /**
   * A tiny preview of the image as a data URL (a 16px blur): a blurred cover under the image
   * until it has loaded.
   * @default undefined
   */
  placeholder?: string;
  /**
   * `sm` is 32px (a list row), `default` is 48px (a card). `video` is fluid: as wide as its box,
   * 16:9 (a video still in a strip, a slide), on the block corner.
   * @default "default"
   */
  size?: "sm" | "default" | "video";
  /**
   * What file this is. Until the image loads, and when there is none, the thumbnail is the file's
   * `FileTile`: its type colour and glyph (DS-2.21), so a grid that is still loading reads by type.
   * Wins over `hue`; a blur `placeholder` wins over it while loading.
   * @default undefined
   */
  kind?: FileShownKind;
  /**
   * @deprecated For a file, use `kind` (drawn by `FileTile`). Retired in R2.
   * The hue of what this is — a file's kind (`FILE_KIND_HUE`), a record's type. Until the image
   * loads, and when there is none, the thumbnail is a flat fill in this tag hue with `fallback` (the
   * type's icon) in its ink, so a grid that is still loading reads by type instead of as grey
   * boxes. Without it the wait is `muted` (or the `placeholder` blur).
   * @default undefined
   */
  hue?: ThumbnailHue;
}

/**
 * `Thumbnail` — a small, rounded, cover-fit image with a fallback for records that have none
 * (or whose image fails to load). 32px in a list row, 48px in a card, or fluid 16:9 (`video`) for a
 * still or a slide. With a `hue` it waits in its
 * type's colour: a flat tag-hue fill and the type's icon until the image arrives (COL-33).
 *
 * @example
 * <Thumbnail src={family.imageUrl} alt="" fallback={<BrandMark />} size="sm" />
 *
 * @example
 * <Thumbnail src={file.url480} srcSet={file.srcset} sizes="48px" placeholder={file.blur} alt="" />
 *
 * @example
 * <Thumbnail src={frame.src} size="video" alt="" fallback={<ImageOffIcon />} />
 *
 * @example
 * <Thumbnail src={sheet.thumb} kind="spreadsheet" alt="" />
 */
export function Thumbnail({
  src,
  alt,
  fallback,
  srcSet,
  sizes,
  placeholder,
  size = "default",
  hue: hueProp,
  kind,
  className,
  ...props
}: ThumbnailProps) {
  const hue = kind ? undefined : hueProp;
  // State is keyed by the candidate set (src + srcSet): a new src or srcSet gets its own attempt
  // after a failure, and shows its placeholder again until it loads.
  const candidate = src ? `${src} ${srcSet ?? ""}` : null;
  const [failed, setFailed] = React.useState<string | null>(null);
  const showImage = !!candidate && failed !== candidate;
  // An image that loaded or failed before hydration fires no event for React, so the element is
  // read on mount too.
  const [loaded, setLoaded] = React.useState<string | null>(null);
  // COL-33: the type's fill stands in until the image has loaded (a blur `placeholder` wins).
  const waiting = showImage && loaded !== candidate;
  const imgRef = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (!img?.complete || !img.currentSrc || !candidate) return;
      if (img.naturalWidth > 0) setLoaded(candidate);
      else setFailed(candidate);
    },
    [candidate],
  );
  return (
    <span
      data-slot="thumbnail"
      data-size={size}
      data-fallback={showImage ? undefined : ""}
      data-hue={hue}
      data-kind={kind}
      data-loading={waiting ? "" : undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
        hue ? HUE_CLASSES[hue] : "bg-muted text-muted-foreground",
        size === "sm"
          ? "size-8 rounded-tile [&_svg:not([class*='size-'])]:size-4"
          : size === "video"
            ? // Block-level: an inline box would sit on the text baseline and leave a gap under it.
              "flex aspect-video w-full rounded-block [&_svg:not([class*='size-'])]:size-6"
            : "size-12 rounded-tile [&_svg:not([class*='size-'])]:size-6",
        className,
      )}
      {...props}
    >
      {kind && ((waiting && !placeholder) || (!showImage && !fallback)) ? (
        // The file's tile under the image while it loads, or in place of one that's missing.
        <FileTile
          kind={kind}
          aria-hidden
          data-slot="thumbnail-type"
          className={cn(
            "absolute inset-0 size-full rounded-none",
            size === "video" && "[&_svg]:size-6",
          )}
        />
      ) : null}
      {waiting && hue && !placeholder ? (
        // The type's icon on its fill while the image loads; the image covers it once decoded.
        <span
          aria-hidden="true"
          data-slot="thumbnail-type"
          className="absolute inset-0 flex items-center justify-center"
        >
          {fallback ?? <ImageIcon />}
        </span>
      ) : null}
      {showImage && placeholder && loaded !== candidate ? (
        <span
          aria-hidden="true"
          data-slot="thumbnail-placeholder"
          style={{ backgroundImage: `url("${placeholder}")` }}
          className="absolute inset-0 scale-110 bg-cover bg-center blur-sm"
        />
      ) : null}
      {showImage ? (
        <img
          ref={imgRef}
          src={src ?? undefined}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(candidate)}
          onError={() => setFailed(candidate)}
          className="relative size-full object-cover"
        />
      ) : (
        <span
          data-slot="thumbnail-fallback"
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="flex size-full items-center justify-center"
        >
          {kind && !fallback ? null : (fallback ?? <ImageIcon aria-hidden />)}
        </span>
      )}
    </span>
  );
}
