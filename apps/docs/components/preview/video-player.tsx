"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/video-player` (dogfoods the registry) → auto-scanned.
import { VideoPlayer } from "@/components/ui/video-player";

const SAMPLE_VIDEO = "/preview/media-player-demo.mp4";
const POSTER = "/preview/landscape.svg";

export function videoPlayer(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer src={SAMPLE_VIDEO} poster={POSTER} label="Demo video" />
      </div>
    </Wrapper>
  );
}

export function videoPlayerWithCopy(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="Product walkthrough video"
          title="Product walkthrough"
          description="A video frame using the same transport as the audio player."
        />
      </div>
    </Wrapper>
  );
}

export function videoPlayerSquare(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-sm">
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="Square video"
          aspectRatio="square"
        />
      </div>
    </Wrapper>
  );
}

/**
 * The overlay pinned open with `controlsVisible`. Without it the chrome is
 * revealed by a pointer or by focus and fades a second later, so a static
 * capture never contains it — which is exactly why the contract lane could not
 * see the video controls at all (audit B4-11). Consumers get the same prop for
 * a kiosk or always-on player.
 */
export function videoPlayerControlsVisible(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="Always-on video"
          controlsVisible
        />
      </div>
    </Wrapper>
  );
}

/**
 * A video the browser cannot play — an HEVC `.mov`, an `.mkv` — shows "Can’t play this video
 * here" with a Download button instead of a transport that would do nothing.
 */
export function videoPlayerError(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer
          src="data:video/mp4;base64,AAAA"
          poster={POSTER}
          label="Site walkthrough"
          downloadHref={SAMPLE_VIDEO}
        />
      </div>
    </Wrapper>
  );
}

const HLS_PLAYLIST = "/preview/video-player-hls/index.m3u8";
const HLS_CHAPTERS = [
  { start_ms: 0, title: "Opening" },
  { start_ms: 8_000, title: "The skipped part" },
  { start_ms: 16_000, title: "After the skip" },
];
const HLS_SKIP: Array<[number, number]> = [[12_000, 16_000]];

/**
 * An HLS playlist — native in Safari, hls.js (loaded on first attach) elsewhere — with chapters,
 * captions, a skipped range shown as edited time, and a playlist that "expires" 70 s after the
 * page opened, so the player renews it at the same position 10 s in. A real playlist route returns
 * a freshly signed URL from `onExpired`; this static fixture returns the same file.
 */
export function videoPlayerHls(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer
          hls={{
            playlistUrl: HLS_PLAYLIST,
            expiresAt: new Date(Date.now() + 70_000).toISOString(),
            onExpired: async () => HLS_PLAYLIST,
          }}
          poster={POSTER}
          label="Recording"
          chapters={HLS_CHAPTERS}
          skipRanges={HLS_SKIP}
          captions={{
            src: "/preview/video-player-hls/captions.vtt",
            label: "English",
            srclang: "en",
          }}
          skipSeconds={10}
          arrowSkipSeconds={5}
        />
      </div>
    </Wrapper>
  );
}

const DEMO_CHAPTERS = [
  { start_ms: 0, title: "Intro" },
  { start_ms: 24_000, title: "Sidebar modules" },
  { start_ms: 58_000, title: "Launches page" },
];

const DEMO_MARKERS = [
  {
    at_ms: 16_000,
    label: "Priya Raman: Can we keep this bit?",
    count: 2,
    id: "t1",
  },
  { at_ms: 41_000, label: "🎉 Mahesh KN, Anita Shah", emoji: "🎉", count: 2 },
  {
    at_ms: 66_000,
    label: "Anita Shah: Which page is this?",
    count: 1,
    id: "t2",
  },
];

/**
 * A recording: chapters split the scrubber into segments, comments and reactions pin above it,
 * the hover card shows a storyboard thumbnail, and it starts at the creator's 1.2× default.
 */
export function videoPlayerChapters(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-2xl">
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="Walkthrough"
          chapters={DEMO_CHAPTERS}
          markers={DEMO_MARKERS}
          storyboard={{
            src: "/preview/video-player-storyboard/storyboard.vtt",
          }}
          defaultPlaybackRate={1.2}
          controlsVisible
        />
      </div>
    </Wrapper>
  );
}

const ASHA = { name: "Asha Rao", hue: "orange" as const };
const MEERA = { name: "Meera Iyer", hue: "green" as const };
const VIKRAM = { name: "Vikram Nair", hue: "purple" as const };
const PRIYA = { name: "Priya Shah", hue: "red" as const };
const COMMENT_MARKERS = [
  {
    at_ms: 12_000,
    id: "vn",
    label: "Vikram Nair: The soft ground",
    author: VIKRAM,
  },
  {
    at_ms: 30_000,
    id: "ar",
    label: "Asha Rao: The permit question",
    author: ASHA,
    people: [ASHA, MEERA],
    count: 2,
  },
  { at_ms: 62_000, id: "ps", label: "Priya Shah: Photos added", author: PRIYA },
];

/**
 * Comments over video: dark bubbles of faces above the scrubber; on a phone-sized frame the
 * comment button rides the playhead. Below, an open thread's pin ringed and a comment being written
 * at 0:32: its white dashed pin takes the place of the stack it touches.
 */
export function videoPlayerComments(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="North yard site meeting"
          markers={COMMENT_MARKERS}
          onCommentAt={() => {}}
          defaultPlaybackRate={1.2}
          controlsVisible
        />
        <VideoPlayer
          src={SAMPLE_VIDEO}
          poster={POSTER}
          label="North yard site meeting, writing a comment"
          markers={[
            ...COMMENT_MARKERS.map((marker) => ({
              ...marker,
              active: marker.id === "vn",
            })),
            { at_ms: 32_000, label: "Your comment at 0:32", pending: true },
          ]}
          defaultPlaybackRate={1.2}
          controlsVisible
        />
      </div>
    </Wrapper>
  );
}

/**
 * Small players (320, 375, 400 and 448px) with every control on: the time shows elapsed alone
 * whenever "elapsed / length" would not fit (measured), the chapter list sits behind an icon below
 * 448px, and volume and picture in picture step aside on the smallest.
 */
export function videoPlayerSmall(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-full flex-col items-start gap-6">
        {[320, 375, 400, 448].map((width) => (
          <div key={width} className="w-full" style={{ maxWidth: width }}>
            <VideoPlayer
              src={SAMPLE_VIDEO}
              poster={POSTER}
              label={`${width}px walkthrough`}
              chapters={DEMO_CHAPTERS}
              markers={DEMO_MARKERS}
              captions={{
                src: "/preview/video-player-hls/captions.vtt",
                label: "English",
                srclang: "en",
              }}
              qualityOptions={["720p", "1080p"]}
              defaultPlaybackRate={1.2}
              controlsVisible
            />
          </div>
        ))}
      </div>
    </Wrapper>
  );
}
