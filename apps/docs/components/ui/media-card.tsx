// @vegastack media-card@0.183.0 sha256-M0/4V1OgMxsmfqSOkE1mMIfYTUuH48cYXie3ybK6ho0=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import { Card } from "@/components/ui/card";
import { Thumbnail, type ThumbnailHue } from "@/components/ui/thumbnail";

/** Props accepted by `MediaCard`. */
export interface MediaCardProps extends Omit<
  React.ComponentProps<"div">,
  "title"
> {
  /** The record's name — the card's link text. */
  title: React.ReactNode;
  /**
   * One muted meta line under the title ("8 products · 3 sub-families").
   * @default undefined
   */
  meta?: React.ReactNode;
  /**
   * A badge beside the title — a status, or a warning pill (`<Badge variant="warning">`). It sits
   * where `DataList`'s list view puts it, after the title on the same line; a long title
   * truncates before it, and the badge never shrinks.
   * @default undefined
   */
  badge?: React.ReactNode;
  /**
   * A last meta item after the meta — usually a `RelativeTime` ("2h ago").
   * @default undefined
   */
  timestamp?: React.ReactNode;
  /**
   * The ⋯ slot on the right — a `RowActionsMenu`. It shows on hover and on focus, and always on
   * a touch screen; it sits above the card's link, so it never follows it.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * The image URL. Missing or failing to load shows `fallback`. A card with neither `image` nor
   * `fallback` has no image area at all.
   * @default undefined
   */
  image?: string | null;
  /**
   * A tiny blurred preview of `image` as a data URL, covering the image area until it loads.
   * @default undefined
   */
  imagePlaceholder?: string;
  /**
   * Candidate sources for `image` (`"a.webp 480w, b.webp 1280w"`), with `imageSizes`.
   * @default undefined
   */
  imageSrcSet?: string;
  /**
   * Which `imageSrcSet` width the image renders at.
   * @default undefined
   */
  imageSizes?: string;
  /**
   * A small chip over the image's bottom end — a video's "▶ 1:24", a recording's "2:10". It sits
   * on a dark scrim with light ink, so it reads over any picture, and takes no pointer events, so
   * a click on it still opens the card. Shown only when the card has an image area; made for
   * `size="lg"`.
   * @default undefined
   */
  imageBadge?: React.ReactNode;
  /**
   * What shows when there is no image — the app's brand mark, or the record type's icon.
   * @default <ImageIcon />
   */
  fallback?: React.ReactNode;
  /**
   * The tag hue of the record's type (a file's `FILE_KIND_HUE`). Until `image` loads, and when it
   * has none, the image area is a flat fill in this hue with `fallback` in its ink (COL-33).
   * @default undefined
   */
  hue?: ThumbnailHue;
  /**
   * Make the whole card a link. The title is the link, stretched over the card.
   * @default undefined
   */
  href?: string;
  /**
   * The element the link renders — a router link such as `<Link href="" />`. The card's `href`
   * wins over the template's.
   * @default <a />
   */
  linkRender?: React.ReactElement;
  /**
   * `default` puts a 48px thumbnail on the left; `lg` puts a 16:9 image on top.
   * @default "default"
   */
  size?: "default" | "lg";
  /**
   * Draw the card's own border, padding and hover. Off when a host (a Board card) owns the
   * surface.
   * @default true
   */
  surface?: boolean;
}

/**
 * The weight of a record's title, shared by `MediaCard` (the grid view) and `DataList`'s first
 * column (the list view), so a record's name reads the same in both.
 */
export const RECORD_TITLE_CLASS = "font-medium";

/**
 * The surface of a record card — radius, a transparent 1px edge (BRD-14: tone, not a line; the
 * edge keeps the geometry and lets an error state colour it), background and the subtle hover — shared by
 * `MediaCard` and `AttachmentGroup layout="cards"` (`FileCard`), so every record tile in a grid
 * matches. A card with media pads `p-2 pe-3`.
 */
export const RECORD_CARD_SURFACE_CLASS =
  "rounded-card border border-transparent bg-card transition-colors state-layer";

function CardLink({
  href,
  render,
  children,
}: {
  href: string;
  render?: React.ReactElement;
  children: React.ReactNode;
}) {
  const props = {
    href,
    "data-slot": "media-card-link",
    // `min-w-6`: a title longer than its line truncates, but the link keeps a 24px pointer target.
    className: cn(
      RECORD_TITLE_CLASS,
      "block min-h-6 min-w-6 truncate text-sm leading-6 text-inherit no-underline after:absolute after:inset-0 after:rounded-card after:content-[''] hover:no-underline focus-visible:no-underline",
    ),
    children,
  };
  if (render)
    return React.cloneElement(
      render,
      mergeProps(render.props as object, props) as object,
    );
  return <a {...props} />;
}

/**
 * `MediaCard` — a record as a card: an image, the title with its badge, a meta line and a ⋯
 * menu. The whole card is one link (no underline). `DataList`'s grid view renders one per row.
 *
 * @example
 * <MediaCard
 *   href={`/families/${f.id}`}
 *   linkRender={<Link href="" />}
 *   image={f.imageUrl}
 *   fallback={<BrandMark />}
 *   title={f.name}
 *   meta="8 products · 3 sub-families"
 *   badge={<Badge variant="warning"><TriangleAlert />3 missing specs</Badge>}
 *   timestamp={<RelativeTime date={f.updatedAt} format="suffix" />}
 *   imageBadge={<><PlayIcon aria-hidden />1:24</>}
 *   actions={<RowActionsMenu label={f.name} actions={actions} />}
 * />
 */
export function MediaCard({
  title,
  meta,
  badge,
  timestamp,
  actions,
  image,
  imagePlaceholder,
  imageSrcSet,
  imageSizes,
  imageBadge,
  fallback,
  hue,
  href,
  linkRender,
  size = "default",
  surface = true,
  className,
  ...props
}: MediaCardProps) {
  const lg = size === "lg";
  const hasMedia = image !== undefined || fallback !== undefined;
  const heading = href ? (
    <CardLink href={href} render={linkRender}>
      {title}
    </CardLink>
  ) : (
    <span
      data-slot="media-card-title"
      className={cn("min-w-0 truncate text-sm", RECORD_TITLE_CLASS)}
    >
      {title}
    </span>
  );
  const titleLine =
    badge != null ? (
      // The title wins the line: when the title and its badge do not fit side by side, the badge
      // wraps under the title instead of squeezing it to a letter.
      <div
        data-slot="media-card-heading"
        className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"
      >
        {heading}
        <span
          data-slot="media-card-badge"
          className="flex shrink-0 items-center"
        >
          {badge}
        </span>
      </div>
    ) : (
      heading
    );
  const thumbnail = hasMedia ? (
    <Thumbnail
      src={image}
      srcSet={imageSrcSet}
      sizes={imageSizes}
      placeholder={imagePlaceholder}
      alt=""
      fallback={fallback}
      hue={hue}
      className={cn(
        lg && "aspect-video h-auto w-full rounded-none [&_svg]:size-8",
        // The fallback glyph centres in the space above the image badge, so a short tile never
        // lays the badge over it.
        lg && imageBadge != null && "*:data-[slot=thumbnail-fallback]:pb-6",
      )}
    />
  ) : null;
  // One muted line, "·" between its parts ("8 products · 3 sub-families · 2h ago"). It wraps at a
  // word, never cutting a phrase, and a meta longer than two lines ends in an ellipsis.
  const metaLine =
    meta != null || timestamp != null ? (
      <div
        data-slot="media-card-meta"
        className="line-clamp-2 min-w-0 text-xs text-muted-foreground tabular-nums"
      >
        {meta}
        {meta != null && timestamp != null ? " · " : null}
        {timestamp}
      </div>
    ) : null;
  // A preset on `Card` (DS-2.27): the card's ground, with the record tile's own layout.
  return (
    <Card
      surface={surface ? "tonal" : "plain"}
      data-slot="media-card"
      data-surface={surface ? "" : undefined}
      data-size={size}
      className={cn(
        "group/media-card relative flex min-w-0 gap-0 overflow-visible py-0 text-card-foreground",
        !surface && "rounded-none",
        surface &&
          cn(
            RECORD_CARD_SURFACE_CLASS,
            "has-[[data-slot=media-card-link]:focus-visible]:layer-focus",
          ),
        lg ? "flex-col overflow-hidden" : "flex-row items-center gap-3",
        surface && !lg && (hasMedia ? "p-2 pe-3" : "px-3 py-2.5"),
        className,
      )}
      {...props}
    >
      {hasMedia ? (
        imageBadge != null ? (
          <div
            data-slot="media-card-media"
            className={cn("relative flex shrink-0", lg && "w-full")}
          >
            {thumbnail}
            <span
              data-slot="media-card-image-badge"
              // `scrim/60`, not the tile scrim's `/40`: small text on `/40` over a light frame
              // measures under 3:1.
              className="pointer-events-none absolute end-2 bottom-2 flex items-center gap-1 rounded-capsule bg-scrim/60 px-1.5 py-0.5 text-xs font-medium text-scrim-foreground tabular-nums [&_svg]:size-3"
            >
              {imageBadge}
            </span>
          </div>
        ) : (
          thumbnail
        )
      ) : null}
      <div
        className={cn(
          "flex min-w-0 flex-1 gap-2",
          // A large card stretched to its grid row's height keeps its title at the top.
          lg ? "items-start" : "items-center",
          lg && surface && "p-3",
          lg && !surface && "pt-3",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {/* The ⋯ shares the title's line only: the meta line below keeps the card's full width. */}
          <div className="flex min-w-0 items-start">
            <div className="min-w-0 flex-1">{titleLine}</div>
            {actions != null ? (
              <div
                data-slot="media-card-actions"
                // Centred on the title's first line. On a fine pointer it takes no width until it
                // shows (hover, keyboard focus, its menu open), so the title keeps the line at rest;
                // on touch it is always there.
                className="relative z-10 -my-1.5 w-0 shrink-0 overflow-hidden opacity-0 transition-opacity group-hover/media-card:ms-2 group-hover/media-card:w-auto group-hover/media-card:opacity-100 focus-within:ms-2 focus-within:w-auto focus-within:opacity-100 has-data-popup-open:ms-2 has-data-popup-open:w-auto has-data-popup-open:opacity-100 pointer-coarse:ms-2 pointer-coarse:w-auto pointer-coarse:opacity-100"
              >
                {actions}
              </div>
            ) : null}
          </div>
          {metaLine}
        </div>
      </div>
    </Card>
  );
}
