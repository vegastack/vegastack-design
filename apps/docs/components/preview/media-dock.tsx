"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  MediaDock,
  MediaDockSkeleton,
  type MediaDockMarker,
  type MediaDockRange,
} from "@/components/ui/media-dock";
import {
  MediaDockTimeline,
  type MediaDockSpeed,
  type MediaDockWord,
} from "@/components/ui/media-dock-timeline";
import {
  AudioPlayerProvider,
  useGlobalPlayer,
} from "@/components/ui/audio-player-global";
import { Button } from "@/components/ui/button";
import { MediaDockFloating } from "@/components/ui/media-dock-floating";

const SAMPLE_AUDIO = "/preview/media-player-demo.wav";
const SAMPLE_VIDEO = "/preview/media-player-demo.mp4";
const SAMPLE_STRIP = "/preview/media-dock-filmstrip.jpg";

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
          markers={[{ at: 34, label: "Priya: this is the decision" }]}
        />
      </div>
    </Wrapper>
  );
}

const CHAPTERS = [
  { at: 0, title: "Where the build stands" },
  { at: 26, title: "Glare on the back row" },
  { at: 58, title: "Who orders the drivers" },
];
const MARKERS: MediaDockMarker[] = [
  {
    at: 12,
    label: "Priya Shah: can we get this in writing?",
    author: { name: "Priya Shah", hue: "blue" },
  },
  {
    at: 41,
    end: 49,
    label: "Tom Reed: try the deeper baffle",
    author: { name: "Tom Reed", hue: "green" },
  },
  { at: 74, label: "Ana reacted with a thumbs up", emoji: "👍" },
];

/** A recording's page: chapters, comments, a cut that is skipped, and a stretch to comment on. */
export function mediaDockRecording(): ReactNode {
  const [writing, setWriting] = useState(false);
  const [range, setRange] = useState<MediaDockRange | null>(null);
  const [status, setStatus] = useState("");
  return (
    <Wrapper>
      <div className="flex w-full max-w-3xl flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setWriting(!writing);
              setRange(null);
            }}
          >
            {writing ? "Stop choosing" : "Comment on a stretch"}
          </Button>
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
        </div>
        <MediaDock
          source={{ src: SAMPLE_AUDIO, kind: "audio", title: "Halo weekly" }}
          peaks={PEAKS}
          chapters={CHAPTERS}
          markers={MARKERS}
          onMarkerSelect={(marker) => setStatus(marker.label)}
          skipRanges={[[50, 56]]}
          range={range}
          onRangeChange={writing ? setRange : undefined}
          onCommentAt={(seconds) =>
            setStatus(`Comment at ${Math.round(seconds)} seconds`)
          }
          defaultPlaybackRate={1.25}
          onPlaybackRateChange={(rate) => setStatus(`Speed ${rate}×`)}
          onSourceExpired={() => Promise.resolve(SAMPLE_AUDIO)}
        />
      </div>
    </Wrapper>
  );
}

/** A video that keeps playing in its own frame, with the dock as its bar. */
export function mediaDockAttached(): ReactNode {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <Wrapper>
      <div className="flex w-full max-w-3xl flex-col items-center gap-3">
        <video
          ref={video}
          src={SAMPLE_VIDEO}
          muted
          playsInline
          preload="metadata"
          aria-label="Site walk"
          className="aspect-video w-60 rounded-block bg-scrim"
        />
        {ready ? (
          <MediaDock
            className="w-full"
            source={{ mediaRef: video, title: "Site walk" }}
            chapters={CHAPTERS}
          />
        ) : null}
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

/** The quick layout: cut stretches faded, the accent playhead, trim handles. */
export function mediaDockTimeline(): ReactNode {
  const [trim, setTrim] = useState<MediaDockRange>([6, 81]);
  return (
    <Wrapper className="bg-background">
      <div className="w-full max-w-3xl">
        <MediaDock
          timeline
          source={{
            src: SAMPLE_AUDIO,
            kind: "audio",
            title: "Banquet layout, final",
          }}
          peaks={PEAKS}
          cuts={[
            [18, 24],
            [52, 57],
          ]}
          trim={trim}
          onTrimChange={setTrim}
        />
      </div>
    </Wrapper>
  );
}

const CLIP_SECONDS = 15.4;
const LINE =
  "so the back row still gets glare from the pendants and we would rather drop them than add a second circuit because the ceiling is already closed there";
/** Words as a transcript stores them: a start, an end and the text. */
const WORDS: MediaDockWord[] = Array.from({ length: 28 }, (_, i) => {
  const text = LINE.split(" ")[i % LINE.split(" ").length]!;
  return [i * 0.55, i * 0.55 + 0.45, text];
});

/** `ranges` without what `range` covers. */
function without(
  ranges: readonly MediaDockRange[],
  [from, to]: MediaDockRange,
): MediaDockRange[] {
  return ranges.flatMap(([a, b]): MediaDockRange[] => {
    if (b <= from || a >= to) return [[a, b]];
    const left: MediaDockRange[] = a < from ? [[a, from]] : [];
    return b > to ? [...left, [to, b]] : left;
  });
}

/** The full editor timeline on a small edit held by the page. */
export function mediaDockEditor(): ReactNode {
  const [time, setTime] = useState(5.5);
  const [range, setRange] = useState<MediaDockRange | null>([7, 8.8]);
  const [cuts, setCuts] = useState<MediaDockRange[]>([[2.7, 4.1]]);
  const [splits, setSplits] = useState([5.5, 10.2]);
  const [speeds, setSpeeds] = useState<MediaDockSpeed[]>([
    { from: 10.8, to: 13, rate: 1.5 },
  ]);
  const [trim, setTrim] = useState<MediaDockRange>([0, 14.6]);
  return (
    <Wrapper className="bg-background">
      <MediaDockTimeline
        className="w-full"
        label="Clip timeline"
        time={time}
        duration={CLIP_SECONDS}
        onSeek={setTime}
        peaks={PEAKS}
        filmstrip={SAMPLE_STRIP}
        words={WORDS}
        cuts={cuts}
        speeds={speeds}
        splits={splits}
        trim={trim}
        minLength={1}
        onTrimChange={setTrim}
        range={range}
        onRangeChange={setRange}
        actions={{
          split: (at) => setSplits((all) => [...all, at]),
          removeSplit: (at) =>
            setSplits((all) => all.filter((split) => split !== at)),
          cut: (cut) => setCuts((all) => [...without(all, cut), cut]),
          restore: (back) => setCuts((all) => without(all, back)),
          keepOnly: ([from, to]) =>
            setCuts([
              [0, from],
              [to, CLIP_SECONDS],
            ]),
          setSpeed: ([from, to], rate) =>
            setSpeeds((all) => [
              ...all.filter((speed) => speed.to <= from || speed.from >= to),
              ...(rate === 1 ? [] : [{ from, to, rate }]),
            ]),
        }}
      />
    </Wrapper>
  );
}

/** An old version looked at: it seeks and nothing changes. */
export function mediaDockReadOnly(): ReactNode {
  const [time, setTime] = useState(40);
  return (
    <Wrapper className="bg-background">
      <MediaDockTimeline
        className="w-full"
        label="Version 2"
        readOnly
        tools
        time={time}
        duration={90}
        onSeek={setTime}
        peaks={PEAKS}
        cuts={[
          [18, 24],
          [52, 57],
        ]}
      />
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
