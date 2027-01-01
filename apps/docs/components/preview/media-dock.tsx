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
import { CommentPopover } from "@/components/ui/comment-margin";
import { CommentComposer } from "@/components/ui/comments";

const SAMPLE_AUDIO = "/preview/media-player-demo.wav";
const SAMPLE_VIDEO = "/preview/media-player-demo.mp4";
const SAMPLE_STRIP = "/preview/media-dock-filmstrip.jpg";

/**
 * A recording's stored levels (average loudness, 0–255): bursts of speech with pauses between
 * them, as a meeting's waveform reads. A stand-in for a real recording's shape.
 */
function speech(length: number, seed: number): number[] {
  return Array.from({ length }, (_, i) => {
    const phrase = Math.sin((i + seed) / 9) + Math.sin((i + seed) / 31);
    if (phrase < -0.4) return 6 + ((i * 7) % 5);
    return Math.round(
      110 + 90 * Math.abs(Math.sin(i * 1.7 + seed)) * (0.6 + phrase / 3),
    );
  });
}
const PEAKS = speech(1200, 0);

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
    author: { name: "Priya Shah", hue: "red" },
    // A thread with a reply: both faces, and two comments.
    people: [
      { name: "Priya Shah", hue: "red" },
      { name: "Meera Iyer", hue: "green" },
    ],
    count: 2,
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

type Who = NonNullable<MediaDockMarker["author"]>;
const ASHA: Who = { name: "Asha Rao", hue: "orange" };
const MEERA: Who = { name: "Meera Iyer", hue: "green" };
const VIKRAM: Who = { name: "Vikram Nair", hue: "purple" };
const PRIYA: Who = { name: "Priya Shah", hue: "red" };
const CROWD_ROWS: Array<[Who, number, string]> = [
  [ASHA, 61.2, "Here the crane blocks the gate."],
  [MEERA, 61.8, "Can we move it on Saturday?"],
  [VIKRAM, 62.4, "Yes, I'll call the operator."],
  [PRIYA, 63, "Photos added."],
  [ASHA, 63.4, "Thanks, that settles it."],
  [MEERA, 63.9, "I'll tell the site team."],
];
/** Six comments within a few seconds: one stack with a count, and a list of them. */
const CROWD: MediaDockMarker[] = CROWD_ROWS.map(
  ([author, at, text], index) => ({
    at,
    id: `thread-${index}`,
    label: `${author.name}: ${text}`,
    text,
    author,
  }),
);

const MOMENTS: MediaDockMarker[] = [
  {
    at: 18,
    id: "thread-vn",
    label: "Vikram Nair: The soft ground shows up here.",
    author: VIKRAM,
  },
  {
    at: 34,
    id: "thread-ar",
    label: "Asha Rao: This is the permit question.",
    author: ASHA,
    people: [ASHA, MEERA],
    count: 2,
  },
  ...CROWD,
  {
    at: 74,
    id: "thread-ps",
    label: "Priya Shah: Photos added.",
    author: PRIYA,
  },
];

/**
 * Comments on the waveform: a bubble of faces above the bars with a short line to its moment, a
 * stack with a count where many sit together (it lists them), the pressed pin's thread open and
 * its pin ringed, and, on a narrow player, the comment button riding the playhead (over a pin it
 * opens that pin).
 */
export function mediaDockComments(): ReactNode {
  const [status, setStatus] = useState("");
  // The open thread's pin is ringed; while one is open the playhead's button steps aside.
  const [open, setOpen] = useState("");
  return (
    <Wrapper>
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <p role="status" className="text-sm text-muted-foreground">
          {status}
        </p>
        <MediaDock
          source={{
            src: SAMPLE_AUDIO,
            kind: "audio",
            title: "North yard site meeting",
          }}
          peaks={PEAKS}
          markers={MOMENTS.map((marker) => ({
            ...marker,
            active: marker.id === open,
          }))}
          onMarkerSelect={(marker) => {
            setOpen(marker.id ?? "");
            setStatus(marker.label);
          }}
          onCommentAt={(seconds) =>
            setStatus(`Comment at ${Math.round(seconds)} seconds`)
          }
          defaultPlaybackRate={1.2}
        />
        {/* Very short (0:14): the same 5 px rhythm, the player its usual size. */}
        <MediaDock
          source={{ src: SAMPLE_AUDIO, kind: "audio", title: "Voice note" }}
          peaks={speech(420, 4)}
          markers={[{ at: 2, label: "Asha Rao: Listen to this", author: ASHA }]}
        />
      </div>
    </Wrapper>
  );
}

/**
 * Writing a comment at 0:36: its dashed pin holds the moment and takes the place of the stack it
 * touches, and the composer opens over it with a caret pointing at the pin.
 */
export function mediaDockWriting(): ReactNode {
  const dock = useRef<HTMLDivElement>(null);
  const [writing, setWriting] = useState(false);
  return (
    <Wrapper>
      <div className="flex w-full max-w-3xl flex-col items-start gap-4 pt-40">
        <Button variant="outline" size="sm" onClick={() => setWriting(true)}>
          Comment at 0:36
        </Button>
        <div ref={dock} className="w-full">
          <MediaDock
            source={{
              src: SAMPLE_AUDIO,
              kind: "audio",
              title: "North yard site meeting",
            }}
            peaks={PEAKS}
            markers={[
              ...MOMENTS,
              ...(writing
                ? [{ at: 36, label: "Your comment at 0:36", pending: true }]
                : []),
            ]}
            defaultPlaybackRate={1.2}
          />
        </div>
        <CommentPopover
          arrow
          side="top"
          align="center"
          open={writing}
          onOpenChange={(next) => !next && setWriting(false)}
          anchorElement={dock.current}
          anchorRect={() =>
            dock.current
              ?.querySelector("[data-slot=media-player-pending-pin]")
              ?.getBoundingClientRect() ?? new DOMRect()
          }
          label="Comment at 0:36"
        >
          <CommentComposer
            mentions={MENTIONS}
            onSubmit={async () => setWriting(false)}
          />
        </CommentPopover>
      </div>
    </Wrapper>
  );
}

const MENTIONS = {
  kinds: [{ id: "user", noun: "Person", plural: "People", order: 0 }],
  search: async () => [{ kind: "user", id: "vikram", label: "Vikram Nair" }],
};

/** In frosted glass at the foot of its column: what scrolls under the bar shows through it, softened. */
export function mediaDockOverContent(): ReactNode {
  return (
    <Wrapper>
      <div className="relative h-80 w-full max-w-3xl overflow-auto rounded-card border border-border bg-background">
        <div className="flex flex-col gap-3 p-4 pb-0 text-sm">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="flex items-baseline gap-3">
              <p className="min-w-0 flex-1">
                <span className="font-medium">
                  {[ASHA, VIKRAM, MEERA, PRIYA][index % 4]!.name}
                </span>{" "}
                {
                  [
                    "The crane blocks the gate until noon, so deliveries wait at the north yard.",
                    "Soft ground near the east fence again: we need plates before the pour.",
                    "The council answered: the permit covers Saturday work until 4 PM.",
                    "Photos of the trench are in the folder, with the depth marked.",
                  ][index % 4]
                }
              </p>
              <span className="text-muted-foreground">Reply</span>
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 p-3">
          <MediaDock
            source={{
              src: SAMPLE_AUDIO,
              kind: "audio",
              title: "North yard site meeting",
            }}
            peaks={PEAKS}
            markers={MOMENTS.slice(0, 2)}
          />
        </div>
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
