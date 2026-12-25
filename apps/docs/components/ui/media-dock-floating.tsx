// @vegastack media-dock@0.205.10 sha256-GhEDLHpo2XBTToqzaJ80leo8aR5mbPKm8CV6d3VHhXQ=

"use client";

import * as React from "react";
import {
  GlobalAudioPlayer,
  useGlobalPlayer,
  useGlobalPlayerTime,
} from "@/components/ui/audio-player-global";

/* ---
The floating dock on its own file, so an app shell ships no player UI: it reads
`AudioPlayerProvider` (the one provider, in `audio-player-global`) and renders `GlobalAudioPlayer`,
which loads the player only once a recording opens. `MediaDock variant="floating"` renders this;
a shell imports it from here.
--- */

/** Props accepted by `MediaDockFloating`. */
export interface MediaDockFloatingProps {
  /**
   * Classes for the capsule.
   * @default undefined
   */
  className?: string;
  /**
   * Seconds moved by rewind, forward, J and L.
   * @default 10
   */
  skipSeconds?: number;
  /**
   * Comment at the playhead: C, with the seconds it is at on the media's clock.
   * @default undefined
   */
  onCommentAt?: (seconds: number) => void;
}

/** A key the capsule's own controls leave alone, or a modifier chord: not ours. */
function isOurs(event: React.KeyboardEvent) {
  return (
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !(event.target as Element).closest?.(
      "input, textarea, select, [contenteditable=''], [contenteditable='true']",
    )
  );
}

/**
 * `MediaDockFloating` — the capsule of the recording `AudioPlayerProvider` holds. Render it once
 * at the end of the main content column; it renders nothing while no recording is open, and
 * keeps playing across routes and on public pages. While focus is in it, K (and Space, the
 * transport's own) play or pause, J and L skip 10 seconds, ← and → move 5 and C comments where `onCommentAt` is given.
 *
 * @example
 * <AudioPlayerProvider>
 *   <main className="relative flex min-h-0 flex-1 flex-col overflow-auto">
 *     {children}
 *     <MediaDockFloating />
 *   </main>
 * </AudioPlayerProvider>
 */
export function MediaDockFloating({
  className,
  skipSeconds = 10,
  onCommentAt,
}: MediaDockFloatingProps) {
  const player = useGlobalPlayer();
  const time = useGlobalPlayerTime();
  const timeline = player.track?.timeline;

  // Skips move through the time people see (an edit's preview), then back to the media's clock.
  const skip = (offset: number) => {
    const shown = timeline ? timeline.toDisplay(time) : time;
    const next = Math.max(0, shown + offset);
    player.seek(timeline ? timeline.toMedia(next) : next, {
      play: player.playing,
    });
  };

  return (
    // `contents`: the capsule stays the flex child its sticky placement needs.
    <div
      data-slot="media-dock-floating"
      className="contents"
      onKeyDown={(event) => {
        if (!player.track || !isOurs(event)) return;
        const key = event.key;
        // Space stays with the capsule's own transport (it plays, or presses the focused button).
        if (key === "k" || key === "K") {
          if (player.playing) player.pause();
          else player.play();
        } else if (key === "j" || key === "J") skip(-skipSeconds);
        else if (key === "l" || key === "L") skip(skipSeconds);
        else if (key === "ArrowLeft") skip(-5);
        else if (key === "ArrowRight") skip(5);
        else if ((key === "c" || key === "C") && onCommentAt) onCommentAt(time);
        else return;
        event.preventDefault();
      }}
    >
      <GlobalAudioPlayer className={className} skipSeconds={skipSeconds} />
    </div>
  );
}
