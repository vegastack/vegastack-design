// @vegastack media-dock@0.249.0 sha256-ujvhfliPTxKg6OwoMoP9il5Q1O/i/HCa2SR7zfkXKyY=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import {
  ListVideo,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Person } from "@/components/ui/person-avatar";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { MediaDockFloating } from "@/components/ui/media-dock-floating";
import {
  MediaPlayerControls,
  MediaSeekRail,
  applyDefaultPlaybackRate,
  clampTime,
  formatDefaultTime,
  formatPlaybackRate,
  getMediaDuration,
  isMediaMuted,
  playheadAnchor,
  setMediaMuted,
  useExclusivePlayback,
  waveformBars,
  WAVEFORM_BAR_PITCH_PX,
  useKeepsSpace,
  useMediaShortcuts,
  useMediaSkipRanges,
  type MediaMarker,
  type MediaPlayerControlsProps,
  type MediaTimeline,
  type RailChapter,
  type RailMarker,
  type RailRange,
} from "@/components/ui/media-player-controls";

/* ---
MediaDock: the one player surface (DS-3.4). Three shapes:

- `inline` — a bar at the foot of a column playing its own `source`; a video source shows its
  frame above the bar at 16:9, never taller than 40% of the viewport. A source that is an element
  playing elsewhere (`{ mediaRef }`, a video whose frame has scrolled away) gets the bar alone.
- `floating` — the capsule of the app's one global recording: it reads `AudioPlayerProvider`
  (`audio-player-global`), which stays the one provider, so playback keeps across routes and on
  public pages. It is `MediaDockFloating` (`media-dock-floating`), which an app shell imports
  directly: that file holds no player code, and `GlobalAudioPlayer` loads the player UI only once
  a recording opens.
- `timeline` — the clip editor's footer: play, the time, `MediaDockTimeline`, the length. The
  timeline is its own file (`media-dock-timeline`) and loads only here or where an editor imports
  it, so a page that only plays a recording never ships it.

`MediaDockControls` is the full transport (chapters, pins, storyboard, captions, fullscreen) that
`VideoPlayer` lays over its frame. The media engine (`useMediaShortcuts`, one-at-a-time playback)
and the rail's pins, chapters and hover card (`MediaSeekRail`) are shared with the transport, so
every surface keeps one key map: Space and K play, J and L skip 10 seconds, ← and → move 5 seconds
on the rail, M mutes, C comments where the surface takes comments.

Every time in and out is in seconds on the media's own clock. With `skipRanges` the bar shows the
time people hear and maps back, so a caller never converts.
--- */

const LazyTimeline = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/media-dock-timeline").then((module) => ({
    default: module.MediaDockTimeline,
  })),
);

/** What an inline dock plays. */
export interface MediaDockSource {
  /**
   * A URL, or a function resolving a (signed) URL on the first play. The function is called once
   * and its result kept; "Try again" calls it afresh. Remount with a new `key` for another source.
   */
  src: string | (() => Promise<string>);
  /** `video` shows the frame above the bar (16:9, at most 40vh). */
  kind: "audio" | "video";
  /** The recording's name: the player's accessible name unless `label` is given. */
  title?: string;
}

/** An `<audio>` or `<video>` that already plays elsewhere on the page: the dock is its bar. */
export interface MediaDockAttachedSource {
  /** The element. Render the dock once it is mounted; its own player loads, renews and skips. */
  mediaRef: React.RefObject<HTMLMediaElement | null>;
  /** The recording's name: the player's accessible name unless `label` is given. */
  title?: string;
}

/** A moment on the rail (a comment, a reaction): pressing its pin seeks there. */
export interface MediaDockMarker {
  /** Where, in seconds of the media's own clock. */
  at: number;
  /** What the pin says to a screen reader and in its tooltip ("Priya: Looks good"). */
  label: string;
  /**
   * Yours, handed back through `onMarkerSelect`.
   * @default undefined
   */
  id?: string;
  /**
   * Where a comment about a whole stretch ends; the stretch shows while its pin is hovered.
   * @default undefined
   */
  end?: number;
  /**
   * Who wrote it: the pin shows their avatar instead of a count.
   * @default undefined
   */
  author?: Pick<Person, "name" | "image" | "hue">;
  /**
   * An emoji reaction: the pin shows the emoji.
   * @default undefined
   */
  emoji?: string;
  /**
   * How many comments or people the pin stands for.
   * @default 1
   */
  count?: number;
  /**
   * Everyone in the thread, its author first: the pin stacks their avatars, `count` comments.
   * @default undefined
   */
  people?: ReadonlyArray<Pick<Person, "name" | "image" | "hue">>;
  /**
   * The comment's words in the list of the comments at one place (the label otherwise).
   * @default undefined
   */
  text?: string;
  /**
   * A resolved thread: its pin steps back.
   * @default false
   */
  resolved?: boolean;
  /**
   * A comment being written at this moment: a dashed pin marks it, and a pin it touches steps
   * aside until it goes (CMT-6).
   * @default false
   */
  pending?: boolean;
  /**
   * Its thread is open: its pin wears the link ring.
   * @default false
   */
  active?: boolean;
}

/** A chapter: where it starts, in seconds of the media's own clock, and its title. */
export interface MediaDockChapter {
  at: number;
  title: string;
}

/** A stretch of the media, `[from, to]` in seconds. */
export type MediaDockRange = readonly [number, number];

/** What `actionsRef` offers a page that moves the player itself (a transcript line, a comment). */
export interface MediaDockActions {
  /**
   * Move to `seconds`, clamped to the length. Before the length is known the move waits and lands
   * once it is. `{ play: true }` plays from there.
   */
  seek(seconds: number, options?: { play?: boolean }): void;
  /** Start playback (a lazy `src` is resolved first). */
  play(): void;
  /** Pause playback. */
  pause(): void;
}

const DEFAULT_RATES: readonly number[] = [1, 1.25, 1.5, 1.75, 2, 0.75];
/** Bars the rail draws without `peaks`: a calm, deterministic shape (no fake loudness). */
const FLAT_PEAK = 0.3;
const IDENTITY: MediaTimeline = {
  toDisplay: (seconds) => seconds,
  toMedia: (seconds) => seconds,
};
/** The skipping of an attached element is its own player's: nothing here to operate. */
const NO_MEDIA: React.RefObject<HTMLMediaElement | null> = { current: null };
/** Keeps a stretch's end on the near side of a skipped range that starts there. */
const EDGE = 1e-6;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * The rail's bars: one every `WAVEFORM_BAR_PITCH_PX` (never more than there are levels), each the
 * average of its slice on the p10–p95 scale (`waveformBars`, CMT-6); calm flat bars without
 * `peaks`.
 */
function drawBars(peaks: readonly number[] | undefined, count: number) {
  if (!peaks?.length) return Array.from({ length: count }, () => FLAT_PEAK);
  return waveformBars(peaks, count);
}

/** Seconds at `clientX` on `element`'s width, mirrored for a right-to-left page. */
function secondsAt(element: HTMLElement, clientX: number, duration: number) {
  const box = element.getBoundingClientRect();
  if (box.width <= 0) return 0;
  const rtl = getComputedStyle(element).direction === "rtl";
  const fraction = clamp((clientX - box.left) / box.width, 0, 1);
  return (rtl ? 1 - fraction : fraction) * duration;
}

/**
 * The bar's seek control: waveform bars (played darker) under a slider that reads "12:04 of 42:18,
 * Budget". Times are the ones shown.
 */
function Rail({
  time,
  duration,
  peaks,
  chapter,
  formatTime,
  onSeek,
}: {
  time: number;
  duration: number;
  peaks: readonly number[] | undefined;
  chapter: string | undefined;
  formatTime: (seconds: number) => string;
  onSeek: (seconds: number) => void;
}) {
  // As many bars as the rail fits (3px a bar, 2px apart): the whole recording always shows, so
  // the played part and a seek agree.
  const [fit, setFit] = React.useState<number | null>(null);
  const observer = React.useRef<ResizeObserver | null>(null);
  const measure = React.useCallback((element: HTMLDivElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!element) return;
    const update = () => {
      const width = element.clientWidth;
      if (width > 0)
        setFit(Math.max(1, Math.floor(width / WAVEFORM_BAR_PITCH_PX)));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    observer.current = new ResizeObserver(update);
    observer.current.observe(element);
  }, []);
  const dragging = React.useRef(false);
  // Until the rail is measured, a bar per level up to a narrow player's worth.
  const count = Math.max(1, fit ?? Math.min(peaks?.length || 64, 64));
  const drawn = React.useMemo(() => drawBars(peaks, count), [peaks, count]);
  const canSeek = duration > 0;
  const shown = clamp(time, 0, canSeek ? duration : 0);
  const played = canSeek ? shown / duration : 0;
  const seekAt = (event: React.PointerEvent<HTMLElement>) =>
    onSeek(secondsAt(event.currentTarget, event.clientX, duration));
  const release = () => {
    dragging.current = false;
  };
  return (
    <>
      <div
        ref={measure}
        data-slot="media-dock-rail"
        data-bars={drawn.length}
        role="slider"
        tabIndex={canSeek ? 0 : -1}
        aria-label="Seek"
        aria-disabled={!canSeek || undefined}
        aria-valuemin={0}
        aria-valuemax={Math.ceil(duration)}
        aria-valuenow={Math.floor(shown)}
        aria-valuetext={
          canSeek
            ? `${formatTime(shown)} of ${formatTime(duration)}${chapter ? `, ${chapter}` : ""}`
            : formatTime(shown)
        }
        className="h-8 w-full cursor-pointer touch-none overflow-hidden rounded-mark outline-none focus-visible:bg-foreground/5 aria-disabled:cursor-default"
        onKeyDown={(event) => {
          if (!canSeek) return;
          let next: number | null = null;
          if (event.key === "ArrowLeft" || event.key === "ArrowDown")
            next = shown - 5;
          else if (event.key === "ArrowRight" || event.key === "ArrowUp")
            next = shown + 5;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = duration;
          if (next == null) return;
          event.preventDefault();
          // The rail owns the arrows: the dock's letter keys never see them twice.
          event.stopPropagation();
          onSeek(clamp(next, 0, duration));
        }}
        onPointerDown={(event) => {
          if (!canSeek || event.button !== 0) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          seekAt(event);
        }}
        onPointerMove={(event) => {
          if (dragging.current) seekAt(event);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div
          data-slot="media-dock-bars"
          aria-hidden="true"
          // Each bar centred over its own slice, so the dark part, the playhead line and a seek
          // agree whether the bars fill the rail or spread over it (a short recording).
          className="flex size-full items-center justify-around gap-0.5"
        >
          {drawn.map((peak, index) => {
            const isPlayed = (index + 0.5) / drawn.length < played;
            return (
              <span
                key={index}
                data-played={isPlayed || undefined}
                className={cn(
                  "h-[var(--bar)] w-0.75 flex-none rounded-full",
                  isPlayed ? "bg-foreground" : "bg-foreground/30",
                )}
                style={
                  {
                    "--bar": `${Math.round(peak * 100)}%`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      </div>
      {/* Where it is: a thin line over the bars, and what anchors to the playhead (`playheadAnchor`). */}
      <span
        aria-hidden="true"
        data-slot="media-dock-now"
        className="pointer-events-none absolute -inset-y-1 w-0"
        style={{ insetInlineStart: `${played * 100}%` }}
      >
        {canSeek ? (
          <span className="absolute inset-y-0 -start-px w-0.5 rounded-full bg-link" />
        ) : null}
      </span>
    </>
  );
}

/** Props accepted by `MediaDockControls`: the transport's own (`mediaRef`, `skipSeconds`, `markers`…). */
export type MediaDockControlsProps = MediaPlayerControlsProps;

/**
 * `MediaDockControls` — the full transport bound to an `<audio>` or `<video>` you render: play,
 * skip, the seek rail with chapters and pins, speed, volume, and (for video) captions, picture in
 * picture and fullscreen. `VideoPlayer` lays it over its frame (`variant="overlay"`). A recording
 * passes `skipSeconds={10}` and `arrowSkipSeconds={5}`, as `MediaDock` does.
 *
 * @example
 * const mediaRef = React.useRef<HTMLVideoElement>(null);
 * <video ref={mediaRef} src="/talk.mp4" />
 * <MediaDockControls mediaRef={mediaRef} label="Talk" skipSeconds={10} arrowSkipSeconds={5} />
 */
export function MediaDockControls(props: MediaDockControlsProps) {
  return <MediaPlayerControls {...props} />;
}

/** Props accepted by `MediaDock`. */
export interface MediaDockProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children" | "title" | "onSeeked"
> {
  /**
   * `inline` plays `source` in a bar where it is rendered; `floating` is the capsule of the
   * recording held by `AudioPlayerProvider` (it renders nothing while no recording is open, and
   * reads no other prop than `className`, `skipSeconds` and `onCommentAt`). An app shell imports
   * `MediaDockFloating` from `media-dock-floating` instead, which ships no player code.
   * @default "inline"
   */
  variant?: "inline" | "floating";
  /**
   * What an inline dock plays: a file, or `{ mediaRef }`, an element playing elsewhere on the page
   * (a video whose frame has scrolled away). An attached element keeps its own speed, loading,
   * renewal and skipping; the dock shows and moves it.
   * @default undefined
   */
  source?: MediaDockSource | MediaDockAttachedSource;
  /**
   * The editor's layout: play, time, `MediaDockTimeline` with `cuts` and `trim`, length. For more
   * (words, splits, speeds, a filmstrip) render `MediaDockTimeline` yourself.
   * @default false
   */
  timeline?: boolean;
  /**
   * Pins inside the bar, over the waveform's top: comments (their author's face, or a count) and reactions (the
   * emoji). Pressing one seeks there. Pins too close to tell apart share one that opens a list. A
   * moment inside a skipped stretch has no pin.
   * @default undefined
   */
  markers?: readonly MediaDockMarker[];
  /**
   * Called after a pin is pressed and playback has moved to it, with the pin's box (viewport
   * coordinates) to anchor its thread to.
   * @default undefined
   */
  onMarkerSelect?: (marker: MediaDockMarker, anchor: DOMRect) => void;
  /**
   * Chapters: the rail breaks at each one, its hover card names the one under the pointer, and a
   * menu on the bar jumps between them.
   * @default undefined
   */
  chapters?: readonly MediaDockChapter[];
  /**
   * Stretches playback jumps over (an edit played before it is rendered). The time, the length,
   * the rail, the pins and the chapters all show what people hear. A preview, not a way to hide
   * content: the whole file still loads. For an attached element, whose own player skips them,
   * pass the same stretches so the bar shows the same time.
   * @default undefined
   */
  skipRanges?: readonly MediaDockRange[];
  /**
   * A stretch highlighted on the rail (what a comment is about).
   * @default undefined
   */
  range?: MediaDockRange | null;
  /**
   * While given, a drag on the rail chooses a stretch instead of seeking and a press without a
   * drag clears it (`null`). By keyboard, I and O set its start and end at the playhead and Escape
   * clears it. Pass it only while a comment is being written.
   * @default undefined
   */
  onRangeChange?: (range: MediaDockRange | null) => void;
  /**
   * Called after playback moves: the rail, a pin, a skip or a key.
   * @default undefined
   */
  onSeek?: (seconds: number) => void;
  /**
   * Seconds moved by rewind, forward, J and L.
   * @default 10
   */
  skipSeconds?: number;
  /**
   * Stored waveform amplitudes for the whole file (`probeAudio` from `media-probe`); never decoded
   * here. Skipped stretches are left out of the drawing for you.
   * @default undefined
   */
  peaks?: readonly number[];
  /**
   * Stretches cut from a clip, faded on the rail (`timeline`).
   * @default undefined
   */
  cuts?: readonly MediaDockRange[];
  /**
   * Trim handles (`timeline`, a meeting).
   * @default undefined
   */
  trim?: MediaDockRange;
  /**
   * Called once when a trim handle is let go, or with each key step.
   * @default undefined
   */
  onTrimChange?: (trim: MediaDockRange) => void;
  /**
   * Comment at a moment: C at the playhead, "+ Comment" in the rail's hover card, and on a narrow
   * dock (under 28rem) a comment button riding the playhead. Called with the seconds and that
   * spot's box (viewport coordinates) to anchor the composer to; the floating capsule passes no box.
   * @default undefined
   */
  onCommentAt?: (seconds: number, anchor?: DOMRect) => void;
  /**
   * Mute and volume on the bar (a file's own playback, where the page has no other control for
   * them); below `sm` only the mute button shows. M mutes either way.
   * @default false
   */
  volume?: boolean;
  /**
   * The rates the speed button steps through.
   * @default [1, 1.25, 1.5, 1.75, 2, 0.75]
   */
  playbackRates?: readonly number[];
  /**
   * The rate playback starts at (a recording's default, or the listener's own), applied when it
   * mounts and whenever it changes; the listener can still step to another. An attached element
   * keeps its own.
   * @default 1
   */
  defaultPlaybackRate?: number;
  /**
   * Called once each time the speed changes, a starting rate other than 1 included. Keep the
   * listener's choice with it.
   * @default undefined
   */
  onPlaybackRateChange?: (rate: number) => void;
  /**
   * The player's accessible name.
   * @default source.title, then "Recording"
   */
  label?: string;
  /**
   * Ref to the `<audio>` or `<video>` element.
   * @default undefined
   */
  mediaRef?: React.Ref<HTMLMediaElement>;
  /**
   * Seek, play and pause from outside the bar.
   * @default undefined
   */
  actionsRef?: React.Ref<MediaDockActions>;
  /**
   * Renews an expired signed URL once and carries on from the same moment, playing only if it was;
   * a second failure shows the error line.
   * @default undefined
   */
  onSourceExpired?: () => Promise<string>;
  /**
   * Called as the position changes, in seconds.
   * @default undefined
   */
  onTimeChange?: (seconds: number) => void;
  /**
   * Called when playback starts or stops.
   * @default undefined
   */
  onPlayStateChange?: (playing: boolean) => void;
  /**
   * One media at a time: playing this pauses any other DS player, and the other way round.
   * @default true
   */
  exclusive?: boolean;
  /**
   * The error line when the source fails to load.
   * @default "Couldn’t load the recording"
   */
  loadErrorLabel?: string;
  /**
   * The retry button beside the error line.
   * @default "Try again"
   */
  retryLabel?: string;
  /**
   * Formats the readouts.
   * @default m:ss / h:mm:ss
   */
  formatTime?: (seconds: number) => string;
}

/**
 * `MediaDock` — the one player: a bar at the foot of a column (`inline`), the app's floating
 * capsule for the global recording (`floating`, on `AudioPlayerProvider`), or the clip editor's
 * timeline (`timeline`). Play, back and forward 10 seconds, the rail, the length and the speed;
 * Space and K play, J and L skip 10 seconds, ← → on the rail move 5. A video source shows its
 * frame above the bar at 16:9, at most 40vh. Every time in and out is in seconds on the media's
 * own clock.
 *
 * @example
 * <MediaDock source={{ src: signedUrl, kind: "audio", title: "Halo weekly" }} peaks={peaks} />
 * @example
 * <MediaDock source={{ mediaRef: videoRef, title: "Site walk" }} chapters={chapters} />
 * @example
 * <MediaDock variant="floating" />
 * @example
 * <MediaDock timeline source={{ src, kind: "audio" }} cuts={cuts} onSeek={setTime} />
 */
export function MediaDock(props: MediaDockProps) {
  if (props.variant === "floating")
    return (
      <MediaDockFloating
        className={props.className}
        skipSeconds={props.skipSeconds ?? 10}
        onCommentAt={props.onCommentAt}
      />
    );
  return <InlineDock {...props} />;
}

/*
 * The bar, in frosted glass (`surface-chrome`, denser: the approved docked player, Activity CMT-6
 * v3), floating at the foot of its column over what scrolls under it. From 28rem it is one row:
 * play, back and forward, the time, the rail, the length, the chapters and the speed. Narrower (a
 * phone) it stacks as drawn ("Audio only"): the rail across the whole width with its pins above it,
 * then one row with the time at the start, back, play and forward in the middle, and "21:40 · 1.2×"
 * at the end.
 */
const BAR = cn(
  "min-h-14 flex-wrap gap-x-2 rounded-card surface-chrome chrome-float",
  // Frosted, as drawn: the glass's solid ground at 88% (the shared fill is 70%), because the bar
  // carries text over the page's text, where a button of glass carries only an icon. Solid under
  // Reduce Transparency and Increase Contrast, as all glass is.
  "[--glass-fill:color-mix(in_oklab,var(--glass-solid)_88%,transparent)]",
);
const DOCK = {
  bar: "gap-y-2.5 px-4 pt-2.5 pb-3 @max-xs/media-dock:gap-x-1 @max-xs/media-dock:px-3 @md/media-dock:flex-nowrap @md/media-dock:px-2 @md/media-dock:py-0",
  /** Narrow: the first row, the whole width. */
  rail: "order-first basis-full @md/media-dock:order-none @md/media-dock:basis-0",
  /** Narrow: the start of the row under the rail, as wide as its end so play sits in the middle. */
  time: "order-1 flex-1 basis-0 @md/media-dock:flex-none @md/media-dock:basis-auto @md/media-dock:order-none",
  back: "order-2 @md/media-dock:order-none",
  play: "order-3 @md/media-dock:order-none",
  forward: "order-4 @md/media-dock:order-none",
  /** Narrow: the end of that row ("21:40 · 1.2×", then the rest); wide, its items join the bar. */
  end: "order-5 flex flex-1 basis-0 items-center justify-end gap-x-1 @max-xs/media-dock:gap-x-0.5 @md/media-dock:contents",
  /** Narrow, the length and the speed read as one: "21:40 · 1.2×". */
  length:
    "@max-md/media-dock:after:ms-1 @max-md/media-dock:after:content-['·']",
  /**
   * Where the row has no room for the length too, it steps aside so play stays in the middle and
   * the row never wraps: with chapters under 26rem, an hour or longer under 21rem, else under 20rem
   * (where the row's gaps tighten).
   */
  lengthAside: {
    chapters: "@max-[26rem]/media-dock:hidden",
    long: "@max-[21rem]/media-dock:hidden",
    short: "@max-xs/media-dock:hidden",
  },
  speed:
    "@max-md/media-dock:h-6 @max-md/media-dock:px-0.5 @max-md/media-dock:text-xs @max-md/media-dock:font-normal @max-md/media-dock:text-glass-ink-muted",
  /** Narrow, after "21:40 · 1.2×". */
  after: "@max-md/media-dock:order-last",
  /** With pins, room above the rail for them and their lines down to it (CMT-6). */
  pinned: "pt-10 @md/media-dock:pt-9 @md/media-dock:pb-2.5",
  /** Narrow, with the comment button riding the playhead: room for it and its line. */
  commenting: "pt-12",
} as const;

const MEDIA_EVENTS = [
  "play",
  "pause",
  "waiting",
  "playing",
  "canplay",
  "timeupdate",
  "durationchange",
  "loadedmetadata",
  "ratechange",
  "volumechange",
  "error",
] as const;

function InlineDock({
  variant: _variant,
  source,
  timeline = false,
  markers,
  onMarkerSelect,
  chapters,
  skipRanges,
  range,
  onRangeChange,
  onSeek,
  skipSeconds = 10,
  peaks,
  cuts,
  trim,
  onTrimChange,
  onCommentAt,
  playbackRates = DEFAULT_RATES,
  defaultPlaybackRate = 1,
  onPlaybackRateChange,
  volume = false,
  label,
  mediaRef,
  actionsRef,
  onSourceExpired,
  onTimeChange,
  onPlayStateChange,
  exclusive = true,
  loadErrorLabel = "Couldn’t load the recording",
  retryLabel = "Try again",
  formatTime = formatDefaultTime,
  className,
  onKeyDown,
  ref,
  ...props
}: MediaDockProps) {
  const media = React.useRef<HTMLMediaElement | null>(null);
  const root = React.useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  // The media's own clock; `shown` below is what people see.
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [rate, setRate] = React.useState(defaultPlaybackRate);
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [level, setLevel] = React.useState(1);
  const exclusiveProps = useExclusivePlayback(exclusive);
  const keepsSpace = useKeepsSpace();
  const { announce, Announcer } = useAnnouncer();

  const attached = source && "mediaRef" in source ? source.mediaRef : undefined;
  const file = source && "src" in source ? source : undefined;
  const src = file?.src;
  const kind = file?.kind ?? "audio";
  const name = label ?? source?.title ?? "Recording";
  const lazy = typeof src === "function";
  // A lazy source resolves once (per "Try again"); a renewal is armed once per URL.
  const resolved = React.useRef<Promise<string> | null>(null);
  const renewArmed = React.useRef(true);
  // A pending renewal belongs to one generation: unmounting, a new source or "Try again" moves
  // on, so a late URL never lands on (or restarts) a closed player.
  const generation = React.useRef(0);
  // Whether the person wants it playing: a renewal resumes only then.
  const wantsPlay = React.useRef(false);
  // A move waiting for the length: a renewed URL's resume, or a seek before anything loaded.
  const pendingSeek = React.useRef<number | null>(null);
  React.useEffect(() => {
    generation.current += 1;
    return () => {
      generation.current += 1;
      wantsPlay.current = false;
    };
  }, [src]);
  const callbacks = React.useRef({
    onSeek,
    onTimeChange,
    onPlayStateChange,
    onPlaybackRateChange,
    onSourceExpired,
  });
  callbacks.current = {
    onSeek,
    onTimeChange,
    onPlayStateChange,
    onPlaybackRateChange,
    onSourceExpired,
  };

  // Attached first, so everything below (layout effects included) finds the element.
  React.useLayoutEffect(() => {
    if (attached) media.current = attached.current;
  }, [attached]);

  // Keyed on the values: an inline array changes nothing until its numbers do.
  const skipKey = JSON.stringify(skipRanges ?? []);
  const skipMs = React.useMemo(
    () =>
      (JSON.parse(skipKey) as [number, number][]).map(
        ([from, to]) => [from * 1000, to * 1000] as [number, number],
      ),
    [skipKey],
  );
  const clock =
    useMediaSkipRanges(attached ? NO_MEDIA : media, skipMs) ?? IDENTITY;

  /** `reload` loads again even behind the URL that just failed: setting `src` always does. */
  const ensureSource = React.useCallback(
    (reload = false): Promise<void> => {
      const element = media.current;
      if (!element || typeof src !== "function") return Promise.resolve();
      if (!resolved.current) {
        setLoading(true);
        resolved.current = src().then((url) => {
          if (
            media.current &&
            (reload || media.current.getAttribute("src") !== url)
          )
            media.current.src = url;
          return url;
        });
        resolved.current.catch(() => {
          setLoading(false);
          setFailed(true);
        });
      }
      return resolved.current.then(() => undefined);
    },
    [src],
  );

  const play = React.useCallback(() => {
    wantsPlay.current = true;
    void ensureSource()
      .then(() => media.current?.play())
      .catch(() => setPlaying(false));
  }, [ensureSource]);

  const pause = React.useCallback(() => {
    wantsPlay.current = false;
    media.current?.pause();
  }, []);

  const toggle = React.useCallback(() => {
    const element = media.current;
    if (!element) return;
    if (element.paused) play();
    else pause();
  }, [pause, play]);

  const commentAt = (seconds: number, anchor?: DOMRect) =>
    onCommentAt?.(
      seconds,
      anchor ??
        playheadAnchor(root.current) ??
        root.current?.getBoundingClientRect(),
    );

  const shortcuts = useMediaShortcuts({
    mediaRef: media,
    skipSeconds,
    arrowSkipSeconds: 5,
    timeline: clock,
    onComment: onCommentAt
      ? () => commentAt(media.current?.currentTime ?? 0)
      : undefined,
    onTimeChange: (seconds) => {
      setTime(seconds);
      callbacks.current.onSeek?.(seconds);
    },
  });

  /** To `seconds` on the media's clock. */
  const seek = React.useCallback((seconds: number) => {
    const element = media.current;
    if (!element) return;
    // A reload under way lands here, not where it stopped.
    if (pendingSeek.current !== null) pendingSeek.current = seconds;
    element.currentTime = clampTime(element, seconds);
    setTime(element.currentTime);
    callbacks.current.onSeek?.(element.currentTime);
  }, []);
  /** To `seconds` on the clock people see. */
  const seekShown = React.useCallback(
    (seconds: number) => seek(clock.toMedia(seconds)),
    [clock, seek],
  );

  React.useImperativeHandle(
    actionsRef,
    () => ({
      seek(seconds, options) {
        const element = media.current;
        if (!element) return;
        if (getMediaDuration(element) > 0) seek(seconds);
        else {
          const at = Math.max(0, seconds);
          pendingSeek.current = at;
          setTime(at);
          // A lazy source has nothing to land on until its URL is known.
          if (typeof src === "function") {
            element.preload = "metadata";
            void ensureSource().catch(() => {});
          }
        }
        if (options?.play) play();
      },
      play,
      pause,
    }),
    [ensureSource, pause, play, seek, src],
  );

  const retry = () => {
    setFailed(false);
    generation.current += 1;
    renewArmed.current = true;
    resolved.current = null;
    if (time > 0) pendingSeek.current = time;
    if (lazy) void ensureSource(true).catch(() => {});
    else media.current?.load();
    play();
  };

  const syncDuration = (element: HTMLMediaElement) => {
    const next = getMediaDuration(element);
    // A reload forgets the length for a moment: the bar keeps showing it.
    if (next > 0 || pendingSeek.current === null) setDuration(next);
  };
  /** `ratechange` also fires for `defaultPlaybackRate`: report the playing rate once per change. */
  const reportedRate = React.useRef<number | null>(null);
  const handlers = React.useRef<
    Record<(typeof MEDIA_EVENTS)[number], (element: HTMLMediaElement) => void>
  >(null as never);
  handlers.current = {
    play: () => {
      wantsPlay.current = true;
      setPlaying(true);
      callbacks.current.onPlayStateChange?.(true);
    },
    pause: () => {
      // Never fired by a failed load, so what is still wanted then resumes.
      wantsPlay.current = false;
      setPlaying(false);
      callbacks.current.onPlayStateChange?.(false);
    },
    waiting: () => setLoading(true),
    playing: () => setLoading(false),
    canplay: () => setLoading(false),
    timeupdate: (element) => {
      // A reload reads 0 until the pending move lands: never a moment people were at.
      if (pendingSeek.current !== null) return;
      setTime(element.currentTime);
      callbacks.current.onTimeChange?.(element.currentTime);
    },
    durationchange: syncDuration,
    loadedmetadata: (element) => {
      syncDuration(element);
      const at = pendingSeek.current;
      if (at === null) return;
      pendingSeek.current = null;
      element.currentTime = clampTime(element, at);
      setTime(element.currentTime);
    },
    ratechange: (element) => {
      setRate(element.playbackRate);
      if (reportedRate.current === element.playbackRate) return;
      reportedRate.current = element.playbackRate;
      callbacks.current.onPlaybackRateChange?.(element.playbackRate);
    },
    volumechange: (element) => {
      setMuted(isMediaMuted(element));
      setLevel(element.volume);
    },
    error: (element) => {
      // An attached element's own player renews it and says what failed.
      if (attached || !element.getAttribute("src")) return;
      const renew = callbacks.current.onSourceExpired;
      if (renew && renewArmed.current) {
        // An expired signed URL: renew it once and pick up where playback stopped.
        renewArmed.current = false;
        pendingSeek.current ??= element.currentTime;
        const seq = generation.current;
        const current = () =>
          seq === generation.current &&
          media.current === element &&
          element.isConnected;
        void Promise.resolve()
          .then(() => renew())
          .then(
            (url) => {
              if (!current()) return;
              // Setting `src` reloads, also when a route re-signs behind the same URL.
              element.src = url;
              if (wantsPlay.current) void element.play().catch(() => {});
            },
            () => {
              if (current()) setFailed(true);
            },
          );
        return;
      }
      setLoading(false);
      setFailed(true);
    },
  };

  // One set of listeners for the dock's own element and an attached one.
  React.useLayoutEffect(() => {
    const element = media.current;
    if (!element) return;
    // An attached element is already somewhere, perhaps playing.
    setPlaying(!element.paused);
    setTime(element.currentTime);
    setDuration(getMediaDuration(element));
    setMuted(isMediaMuted(element));
    setLevel(element.volume);
    if (attached) setRate(element.playbackRate);
    reportedRate.current = element.playbackRate;
    const listen = (event: Event) =>
      handlers.current[event.type as (typeof MEDIA_EVENTS)[number]](element);
    for (const type of MEDIA_EVENTS) element.addEventListener(type, listen);
    return () => {
      for (const type of MEDIA_EVENTS)
        element.removeEventListener(type, listen);
    };
  }, [attached, kind]);

  React.useEffect(() => {
    const element = media.current;
    if (!element || attached) return;
    applyDefaultPlaybackRate(element, defaultPlaybackRate);
    setRate(element.playbackRate);
  }, [attached, defaultPlaybackRate, kind]);

  const setMedia = React.useMemo(
    () => mergeRefs<HTMLMediaElement>(media, mediaRef),
    [mediaRef],
  );
  const setRoot = React.useMemo(
    () => mergeRefs<HTMLDivElement>(root, ref),
    [ref],
  );

  const nextRate = () => {
    const element = media.current;
    if (!element || playbackRates.length === 0) return;
    const index = playbackRates.findIndex(
      (value) => Math.abs(value - rate) < 1e-6,
    );
    const next =
      index < 0
        ? // A default off the list (1.2×) steps to the next one up.
          ([...playbackRates].sort((a, b) => a - b).find((v) => v > rate) ??
          playbackRates[0]!)
        : playbackRates[(index + 1) % playbackRates.length]!;
    element.defaultPlaybackRate = next;
    element.playbackRate = next;
  };

  /* ---- the clock people see ---- */
  const shown = clock.toDisplay(time);
  const length = duration > 0 ? clock.toDisplay(duration) : 0;
  const railPeaks = React.useMemo(() => {
    if (!peaks?.length || !skipMs.length || duration <= 0) return peaks;
    // The levels people hear: a level whose middle is skipped is left out.
    const each = duration / peaks.length;
    return peaks.filter((_, index) => {
      const at = (index + 0.5) * each * 1000;
      return !skipMs.some(([from, to]) => at >= from && at < to);
    });
  }, [duration, peaks, skipMs]);
  const railChapters = React.useMemo<RailChapter[] | undefined>(
    () =>
      chapters?.length
        ? [...chapters]
            .sort((a, b) => a.at - b.at)
            .map(({ at, title }) => ({
              start: clock.toDisplay(at),
              media: at,
              title,
            }))
        : undefined,
    [chapters, clock],
  );
  // The pins draw the transport's markers; each hands its own dock marker back.
  const pins = React.useMemo(() => {
    const own = new Map<MediaMarker, MediaDockMarker>();
    const rail: RailMarker[] = [];
    for (const marker of markers ?? []) {
      const { at, end } = marker;
      const place = clock.toDisplay(at);
      // A moment inside a skipped stretch isn't on the clock people see: no pin.
      if (!(at >= 0) || Math.abs(clock.toMedia(place) - at) > EDGE) continue;
      const pin: MediaMarker = {
        at_ms: at * 1000,
        label: marker.label,
        id: marker.id,
        emoji: marker.emoji,
        count: marker.count,
        author: marker.author,
        people: marker.people,
        text: marker.text,
        resolved: marker.resolved,
        pending: marker.pending,
        active: marker.active,
      };
      own.set(pin, marker);
      rail.push({
        at: place,
        end: end != null && end > at ? clock.toDisplay(end) : undefined,
        marker: pin,
      });
    }
    return { own, rail };
  }, [clock, markers]);
  const railRange: RailRange | null =
    range && range[1] > range[0]
      ? { start: clock.toDisplay(range[0]), end: clock.toDisplay(range[1]) }
      : null;
  const chooseRange = (next: MediaDockRange | null) => {
    onRangeChange?.(next);
    announce(
      next
        ? `Selected ${formatTime(clock.toDisplay(next[0]))} to ${formatTime(clock.toDisplay(next[1]))}`
        : "Selection cleared",
    );
  };
  const chapterIndex = railChapters
    ? railChapters.reduce(
        (found, item, index) => (item.start <= shown + 0.25 ? index : found),
        0,
      )
    : -1;
  const chapter = railChapters?.[chapterIndex];

  /** I, O and Escape: the keys for what a drag on the rail does. */
  const rangeKey = (key: string): boolean => {
    if (!onRangeChange || duration <= 0) return false;
    const at = media.current?.currentTime ?? time;
    if (key === "i" || key === "I") {
      const end = range && range[1] > at ? range[1] : duration;
      if (end > at) chooseRange([at, end]);
    } else if (key === "o" || key === "O") {
      const start = range && range[0] < at ? range[0] : 0;
      if (at > start) chooseRange([start, at]);
    } else if (key === "Escape" && range) chooseRange(null);
    else return false;
    return true;
  };

  const shared = {
    ...exclusiveProps,
    ref: setMedia,
    src: lazy ? undefined : src,
    preload: lazy ? "none" : "metadata",
    "aria-label": name,
  } as const;

  const place = timeline ? null : DOCK;
  // Narrow, play is 44px with an 18px glyph between back and forward; 40px with 16 in the row.
  const glyph = timeline ? "size-4" : "size-4.5 @md/media-dock:size-4";
  const playButton = (
    <Button
      data-slot="media-dock-play"
      size="icon-lg"
      aria-label={playing ? `Pause ${name}` : `Play ${name}`}
      aria-keyshortcuts="Space K"
      aria-busy={loading || undefined}
      className={cn(
        "rounded-full bg-foreground text-background hover:bg-foreground/90 focus-visible:bg-foreground/80 active:not-data-disabled:bg-foreground/90",
        place && ["size-11 @md/media-dock:size-10", place.play],
      )}
      onClick={toggle}
    >
      {loading ? (
        <Spinner
          className={glyph}
          aria-hidden
          role={undefined}
          aria-label={undefined}
        />
      ) : playing ? (
        <Pause className={cn(glyph, "fill-current")} />
      ) : (
        <Play
          className={cn(
            glyph,
            "translate-x-px fill-current rtl:-translate-x-px rtl:-scale-x-100",
          )}
        />
      )}
    </Button>
  );

  // On the glass bar secondary text is the glass's own muted ink, held to 4.5:1 over anything.
  const readout = (seconds: number, slot: string, className?: string) => (
    <span
      data-slot={slot}
      className={cn(
        "shrink-0 text-xs tabular-nums",
        timeline ? "text-muted-foreground" : "text-glass-ink-muted",
        className,
      )}
    >
      {formatTime(seconds)}
    </span>
  );

  const rail = (
    <Rail
      time={shown}
      duration={length}
      peaks={railPeaks}
      chapter={chapter?.title}
      formatTime={formatTime}
      onSeek={seekShown}
    />
  );

  return (
    <div
      ref={setRoot}
      data-slot="media-dock"
      data-variant="inline"
      data-timeline={timeline || undefined}
      data-attached={attached ? "" : undefined}
      data-state={
        failed ? "error" : loading ? "loading" : playing ? "playing" : "paused"
      }
      role="region"
      aria-label={name}
      className={cn(
        "@container/media-dock flex min-w-0 flex-col gap-2",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey
        )
          return;
        const key = event.key;
        if (
          key === " "
            ? !event.repeat && !keepsSpace(event.target)
            : key === "k" || key === "K"
        ) {
          event.preventDefault();
          toggle();
          return;
        }
        if (rangeKey(key) || shortcuts.runShortcut(key, "controls"))
          event.preventDefault();
      }}
      {...props}
    >
      {attached ? null : kind === "video" ? (
        <video
          {...shared}
          data-slot="media-dock-video"
          playsInline
          // 16:9 at any width: the 40vh cap narrows the frame instead of letterboxing a wide box.
          className="mx-auto aspect-video w-full max-w-[calc(40vh*16/9)] rounded-block bg-scrim object-contain"
          onClick={toggle}
        />
      ) : (
        <audio {...shared} data-slot="media-dock-audio" className="hidden" />
      )}
      <div
        data-slot="media-dock-bar"
        className={cn(
          "flex min-w-0 items-center",
          place
            ? [
                BAR,
                place.bar,
                pins.rail.length > 0 && place.pinned,
                onCommentAt && place.commenting,
              ]
            : "gap-3",
        )}
      >
        {playButton}
        {place ? (
          // Their own items in the bar's row (`contents`), so narrow they stand either side of play.
          <div data-slot="media-dock-skips" className="contents">
            <Button
              data-slot="media-dock-back"
              variant="ghost"
              size="icon-sm"
              aria-label={`Back ${skipSeconds} seconds`}
              aria-keyshortcuts="J"
              className={place.back}
              onClick={() => shortcuts.skipBy(-skipSeconds)}
            >
              <RotateCcw className="size-4 @max-md/media-dock:size-4.5" />
            </Button>
            <Button
              data-slot="media-dock-forward"
              variant="ghost"
              size="icon-sm"
              aria-label={`Forward ${skipSeconds} seconds`}
              aria-keyshortcuts="L"
              className={place.forward}
              onClick={() => shortcuts.skipBy(skipSeconds)}
            >
              <RotateCw className="size-4 @max-md/media-dock:size-4.5" />
            </Button>
          </div>
        ) : null}
        {readout(shown, "media-dock-time", place?.time)}
        <div className={cn("min-w-0 flex-1", place?.rail)}>
          {timeline ? (
            <React.Suspense
              fallback={<div className="flex h-11 items-center">{rail}</div>}
            >
              <LazyTimeline
                time={time}
                duration={duration}
                onSeek={seek}
                peaks={peaks}
                cuts={cuts}
                trim={trim}
                onTrimChange={onTrimChange}
                formatTime={formatTime}
              />
            </React.Suspense>
          ) : (
            <MediaSeekRail
              surface="dock"
              waveform
              max={Math.max(length, 1)}
              disabled={length <= 0}
              label={name}
              chapters={railChapters}
              markers={pins.rail}
              timeline={clock}
              formatTime={formatTime}
              onSeek={seekShown}
              playhead={shown}
              readPlayhead={() =>
                clock.toDisplay(media.current?.currentTime ?? time)
              }
              onMarkerSelect={(pin, anchor) => {
                const marker = pins.own.get(pin);
                if (marker) onMarkerSelect?.(marker, anchor);
              }}
              onCommentAt={
                onCommentAt
                  ? (at, anchor) => commentAt(clock.toMedia(at), anchor)
                  : undefined
              }
              range={railRange}
              onRangeChange={
                onRangeChange
                  ? (chosen) =>
                      chooseRange(
                        chosen
                          ? [
                              clock.toMedia(chosen.start),
                              // Up to a skipped stretch, never across it.
                              clock.toMedia(Math.max(0, chosen.end - EDGE)),
                            ]
                          : null,
                      )
                  : undefined
              }
            >
              {rail}
            </MediaSeekRail>
          )}
        </div>
        <div data-slot="media-dock-end" className={place?.end ?? "contents"}>
          {readout(
            length,
            "media-dock-duration",
            cn(
              place?.length,
              place?.lengthAside[
                railChapters && chapter
                  ? "chapters"
                  : length >= 3600
                    ? "long"
                    : "short"
              ],
            ),
          )}
          {railChapters && chapter && !timeline ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    data-slot="media-dock-chapters"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Chapters, now ${chapter.title}`}
                    className={place?.after}
                  >
                    <ListVideo />
                  </Button>
                }
              />
              <DropdownMenuContent
                align="end"
                side="top"
                className="max-w-80 min-w-56"
              >
                <DropdownMenuRadioGroup
                  value={String(chapterIndex)}
                  onValueChange={(value: string) => {
                    const next = railChapters[Number(value)];
                    if (next) seek(next.media);
                  }}
                >
                  <DropdownMenuLabel>Chapters</DropdownMenuLabel>
                  {railChapters.map((item, index) => (
                    <DropdownMenuRadioItem key={index} value={String(index)}>
                      <span className="min-w-0 flex-1 truncate">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {formatTime(item.start)}
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          {volume && !timeline ? (
            <>
              <Button
                data-slot="media-dock-mute"
                variant="ghost"
                size="icon-sm"
                aria-label={muted ? `Unmute ${name}` : `Mute ${name}`}
                aria-pressed={muted}
                aria-keyshortcuts="M"
                className={place?.after}
                onClick={() => {
                  const element = media.current;
                  if (element) setMediaMuted(element, !isMediaMuted(element));
                }}
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
              <Slider
                data-slot="media-dock-volume"
                value={[Math.round((muted ? 0 : level) * 100)]}
                min={0}
                max={100}
                step={1}
                aria-label={`${name} volume`}
                className={cn(
                  "shrink-0 max-sm:hidden data-horizontal:w-20",
                  place && "@max-md/media-dock:hidden",
                )}
                onValueChange={(value) => {
                  const element = media.current;
                  if (!element) return;
                  const next = Array.isArray(value) ? value[0] : value;
                  const normalized = clamp((next ?? 0) / 100, 0, 1);
                  element.volume = normalized;
                  setMediaMuted(element, normalized === 0);
                }}
              />
            </>
          ) : null}
          {timeline ? null : (
            <Button
              data-slot="media-dock-speed"
              variant="ghost"
              size="sm"
              aria-label={`Playback speed ${formatPlaybackRate(rate)}`}
              className={cn("tabular-nums", place?.speed)}
              onClick={nextRate}
            >
              {formatPlaybackRate(rate)}
            </Button>
          )}
        </div>
      </div>
      {failed ? (
        <div
          data-slot="media-dock-error"
          className="flex min-w-0 flex-wrap items-center gap-2"
        >
          <p
            role="alert"
            className="min-w-0 flex-1 text-sm text-destructive-text"
          >
            {loadErrorLabel}
          </p>
          <Button variant="outline" size="sm" onClick={retry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
      <Announcer />
    </div>
  );
}

/**
 * `MediaDockSkeleton` — the inline bar's shape while its recording loads.
 *
 * @example
 * <MediaDockSkeleton />
 */
export function MediaDockSkeleton({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="media-dock-skeleton"
      aria-hidden="true"
      className={cn("@container/media-dock min-w-0", className)}
      {...props}
    >
      <div className={cn("flex min-w-0 items-center", BAR, DOCK.bar)}>
        <span
          className={cn(
            "size-11 shrink-0 rounded-full bg-muted @md/media-dock:size-10",
            DOCK.play,
          )}
        />
        <span
          className={cn("h-8 min-w-0 flex-1 rounded-mark bg-muted", DOCK.rail)}
        />
        {/* Narrow, the row under the rail: its sides either side of play. */}
        <span className={cn(DOCK.time, "h-7 @md/media-dock:hidden")} />
        <span className={cn(DOCK.end, "h-7 @md/media-dock:hidden")} />
      </div>
    </div>
  );
}

export { formatDefaultTime };
