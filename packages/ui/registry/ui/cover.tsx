// @vegastack cover@0.205.10 sha256-iaujHLiUvlcXgbA+3lv8KLjTV4qcxkasGWwk3I6BJ88=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { TagHue } from "@/components/ui/icon-tile";
import { Thumbnail } from "@/components/ui/thumbnail";
import { coverDrawing, type CoverDrawingName } from "@/components/ui/cover-art";
import { CoverDrawing } from "@/components/ui/cover-drawing";

/* ---
`Cover` is the one picture on top of a thing that has a face: a space, a project, a collection, a
product. It shows, in this order, the picture it was given, one drawing on a ground of its hue, or
the ground alone. A page's cover is a `drawing` of the catalogue (`cover-art`) instead; it loads when
one is shown. Four shapes, so covers in one grid share one crop: `tile` is 4:3 on the block corner,
`band` is a strip across the top of a card that fades into it and takes the card's own corner,
`strip` is a low one that ends in a clean edge, over what the card shows of a page, and `wide` is a
page's cover made small, on the block corner. The big one above a title is `PageCover`.

The ground is `surface-cover`: the thing's hue in two soft pools under grain. `seed` moves the pools
to one of four places, so neighbours of one hue still differ and a cover looks the same every time.
A cover never moves: not on hover, not on load (MOT-20). The name beside it carries the meaning, so
it is decorative unless `alt` says otherwise.
--- */

/** A cover's shape. */
export type CoverShape = "tile" | "band" | "strip" | "wide";

/** Props accepted by `Cover`. */
export interface CoverProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * `tile`: 4:3 with its own corner. `band`: a 104px strip across a card's top that fades out.
   * `strip`: 46px across a card's top, with a clean edge. `wide`: a page's cover made small, with its
   * own corner.
   * @default "tile"
   */
  shape?: CoverShape;
  /** The picture. Missing, or failing to load, shows the ground and its `art`. @default undefined */
  src?: string | null;
  /**
   * A drawing of the catalogue, by its stored name (`cover-art`): what a page or a template wears. A
   * `src` wins over it; a name that is none of ours shows the ground.
   * @default undefined
   */
  drawing?: CoverDrawingName | (string & {}) | null;
  /** Candidate sources, with `sizes`. @default undefined */
  srcSet?: string;
  /** Which candidate the cover renders at. @default undefined */
  sizes?: string;
  /** A tiny blurred preview as a data URL, until the picture has loaded. @default undefined */
  placeholder?: string;
  /** What the picture shows, when that says more than the name beside it. @default "" */
  alt?: string;
  /** The thing's own hue. @default "gray" */
  hue?: TagHue;
  /** The thing's id: it picks one of the ground's four arrangements. @default undefined */
  seed?: string;
  /**
   * One drawing on the ground: an `Illustration`, a product's line drawing, a glyph. It stands in the
   * middle of a tile; a band leaves the middle to its card. A `src` that loads wins over it.
   * @default undefined
   */
  art?: React.ReactNode;
  /** The ground's texture, `Card`'s names: `dots` and `iso` for a thing with a structure. @default "grain" */
  pattern?: "grain" | "dots" | "iso" | "none";
}

/** A line texture is a layer of its own; the grain draws on the ground itself. */
const PATTERN = {
  dots: "surface-dots opacity-70",
  iso: "surface-iso opacity-60",
} as const;

// Static literals so the class scanner sees every hue.
const HUE: Record<TagHue, string> = {
  blue: "[--color-hero-a:var(--tag-blue)] [--color-hero-b:var(--tag-blue)]",
  cyan: "[--color-hero-a:var(--tag-cyan)] [--color-hero-b:var(--tag-cyan)]",
  green: "[--color-hero-a:var(--tag-green)] [--color-hero-b:var(--tag-green)]",
  lime: "[--color-hero-a:var(--tag-lime)] [--color-hero-b:var(--tag-lime)]",
  yellow:
    "[--color-hero-a:var(--tag-yellow)] [--color-hero-b:var(--tag-yellow)]",
  orange:
    "[--color-hero-a:var(--tag-orange)] [--color-hero-b:var(--tag-orange)]",
  red: "[--color-hero-a:var(--tag-red)] [--color-hero-b:var(--tag-red)]",
  pink: "[--color-hero-a:var(--tag-pink)] [--color-hero-b:var(--tag-pink)]",
  magenta:
    "[--color-hero-a:var(--tag-magenta)] [--color-hero-b:var(--tag-magenta)]",
  purple:
    "[--color-hero-a:var(--tag-purple)] [--color-hero-b:var(--tag-purple)]",
  gray: "[--color-hero-a:var(--tag-gray)] [--color-hero-b:var(--tag-gray)]",
};

const SHAPE: Record<CoverShape, string> = {
  tile: "aspect-4/3 w-full rounded-block",
  band: "h-26 w-full rounded-t-[inherit] mask-b-from-45%",
  strip: "h-11.5 w-full rounded-t-[inherit]",
  wide: "aspect-11/4 w-full rounded-block",
};

/** Which of the ground's four arrangements a seed takes: the same one on every screen and device. */
function arrangementOf(seed: string | undefined): number {
  let hash = 0;
  for (const char of seed ?? "") hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 4;
}

/**
 * `Cover` — one picture for a space, a project, a collection or a product: an image, a drawing on a
 * ground of its hue, or the ground alone, at one crop and one corner.
 *
 * @example
 * // A project: its picture, or a ground of its own colour
 * <Cover src={project.cover} hue={project.hue} seed={project.id} />
 *
 * @example
 * // A space's card: the strip across its top
 * <Card className="relative">
 *   <Cover shape="band" hue={space.hue} seed={space.id} />
 *   …
 * </Card>
 *
 * @example
 * // A page's card in the Library: the low strip over its first lines
 * <Cover shape="strip" drawing={page.cover} />
 *
 * @example
 * // A collection with a drawing
 * <Cover hue="orange" art={<Illustration name="sketch-library" />} />
 */
export function Cover({
  shape = "tile",
  src,
  drawing: drawingName,
  srcSet,
  sizes,
  placeholder,
  alt = "",
  hue = "gray",
  seed,
  art,
  pattern = "grain",
  className,
  ...props
}: CoverProps) {
  // A band shows the top of its ground only, so it takes the two arrangements lit from above.
  const drawing =
    art != null && shape === "tile" ? (
      <span
        data-slot="cover-art"
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center ground-art [&>svg]:h-auto [&>svg]:w-3/5 [&>svg]:max-w-40"
      >
        {art}
      </span>
    ) : null;
  const page = src ? undefined : coverDrawing(drawingName);
  const arrangement =
    shape === "band" || shape === "strip"
      ? arrangementOf(seed) % 2
      : arrangementOf(seed);
  return (
    <div
      data-slot="cover"
      data-shape={shape}
      data-hue={hue}
      data-arrangement={arrangement}
      className={cn(
        "relative isolate surface-cover overflow-hidden",
        pattern === "grain" && "surface-grain",
        HUE[hue],
        SHAPE[shape],
        className,
      )}
      {...props}
    >
      {!src && !page && (pattern === "dots" || pattern === "iso") ? (
        <span
          className={cn(
            "pointer-events-none absolute inset-0",
            PATTERN[pattern],
          )}
        />
      ) : null}
      {src ? (
        <Thumbnail
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          placeholder={placeholder}
          alt={alt}
          fallback={drawing ?? <></>}
          className="absolute inset-0 size-full rounded-none bg-transparent"
        />
      ) : page ? (
        <CoverDrawing
          name={page.name}
          alt={alt}
          className="absolute inset-0 size-full"
          style={
            shape === "strip" && page.strip !== undefined
              ? ({ "--cover-cut": `${page.strip}%` } as React.CSSProperties)
              : undefined
          }
        />
      ) : (
        drawing
      )}
    </div>
  );
}
