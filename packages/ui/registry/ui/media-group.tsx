// @vegastack media-group@0.210.0 sha256-QIvfGswkScrbDeezLhsmFEayEzDsprlkKyMtXILjYkk=

"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Download,
  LibraryBig,
  Maximize2,
  Play,
  Sparkles,
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { scrimClasses, tileOverlayButtonClasses } from "@/lib/tile-overlay";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ------------------------------------------------------------------------------------------------
 * MediaGroup — the pictures (and videos) one step made, laid out by how many there are (A4), each
 * whole at its own shape: one alone, two or three in a row, four as two rows, five or more as a
 * carousel with a counter and arrows. A row has one height, and each picture is as wide as its
 * shape needs; one too wide to share the row (a banner) takes its own. Tiles wear
 * a 14px concentric corner (`corner-scope`, 20 − 6) with a hairline INSIDE the picture, never a slab. Under the set sits one action
 * row: Save to Library (or where it was saved), Use in… ▾ and Make variations. On a fine pointer a
 * tile shows Save and Open on hover. Every tile opens the viewer at itself, and pages through the
 * nearest `AttachmentPreview` — the chat's one viewer, with its file cards and players (API-58,
 * API-60) — or through the group alone when no scope encloses it. No autoplay: the carousel moves
 * only when the reader swipes, drags, presses an arrow or uses ← and →.
 * ----------------------------------------------------------------------------------------------*/

/** One picture or video in a `MediaGroup`: a `FileViewerItem` with its own size, when known. */
export interface MediaGroupItem extends FileViewerItem {
  /**
   * Its pixel width. With `height` its box has the picture's shape before it loads; without them it
   * shows whole inside a neutral box. @default undefined
   */
  width?: number;
  /** Its pixel height. @default undefined */
  height?: number;
  /** A video's length, already formatted ("1:24"), on its tile. @default undefined */
  duration?: string;
  /** A video's title, under its tile when it is the only one shown. @default undefined */
  title?: string;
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
  /** The row's save action, and a tile's hover button. @default "Save to Library" */
  save: string;
  /** A tile's hover button that opens the viewer. @default "Open" */
  openTile: string;
  /** The row's menu of places to use the pictures. @default "Use in…" */
  useIn: string;
  /** The row's last, quiet action. @default "Make variations" */
  variations: string;
}

const DEFAULT_LABELS: MediaGroupLabels = {
  open: (item) =>
    isVideo(item)
      ? `Play ${item.name}${item.duration ? `, ${item.duration}` : ""}`
      : `Open ${item.name}`,
  group: (count) => `${count} images`,
  previous: "Previous image",
  next: "Next image",
  save: "Save to Library",
  openTile: "Open",
  useIn: "Use in…",
  variations: "Make variations",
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
  /**
   * Save to Library: called with no item from the row (save the set) and with the item from a
   * tile's hover button. Omit it and neither shows. @default undefined
   */
  onSave?: (item?: MediaGroupItem) => void;
  /**
   * Where the set was saved ("In Library · Halo › Concepts"): replaces the row's Save with a ✓ and
   * these words. @default undefined
   */
  saved?: React.ReactNode;
  /**
   * The Use in… menu's items (`DropdownMenuItem`s: a page, the record this thread is about, a
   * product's pictures, the draft in this thread, Download). Omit it and the menu doesn't show.
   * @default undefined
   */
  useIn?: React.ReactNode;
  /** Whether the Use in… menu is open (controlled). @default undefined */
  useInOpen?: boolean;
  /** Called when the Use in… menu opens or closes. @default undefined */
  onUseInOpenChange?: (open: boolean) => void;
  /**
   * Actions for the picture open in the viewer, in its top bar: Save to Library, Use in… for that one
   * picture. The group's own viewer shows them; inside an `AttachmentPreview`, whose viewer pages every
   * file of the chat, pass the same function as its `viewer={{ actions }}`. Give each a ghost `Button`
   * with an icon, a `<span>` label and an `aria-label` (`FileViewer`'s `actions`).
   * @default undefined
   */
  viewerActions?: (item: MediaGroupItem) => React.ReactNode;
  /** Make variations, a quiet icon at the row's end. Omit it and it doesn't show. @default undefined */
  onVariations?: () => void;
}

/** A picture's width by its height, when the host knows both. */
const shapeOf = (item: MediaGroupItem) =>
  item.width && item.height ? item.width / item.height : null;

const isVideo = (item: FileViewerItem) =>
  (item.contentType ?? "").startsWith("video/");

/** The shape of its box: its own, else 16:9 for a video, 4:3 for a single picture, a square. */
const boxShapeOf = (item: MediaGroupItem, single = false) =>
  shapeOf(item) ?? (isVideo(item) ? 16 / 9 : single ? 4 / 3 : 1);

/** A row of tiles is 4.5rem to 14rem high, a carousel 13rem, a single picture 35rem at most. */
const boxOf = (item: MediaGroupItem, fit: "single" | "tile" | "slide") => {
  const shape = boxShapeOf(item, fit === "single");
  return {
    aspectRatio: shape,
    ...(fit === "single"
      ? { width: `min(100%, ${35 * shape}rem)` }
      : fit === "tile"
        ? {
            flex: `${shape} 1 ${4.5 * shape}rem`,
            maxWidth: `min(100%, ${14 * shape}rem)`,
          }
        : { width: "100%" }),
  };
};

/** The picture a tile shows: the thumbnail, else the file itself (an image). */
const pictureOf = (item: FileViewerItem) =>
  item.thumb?.src ?? (isVideo(item) ? null : (item.src ?? null));

/**
 * `MediaGroup` — the pictures a step made, each whole: 1 alone, 2–4 in rows, 5 or more a carousel, each opening
 * the one viewer of the nearest `AttachmentPreview`; then one action row (Save to Library · Use
 * in… ▾ · Make variations), each action shown only when the host passes it.
 *
 * @example
 * <AttachmentPreview>
 *   <MediaGroup items={step.images} />
 *   <FilePreview url={report.url} mediaType="application/pdf" filename="report.pdf" />
 * </AttachmentPreview>
 *
 * @example
 * <MediaGroup items={pictures} onSave={save} onVariations={vary}
 *   useIn={<><DropdownMenuItem>Add to a page…</DropdownMenuItem><DropdownMenuItem>Download all 4</DropdownMenuItem></>} />
 */
export function MediaGroup({
  items,
  labels: labelsProp,
  onSave,
  saved,
  useIn,
  useInOpen,
  onUseInOpenChange,
  onVariations,
  viewerActions,
  className,
  ...props
}: MediaGroupProps) {
  const { scoped } = useAttachmentPreviewItem(null);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  if (items.length === 0) return null;
  const layout =
    items.length === 1 ? "single" : items.length <= 4 ? "grid" : "carousel";
  const row =
    onSave != null || saved != null || useIn != null || onVariations != null;
  const group = (
    <div
      data-slot="media-group"
      data-layout={layout}
      data-count={items.length}
      // The pictures keep their cap; the action row spans the column, so Make variations sits at
      // its end.
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {layout === "single" ? (
        <div className="w-full max-w-110 min-w-0">
          <MediaTile
            item={items[0]!}
            fit="single"
            labels={labels}
            onSave={onSave}
          />
          {items[0]!.title ? (
            <TruncatedText
              as="p"
              data-slot="media-group-title"
              className="mt-1.5 text-small text-muted-foreground"
            >
              {items[0]!.title}
            </TruncatedText>
          ) : null}
        </div>
      ) : layout === "grid" ? (
        <div
          className={cn(
            "flex w-full min-w-0 flex-col gap-1.5",
            items.length === 3 ? "max-w-160" : "max-w-110",
          )}
        >
          {(items.length === 4
            ? [items.slice(0, 2), items.slice(2)]
            : [items]
          ).map((line) => (
            <div
              key={line[0]!.id}
              data-slot="media-group-row"
              className="flex min-w-0 flex-wrap items-start gap-1.5"
            >
              {line.map((item) => (
                <MediaTile
                  key={item.id}
                  item={item}
                  fit="tile"
                  labels={labels}
                  onSave={onSave}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full max-w-160 min-w-0">
          <MediaCarousel items={items} labels={labels} onSave={onSave} />
        </div>
      )}
      {row ? (
        <div
          data-slot="media-group-actions"
          className="flex min-w-0 items-center gap-1.5"
        >
          {saved != null ? (
            <span
              data-slot="media-group-saved"
              className="inline-flex min-w-0 items-center gap-1.5 text-small text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0"
            >
              <Check aria-hidden="true" />
              <TruncatedText className="min-w-0">{saved}</TruncatedText>
            </span>
          ) : onSave != null ? (
            <Button
              size="sm"
              variant="secondary"
              shape="pill"
              className="px-3"
              onClick={() => onSave()}
            >
              <LibraryBig aria-hidden="true" />
              {labels.save}
            </Button>
          ) : null}
          {useIn != null ? (
            <DropdownMenu
              open={useInOpen}
              onOpenChange={
                onUseInOpenChange
                  ? (open: boolean) => onUseInOpenChange(open)
                  : undefined
              }
              modal={false}
            >
              <DropdownMenuTrigger
                render={
                  <Button
                    size="sm"
                    variant="secondary"
                    shape="pill"
                    className="ps-3"
                  >
                    {labels.useIn}
                    <ChevronDown data-icon="inline-end" aria-hidden="true" />
                  </Button>
                }
              />
              <DropdownMenuContent align="start" className="max-w-64">
                {useIn}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          {onVariations != null ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.variations}
              className="ms-auto"
              onClick={onVariations}
            >
              <Sparkles aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
  // No scope around it: the group pages through its own tiles.
  return scoped ? (
    group
  ) : (
    <AttachmentPreview
      viewer={viewerActions ? { actions: viewerActions } : undefined}
    >
      {group}
    </AttachmentPreview>
  );
}

/** Props accepted by `MediaTile`. */
export interface MediaTileProps {
  /** The picture or video. */
  item: MediaGroupItem;
  /**
   * Every fit has the item's own shape. `single` fills the width, up to 35rem high; `tile` shares a
   * flex row's height with its neighbours; `slide` fills its carousel slide. @default "tile"
   */
  fit?: "single" | "tile" | "slide";
  /** The words shown. @default English */
  labels?: Partial<MediaGroupLabels>;
  /** Shows Save on the tile on hover (fine pointers only). @default undefined */
  onSave?: (item: MediaGroupItem) => void;
}

/**
 * `MediaTile` — one picture or video the agent made: a 14px concentric corner (`corner-scope`), a hairline drawn inside
 * the picture, the box reserved before it loads; a click opens the nearest viewer at it. On a fine
 * pointer, hover shows Save (with `onSave`) and Open in its top corner.
 *
 * @example
 * <MediaTile item={picture} fit="single" onSave={save} />
 */
export function MediaTile({
  item,
  fit = "tile",
  labels: labelsProp,
  onSave,
}: MediaTileProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const { ref, open } = useAttachmentPreviewItem<HTMLButtonElement>(item);
  const picture = pictureOf(item);
  const video = isVideo(item);
  // A box with the picture's shape cuts nothing; without its size the picture is fitted inside.
  const fill = shapeOf(item) ? "object-cover" : "object-contain";
  return (
    <div
      data-slot="media-tile"
      data-fit={fit}
      style={boxOf(item, fit)}
      // The hairline sits INSIDE the picture (an overlay over it), so a light picture keeps its edge
      // and a dark one doesn't get a frame.
      className="group/tile @container/tile relative min-w-0 overflow-hidden corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-thread-hairline"
    >
      <Button
        ref={ref}
        variant="ghost"
        onClick={open}
        aria-label={labels.open(item)}
        data-slot="media-group-tile"
        className="block size-full rounded-[inherit] p-0"
      >
        {picture ? (
          <img
            src={picture}
            srcSet={item.thumb?.srcSet ?? item.srcSet ?? undefined}
            alt=""
            decoding="async"
            loading="lazy"
            width={item.width}
            height={item.height}
            className={cn(
              "block size-full transition-opacity duration-quick ease-standard group-hover/tile:opacity-90",
              fill,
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
            className={cn("pointer-events-none block size-full", fill)}
          />
        ) : (
          <span aria-hidden className="block size-full" />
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
        {video && item.duration ? (
          // The tile's name says it too, so the chip is only drawn.
          <span
            aria-hidden
            data-slot="media-tile-duration"
            className="absolute end-2 bottom-2 rounded-capsule bg-scrim/60 px-1.5 py-0.5 text-xs font-medium text-scrim-foreground tabular-nums"
          >
            {item.duration}
          </span>
        ) : null}
      </Button>
      <span
        data-slot="media-tile-actions"
        className="absolute end-2 top-2 z-10 flex items-center gap-1 @max-[5.5rem]/tile:hidden opacity-0 transition-opacity duration-quick ease-standard group-hover/tile:opacity-100 group-focus-within/tile:opacity-100 pointer-coarse:hidden"
      >
        {onSave != null ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.save}
            className={tileOverlayButtonClasses}
            onClick={() => onSave(item)}
          >
            <Download aria-hidden="true" />
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.openTile}
          tabIndex={-1}
          className={tileOverlayButtonClasses}
          onClick={open}
        >
          <Maximize2 aria-hidden="true" />
        </Button>
      </span>
    </div>
  );
}

/** Five or more: one swipeable row, a counter, arrows on hover (never on touch), ← and →. */
function MediaCarousel({
  items,
  labels,
  onSave,
}: {
  items: readonly MediaGroupItem[];
  labels: MediaGroupLabels;
  onSave?: (item: MediaGroupItem) => void;
}) {
  const [api, setApi] = React.useState<CarouselApi>();
  // Where the row stands, by its last picture at the end; null while every picture fits.
  const [at, setAt] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!api) return;
    const sync = () =>
      setAt(
        api.scrollSnapList().length < 2
          ? null
          : api.canScrollNext()
            ? api.selectedScrollSnap() + 1
            : items.length,
      );
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api, items.length]);
  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "start", containScroll: "trimSnaps" }}
      aria-label={labels.group(items.length)}
      className="group/carousel w-full min-w-0"
    >
      <CarouselContent className="-ms-2 items-center">
        {items.map((item, index) => (
          <CarouselItem
            key={item.id}
            aria-label={`${index + 1} of ${items.length}`}
            className="ps-2"
            style={{
              // Never the whole width: the next picture peeks in.
              flexBasis: `min(88%, ${13 * boxShapeOf(item) + 0.5}rem)`,
            }}
          >
            <MediaTile
              item={item}
              fit="slide"
              labels={labels}
              onSave={onSave}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      {at !== null ? (
        <span
          aria-hidden
          data-slot="media-group-counter"
          className={cn(
            scrimClasses,
            "pointer-events-none absolute end-2 top-2 rounded-capsule px-2 py-0.5 text-xs tabular-nums backdrop-blur-sm",
          )}
        >
          {at} / {items.length}
        </span>
      ) : null}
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
