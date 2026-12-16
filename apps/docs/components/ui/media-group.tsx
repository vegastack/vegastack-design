// @vegastack media-group@0.176.0 sha256-MuTMdB+W2HGY1SJAph51HDjheokOGzv3L0yOei/3w5M=

"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  AttachmentPreview,
  useAttachmentPreviewItem,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { scrimClasses, tileOverlayButtonClasses } from "@/lib/tile-overlay";

/* ------------------------------------------------------------------------------------------------
 * MediaGroup — the pictures (and videos) one step made, laid out by how many there are (A4): one
 * shows whole at its own shape, two to four as a grid of square tiles, five or more as a carousel
 * with a counter and arrows. Every tile opens the viewer at itself, and pages through the nearest
 * `AttachmentPreview` — the chat's one viewer, with its file cards and players (API-58, API-60) —
 * or through the group alone when no scope encloses it. No autoplay: the carousel moves only when
 * the reader swipes, drags, presses an arrow or uses ← and →.
 * ----------------------------------------------------------------------------------------------*/

/** One picture or video in a `MediaGroup`: a `FileViewerItem` with its own size, when known. */
export interface MediaGroupItem extends FileViewerItem {
  /** Its pixel width, so a single picture keeps its shape before it loads. @default undefined */
  width?: number;
  /** Its pixel height. @default undefined */
  height?: number;
}

/** The words a `MediaGroup` says. */
export interface MediaGroupLabels {
  /** A tile's name. @default "Open {name}" ("Play {name}" for a video) */
  open: (item: MediaGroupItem) => string;
  /** The carousel's name. @default "{n} images" */
  group: (count: number) => string;
  /** @default "Previous image" */
  previous: string;
  /** @default "Next image" */
  next: string;
}

const DEFAULT_LABELS: MediaGroupLabels = {
  open: (item) => `${isVideo(item) ? "Play" : "Open"} ${item.name}`,
  group: (count) => `${count} images`,
  previous: "Previous image",
  next: "Next image",
};

/** Props accepted by `MediaGroup`. */
export interface MediaGroupProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The pictures and videos, in the order they were made. */
  items: readonly MediaGroupItem[];
  /** The words shown. @default English */
  labels?: Partial<MediaGroupLabels>;
}

const isVideo = (item: FileViewerItem) =>
  (item.contentType ?? "").startsWith("video/");

/** The picture a tile shows: the thumbnail, else the file itself (an image). */
const pictureOf = (item: FileViewerItem) =>
  item.thumb?.src ?? (isVideo(item) ? null : (item.src ?? null));

/**
 * `MediaGroup` — the pictures a step made: 1 whole, 2–4 a grid, 5 or more a carousel; each opens
 * the one viewer of the nearest `AttachmentPreview`.
 *
 * @example
 * <AttachmentPreview>
 *   <MediaGroup items={step.images} />
 *   <FilePreview url={report.url} mediaType="application/pdf" filename="report.pdf" />
 * </AttachmentPreview>
 */
export function MediaGroup({
  items,
  labels: labelsProp,
  className,
  ...props
}: MediaGroupProps) {
  const { scoped } = useAttachmentPreviewItem(null);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  if (items.length === 0) return null;
  const layout =
    items.length === 1 ? "single" : items.length <= 4 ? "grid" : "carousel";
  const group = (
    <div
      data-slot="media-group"
      data-layout={layout}
      data-count={items.length}
      className={cn("flex max-w-140 min-w-0", className)}
      {...props}
    >
      {layout === "single" ? (
        <MediaTile item={items[0]!} fit="single" labels={labels} />
      ) : layout === "grid" ? (
        <div
          className={cn(
            "grid w-full min-w-0 gap-2",
            items.length === 3 ? "grid-cols-3" : "grid-cols-2",
          )}
        >
          {items.map((item) => (
            <MediaTile key={item.id} item={item} fit="tile" labels={labels} />
          ))}
        </div>
      ) : (
        <MediaCarousel items={items} labels={labels} />
      )}
    </div>
  );
  // No scope around it: the group pages through its own tiles.
  return scoped ? group : <AttachmentPreview>{group}</AttachmentPreview>;
}

function MediaTile({
  item,
  fit,
  labels,
}: {
  item: MediaGroupItem;
  fit: "single" | "tile" | "slide";
  labels: MediaGroupLabels;
}) {
  const { ref, open } = useAttachmentPreviewItem<HTMLButtonElement>(item);
  const picture = pictureOf(item);
  const video = isVideo(item);
  const ratio =
    fit === "single" && item.width && item.height
      ? { aspectRatio: `${item.width} / ${item.height}` }
      : undefined;
  return (
    <Button
      ref={ref}
      variant="ghost"
      onClick={open}
      aria-label={labels.open(item)}
      data-slot="media-group-tile"
      style={ratio}
      className={cn(
        "group/media relative block h-auto min-w-0 overflow-hidden rounded-block border border-chat-hairline bg-muted p-0",
        fit === "single" && "max-h-140 w-fit max-w-full",
        fit !== "single" && "aspect-square w-full",
      )}
    >
      {picture ? (
        <img
          src={picture}
          srcSet={item.thumb?.srcSet ?? item.srcSet ?? undefined}
          alt=""
          decoding="async"
          loading="lazy"
          className={cn(
            "block transition-opacity duration-quick ease-standard group-hover/media:opacity-90",
            fit === "single"
              ? "h-auto max-h-140 w-auto max-w-full"
              : "size-full object-cover",
          )}
        />
      ) : video && item.src ? (
        // A video with no poster: its own first frame, never played here.
        <video
          src={`${item.src}#t=0.1`}
          preload="metadata"
          muted
          playsInline
          aria-hidden
          tabIndex={-1}
          className={cn(
            "pointer-events-none block object-cover",
            fit === "single" ? "aspect-video w-full max-w-md" : "size-full",
          )}
        />
      ) : (
        <span
          aria-hidden
          className={cn("block", fit === "single" ? "size-48" : "size-full")}
        />
      )}
      {video ? (
        <span
          aria-hidden
          className={cn(
            scrimClasses,
            "absolute inset-0 m-auto flex size-10 items-center justify-center rounded-capsule backdrop-blur-sm [&_svg]:size-4 [&_svg]:fill-current",
          )}
        >
          <Play />
        </span>
      ) : null}
    </Button>
  );
}

/** Five or more: one swipeable row, a counter, arrows on hover (never on touch), ← and →. */
function MediaCarousel({
  items,
  labels,
}: {
  items: readonly MediaGroupItem[];
  labels: MediaGroupLabels;
}) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    if (!api) return;
    const sync = () => setAt(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);
  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "start", containScroll: "trimSnaps" }}
      aria-label={labels.group(items.length)}
      className="group/carousel w-full min-w-0"
    >
      <CarouselContent className="-ms-2">
        {items.map((item, index) => (
          <CarouselItem
            key={item.id}
            aria-label={`${index + 1} of ${items.length}`}
            className="basis-3/4 ps-2 sm:basis-1/3"
          >
            <MediaTile item={item} fit="slide" labels={labels} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <span
        aria-hidden
        data-slot="media-group-counter"
        className={cn(
          scrimClasses,
          "pointer-events-none absolute end-2 top-2 rounded-capsule px-2 py-0.5 text-xs tabular-nums backdrop-blur-sm",
        )}
      >
        {at + 1} / {items.length}
      </span>
      <CarouselPrevious
        variant="ghost"
        aria-label={labels.previous}
        className={cn(
          tileOverlayButtonClasses,
          "start-2 opacity-0 transition-opacity duration-quick ease-standard group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 data-disabled:invisible pointer-coarse:hidden",
        )}
      />
      <CarouselNext
        variant="ghost"
        aria-label={labels.next}
        className={cn(
          tileOverlayButtonClasses,
          "end-2 opacity-0 transition-opacity duration-quick ease-standard group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 data-disabled:invisible pointer-coarse:hidden",
        )}
      />
    </Carousel>
  );
}
