// @vegastack message-media@0.173.0 sha256-eKes7K1ZR3WTYVfYA/umnfJj2Pum4uRFgqtTGpEVCsc=

"use client";

import * as React from "react";
import { Film, Play } from "lucide-react";
import { cn } from "@vegastack/design";

import { AttachmentTrigger } from "@/components/ui/attachment";
import { FilePreview } from "@/components/ui/file-preview";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { Image } from "@/components/ui/image";
import { Skeleton } from "@/components/ui/skeleton";
import { fileKindOf, fileNameOf } from "@/lib/file-kind";
import { scrimClasses } from "@/lib/tile-overlay";

/* ------------------------------------------------------------------------------------------------
 * MessageMedia — what an agent made or looked at, drawn in the message where it happened (L7),
 * never "saved somewhere, go look". It takes the turn's AI SDK `file` parts as they come and lays
 * them out by kind:
 *
 * - images — one at its own shape, two side by side, three as one tall and two stacked, four as a
 *   2×2; a fifth and later fold into "+N" on the fourth. A click opens the lightbox, paging through
 *   every image in the message.
 * - frames — the stills a clip or recording tool looked at, as a strip with each moment's m:ss.
 *   A still plays the recording from that moment (`onSeek`, or the frame's `href`).
 * - video — the player, inline, at 16:9.
 * - anything else — the chat's file preview (Markdown, a CSV's first rows, a PDF's first page).
 *
 * Each media box reserves its space before the file arrives (no layout shift), and `pending`
 * draws that box as a skeleton while a file part is still streaming.
 * ----------------------------------------------------------------------------------------------*/

/** One still in a frame strip. */
export interface MessageMediaFrame {
  /** The still's URL. */
  url: string;
  /** Its moment in the recording, in seconds from the start. */
  at: number;
  /**
   * Where the still opens the recording at its moment ("/recordings/R-12?t=83"). Without it,
   * `onSeek`.
   * @default undefined
   */
  href?: string;
}

/** One piece of media — an AI SDK `file` part with what the chat knows about it. */
export interface MessageMediaItem {
  /** What it is: picks its layout. */
  kind: "image" | "video" | "frames" | "file";
  /** The file's URL, on the app's origin. For `frames`, the recording (optional). */
  url: string;
  /** Its MIME type. @default by kind */
  mediaType?: string;
  /**
   * Its name: the alt text of an image, the strip's caption, the file preview's header.
   * @default the file part's own name
   */
  name?: string | null;
  /** A streamed file part's provider metadata, which carries its name. @default undefined */
  providerMetadata?: { vegastack?: { filename?: unknown } } | null;
  /** The image's or video's own size, so its box keeps the right shape before it loads. @default undefined */
  width?: number;
  /** @default undefined */
  height?: number;
  /** A video's poster. @default undefined */
  poster?: string;
  /** `frames`: the stills, in order. @default undefined */
  frames?: readonly MessageMediaFrame[];
  /** Size in bytes, for a file's header. @default undefined */
  size?: number | null;
  /** Where Download goes. @default url */
  downloadHref?: string;
}

/** Props accepted by `MessageMedia`. */
export interface MessageMediaProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The message's media, in the order the turn made it. */
  items: readonly MessageMediaItem[];
  /**
   * File parts still streaming: a skeleton box each, where they will land.
   * @default 0
   */
  pending?: number;
  /**
   * A still in a frame strip was chosen: play the recording from `at` seconds. Ignored for a frame
   * with an `href`.
   * @default undefined
   */
  onSeek?: (item: MessageMediaItem, at: number) => void;
  /**
   * Open a file your own way (the side viewer). Without it images and frames open the lightbox and
   * a file opens it too.
   * @default undefined
   */
  onOpen?: (item: MessageMediaItem) => void;
  /**
   * The words shown.
   * @default English
   */
  labels?: Partial<MessageMediaLabels>;
}

/** The words `MessageMedia` shows. */
export interface MessageMediaLabels {
  /** An image's open button. @default (name) => `Open ${name}` */
  openImage: (name: string) => string;
  /** A still's button. @default (at) => `Play from ${at}` */
  playFrom: (at: string) => string;
  /** The "+N" tile's name. @default (n) => `${n} more images` */
  more: (count: number) => string;
  /** The skeleton region's name. @default "Loading media" */
  loading: string;
}

const DEFAULT_LABELS: MessageMediaLabels = {
  openImage: (name) => `Open ${name}`,
  playFrom: (at) => `Play from ${at}`,
  more: (count) => `${count} more images`,
  loading: "Loading media",
};

const LazyVideoPlayer = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/video-player").then((m) => ({
    default: m.VideoPlayer,
  })),
);
const LazyFileViewer = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/file-viewer").then((m) => ({
    default: m.FileViewer,
  })),
);

/** A moment as the strip writes it: "0:07", "12:40", "1:02:03". */
export function formatMediaMoment(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

const nameOf = (item: MessageMediaItem) =>
  item.name ??
  fileNameOf({
    mediaType:
      item.mediaType ?? (item.kind === "image" ? "image/*" : "video/*"),
    providerMetadata: item.providerMetadata,
  });

/** A box that keeps its shape before its media loads. */
function ratioStyle(item: MessageMediaItem): React.CSSProperties | undefined {
  return item.width && item.height
    ? { aspectRatio: `${item.width} / ${item.height}` }
    : undefined;
}

/** One image tile: the picture and a whole-tile open button. */
function ImageTile({
  item,
  className,
  label,
  more,
  onOpen,
  style,
}: {
  item: MessageMediaItem;
  className?: string;
  label: string;
  more?: { count: number; label: string };
  onOpen: () => void;
  style?: React.CSSProperties;
}) {
  return (
    <div
      data-slot="message-media-image"
      className={cn(
        "relative min-h-0 min-w-0 overflow-hidden rounded-block bg-muted",
        className,
      )}
      style={style}
    >
      <Image
        src={item.url}
        alt={nameOf(item)}
        rounded="none"
        className="size-full"
      />
      {more ? (
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 flex items-center justify-center text-lg font-semibold",
            scrimClasses,
          )}
        >
          +{more.count}
        </span>
      ) : null}
      <AttachmentTrigger
        aria-label={more ? more.label : label}
        onClick={onOpen}
        className="transition-colors duration-quick hover:bg-foreground/5"
      />
    </div>
  );
}

/** Images laid out by count: 1, 2, 3 (one tall, two stacked) or 4 (2×2, "+N" on the last). */
function ImageGrid({
  images,
  labels,
  onOpen,
}: {
  images: readonly MessageMediaItem[];
  labels: MessageMediaLabels;
  onOpen: (index: number) => void;
}) {
  if (images.length === 1) {
    const only = images[0]!;
    return (
      <ImageTile
        item={only}
        label={labels.openImage(nameOf(only))}
        onOpen={() => onOpen(0)}
        // A portrait image keeps a narrower box, so its height stays near a landscape one's.
        className={cn(
          "w-full",
          only.width && only.height && only.height > only.width
            ? "max-w-xs"
            : "max-w-md",
        )}
        style={ratioStyle(only) ?? { aspectRatio: "4 / 3" }}
      />
    );
  }
  const shown = images.slice(0, 4);
  const extra = images.length - shown.length;
  return (
    <div
      data-slot="message-media-grid"
      data-count={shown.length}
      className={cn(
        "grid max-w-xl gap-1",
        shown.length === 2
          ? "aspect-[2/1] grid-cols-2"
          : "aspect-[4/3] grid-cols-2 grid-rows-2",
      )}
    >
      {shown.map((item, index) => (
        <ImageTile
          key={`${item.url}-${index}`}
          item={item}
          label={labels.openImage(nameOf(item))}
          onOpen={() => onOpen(index)}
          className={cn(shown.length === 3 && index === 0 && "row-span-2")}
          more={
            extra > 0 && index === 3
              ? { count: extra, label: labels.more(extra + 1) }
              : undefined
          }
        />
      ))}
    </div>
  );
}

/** A clip's or recording's stills, each with its moment. */
function FrameStrip({
  item,
  labels,
  onSeek,
  onOpenStill,
}: {
  item: MessageMediaItem;
  labels: MessageMediaLabels;
  onSeek?: (at: number) => void;
  onOpenStill: (index: number) => void;
}) {
  const frames = item.frames ?? [];
  const caption = item.name;
  return (
    <figure
      data-slot="message-media-frames"
      className="flex min-w-0 flex-col gap-1.5"
    >
      {caption ? (
        <figcaption className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Film aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{caption}</span>
        </figcaption>
      ) : null}
      <ol className="relative flex min-w-0 scroll-fade-x snap-x snap-mandatory scrollbar-none gap-1.5 overflow-x-auto overscroll-x-contain">
        {frames.map((frame, index) => {
          const moment = formatMediaMoment(frame.at);
          const name = labels.playFrom(moment);
          return (
            <li
              key={`${frame.url}-${index}`}
              data-slot="message-media-frame"
              className="group/frame relative aspect-video w-36 shrink-0 snap-start overflow-hidden rounded-block bg-muted"
            >
              <Image
                src={frame.url}
                alt=""
                rounded="none"
                className="size-full"
              />
              <span
                className={cn(
                  "pointer-events-none absolute start-1.5 bottom-1.5 inline-flex h-5 items-center gap-1 rounded-capsule px-1.5 text-xs font-medium tabular-nums",
                  scrimClasses,
                )}
              >
                <Play
                  aria-hidden
                  className="size-3 opacity-0 transition-opacity duration-quick group-hover/frame:opacity-100 group-focus-within/frame:opacity-100"
                />
                {moment}
              </span>
              <AttachmentTrigger
                aria-label={name}
                className="transition-colors duration-quick hover:bg-foreground/5"
                render={frame.href ? <a href={frame.href} /> : undefined}
                onClick={
                  frame.href
                    ? undefined
                    : () => (onSeek ? onSeek(frame.at) : onOpenStill(index))
                }
              />
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/** A box the shape of the media to come. */
function MediaSkeleton() {
  return (
    <Skeleton
      data-slot="message-media-skeleton"
      className="aspect-video w-full max-w-md rounded-block"
    />
  );
}

/**
 * `MessageMedia` — an agent message's images, frame strips, videos and files, drawn in place.
 *
 * @example
 * <MessageMedia
 *   items={[
 *     { kind: "image", url: "/api/files/f1/content", name: "Hero.png", width: 1600, height: 900 },
 *     { kind: "frames", url: "", name: "R-12 · Weekly sync", frames: [{ url: "/f/1.jpg", at: 83 }] },
 *     { kind: "video", url: "/api/files/f2/content", mediaType: "video/mp4", name: "Clip.mp4" },
 *   ]}
 *   onSeek={(item, at) => openRecording(at)}
 * />
 */
export function MessageMedia({
  items,
  pending = 0,
  onSeek,
  onOpen,
  labels: labelsProp,
  className,
  ...props
}: MessageMediaProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [viewing, setViewing] = React.useState<number | null>(null);
  const [viewerUsed, setViewerUsed] = React.useState(false);

  const images = items.filter((item) => item.kind === "image");
  const files = items.filter((item) => item.kind === "file");
  const stillCount = items.reduce(
    (sum, item) =>
      sum + (item.kind === "frames" ? (item.frames?.length ?? 0) : 0),
    0,
  );
  // The lightbox pages through the message's images, then every still in its strips.
  const viewerItems: FileViewerItem[] = [
    ...images.map((item, index) => ({
      id: `image-${index}-${item.url}`,
      name: nameOf(item),
      contentType: item.mediaType ?? "image/*",
      src: item.url,
      downloadHref: item.downloadHref ?? item.url,
    })),
    ...items
      .filter((item) => item.kind === "frames")
      .flatMap((item, strip) =>
        (item.frames ?? []).map((frame, index) => ({
          id: `frame-${strip}-${index}-${frame.url}`,
          name: `${item.name ?? "Frame"} · ${formatMediaMoment(frame.at)}`,
          contentType: "image/jpeg",
          src: frame.url,
          downloadHref: frame.url,
        })),
      ),
    ...files.map((item, index) => {
      const name = nameOf(item);
      const pdf =
        fileKindOf(item.mediaType ?? "application/octet-stream", name) ===
        "pdf";
      return {
        id: `file-${index}-${item.url}`,
        name,
        contentType: item.mediaType ?? null,
        size: item.size ?? null,
        src: item.url,
        pdfSrc: pdf ? item.url : null,
        downloadHref: item.downloadHref ?? item.url,
      };
    }),
  ];
  const openViewer = (index: number) => {
    setViewerUsed(true);
    setViewing(index);
  };
  const stillOffset = (strip: MessageMediaItem) => {
    let offset = images.length;
    for (const item of items) {
      if (item === strip) break;
      if (item.kind === "frames") offset += item.frames?.length ?? 0;
    }
    return offset;
  };

  const blocks: React.ReactNode[] = [];
  let imagesDrawn = false;
  items.forEach((item, index) => {
    if (item.kind === "image") {
      // Every image of the message sits in one grid, where the first one came.
      if (imagesDrawn) return;
      imagesDrawn = true;
      blocks.push(
        <ImageGrid
          key="images"
          images={images}
          labels={labels}
          onOpen={(at) => (onOpen ? onOpen(images[at]!) : openViewer(at))}
        />,
      );
      return;
    }
    if (item.kind === "frames") {
      blocks.push(
        <FrameStrip
          key={`frames-${index}`}
          item={item}
          labels={labels}
          onSeek={onSeek ? (at) => onSeek(item, at) : undefined}
          onOpenStill={(still) => openViewer(stillOffset(item) + still)}
        />,
      );
      return;
    }
    if (item.kind === "video") {
      blocks.push(
        <div
          key={`video-${index}`}
          data-slot="message-media-video"
          className="w-full max-w-xl"
        >
          <React.Suspense fallback={<MediaSkeleton />}>
            <LazyVideoPlayer
              src={item.url}
              poster={item.poster}
              label={nameOf(item)}
              downloadHref={item.downloadHref ?? item.url}
              aspectRatio="video"
              className="rounded-block"
            />
          </React.Suspense>
        </div>,
      );
      return;
    }
    blocks.push(
      <FilePreview
        key={`file-${index}`}
        url={item.url}
        mediaType={item.mediaType ?? "application/octet-stream"}
        filename={item.name}
        providerMetadata={item.providerMetadata}
        size={item.size}
        downloadHref={item.downloadHref}
        onOpen={() =>
          onOpen
            ? onOpen(item)
            : openViewer(images.length + stillCount + files.indexOf(item))
        }
      />,
    );
  });

  if (blocks.length === 0 && pending === 0) return null;
  return (
    <div
      data-slot="message-media"
      className={cn(
        "flex w-full min-w-0 flex-col gap-2 motion-enter-up",
        className,
      )}
      {...props}
    >
      {blocks}
      {pending > 0 ? (
        <div
          role="status"
          aria-label={labels.loading}
          className="flex flex-col gap-2"
        >
          {Array.from({ length: pending }, (_, index) => (
            <MediaSkeleton key={index} />
          ))}
        </div>
      ) : null}
      {viewerUsed ? (
        <React.Suspense fallback={null}>
          <LazyFileViewer
            items={viewerItems}
            index={viewing}
            onIndexChange={setViewing}
            onOpenChange={(open) => {
              if (!open) setViewing(null);
            }}
          />
        </React.Suspense>
      ) : null}
    </div>
  );
}
