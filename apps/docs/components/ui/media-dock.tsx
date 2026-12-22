// @vegastack media-dock@0.185.0 sha256-oywbG4rrmiT8UtKA+MlX6bBo4XfRgsVd+knjm842Av4=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import {
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { MediaDockFloating } from "@/components/ui/media-dock-floating";
import {
  MediaPlayerControls,
  clampTime,
  formatDefaultTime,
  formatPlaybackRate,
  getMediaDuration,
  isMediaMuted,
  setMediaMuted,
  useExclusivePlayback,
  useKeepsSpace,
  useMediaShortcuts,
  type MediaPlayerControlsProps,
} from "@/components/ui/media-player-controls";

/* ---
MediaDock: the one player surface (DS-3.4). Three shapes:

- `inline` — a bar at the foot of a column playing its own `source`; a video source shows its
  frame above the bar at 16:9, never taller than 40% of the viewport.
- `floating` — the capsule of the app's one global recording: it reads `AudioPlayerProvider`
  (`audio-player-global`), which stays the one provider, so playback keeps across routes and on
  public pages. It is `MediaDockFloating` (`media-dock-floating`), which an app shell imports
  directly: that file holds no player code, and `GlobalAudioPlayer` loads the player UI only once
  a recording opens.
- `timeline` — the clip editor's footer: play, the time, the waveform with cut stretches faded,
  trim handles and the accent playhead, the length.

`MediaDockControls` is the full transport (chapters, pins, storyboard, captions, fullscreen) that
`VideoPlayer` lays over its frame; `MediaDockTimeline` is the seek rail on its own, for an editor
that runs its own clock. The media engine (`useMediaShortcuts`, one-at-a-time playback) is shared
with the transport, so every surface keeps one key map: Space and K play, J and L skip 10 seconds,
← and → move 5 seconds on the rail, M mutes, C comments where the surface takes comments.
--- */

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

/** A moment on the rail: pressing its pin seeks there. */
export interface MediaDockMarker {
  /** Where, in seconds of the media's own clock. */
  at: number;
  /** What the pin says to a screen reader and in its title ("Priya: Looks good"). */
  label: string;
}

/** A stretch of the media, `[from, to]` in seconds. */
export type MediaDockRange = readonly [number, number];

const DEFAULT_RATES: readonly number[] = [1, 1.25, 1.5, 1.75, 2, 0.75];
/** Bars the rail draws without `peaks`: a calm, deterministic shape (no fake loudness). */
const FLAT_PEAK = 0.3;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Resample `peaks` (any count, any scale) to `count` bars, the loudest at full height. */
function drawBars(peaks: readonly number[] | undefined, count: number) {
  if (!peaks?.length) return Array.from({ length: count }, () => FLAT_PEAK);
  let loudest = 0;
  for (const peak of peaks) if (peak > loudest) loudest = peak;
  const scale = loudest > 0 ? 1 / loudest : 0;
  return Array.from({ length: count }, (_, index) => {
    const from = Math.floor((index * peaks.length) / count);
    const to = Math.max(
      from + 1,
      Math.floor(((index + 1) * peaks.length) / count),
    );
    let max = 0;
    for (let i = from; i < to && i < peaks.length; i++)
      max = Math.max(max, peaks[i] ?? 0);
    return Math.max(max * scale, 0.12);
  });
}

/** Props accepted by `MediaDockTimeline`. */
export interface MediaDockTimelineProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children" | "onChange"
> {
  /** The playhead, in seconds. */
  time: number;
  /** The length, in seconds; `0` while unknown (the rail is then not seekable). */
  duration: number;
  /**
   * Called with the seconds a press, a drag or a key on the rail asks for.
   * @default undefined
   */
  onSeek?: (seconds: number) => void;
  /**
   * Waveform amplitudes, any count and scale; without them the rail draws flat bars.
   * @default undefined
   */
  peaks?: readonly number[];
  /**
   * How many bars to draw.
   * @default 110
   */
  bars?: number;
  /**
   * Stretches cut from a clip, `[from, to]` seconds: their bars fade.
   * @default undefined
   */
  cuts?: readonly MediaDockRange[];
  /**
   * Trim handles at `[start, end]` seconds (a meeting is only trimmed). Shown when given.
   * @default undefined
   */
  trim?: MediaDockRange;
  /**
   * Called as a trim handle moves, by drag or by ← → (1 s), Home and End.
   * @default undefined
   */
  onTrimChange?: (trim: MediaDockRange) => void;
  /**
   * Pins above the rail; pressing one seeks to it.
   * @default undefined
   */
  markers?: readonly MediaDockMarker[];
  /**
   * The accent playhead line (the editor).
   * @default false
   */
  playhead?: boolean;
  /**
   * Seconds moved by ← and → on the rail.
   * @default 5
   */
  arrowSeconds?: number;
  /**
   * The rail's accessible name.
   * @default "Seek"
   */
  label?: string;
  /**
   * Formats the rail's spoken value.
   * @default m:ss / h:mm:ss
   */
  formatTime?: (seconds: number) => string;
  /**
   * Names of the trim handles.
   * @default { start: "Trim start", end: "Trim end" }
   */
  trimLabels?: { start: string; end: string };
}

/** Seconds at `clientX` on `element`'s width, mirrored for a right-to-left page. */
function secondsAt(element: HTMLElement, clientX: number, duration: number) {
  const box = element.getBoundingClientRect();
  if (box.width <= 0) return 0;
  const rtl = getComputedStyle(element).direction === "rtl";
  const fraction = clamp((clientX - box.left) / box.width, 0, 1);
  return (rtl ? 1 - fraction : fraction) * duration;
}

/** A pointer drag on `element` reporting seconds; one capture per press. */
function useDrag(
  duration: number,
  onMove: ((seconds: number) => void) | undefined,
) {
  const dragging = React.useRef(false);
  return {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (!onMove || duration <= 0 || event.button !== 0) return;
      dragging.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      onMove(secondsAt(event.currentTarget, event.clientX, duration));
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      if (!dragging.current || !onMove) return;
      onMove(secondsAt(event.currentTarget, event.clientX, duration));
    },
    onPointerUp() {
      dragging.current = false;
    },
    onPointerCancel() {
      dragging.current = false;
    },
  };
}

function TrimHandle({
  edge,
  value,
  min,
  max,
  duration,
  label,
  formatTime,
  onChange,
}: {
  edge: "start" | "end";
  value: number;
  min: number;
  max: number;
  duration: number;
  label: string;
  formatTime: (seconds: number) => string;
  onChange?: (seconds: number) => void;
}) {
  const railRef = React.useRef<HTMLElement | null>(null);
  const dragging = React.useRef(false);
  const percent = duration > 0 ? (value / duration) * 100 : 0;
  return (
    <span
      data-slot="media-dock-trim"
      data-edge={edge}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Math.floor(min)}
      aria-valuemax={Math.ceil(max)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={formatTime(value)}
      ref={(node) => {
        railRef.current = node?.parentElement ?? null;
      }}
      className="absolute -top-1 -bottom-1 z-10 w-1.5 -translate-x-1/2 cursor-ew-resize touch-none rounded-full bg-tag-yellow outline-none hit-slop rtl:translate-x-1/2 focus-visible:bg-tag-yellow/70"
      style={{ insetInlineStart: `${percent}%` }}
      onKeyDown={(event) => {
        if (!onChange) return;
        const step =
          event.key === "ArrowLeft" || event.key === "ArrowDown"
            ? -1
            : event.key === "ArrowRight" || event.key === "ArrowUp"
              ? 1
              : 0;
        if (step) onChange(clamp(value + step, min, max));
        else if (event.key === "Home") onChange(min);
        else if (event.key === "End") onChange(max);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
      onPointerDown={(event) => {
        if (!onChange || event.button !== 0) return;
        event.stopPropagation();
        dragging.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        const rail = railRef.current;
        if (!dragging.current || !rail || !onChange) return;
        onChange(clamp(secondsAt(rail, event.clientX, duration), min, max));
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    />
  );
}

/**
 * `MediaDockTimeline` — the seek rail: waveform bars (played darker), cut stretches faded, an
 * optional accent playhead, trim handles and marker pins. Controlled: it shows `time` of
 * `duration` and reports seeks through `onSeek`, so an editor running its own clock can use it
 * on its own. The rail is a slider (← → move `arrowSeconds`, Home and End go to the ends).
 *
 * @example
 * <MediaDockTimeline time={time} duration={length} peaks={peaks} cuts={cuts} playhead onSeek={seek} />
 */
export function MediaDockTimeline({
  time,
  duration,
  onSeek,
  peaks,
  bars = 110,
  cuts,
  trim,
  onTrimChange,
  markers,
  playhead = false,
  arrowSeconds = 5,
  label = "Seek",
  formatTime = formatDefaultTime,
  trimLabels = { start: "Trim start", end: "Trim end" },
  className,
  ...props
}: MediaDockTimelineProps) {
  // As many bars as the rail fits (2px a bar, 2px apart), never more than `bars`: the whole
  // recording always shows, so the played part, the cuts and a seek agree.
  const [fit, setFit] = React.useState<number | null>(null);
  const observer = React.useRef<ResizeObserver | null>(null);
  const measure = React.useCallback((element: HTMLDivElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!element) return;
    const update = () => {
      const width = element.clientWidth;
      if (width > 0) setFit(Math.max(1, Math.floor((width + 2) / 4)));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    observer.current = new ResizeObserver(update);
    observer.current.observe(element);
  }, []);
  const count = Math.max(1, Math.min(Math.floor(bars), fit ?? bars));
  const drawn = React.useMemo(() => drawBars(peaks, count), [peaks, count]);
  const canSeek = duration > 0 && onSeek != null;
  const shown = clamp(time, 0, duration > 0 ? duration : 0);
  const played = duration > 0 ? shown / duration : 0;
  const drag = useDrag(duration, canSeek ? onSeek : undefined);

  return (
    <div
      data-slot="media-dock-timeline"
      className={cn("relative flex h-7 min-w-0 flex-1 items-center", className)}
      {...props}
    >
      <div
        ref={measure}
        data-slot="media-dock-rail"
        data-bars={drawn.length}
        role="slider"
        tabIndex={canSeek ? 0 : -1}
        aria-label={label}
        aria-disabled={!canSeek || undefined}
        aria-valuemin={0}
        aria-valuemax={Math.ceil(duration)}
        aria-valuenow={Math.floor(shown)}
        aria-valuetext={
          duration > 0
            ? `${formatTime(shown)} of ${formatTime(duration)}`
            : formatTime(shown)
        }
        className="flex size-full cursor-pointer touch-none items-center justify-between gap-0.5 overflow-hidden rounded-mark outline-none focus-visible:bg-foreground/5 aria-disabled:cursor-default"
        onKeyDown={(event) => {
          if (!canSeek) return;
          let next: number | null = null;
          if (event.key === "ArrowLeft" || event.key === "ArrowDown")
            next = shown - arrowSeconds;
          else if (event.key === "ArrowRight" || event.key === "ArrowUp")
            next = shown + arrowSeconds;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = duration;
          if (next == null) return;
          event.preventDefault();
          // The rail owns the arrows: the dock's letter keys never see them twice.
          event.stopPropagation();
          onSeek(clamp(next, 0, duration));
        }}
        {...drag}
      >
        {drawn.map((peak, index) => {
          const at = (index / drawn.length) * duration;
          const cut =
            duration > 0 && cuts?.some(([from, to]) => at >= from && at < to);
          const isPlayed = index / drawn.length < played;
          return (
            <span
              key={index}
              aria-hidden="true"
              data-played={isPlayed || undefined}
              data-cut={cut || undefined}
              className={cn(
                "h-[var(--bar)] w-0.5 flex-none rounded-full bg-foreground/20",
                isPlayed && "bg-foreground/75",
                cut && "bg-foreground/10",
              )}
              style={
                { "--bar": `${Math.round(peak * 100)}%` } as React.CSSProperties
              }
            />
          );
        })}
      </div>
      {playhead && duration > 0 ? (
        <span
          aria-hidden="true"
          data-slot="media-dock-playhead"
          className="pointer-events-none absolute -top-1 -bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-tag-blue rtl:translate-x-1/2"
          style={{ insetInlineStart: `${played * 100}%` }}
        />
      ) : null}
      {trim && duration > 0 ? (
        <>
          <TrimHandle
            edge="start"
            value={trim[0]}
            min={0}
            max={trim[1]}
            duration={duration}
            label={trimLabels.start}
            formatTime={formatTime}
            onChange={
              onTrimChange
                ? (start) => onTrimChange([start, trim[1]])
                : undefined
            }
          />
          <TrimHandle
            edge="end"
            value={trim[1]}
            min={trim[0]}
            max={duration}
            duration={duration}
            label={trimLabels.end}
            formatTime={formatTime}
            onChange={
              onTrimChange ? (end) => onTrimChange([trim[0], end]) : undefined
            }
          />
        </>
      ) : null}
      {markers?.length && duration > 0
        ? markers.map((marker, index) => (
            <Button
              key={`${marker.at}-${index}`}
              data-slot="media-dock-marker"
              variant="ghost"
              size="icon-xs"
              aria-label={marker.label}
              title={marker.label}
              className="absolute -top-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2"
              style={{
                insetInlineStart: `${clamp(marker.at / duration, 0, 1) * 100}%`,
              }}
              onClick={() => onSeek?.(clamp(marker.at, 0, duration))}
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-tag-blue"
              />
            </Button>
          ))
        : null}
    </div>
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
   * What an inline dock plays.
   * @default undefined
   */
  source?: MediaDockSource;
  /**
   * The editor's layout: play, time, the rail with an accent playhead, `cuts` and `trim`, length.
   * @default false
   */
  timeline?: boolean;
  /**
   * Pins on the rail; pressing one seeks there.
   * @default undefined
   */
  markers?: readonly MediaDockMarker[];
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
   * Stored waveform amplitudes for the rail (`probeAudio` from `media-probe`); never decoded here.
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
   * Called as a trim handle moves.
   * @default undefined
   */
  onTrimChange?: (trim: MediaDockRange) => void;
  /**
   * Comment at the playhead: C, with the seconds it is at.
   * @default undefined
   */
  onCommentAt?: (seconds: number) => void;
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
   * Renews an expired signed URL once and resumes where playback stopped; a second failure shows
   * the error line.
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
 * frame above the bar at 16:9, at most 40vh.
 *
 * @example
 * <MediaDock source={{ src: signedUrl, kind: "audio", title: "Halo weekly" }} peaks={peaks} />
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

function InlineDock({
  variant: _variant,
  source,
  timeline = false,
  markers,
  onSeek,
  skipSeconds = 10,
  peaks,
  cuts,
  trim,
  onTrimChange,
  onCommentAt,
  playbackRates = DEFAULT_RATES,
  volume = false,
  label,
  mediaRef,
  onSourceExpired,
  onTimeChange,
  onPlayStateChange,
  exclusive = true,
  loadErrorLabel = "Couldn’t load the recording",
  retryLabel = "Try again",
  formatTime = formatDefaultTime,
  className,
  onKeyDown,
  ...props
}: MediaDockProps) {
  const media = React.useRef<HTMLMediaElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [rate, setRate] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [level, setLevel] = React.useState(1);
  const exclusiveProps = useExclusivePlayback(exclusive);
  const keepsSpace = useKeepsSpace();

  const src = source?.src;
  const kind = source?.kind ?? "audio";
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
    onSourceExpired,
  });
  callbacks.current = {
    onSeek,
    onTimeChange,
    onPlayStateChange,
    onSourceExpired,
  };

  const ensureSource = React.useCallback((): Promise<void> => {
    const element = media.current;
    if (!element || typeof src !== "function") return Promise.resolve();
    if (!resolved.current) {
      setLoading(true);
      resolved.current = src().then((url) => {
        if (media.current && media.current.getAttribute("src") !== url)
          media.current.src = url;
        return url;
      });
      resolved.current.catch(() => {
        setLoading(false);
        setFailed(true);
      });
    }
    return resolved.current.then(() => undefined);
  }, [src]);

  const play = React.useCallback(() => {
    wantsPlay.current = true;
    void ensureSource()
      .then(() => media.current?.play())
      .catch(() => setPlaying(false));
  }, [ensureSource]);

  const toggle = React.useCallback(() => {
    const element = media.current;
    if (!element) return;
    if (element.paused) play();
    else {
      wantsPlay.current = false;
      element.pause();
    }
  }, [play]);

  const shortcuts = useMediaShortcuts({
    mediaRef: media,
    skipSeconds,
    arrowSkipSeconds: 5,
    onComment: onCommentAt
      ? () => onCommentAt(media.current?.currentTime ?? 0)
      : undefined,
    onTimeChange: (seconds) => {
      setTime(seconds);
      callbacks.current.onSeek?.(seconds);
    },
  });

  const seek = React.useCallback((seconds: number) => {
    const element = media.current;
    if (!element) return;
    element.currentTime = clampTime(element, seconds);
    setTime(element.currentTime);
    callbacks.current.onSeek?.(element.currentTime);
  }, []);

  const retry = () => {
    setFailed(false);
    generation.current += 1;
    renewArmed.current = true;
    resolved.current = null;
    if (!lazy) media.current?.load();
    play();
  };

  const mediaEvents = {
    onPlay: () => {
      setPlaying(true);
      callbacks.current.onPlayStateChange?.(true);
    },
    onPause: () => {
      setPlaying(false);
      callbacks.current.onPlayStateChange?.(false);
    },
    onWaiting: () => setLoading(true),
    onPlaying: () => setLoading(false),
    onCanPlay: () => setLoading(false),
    onTimeUpdate: (event: React.SyntheticEvent<HTMLMediaElement>) => {
      setTime(event.currentTarget.currentTime);
      callbacks.current.onTimeChange?.(event.currentTarget.currentTime);
    },
    onDurationChange: (event: React.SyntheticEvent<HTMLMediaElement>) =>
      setDuration(getMediaDuration(event.currentTarget)),
    onLoadedMetadata: (event: React.SyntheticEvent<HTMLMediaElement>) =>
      setDuration(getMediaDuration(event.currentTarget)),
    onRateChange: (event: React.SyntheticEvent<HTMLMediaElement>) =>
      setRate(event.currentTarget.playbackRate),
    onVolumeChange: (event: React.SyntheticEvent<HTMLMediaElement>) => {
      setMuted(isMediaMuted(event.currentTarget));
      setLevel(event.currentTarget.volume);
    },
    onError: (event: React.SyntheticEvent<HTMLMediaElement>) => {
      const element = event.currentTarget;
      if (!element.getAttribute("src")) return;
      const renew = callbacks.current.onSourceExpired;
      if (renew && renewArmed.current) {
        // An expired signed URL: renew it once and pick up where playback stopped.
        renewArmed.current = false;
        const at = element.currentTime;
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
              element.src = url;
              element.currentTime = at;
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

  const setMedia = React.useMemo(
    () => mergeRefs<HTMLMediaElement>(media, mediaRef),
    [mediaRef],
  );

  const nextRate = () => {
    const element = media.current;
    if (!element || playbackRates.length === 0) return;
    const index = playbackRates.findIndex(
      (value) => Math.abs(value - rate) < 1e-6,
    );
    const next = playbackRates[(index + 1) % playbackRates.length] ?? 1;
    element.defaultPlaybackRate = next;
    element.playbackRate = next;
  };

  const shared = {
    ...exclusiveProps,
    ...mediaEvents,
    ref: setMedia,
    src: lazy ? undefined : src,
    preload: lazy ? "none" : "metadata",
    "aria-label": name,
  } as const;

  const playButton = (
    <Button
      data-slot="media-dock-play"
      size="icon-lg"
      aria-label={playing ? `Pause ${name}` : `Play ${name}`}
      aria-keyshortcuts="Space K"
      aria-busy={loading || undefined}
      className={cn(
        "rounded-full bg-foreground text-background hover:bg-foreground/90 focus-visible:bg-foreground/80",
        !timeline && "size-10",
      )}
      onClick={toggle}
    >
      {loading ? (
        <Spinner
          className="size-4"
          aria-hidden
          role={undefined}
          aria-label={undefined}
        />
      ) : playing ? (
        <Pause className="size-4 fill-current" />
      ) : (
        <Play className="size-4 translate-x-px fill-current rtl:-translate-x-px rtl:-scale-x-100" />
      )}
    </Button>
  );

  const readout = (seconds: number, slot: string) => (
    <span
      data-slot={slot}
      className="shrink-0 text-xs text-muted-foreground tabular-nums"
    >
      {formatTime(seconds)}
    </span>
  );

  return (
    <div
      data-slot="media-dock"
      data-variant="inline"
      data-timeline={timeline || undefined}
      data-state={
        failed ? "error" : loading ? "loading" : playing ? "playing" : "paused"
      }
      role="region"
      aria-label={name}
      className={cn("flex min-w-0 flex-col gap-2", className)}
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
        if (shortcuts.runShortcut(key, "controls")) event.preventDefault();
      }}
      {...props}
    >
      {kind === "video" ? (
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
          timeline
            ? "gap-3"
            : "h-14 gap-2 rounded-card border border-border bg-background px-2 shadow-lg",
        )}
      >
        {playButton}
        {timeline ? null : (
          <>
            <Button
              data-slot="media-dock-back"
              variant="ghost"
              size="icon-sm"
              aria-label={`Back ${skipSeconds} seconds`}
              aria-keyshortcuts="J"
              onClick={() => shortcuts.skipBy(-skipSeconds)}
            >
              <RotateCcw />
            </Button>
            <Button
              data-slot="media-dock-forward"
              variant="ghost"
              size="icon-sm"
              aria-label={`Forward ${skipSeconds} seconds`}
              aria-keyshortcuts="L"
              onClick={() => shortcuts.skipBy(skipSeconds)}
            >
              <RotateCw />
            </Button>
          </>
        )}
        {readout(time, "media-dock-time")}
        <MediaDockTimeline
          time={time}
          duration={duration}
          onSeek={seek}
          peaks={peaks}
          bars={timeline ? 180 : 110}
          cuts={timeline ? cuts : undefined}
          trim={timeline ? trim : undefined}
          onTrimChange={onTrimChange}
          markers={markers}
          playhead={timeline}
          formatTime={formatTime}
          className={timeline ? "h-11" : undefined}
        />
        {readout(duration, "media-dock-duration")}
        {volume && !timeline ? (
          <>
            <Button
              data-slot="media-dock-mute"
              variant="ghost"
              size="icon-sm"
              aria-label={muted ? `Unmute ${name}` : `Mute ${name}`}
              aria-pressed={muted}
              aria-keyshortcuts="M"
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
              className="w-20 shrink-0 max-sm:hidden"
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
            className="tabular-nums"
            onClick={nextRate}
          >
            {formatPlaybackRate(rate)}
          </Button>
        )}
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
      className={cn(
        "flex h-14 min-w-0 items-center gap-2 rounded-card border border-border bg-background px-2",
        className,
      )}
      {...props}
    >
      <span className="size-10 shrink-0 rounded-full bg-muted" />
      <span className="h-7 min-w-0 flex-1 rounded-mark bg-muted" />
    </div>
  );
}

export { formatDefaultTime };
