// @vegastack media-card@0.186.0 sha256-cZ1b6rbwm/rtkjIC2rSZXG4xTarEo8Qfc6pDWRjlC/0=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import type { FileShownKind } from "@/lib/file-kind";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cover } from "@/components/ui/cover";
import { Skeleton } from "@/components/ui/skeleton";
import { Thumbnail, type ThumbnailHue } from "@/components/ui/thumbnail";
import { TruncatedText } from "@/components/ui/truncated-text";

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
   * truncates before it, and the badge never shrinks. A `variant="thumbnail"` has no badge.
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
   * has none, the image area is a flat fill in this hue with `fallback` in its ink (COL-33). A
   * `variant="thumbnail"` with no `kind` is a `Cover`: the ground of this hue instead.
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
   * `card` is the record tile. `thumbnail` is the look of a thing that has one (a page, a photo, a
   * product family): a cover on a toned, grained ground with the title and one quiet line under it,
   * and no card around them. The line reads "Type · Opened 40 min ago" (`meta`, then `timestamp`),
   * and the ⋯ takes the time's place on hover or focus, so nothing moves and no room is kept for
   * it. `badge`, `size` and `surface` do not apply.
   * @default "card"
   */
  variant?: "card" | "thumbnail";
  /**
   * The cover's shape in `variant="thumbnail"`.
   * @default "4/3"
   */
  ratio?: "4/3" | "16/9" | "1/1";
  /**
   * Opens the thing in place (the file viewer) where it has no page of its own: the title is a
   * button over the whole thumbnail. `href` wins. `variant="thumbnail"` only.
   * @default undefined
   */
  onOpen?: () => void;
  /**
   * What file the cover shows, so a missing or loading picture is the file's own tile
   * (`Thumbnail`'s `kind`). `variant="thumbnail"` only.
   * @default undefined
   */
  kind?: FileShownKind;
  /**
   * The thing's id: it picks its `Cover`'s arrangement, the same one on every screen.
   * `variant="thumbnail"` with no `kind` only.
   * @default undefined
   */
  seed?: string;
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
  lines = 1,
  children,
}: {
  href: string;
  render?: React.ReactElement;
  lines?: 1 | 2;
  children: React.ReactNode;
}) {
  const props = {
    href,
    "data-slot": "media-card-link",
    // `min-w-6`: a title longer than its line truncates, but the link keeps a 24px pointer target.
    className: cn(
      RECORD_TITLE_CLASS,
      "min-h-6 min-w-6 text-sm leading-6",
      lines === 2 ? "line-clamp-2 wrap-anywhere" : "block truncate",
      "text-inherit no-underline after:absolute after:inset-0 after:rounded-card after:content-[''] hover:no-underline focus-visible:bg-none focus-visible:no-underline",
    ),
    // The link covers the card, so a pointer meets the link, never the words in it.
    title: typeof children === "string" ? children : undefined,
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
 *
 * @example
 * <MediaCard variant="thumbnail" href={page.url} image={page.cover} kind="page" title={page.title}
 *   meta="Page" timestamp="Opened 40 min ago" actions={<RowActionsMenu label={page.title} actions={actions} />} />
 */
export function MediaCard({
  variant = "card",
  ratio,
  onOpen,
  kind,
  seed,
  ...props
}: MediaCardProps) {
  if (variant === "thumbnail")
    return (
      <ThumbnailCard
        ratio={ratio}
        onOpen={onOpen}
        kind={kind}
        seed={seed}
        {...props}
      />
    );
  return <RecordCard {...props} />;
}

const RATIO = {
  "4/3": "aspect-4/3",
  "16/9": "aspect-video",
  "1/1": "aspect-square",
} as const;

/** The cover, the title and one line whose time gives way to the ⋯; the box never changes size. */
function ThumbnailCard({
  title,
  meta,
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
  kind,
  seed,
  ratio = "4/3",
  onOpen,
  className,
  badge: _badge,
  size: _size,
  surface: _surface,
  ...props
}: Omit<MediaCardProps, "variant">) {
  const hasTime = timestamp != null;
  // The time alone gives way to the ⋯; a line with no time gives way whole.
  const fact = hasTime ? timestamp : meta;
  return (
    <div
      data-slot="media-card"
      data-variant="thumbnail"
      className={cn(
        "group/media-card relative flex min-w-0 flex-col gap-2 text-foreground",
        className,
      )}
      {...props}
    >
      <div
        data-slot="media-card-media"
        // MOT-20: hover is a fill over the cover; nothing lifts, grows or casts a shadow.
        className={cn(
          "relative w-full overflow-hidden rounded-block",
          kind && "surface-grain stage-tone",
          "after:pointer-events-none after:absolute after:inset-0 after:transition-colors after:duration-instant after:content-[''] pointer-fine:group-hover/media-card:after:layer-hover group-has-[[data-slot=media-card-link]:focus-visible]/media-card:after:layer-focus",
          RATIO[ratio],
        )}
      >
        {kind ? (
          <Thumbnail
            src={image}
            srcSet={imageSrcSet}
            sizes={imageSizes}
            placeholder={imagePlaceholder}
            alt=""
            fallback={fallback}
            kind={kind}
            className={cn(
              "size-full rounded-none bg-transparent [&_svg]:size-8",
              imageBadge != null && "*:data-[slot=thumbnail-fallback]:pb-6",
            )}
          />
        ) : (
          // No file kind: a product family, a collection. Its cover, as everywhere (`Cover`).
          <Cover
            src={image}
            srcSet={imageSrcSet}
            sizes={imageSizes}
            placeholder={imagePlaceholder}
            hue={hue}
            seed={seed}
            art={
              fallback != null ? (
                <span
                  className={cn(
                    "text-hero-ink-muted [&_svg]:size-8",
                    imageBadge != null && "pb-6",
                  )}
                >
                  {fallback}
                </span>
              ) : undefined
            }
            className="aspect-auto size-full rounded-none"
          />
        )}
        {imageBadge != null ? <ImageBadge>{imageBadge}</ImageBadge> : null}
      </div>
      <div className="flex min-w-0 flex-col">
        {href ? (
          <CardLink href={href} render={linkRender}>
            {title}
          </CardLink>
        ) : onOpen ? (
          <Button
            variant="ghost"
            data-slot="media-card-link"
            title={typeof title === "string" ? title : undefined}
            onClick={onOpen}
            className={cn(
              RECORD_TITLE_CLASS,
              // `static`, and no press scale: the target is the card, so its `after` box must resolve to it.
              "static h-6 max-w-full min-w-6 justify-start rounded-none bg-transparent bg-none p-0 text-inherit after:absolute after:inset-0 after:content-[''] hover:bg-transparent hover:bg-none active:not-aria-[haspopup]:not-data-disabled:scale-100 pointer-coarse:after:inset-0",
            )}
          >
            <span className="min-w-0 truncate">{title}</span>
          </Button>
        ) : (
          <TruncatedText
            data-slot="media-card-title"
            className={cn("min-w-0 text-sm leading-6", RECORD_TITLE_CLASS)}
          >
            {title}
          </TruncatedText>
        )}
        {meta != null || hasTime || actions != null ? (
          <div
            data-slot="media-card-meta"
            className="flex h-5 min-w-0 items-center text-small text-muted-foreground tabular-nums"
          >
            {hasTime && meta != null ? (
              <>
                <span className="min-w-0 truncate">{meta}</span>
                <span aria-hidden className="shrink-0 whitespace-pre">
                  {" · "}
                </span>
              </>
            ) : null}
            {/* One box for the fact and the ⋯: they swap by opacity alone, so nothing moves. On touch
                there is no hover: they stand side by side. */}
            <div
              className={cn(
                "grid min-w-0 flex-1 items-center *:col-start-1 *:row-start-1 pointer-coarse:flex",
                actions != null && "min-w-7",
              )}
            >
              <span
                data-slot="media-card-fact"
                className={cn(
                  "min-w-0 truncate pointer-coarse:flex-1",
                  actions != null &&
                    "transition-opacity duration-instant pointer-fine:group-focus-within/media-card:opacity-0 pointer-fine:group-hover/media-card:opacity-0 pointer-fine:group-has-data-popup-open/media-card:opacity-0",
                )}
              >
                {fact}
              </span>
              {actions != null ? (
                <span
                  data-slot="media-card-actions"
                  className="relative z-10 -my-1 flex w-fit opacity-0 transition-opacity duration-instant group-focus-within/media-card:opacity-100 group-hover/media-card:opacity-100 group-has-data-popup-open/media-card:opacity-100 pointer-coarse:opacity-100"
                >
                  {actions}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ImageBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      data-slot="media-card-image-badge"
      // `scrim/60`, not the tile scrim's `/40`: small text on `/40` over a light frame
      // measures under 3:1.
      className="pointer-events-none absolute end-2 bottom-2 flex items-center gap-1 rounded-capsule bg-scrim/60 px-1.5 py-0.5 text-xs font-medium text-scrim-foreground tabular-nums [&_svg]:size-3"
    >
      {children}
    </span>
  );
}

/** Props accepted by `MediaCardSkeleton`. */
export interface MediaCardSkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /** The cover's shape, as the card's. @default "4/3" */
  ratio?: "4/3" | "16/9" | "1/1";
}

/**
 * `MediaCardSkeleton` — a `variant="thumbnail"` card while its list loads: the cover, the title and
 * the line under it, at their own sizes.
 *
 * @example
 * <MediaCardSkeleton ratio="4/3" />
 */
export function MediaCardSkeleton({
  ratio = "4/3",
  className,
  ...props
}: MediaCardSkeletonProps) {
  return (
    <div
      data-slot="media-card-skeleton"
      aria-hidden
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <Skeleton className={cn("w-full rounded-block", RATIO[ratio])} />
      <div className="flex min-w-0 flex-col">
        <div className="flex h-6 items-center">
          <Skeleton className="h-3.5 w-2/3" />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    </div>
  );
}

const NARROW_ACTIONS =
  "@max-[11rem]/media-card:absolute @max-[11rem]/media-card:end-2 @max-[11rem]/media-card:top-2 @max-[11rem]/media-card:m-0 @max-[11rem]/media-card:rounded-control @max-[11rem]/media-card:bg-surface";

/** The record tile (`variant="card"`). */
function RecordCard({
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
}: Omit<MediaCardProps, "variant" | "ratio" | "onOpen" | "kind" | "seed">) {
  const lg = size === "lg";
  const hasMedia = image !== undefined || fallback !== undefined;
  const heading = href ? (
    // A tile in a grid is narrow, and its ⋯ takes part of the line: its title gets a second one.
    <CardLink href={href} render={linkRender} lines={lg ? 2 : 1}>
      {title}
    </CardLink>
  ) : (
    <TruncatedText
      data-slot="media-card-title"
      lines={lg ? 2 : 1}
      className={cn(
        "min-w-0 text-sm",
        lg && "wrap-anywhere",
        RECORD_TITLE_CLASS,
      )}
    >
      {title}
    </TruncatedText>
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
  // word, never cutting a phrase, and a meta longer than three lines (large text) ends in an ellipsis.
  const metaLine =
    meta != null || timestamp != null ? (
      <div
        data-slot="media-card-meta"
        className="line-clamp-3 min-w-0 text-xs text-muted-foreground tabular-nums"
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
        lg
          ? "@container/media-card w-full flex-col overflow-hidden"
          : "flex-row items-center gap-3",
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
            <ImageBadge>{imageBadge}</ImageBadge>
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
                // Centred on the title's first line. Its place is always kept, so showing it (hover,
                // keyboard focus, its menu open) never moves the title (MOT-20); on touch it is
                // always there.
                className={cn(
                  "relative z-10 -my-1.5 ms-2 shrink-0 opacity-0 transition-opacity group-hover/media-card:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100",
                  // Two tiles across a phone: the title needs the whole line, so the ⋯ moves onto
                  // the thumbnail's corner.
                  lg && hasMedia && NARROW_ACTIONS,
                )}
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
