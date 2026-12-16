// @vegastack frame-strip@0.176.0 sha256-kvGcaqgoH8W/nkvElfQ5N2pIa5C7mdJn3xM2nxyo8zI=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { FilmIcon, ImageOffIcon, Maximize2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ChatCard } from "@/components/ui/chat-card";
import { AppLink } from "@/components/ui/link-provider";
import { Thumbnail } from "@/components/ui/thumbnail";

/** One still from a recording. */
export type FrameStripFrame = {
  /** Stable id: the stored still's file id. */
  id: string;
  /** The moment, in milliseconds from the recording's start. */
  at: number;
  /** The still's URL. Without one (or when `expired`) the tile is muted and still plays. */
  src?: string | null;
  /** Candidate sources for the still (`"a.webp 320w, b.webp 640w"`). */
  srcSet?: string;
  /** The still is past its life (stills are short-lived): a muted tile that still plays. */
  expired?: boolean;
};

/**
 * A moment as a recording's clock shows it: `0:07`, `1:23`, `1:02:03`.
 *
 * @example
 * frameClock(83_000); // "1:23"
 */
export function frameClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Props accepted by `FrameStrip`. */
export interface FrameStripProps extends Omit<
  React.ComponentProps<"section">,
  "children" | "title" | "onPlay"
> {
  /** The recording's name or key ("R-12"): the header's fact and every tile's name. */
  recording: string;
  /** The stills, in the recording's order. */
  frames: readonly FrameStripFrame[];
  /**
   * Where a still plays the recording from its moment (an in-app link through `LinkProvider`).
   * @default undefined
   */
  playHref?: (frame: FrameStripFrame) => string;
  /**
   * Plays the recording from a still's moment, for a host with no link (an in-place player). Used
   * when `playHref` is not given.
   * @default undefined
   */
  onPlay?: (frame: FrameStripFrame) => void;
  /**
   * Opens a still in the viewer. Gets the tile's element, so the tile can grow into the viewer (a
   * View Transition). Without it the tiles have no expand button.
   * @default undefined
   */
  onOpen?: (
    frame: FrameStripFrame,
    detail: { index: number; tile: HTMLElement | null },
  ) => void;
  /**
   * One row of actions under the strip: Attach to task, Save to Library.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * The header's kind word.
   * @default "Frames"
   */
  label?: string;
}

/**
 * `FrameStrip` — the stills an agent looked at in a recording, as a chat card: the header line
 * (glyph · Frames · the recording · how many), then a strip of 16:9 stills (`Thumbnail` `video`)
 * with their moments, 6 across in a 720px column and 3 with a swipe on a phone. Tapping a still
 * plays the recording from that moment; its expand button opens it in the viewer. A still past its
 * life is a muted tile that still plays.
 *
 * @example
 * <FrameStrip
 *   recording="R-12"
 *   frames={frames}
 *   playHref={(frame) => `/recordings/r12?t=${Math.floor(frame.at / 1000)}`}
 *   onOpen={(frame, { tile }) => openViewer(frame.id, tile)}
 * />
 */
export function FrameStrip({
  recording,
  frames,
  playHref,
  onPlay,
  onOpen,
  actions,
  label = "Frames",
  className,
  ...props
}: FrameStripProps) {
  return (
    <ChatCard
      aria-label={`${label} from ${recording}`}
      className={cn("@container/frames motion-enter-up", className)}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <FilmIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
          <span className="truncate">{label}</span>
        </span>
      }
      meta={`${recording} · ${frames.length}`}
      actions={actions}
      {...props}
    >
      <ol
        data-slot="frame-strip"
        className="relative -mx-1 flex snap-x snap-mandatory scroll-px-1 scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain px-1 pb-0.5"
      >
        {frames.map((frame, index) => (
          <FrameTile
            key={frame.id}
            frame={frame}
            index={index}
            recording={recording}
            playHref={playHref}
            onPlay={onPlay}
            onOpen={onOpen}
          />
        ))}
      </ol>
    </ChatCard>
  );
}

function FrameTile({
  frame,
  index,
  recording,
  playHref,
  onPlay,
  onOpen,
}: {
  frame: FrameStripFrame;
  index: number;
  recording: string;
  playHref: FrameStripProps["playHref"];
  onPlay: FrameStripProps["onPlay"];
  onOpen: FrameStripProps["onOpen"];
}) {
  const tile = React.useRef<HTMLLIElement | null>(null);
  const at = frameClock(frame.at);
  const still = (
    <>
      <Thumbnail
        src={frame.expired ? null : frame.src}
        srcSet={frame.expired ? undefined : frame.srcSet}
        sizes="(min-width: 768px) 120px, 33vw"
        alt=""
        size="video"
        fallback={<ImageOffIcon aria-hidden="true" />}
      />
      <span
        data-slot="frame-strip-time"
        aria-hidden="true"
        // MediaCard's duration badge: `scrim/60` so small text reads over any frame.
        className="pointer-events-none absolute start-1 bottom-1 rounded-capsule bg-scrim/60 px-1.5 py-0.5 text-xs font-medium text-scrim-foreground tabular-nums"
      >
        {at}
      </span>
    </>
  );
  const name = `Play ${recording} from ${at}`;
  const hit = "relative block w-full rounded-block";
  const href = playHref?.(frame);
  return (
    <li
      ref={tile}
      data-slot="frame-strip-frame"
      data-frame-id={frame.id}
      data-expired={frame.expired ? "" : undefined}
      // 3 across a phone, 6 across the 720px column: the gaps (8px) come off before dividing.
      className="group/frame relative shrink-0 basis-[calc((100%-1rem)/3)] snap-start @xl/frames:basis-[calc((100%-2.5rem)/6)]"
    >
      {href ? (
        <AppLink
          href={href}
          aria-label={name}
          data-slot="frame-strip-play"
          className={hit}
        >
          {still}
        </AppLink>
      ) : onPlay ? (
        <Button
          variant="ghost"
          aria-label={name}
          data-slot="frame-strip-play"
          onClick={() => onPlay(frame)}
          className={cn(hit, "h-auto p-0")}
        >
          {still}
        </Button>
      ) : (
        <div role="img" aria-label={`${recording} at ${at}`} className={hit}>
          {still}
        </div>
      )}
      {onOpen ? (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Open the frame at ${at}`}
          data-slot="frame-strip-open"
          onClick={() => onOpen(frame, { index, tile: tile.current })}
          className="absolute end-1 top-1 bg-scrim/60 text-scrim-foreground opacity-0 transition-opacity duration-quick ease-standard group-hover/frame:opacity-100 group-focus-within/frame:opacity-100 hover:bg-scrim/70 hover:text-scrim-foreground pointer-coarse:opacity-100"
        >
          <Maximize2Icon />
        </Button>
      ) : null}
    </li>
  );
}
