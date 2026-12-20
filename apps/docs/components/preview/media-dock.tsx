"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  MediaDock,
  MediaDockSkeleton,
  MediaDockTimeline,
  type MediaDockRange,
} from "@/components/ui/media-dock";
import {
  AudioPlayerProvider,
  useGlobalPlayer,
} from "@/components/ui/audio-player-global";
import { Button } from "@/components/ui/button";
import { MediaDockFloating } from "@/components/ui/media-dock-floating";

const SAMPLE_AUDIO = "/preview/media-player-demo.wav";
const SAMPLE_VIDEO = "/preview/media-player-demo.mp4";

/** Peaks stored at upload (`probeAudio`); a stand-in for a real recording's shape. */
const PEAKS = Array.from({ length: 200 }, (_, i) =>
  Number(
    (0.25 + 0.75 * Math.abs(Math.sin(i / 7) * Math.cos(i / 23))).toFixed(2),
  ),
);

/** The inline bar at the foot of a recording's column. */
export function mediaDock(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-3xl">
        <MediaDock
          source={{ src: SAMPLE_AUDIO, kind: "audio", title: "Halo weekly" }}
          peaks={PEAKS}
          markers={[{ at: 1, label: "Priya: this is the decision" }]}
        />
      </div>
    </Wrapper>
  );
}

/** A video source: the frame on top at 16:9, never taller than 40vh, the bar below. */
export function mediaDockVideo(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-3xl">
        <MediaDock
          source={{ src: SAMPLE_VIDEO, kind: "video", title: "Site walk" }}
        />
      </div>
    </Wrapper>
  );
}

function OpenGlobal(): ReactNode {
  const player = useGlobalPlayer();
  return (
    <Button
      onClick={() =>
        player.open({
          id: "halo-weekly",
          src: SAMPLE_AUDIO,
          title: "Halo weekly",
          href: "#floating",
        })
      }
    >
      Play
    </Button>
  );
}

/** The floating capsule: the provider's one recording, kept playing across routes. */
export function mediaDockFloating(): ReactNode {
  return (
    <Wrapper>
      <AudioPlayerProvider>
        <div className="relative flex h-64 w-full flex-col overflow-auto rounded-card border border-border bg-background">
          <div className="flex-1 p-4">
            <OpenGlobal />
          </div>
          <MediaDockFloating />
        </div>
      </AudioPlayerProvider>
    </Wrapper>
  );
}

/** The clip editor's timeline: cut stretches faded, the accent playhead, trim handles. */
export function mediaDockTimeline(): ReactNode {
  const [trim, setTrim] = useState<MediaDockRange>([1, 9]);
  return (
    <Wrapper>
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <MediaDock
          timeline
          source={{
            src: SAMPLE_AUDIO,
            kind: "audio",
            title: "Banquet layout, final",
          }}
          peaks={PEAKS}
          cuts={[
            [0.5, 1.2],
            [2.5, 3.1],
          ]}
        />
        <MediaDockTimeline
          time={4}
          duration={10}
          peaks={PEAKS}
          playhead
          trim={trim}
          onTrimChange={setTrim}
          label="Trim the meeting"
        />
      </div>
    </Wrapper>
  );
}

/** Before the recording loads. */
export function mediaDockSkeleton(): ReactNode {
  return (
    <Wrapper>
      <MediaDockSkeleton className="w-full max-w-3xl" />
    </Wrapper>
  );
}
