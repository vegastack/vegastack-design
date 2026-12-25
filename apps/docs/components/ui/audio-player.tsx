// @vegastack audio-player@0.205.10 sha256-6ggTdMezPBWJV2n40hWJ5GmYUR/pxvfuVBQGbKWaDHY=

"use client";

import * as React from "react";
import {
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
  XIcon,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  MediaPlayerControls,
  applyDefaultPlaybackRate,
  clampTime,
  formatDefaultTime,
  formatPlaybackRate,
  getMediaDuration,
  type MediaChapter,
  type MediaMarker,
  type MediaPlayerControlsProps,
  type MediaTimeline,
  speedMenuRates,
  useExclusivePlayback,
  isMediaMuted,
  setMediaMuted,
  useMediaSkipRanges,
} from "@/components/ui/media-player-controls";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Spinner } from "@/components/ui/spinner";
import { useAnnouncer } from "@/components/ui/use-announcer";

// One speed list for audio and video: the speed menu lists these (and a default outside them).
const DEFAULT_AUDIO_PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

// Number of amplitude bars sampled from decoded audio for the waveform seek.
// Denser bars read as thinner lines than a coarse count at the same width.
const WAVEFORM_BAR_COUNT = 128;
// Flat placeholder bars shown before decode completes or when decoding fails —
// the seek stays fully operable; only the visual amplitude is a level fallback.
const WAVEFORM_FLAT_BARS: readonly number[] = Array.from(
  { length: WAVEFORM_BAR_COUNT },
  () => 0.2,
);

/**
 * Reduce a decoded `AudioBuffer` to `barCount` normalized (0–1) RMS amplitudes,
 * one per waveform bar. Uses the first channel; peaks are scaled to the loudest
 * bucket so quiet tracks still fill the height.
 */
function samplePeaks(buffer: AudioBuffer, barCount: number): number[] {
  const channel = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(channel.length / barCount));
  const peaks: number[] = [];
  let max = 0;
  for (let bar = 0; bar < barCount; bar += 1) {
    const start = bar * blockSize;
    let sum = 0;
    for (let offset = 0; offset < blockSize; offset += 1) {
      const sample = channel[start + offset] ?? 0;
      sum += sample * sample;
    }
    const rms = Math.sqrt(sum / blockSize);
    peaks.push(rms);
    if (rms > max) max = rms;
  }
  return max > 0 ? peaks.map((peak) => peak / max) : peaks;
}

/** Scale stored peaks (any sign, any range) so the loudest is 1. */
function normalizePeaks(peaks: readonly number[]): readonly number[] {
  const loudest = Math.max(...peaks.map((peak) => Math.abs(peak)));
  return loudest > 0 ? peaks.map((peak) => Math.abs(peak) / loudest) : peaks;
}

/** Reduce `peaks` to at most `count` bars, each the loudest peak of its bucket. */
function resamplePeaks(peaks: readonly number[], count: number): number[] {
  if (peaks.length <= count) return [...peaks];
  return Array.from({ length: count }, (_, bar) => {
    const start = Math.floor((bar * peaks.length) / count);
    const end = Math.max(
      start + 1,
      Math.floor(((bar + 1) * peaks.length) / count),
    );
    return Math.max(...peaks.slice(start, end));
  });
}

// The waveform decodes the file itself only up to this size; the whole file and its samples sit in
// memory while it does. A precomputed `peaks` array skips the download altogether.
const DEFAULT_MAX_DECODE_BYTES = 20 * 1024 * 1024;

/** Read a response body, giving up (`null`) as soon as it passes `limit` bytes. */
async function readUpTo(
  response: Response,
  limit: number,
): Promise<ArrayBuffer | null> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > limit) return null;
  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = await response.arrayBuffer();
    return bytes.byteLength > limit ? null : bytes;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      void reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

/**
 * Fetch and decode `src` via Web Audio, returning normalized waveform peaks.
 * Runs only while `enabled`; aborts the fetch and closes the `AudioContext` on
 * unmount or `src` change. Returns `[]` before decode completes or on failure —
 * the waveform seek falls back to flat placeholder bars and stays operable. A
 * file over `maxBytes` (by its Content-Length, or once the download passes it)
 * is never decoded: `tooLarge` turns true and the player shows the plain seek
 * slider instead.
 */
function useAudioPeaks(
  src: string,
  enabled: boolean,
  maxBytes: number,
): { peaks: readonly number[]; tooLarge: boolean } {
  const [peaks, setPeaks] = React.useState<readonly number[]>([]);
  const [tooLarge, setTooLarge] = React.useState(false);

  React.useEffect(() => {
    setTooLarge(false);
    if (!enabled || !src || typeof window === "undefined") {
      setPeaks([]);
      return;
    }

    const AudioContextCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return;

    const controller = new AbortController();
    let context: AudioContext | null = null;
    let cancelled = false;

    const closeContext = () => {
      const pending = context;
      context = null;
      if (pending) void pending.close().catch(() => {});
    };

    void (async () => {
      try {
        const response = await fetch(src, { signal: controller.signal });
        const bytes = await readUpTo(response, maxBytes);
        if (cancelled) return;
        if (!bytes) {
          controller.abort();
          setPeaks([]);
          setTooLarge(true);
          return;
        }
        context = new AudioContextCtor();
        const audioBuffer = await context.decodeAudioData(bytes);
        if (cancelled) return;
        setPeaks(samplePeaks(audioBuffer, WAVEFORM_BAR_COUNT));
      } catch {
        if (!cancelled) setPeaks([]);
      } finally {
        closeContext();
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      closeContext();
    };
  }, [src, enabled, maxBytes]);

  return { peaks, tooLarge };
}

/**
 * Imperative handle for driving a player from outside it — a transcript line,
 * a chapter list, a "jump to" link. Attach it through `actionsRef`.
 */
export type AudioPlayerActions = {
  /**
   * Move playback to `seconds` (clamped to the track). Before the metadata has
   * loaded the seek is queued and applied on `loadedmetadata`; a lazy `src` is
   * resolved so the metadata can load. Pass `{ play: true }` to start playback
   * too.
   */
  seek(seconds: number, opts?: { play?: boolean }): void;
  /** Start playback (resolving a lazy `src` first). */
  play(): void;
  /** Pause playback. */
  pause(): void;
};

/** A play() caller waiting on a lazy source. */
interface PendingPlay {
  resolve: () => void;
  reject: (reason: unknown) => void;
}

/** Props accepted by `AudioPlayer`. */
export interface AudioPlayerProps extends Omit<
  React.ComponentPropsWithRef<"audio">,
  | "children"
  | "className"
  | "controls"
  | "ref"
  | "src"
  | "title"
  | "onTimeUpdate"
  | "onRateChange"
  | "onPlay"
  | "onPause"
> {
  /**
   * Audio source URL, or a function that resolves one — a signed URL fetched
   * only when someone listens. The function is called once, on the first play
   * (or the first `actionsRef` seek), and its result is kept; "Try again"
   * calls it afresh. To load a different recording, remount the player with a
   * new `key`.
   */
  src: string | (() => Promise<string>);
  /**
   * Accessible label used by the audio element and custom controls.
   * @default 'Audio'
   */
  label?: string;
  /**
   * Optional visible title shown above the transport.
   * @default undefined
   */
  title?: React.ReactNode;
  /**
   * Optional visible description shown below the title.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * Classes applied to the outer player container.
   * @default undefined
   */
  className?: string;
  /**
   * Ref for the hidden native `<audio>` media engine.
   * @default undefined
   */
  mediaRef?: React.Ref<HTMLAudioElement>;
  /**
   * Ref for the outer player container.
   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * Seconds moved by the visible rewind/forward buttons and the keyboard skip.
   * @default 15
   */
  skipSeconds?: MediaPlayerControlsProps["skipSeconds"];
  /**
   * Playback rates in the speed menu (plus `defaultPlaybackRate` when it is outside them).
   * @default [0.75, 1, 1.25, 1.5, 1.75, 2]
   */
  playbackRates?: MediaPlayerControlsProps["playbackRates"];
  /**
   * The rate playback starts at (a recording's default speed, or the listener's own); applied on
   * mount and whenever it changes.
   * @default 1
   */
  defaultPlaybackRate?: MediaPlayerControlsProps["defaultPlaybackRate"];
  /**
   * Chapters, `start_ms` on the audio's clock: one scrubber segment per chapter, the title in the
   * hover card and, on a wide player, the current chapter's title, which opens the chapter list.
   * Not shown by `floating`.
   * @default undefined
   */
  chapters?: readonly MediaChapter[];
  /**
   * Comment threads and emoji reactions, `at_ms` on the audio's clock: pins above the scrubber.
   * Pressing one seeks there and calls `onMarkerSelect`. Not shown by `floating`.
   * @default undefined
   */
  markers?: readonly MediaMarker[];
  /**
   * Called after a pin is pressed and playback has moved to it, with the pin's box to anchor the
   * thread's popover to.
   * @default undefined
   */
  onMarkerSelect?: MediaPlayerControlsProps["onMarkerSelect"];
  /**
   * Comment at a moment: "+ Comment" in the scrubber's hover card and C at the playhead. Called
   * with the moment (milliseconds on the audio's clock) and the box of that spot on the scrubber.
   * Not shown by `floating`.
   * @default undefined
   */
  onCommentAt?: MediaPlayerControlsProps["onCommentAt"];
  /**
   * A stretch highlighted on the scrubber (milliseconds): the range a comment is about.
   * @default undefined
   */
  range?: MediaPlayerControlsProps["range"];
  /**
   * While set, dragging on the scrubber chooses a stretch instead of seeking.
   * @default undefined
   */
  onRangeChange?: MediaPlayerControlsProps["onRangeChange"];
  /**
   * Format elapsed and duration labels.
   * @default mm:ss / h:mm:ss
   */
  formatTime?: MediaPlayerControlsProps["formatTime"];
  /**
   * Called whenever playback starts or pauses.
   * @default undefined
   */
  onPlayStateChange?: MediaPlayerControlsProps["onPlayStateChange"];
  /**
   * Called whenever the current playback time changes.
   * @default undefined
   */
  onTimeChange?: MediaPlayerControlsProps["onTimeChange"];
  /**
   * Called whenever the playback rate changes.
   * @default undefined
   */
  onPlaybackRateChange?: MediaPlayerControlsProps["onPlaybackRateChange"];
  /**
   * Called when the transcript control is pressed on a narrow, mobile-width
   * player — wire it to open the consumer app's transcript. When omitted, the
   * transcript control is not rendered.
   * @default undefined
   */
  onTranscriptClick?: MediaPlayerControlsProps["onTranscriptClick"];
  /**
   * Presentation. `waveform` renders a decoded-audio waveform in place of the
   * seek slider (its keyboard and pointer semantics are preserved beneath the
   * bars). `floating` sits at the bottom of its flex column (`mt-auto`) and
   * centres on its column. It is a one-line pill — transport, seek, speed, volume, close; `title` is not shown — centred in
   * its container and sticky 16px above the bottom of its scroll column; below
   * the `sm` breakpoint it spans the full width on the bottom edge. A floating
   * player is a `region` named by `label`.
   * @default 'default'
   */
  variant?: "default" | "waveform" | "floating";
  /**
   * One media at a time: starting this player pauses any other DS player that is playing
   * (`AudioPlayer`, `VideoPlayer`, `GlobalAudioPlayer`, the `FileViewer` stages), and starting one
   * of those pauses this one. `false` opts out both ways. Nothing resumes by itself.
   * @default true
   */
  exclusive?: boolean;
  /**
   * Render a light play button — and, with `peaks`, the still `AudioWaveform` — until the first
   * play, then the full controls, with focus moved to their play button. For a list of
   * recordings, where a full player on every row costs more than it gives. Any play (`mediaRef`,
   * `actionsRef`, the global keys) mounts the controls too. Not for `floating` or `docked`.
   * @default false
   */
  deferControls?: boolean;
  /**
   * Dock the player to the bottom of its scroll column: `position: sticky`
   * with a border, the popover surface and a shadow, padded clear of the
   * bottom safe-area inset. A docked player is a `region` named by `label`.
   * @default false
   */
  docked?: boolean;
  /**
   * Whether the player is shown. It stays mounted while hidden (`inert`,
   * `data-active="false"`, and a docked player slides out with the
   * docked-control pair), so playback state survives a hide.
   * @default true
   */
  open?: boolean;
  /**
   * Called when the close button asks to hide the player. Passing it renders
   * the close button. Escape does not close the player.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Accessible name of the close button. The close pauses playback, calls
   * `onOpenChange(false)` and returns focus to the element that opened the
   * player.
   * @default "Close player"
   */
  closeLabel?: string;
  /**
   * The source is loading. The play button shows a spinner in place of its glyph (same size,
   * `aria-busy`) and `loadingLabel` is announced once; the layout does not change. A lazy `src`
   * that is resolving counts as loading too, and so does the media buffering after play.
   * @default false
   */
  loading?: boolean;
  /**
   * Announced once to screen readers when loading starts (not shown).
   * @default "Loading audio…"
   */
  loadingLabel?: string;
  /**
   * A load failure. Renders a `role="alert"` line with a retry button. The player also shows
   * `loadErrorLabel` on its own when a lazy `src` rejects or the media fails to load.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * The error line when the player's own load fails and no `error` is given.
   * @default "Couldn’t load the recording"
   */
  loadErrorLabel?: string;
  /**
   * Label of the retry button shown with `error`.
   * @default "Try again"
   */
  retryLabel?: string;
  /**
   * Called when the retry button is pressed, after the player reloads its
   * source (a lazy `src` is resolved again). Clear `error` here.
   * @default undefined
   */
  onRetry?: () => void;
  /**
   * Renew an expired source. When the media fails to load after it had a URL — a signed URL
   * that has expired — the player calls this once, loads the URL it resolves, and resumes at the
   * same position (playing, if it was). A second failure, or a rejection, shows the error line;
   * "Try again" and a new `src` re-arm it. Without it, a media error goes straight to the error.
   * @default undefined
   */
  onSourceExpired?: () => Promise<string>;
  /**
   * Imperative `seek` / `play` / `pause` for driving the player from outside.
   * @default undefined
   */
  actionsRef?: React.Ref<AudioPlayerActions>;
  /**
   * Precomputed waveform amplitudes for the `waveform` variant — any count, scaled so the
   * loudest is full height (`probeAudio` from `media-probe` returns up to 200 at upload). With
   * them the player never downloads the file to decode it.
   * @default undefined
   */
  peaks?: readonly number[];
  /**
   * Without `peaks`, the `waveform` variant downloads and decodes the file itself — only up to
   * this many bytes. A larger file shows the plain seek slider instead. `0` never downloads it:
   * the waveform keeps its flat placeholder bars (still a working seek) until `peaks` arrive —
   * for a host that reads stored peaks, so a long recording is never decoded in the browser.
   * @default 20971520 (20 MB)
   */
  maxDecodeBytes?: number;
  /**
   * Ranges of the media to skip, `[from, to]` in milliseconds of the media's own clock — an edit
   * previewed before it is rendered. Best-effort preview playback, not a way to hide content: the
   * whole file still plays underneath, and a long stall can let part of a range through; serve an
   * edited file for anything people must not hear. The player goes silent shortly before a range
   * and jumps past it; the scrubber, the readout and the keyboard move through the time left, and
   * `chapters` and `markers` stay on the media's clock (a marker inside a skipped range has no
   * pin). `onTimeChange` still reports the media's own time. Pass `peaks` for the displayed
   * timeline (the skipped spans left out).
   * @default undefined
   */
  skipRanges?: ReadonlyArray<readonly [number, number]>;
  /**
   * The clock people see when the app plays an edit itself (its own preview of a decision): media
   * seconds to displayed seconds and back, for the scrubber, the time readout and the pins. The
   * player skips nothing for it; seeking maps back through it. Takes precedence over the time
   * `skipRanges` shows.
   * @default undefined
   */
  timeline?: MediaTimeline;
}

/**
 * `AudioPlayer` — a compact, tokenized audio transport with play/pause,
 * seek, elapsed/duration labels, mute + volume, playback speed, and keyboard
 * skip/mute shortcuts. A single line on a wide player; on a narrow, mobile-width
 * player it reflows to two lines (seek and timers on top; centred transport with
 * an optional transcript control below). The native `<audio>` element supplies
 * the media engine; the transport itself is `MediaPlayerControls`, the same item
 * `VideoPlayer` composes, so audio and video share one surface and one keyboard
 * map.
 *
 * Pass `docked` to pin it to the bottom of a scroll column, `open` and
 * `onOpenChange` to hide it with a close button, a function `src` to resolve a
 * signed URL on first play, and `actionsRef` to seek it from a transcript.
 *
 * @example
 * <AudioPlayer src="/media/demo.mp3" label="Product demo audio" />
 */
export function AudioPlayer({
  className,
  src,
  label = "Audio",
  title,
  description,
  mediaRef,
  skipSeconds,
  playbackRates = DEFAULT_AUDIO_PLAYBACK_RATES,
  defaultPlaybackRate,
  formatTime,
  onPlayStateChange,
  onTimeChange,
  onPlaybackRateChange,
  onTranscriptClick,
  chapters,
  markers,
  onMarkerSelect,
  onCommentAt,
  range,
  onRangeChange,
  variant = "default",
  preload = "metadata",
  docked = false,
  open,
  onOpenChange,
  closeLabel = "Close player",
  loading = false,
  loadingLabel = "Loading audio…",
  error,
  loadErrorLabel = "Couldn’t load the recording",
  retryLabel = "Try again",
  onRetry,
  onSourceExpired,
  actionsRef,
  peaks,
  maxDecodeBytes = DEFAULT_MAX_DECODE_BYTES,
  skipRanges,
  timeline: displayTimeline,
  exclusive = true,
  deferControls = false,
  muted,
  ref,
  ...props
}: AudioPlayerProps) {
  const exclusiveProps = useExclusivePlayback(exclusive);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const internalMediaRef = React.useRef<HTMLAudioElement | null>(null);
  const controlsMediaRef =
    internalMediaRef as React.RefObject<HTMLMediaElement | null>;
  const setRootRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const setAudioRef = React.useMemo(
    () => mergeRefs(internalMediaRef, mediaRef),
    [mediaRef],
  );

  // ── Lazy source ──────────────────────────────────────────────────────────
  // The function is read through a ref, so an inline arrow (a new identity on
  // every render) never re-resolves or drops the loaded URL.
  const srcRef = React.useRef(src);
  React.useLayoutEffect(() => {
    srcRef.current = src;
  });
  const isLazy = typeof src === "function";
  const [resolvedUrl, setResolvedUrl] = React.useState<string>();
  const [resolving, setResolving] = React.useState(false);
  const baseSrc = typeof src === "string" ? src : resolvedUrl;
  // A URL `onSourceExpired` renewed stands in for the base one until the base changes. The
  // renewal runs once per base URL; "Try again" re-arms it.
  const [renewed, setRenewed] = React.useState<{
    from: string | undefined;
    url: string;
  }>();
  const audioSrc = renewed && renewed.from === baseSrc ? renewed.url : baseSrc;
  const renewalArmedRef = React.useRef(true);
  // Bumped when the base URL changes or "Try again" starts, so a renewal still in flight from
  // before can neither swap the URL nor queue its old position onto the new source.
  const renewalSeqRef = React.useRef(0);
  React.useEffect(() => {
    renewalArmedRef.current = true;
    renewalSeqRef.current += 1;
  }, [baseSrc]);
  const onSourceExpiredRef = React.useRef(onSourceExpired);
  React.useLayoutEffect(() => {
    onSourceExpiredRef.current = onSourceExpired;
  });
  const resolutionRef = React.useRef<Promise<void> | null>(null);
  const pendingPlaysRef = React.useRef<PendingPlay[]>([]);

  const pendingSeekRef = React.useRef<{
    seconds: number;
    play: boolean;
  } | null>(null);
  const sourceGeneration = React.useRef(0);
  const invalidatePending = React.useCallback(() => {
    sourceGeneration.current += 1;
    resolutionRef.current = null;
    pendingSeekRef.current = null;
    for (const waiting of pendingPlaysRef.current.splice(0)) {
      waiting.reject(new DOMException("Playback cancelled", "AbortError"));
    }
  }, []);
  React.useLayoutEffect(() => {
    const media = internalMediaRef.current;
    if (!media) return;
    const pause = media.pause.bind(media);
    media.pause = () => {
      invalidatePending();
      setResolving(false);
      pause();
    };
    return () => {
      invalidatePending();
      delete (media as { pause?: unknown }).pause;
    };
  }, [invalidatePending]);
  // DS-77: the player's own load failure (a rejected lazy `src`, a media `error` event).
  const [loadFailed, setLoadFailed] = React.useState(false);
  // A new URL starts clean; a lazy function is often an inline arrow, so only retry clears it.
  const urlSrc = typeof src === "function" ? null : src;
  React.useEffect(() => {
    setLoadFailed(false);
    setResolving(false);
    return invalidatePending;
  }, [urlSrc, invalidatePending]);
  const ensureSource = React.useCallback((): Promise<void> => {
    const current = srcRef.current;
    if (typeof current !== "function") return Promise.resolve();
    if (resolutionRef.current) return resolutionRef.current;
    setResolving(true);
    const generation = sourceGeneration.current;
    const attempt: Promise<void> = new Promise<string>((resolve) =>
      resolve(current()),
    )
      .then(
        (url) => {
          if (
            resolutionRef.current === attempt &&
            generation === sourceGeneration.current
          )
            setResolvedUrl(url);
        },
        (reason: unknown) => {
          // A failed resolution is forgotten, so the next play tries again.
          if (resolutionRef.current === attempt) {
            resolutionRef.current = null;
            setLoadFailed(true);
          }
          throw reason;
        },
      )
      .finally(() => {
        if (generation === sourceGeneration.current) setResolving(false);
      });
    resolutionRef.current = attempt;
    return attempt;
  }, []);

  // Until a lazy source has a URL, `play()` on the media element — from the
  // transport, a shortcut, `mediaRef` or `actionsRef` — resolves it first and
  // then plays once the URL is committed. The native method is never reached
  // with no source, so the transport never sees a spurious rejection.
  React.useLayoutEffect(() => {
    const media = internalMediaRef.current;
    if (!media) return;
    if (isLazy && audioSrc === undefined) {
      Object.defineProperty(media, "play", {
        configurable: true,
        writable: true,
        value: () =>
          new Promise<void>((resolve, reject) => {
            const generation = sourceGeneration.current;
            pendingPlaysRef.current.push({ resolve, reject });
            ensureSource().catch((reason: unknown) => {
              if (generation !== sourceGeneration.current) return;
              for (const waiting of pendingPlaysRef.current.splice(0)) {
                waiting.reject(reason);
              }
            });
          }),
      });
      return () => {
        delete (media as { play?: unknown }).play;
      };
    }
    const waiting = pendingPlaysRef.current.splice(0);
    if (waiting.length === 0) return;
    const started = media.play();
    for (const caller of waiting) started.then(caller.resolve, caller.reject);
  }, [audioSrc, ensureSource, isLazy]);

  // ── Deferred controls ────────────────────────────────────────────────────
  // A light play button stands in for the controls until the first play.
  const [controlsMounted, setControlsMounted] = React.useState(
    () => !deferControls || docked || variant === "floating",
  );
  const facade = !controlsMounted;
  const focusControlsRef = React.useRef(false);
  React.useEffect(() => {
    const media = internalMediaRef.current;
    if (!facade || !media) return;
    const mount = () => setControlsMounted(true);
    media.addEventListener("play", mount);
    return () => media.removeEventListener("play", mount);
  }, [facade]);
  React.useEffect(() => {
    if (!controlsMounted || !focusControlsRef.current) return;
    focusControlsRef.current = false;
    // Both layouts are in the DOM and CSS shows one: focus the play button that is showing.
    const buttons = rootRef.current?.querySelectorAll<HTMLElement>(
      "[data-slot=media-player-actions] button[aria-pressed], [data-slot=media-player-actions-compact] button[aria-pressed]",
    );
    [...(buttons ?? [])]
      .find((button) => button.getClientRects().length > 0)
      ?.focus();
  }, [controlsMounted]);

  const isWaveform = variant === "waveform";
  const hasPeaks = peaks != null && peaks.length > 0;
  const decoded = useAudioPeaks(
    audioSrc ?? "",
    isWaveform && !hasPeaks && !facade && maxDecodeBytes > 0,
    maxDecodeBytes,
  );
  const skipTimeline = useMediaSkipRanges(controlsMediaRef, skipRanges);
  const timeline = displayTimeline ?? skipTimeline;
  // `muted` is the person's own mute: the first value is the native attribute (server markup and
  // first paint, so muted autoplay stays muted and eligible); later changes go through
  // `setMediaMuted`, kept apart from a skip range's silence.
  const [initialMuted] = React.useState(muted);
  React.useLayoutEffect(() => {
    const media = internalMediaRef.current;
    if (media && muted !== undefined) setMediaMuted(media, muted);
  }, [muted]);
  const givenPeaks = React.useMemo(
    () => (peaks?.length ? normalizePeaks(peaks) : null),
    [peaks],
  );
  const waveformPeaks = givenPeaks ?? decoded.peaks;
  // Too big to decode and no peaks given: a plain seek slider rather than a flat, fake waveform.
  const showWaveform = isWaveform && (hasPeaks || !decoded.tooLarge);

  // The starting speed applies to the audio itself, so a play before the controls mount (the
  // deferred facade, `actionsRef`, the global keys) starts at it too.
  React.useEffect(() => {
    const media = internalMediaRef.current;
    if (media && variant !== "floating")
      applyDefaultPlaybackRate(media, defaultPlaybackRate ?? 1);
  }, [defaultPlaybackRate, variant]);

  // ── Imperative seek ──────────────────────────────────────────────────────

  React.useEffect(() => {
    const media = internalMediaRef.current;
    if (!media) return;
    const applyQueuedSeek = () => {
      const queued = pendingSeekRef.current;
      if (!queued) return;
      pendingSeekRef.current = null;
      media.currentTime = clampTime(media, queued.seconds);
      if (queued.play) void media.play().catch(() => {});
    };
    media.addEventListener("loadedmetadata", applyQueuedSeek);
    return () => media.removeEventListener("loadedmetadata", applyQueuedSeek);
  }, []);

  React.useImperativeHandle(
    actionsRef,
    (): AudioPlayerActions => ({
      seek(seconds, opts) {
        const media = internalMediaRef.current;
        if (!media) return;
        const play = opts?.play === true;
        if (media.readyState >= HTMLMediaElement.HAVE_METADATA) {
          media.currentTime = clampTime(media, seconds);
          if (play) void media.play().catch(() => {});
          return;
        }
        pendingSeekRef.current = { seconds, play };
        if (play) void media.play().catch(() => {});
        else void ensureSource().catch(() => {});
      },
      play() {
        void internalMediaRef.current?.play().catch(() => {});
      },
      pause() {
        internalMediaRef.current?.pause();
      },
    }),
    [ensureSource],
  );

  // ── Open / close ─────────────────────────────────────────────────────────
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(true);
  const isOpen = open ?? uncontrolledOpen;
  React.useLayoutEffect(() => {
    if (!isOpen) {
      invalidatePending();
      setResolving(false);
      internalMediaRef.current?.pause();
    }
  }, [isOpen, invalidatePending]);
  const openerRef = React.useRef<HTMLElement | null>(null);

  // Remember what had focus when the player opened, to hand focus back on close.
  React.useLayoutEffect(() => {
    if (!isOpen) return;
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      !rootRef.current?.contains(active)
    ) {
      openerRef.current = active;
    }
  }, [isOpen]);

  const handleClose = () => {
    internalMediaRef.current?.pause();
    setUncontrolledOpen(false);
    onOpenChange?.(false);
    const opener = openerRef.current;
    if (opener?.isConnected) opener.focus();
  };

  // ── Loading and error ────────────────────────────────────────────────────
  const hasError = (error != null && error !== false) || loadFailed;
  const isLoading = (loading || resolving) && !hasError;
  // Buffering after play (`waiting`) shows in the play button only; it is not announced.
  const [buffering, setBuffering] = React.useState(false);
  React.useEffect(() => {
    const media = internalMediaRef.current;
    if (!media) return;
    const start = () => setBuffering(true);
    const stop = () => setBuffering(false);
    const stops = ["playing", "pause", "ended", "canplay", "emptied", "error"];
    media.addEventListener("waiting", start);
    for (const name of stops) media.addEventListener(name, stop);
    return () => {
      media.removeEventListener("waiting", start);
      for (const name of stops) media.removeEventListener(name, stop);
    };
  }, []);
  const showSpinner = isLoading || (buffering && !hasError);
  const { announce, Announcer } = useAnnouncer();
  const announcedLoadingRef = React.useRef(false);
  React.useEffect(() => {
    // Announce the transition into loading once — never on a re-render while
    // it lasts.
    if (isLoading && !announcedLoadingRef.current) announce(loadingLabel);
    announcedLoadingRef.current = isLoading;
  }, [announce, isLoading, loadingLabel]);

  const handleRetry = () => {
    setLoadFailed(false);
    renewalArmedRef.current = true;
    renewalSeqRef.current += 1;
    setRenewed(undefined);
    if (typeof srcRef.current === "function") {
      resolutionRef.current = null;
      setResolvedUrl(undefined);
      void ensureSource().catch(() => {});
    } else {
      internalMediaRef.current?.load();
    }
    onRetry?.();
  };

  const showClose = onOpenChange != null;
  const isFloating = variant === "floating";
  const isRegion = docked || isFloating;

  const closeButton = showClose ? (
    <Button
      data-slot="audio-player-close"
      variant="ghost"
      size="icon-sm"
      aria-label={closeLabel}
      className={cn("shrink-0", !isFloating && "-me-1 -mt-1")}
      onClick={handleClose}
    >
      <XIcon aria-hidden="true" />
    </Button>
  ) : null;

  return (
    <div
      ref={setRootRef}
      data-slot="audio-player"
      data-variant={variant}
      data-docked={docked ? "" : undefined}
      data-active={isOpen ? "true" : "false"}
      data-state={hasError ? "error" : isLoading ? "loading" : "idle"}
      role={isRegion ? "region" : undefined}
      aria-label={isRegion ? label : undefined}
      aria-busy={isLoading || undefined}
      // A hidden player keeps no focusable, activatable controls; it stays
      // mounted so the exit transition and the playback state survive.
      inert={!isOpen || undefined}
      className={cn(
        "flex w-full flex-col gap-2",
        docked && [
          "sticky bottom-0 z-10 rounded-card border border-popover-border surface-popup bg-popover p-3 text-popover-foreground shadow-md",
          // Pinned to the bottom edge → clear the safe-area inset.
          "pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))]",
          // The shared docked-control pair; only the travel distance is ours.
          "data-[active=true]:motion-dock-in data-[active=true]:translate-y-0 data-[active=false]:motion-dock-out data-[active=false]:translate-y-[calc(100%+env(safe-area-inset-bottom))]",
        ],
        isFloating && [
          // Always at the bottom of its flex column (`mt-auto`), centred on it.
          "w-[calc(100%-2rem)]",
          "sticky bottom-4 z-20 mx-auto mt-auto max-w-3xl flex-row flex-wrap items-center gap-x-2 gap-y-1 rounded-capsule corner-scope border border-popover-border surface-popup bg-popover p-1.5 text-popover-foreground shadow-md",
          // Phone: full width on the bottom edge, clear of the safe-area inset.
          "max-sm:bottom-0 max-sm:w-full max-sm:translate-x-0 max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:px-1 max-sm:pb-[calc(var(--spacing)*1+env(safe-area-inset-bottom))]",
          "data-[active=true]:motion-dock-in data-[active=true]:translate-y-0 data-[active=false]:motion-dock-out data-[active=false]:translate-y-[calc(100%+var(--spacing)*4+env(safe-area-inset-bottom))]",
        ],
        !docked && !isFloating && !isOpen && "hidden",
        className,
      )}
    >
      {!isFloating && (title || description || showClose) ? (
        <div data-slot="audio-player-header" className="flex min-w-0 gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {title ? (
              <div className="min-w-0 text-sm font-medium text-foreground">
                <span className="block truncate">{title}</span>
              </div>
            ) : null}
            {description ? (
              <div className="min-w-0 text-xs text-muted-foreground">
                <span className="block truncate">{description}</span>
              </div>
            ) : null}
          </div>
          {closeButton}
        </div>
      ) : null}

      <audio
        {...props}
        muted={initialMuted}
        {...exclusiveProps}
        ref={setAudioRef}
        src={audioSrc}
        preload={preload}
        aria-label={label}
        className="hidden"
        onError={(event) => {
          const media = event.currentTarget;
          if (!media.getAttribute("src")) return props.onError?.(event);
          const renew = onSourceExpiredRef.current;
          if (renew && renewalArmedRef.current) {
            // An expired signed URL: renew it once and pick up where playback stopped. The
            // queued seek lands on the new URL's `loadedmetadata`.
            renewalArmedRef.current = false;
            const from = baseSrc;
            const resumeAt =
              pendingSeekRef.current ??
              (media.currentTime > 0 || !media.paused
                ? { seconds: media.currentTime, play: !media.paused }
                : null);
            const seq = renewalSeqRef.current;
            // Through a promise chain, so a synchronous throw lands in the error state too.
            void Promise.resolve()
              .then(() => renew())
              .then(
                (url) => {
                  if (seq !== renewalSeqRef.current) return;
                  pendingSeekRef.current = resumeAt;
                  // The same URL again (a route that re-signs on every request): reload it.
                  if (media.getAttribute("src") === url) media.load();
                  else setRenewed({ from, url });
                },
                () => {
                  if (seq === renewalSeqRef.current) setLoadFailed(true);
                },
              );
            return;
          }
          setLoadFailed(true);
          props.onError?.(event);
        }}
      />

      {isFloating ? (
        <FloatingTransport
          mediaRef={internalMediaRef}
          label={label}
          skipSeconds={skipSeconds}
          playbackRates={playbackRates}
          defaultPlaybackRate={defaultPlaybackRate}
          formatTime={formatTime}
          onPlayStateChange={onPlayStateChange}
          onTimeChange={onTimeChange}
          onPlaybackRateChange={onPlaybackRateChange}
          closeButton={closeButton}
          loading={showSpinner}
          timeline={timeline}
        />
      ) : facade ? (
        <div
          data-slot="audio-player-facade"
          className="flex min-w-0 items-center gap-2"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Play ${label}`}
            aria-pressed={false}
            aria-busy={showSpinner || undefined}
            onClick={() => {
              focusControlsRef.current = true;
              setControlsMounted(true);
              void internalMediaRef.current?.play().catch(() => {});
            }}
            className="shrink-0 [&_svg:not([class*='size-'])]:size-5"
          >
            {showSpinner ? (
              <Spinner
                className="size-5"
                aria-hidden
                role={undefined}
                aria-label={undefined}
              />
            ) : (
              <Play className="fill-current" />
            )}
          </Button>
          {hasPeaks ? (
            <AudioWaveform peaks={peaks} className="h-8 flex-1" />
          ) : null}
        </div>
      ) : (
        <MediaPlayerControls
          mediaRef={controlsMediaRef}
          label={label}
          skipSeconds={skipSeconds}
          playbackRates={playbackRates}
          defaultPlaybackRate={defaultPlaybackRate}
          formatTime={formatTime}
          onPlayStateChange={onPlayStateChange}
          onTimeChange={onTimeChange}
          onPlaybackRateChange={onPlaybackRateChange}
          onTranscriptClick={onTranscriptClick}
          chapters={chapters}
          markers={markers}
          onMarkerSelect={onMarkerSelect}
          onCommentAt={onCommentAt}
          range={range}
          onRangeChange={onRangeChange}
          seekVariant={showWaveform ? "waveform" : "slider"}
          waveformPeaks={waveformPeaks}
          waveformFlatPeaks={WAVEFORM_FLAT_BARS}
          loading={showSpinner}
          timeline={timeline}
        />
      )}

      {hasError ? (
        <div
          data-slot="audio-player-error"
          className="flex basis-full min-w-0 flex-wrap items-center gap-2"
        >
          <p
            role="alert"
            className="min-w-0 flex-1 text-sm text-destructive-text"
          >
            {error != null && error !== false ? error : loadErrorLabel}
          </p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}

      <Announcer />
    </div>
  );
}

/** Props accepted by `AudioWaveform`. */
export interface AudioWaveformProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * The recording's amplitudes — the same stored `peaks` the player takes (`probeAudio` from
   * `media-probe`), any count and range; the loudest is drawn full height. Empty draws the flat
   * placeholder bars.
   */
  peaks: readonly number[];
  /**
   * The most bars drawn. Longer `peaks` are reduced to this many, each the loudest of its
   * stretch. Fewer are drawn when the width cannot fit them at 3px a bar and a 2px gap, so a narrow
   * waveform never thins to nothing; when the width holds more, the bars are centred.
   * @default 48
   */
  bars?: number;
}

/**
 * `AudioWaveform` — a recording's waveform as a still picture: the `waveform` player's bars
 * (3px wide, 2px apart, rounded, the loudest full height), in `muted-foreground`, with no playback and no
 * seek. Decorative (`aria-hidden`) — name the recording beside it. For an audio file's card or
 * row, where a player would be too much; size it with `className` (it fills its width and is
 * `h-12` by default).
 *
 * @example
 * <MediaCard
 *   size="lg"
 *   title="Site walk-through.m4a"
 *   image={null}
 *   fallback={<AudioWaveform peaks={file.peaks} className="h-1/2 px-4" />}
 *   imageBadge="2:10"
 * />
 */
export function AudioWaveform({
  peaks,
  bars = 48,
  className,
  ref,
  ...props
}: AudioWaveformProps) {
  // How many bars the width fits (3px a bar, 2px apart); unknown until measured.
  const [fit, setFit] = React.useState<number | null>(null);
  const observerRef = React.useRef<ResizeObserver | null>(null);
  const measureRef = React.useCallback((element: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!element || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      // The content box: a card's `px-4` stays clear of the fixed-width bars.
      const style = getComputedStyle(element);
      const width =
        element.clientWidth -
        (parseFloat(style.paddingLeft) || 0) -
        (parseFloat(style.paddingRight) || 0);
      if (width > 0) setFit(Math.max(1, Math.floor((width + 2) / 5)));
    };
    measure();
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(element);
  }, []);
  const setRef = React.useMemo(
    () => mergeRefs(measureRef, ref),
    [measureRef, ref],
  );
  const count = Math.max(1, Math.min(Math.floor(bars), fit ?? Infinity));
  const drawn = React.useMemo(
    () =>
      peaks.length > 0
        ? resamplePeaks(normalizePeaks(peaks), count)
        : Array.from({ length: count }, () => 0.2),
    [count, peaks],
  );
  return (
    <div
      ref={setRef}
      aria-hidden="true"
      data-slot="audio-waveform"
      className={cn(
        "flex h-12 w-full min-w-0 items-center justify-center gap-0.5 overflow-hidden",
        className,
      )}
      {...props}
    >
      {/* The bar recipe of `MediaPlayerControls`' waveform seek, so a card and its player match. */}
      {drawn.map((peak, index) => (
        <span
          key={index}
          className="h-[var(--wave-peak)] w-0.75 shrink-0 rounded-full bg-muted-foreground"
          style={
            {
              "--wave-peak": `${Math.round(Math.max(peak, 0.12) * 100)}%`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

// ── Floating transport ───────────────────────────────────────────────────────
// The floating pill's own one-line transport: skip back · play · skip forward ·
// elapsed · seek · total · speed · volume. Every icon button is `size-8` ghost
// with `size-4` glyphs; play is the `size-9` filled primary. Space plays or
// pauses and ←/→ move 5s anywhere on the pill except a slider, which owns them.

const FLOATING_ICON_BUTTON = "size-8 shrink-0 [&_svg]:size-4";
const FLOATING_KEY_SEEK = 5;

function FloatingTip({
  content,
  children,
}: {
  content: string;
  children: React.ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  );
}

function useMediaState(
  mediaRef: React.RefObject<HTMLAudioElement | null>,
  {
    onPlayStateChange,
    onTimeChange,
    onPlaybackRateChange,
    defaultPlaybackRate,
  }: Pick<
    AudioPlayerProps,
    | "onPlayStateChange"
    | "onTimeChange"
    | "onPlaybackRateChange"
    | "defaultPlaybackRate"
  >,
) {
  const [state, setState] = React.useState({
    playing: false,
    time: 0,
    duration: 0,
    buffered: 0,
    rate: defaultPlaybackRate ?? 1,
    volume: 1,
    muted: false,
  });
  const callbacksRef = React.useRef({
    onPlayStateChange,
    onTimeChange,
    onPlaybackRateChange,
  });
  React.useLayoutEffect(() => {
    callbacksRef.current = {
      onPlayStateChange,
      onTimeChange,
      onPlaybackRateChange,
    };
  });

  // Listeners bind once per element; the default speed applies in its own effect below, AFTER
  // them, so a default that changes is reported like any other change.
  React.useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    const read = () => {
      const duration = getMediaDuration(media);
      const ranges = media.buffered;
      const buffered = ranges.length > 0 ? ranges.end(ranges.length - 1) : 0;
      setState({
        playing: !media.paused,
        time: media.currentTime,
        duration,
        buffered,
        rate: media.playbackRate,
        volume: media.volume,
        muted: isMediaMuted(media),
      });
    };
    const onPlay = () => {
      read();
      callbacksRef.current.onPlayStateChange?.(!media.paused);
    };
    const onTime = () => {
      read();
      callbacksRef.current.onTimeChange?.(
        media.currentTime,
        getMediaDuration(media),
      );
    };
    // `ratechange` also fires for `defaultPlaybackRate`: report the playing rate once per change.
    let reportedRate = media.playbackRate;
    const onRate = () => {
      read();
      if (media.playbackRate === reportedRate) return;
      reportedRate = media.playbackRate;
      callbacksRef.current.onPlaybackRateChange?.(media.playbackRate);
    };
    const events: [string, () => void][] = [
      ["play", onPlay],
      ["pause", onPlay],
      ["ended", onPlay],
      ["timeupdate", onTime],
      ["seeked", onTime],
      ["ratechange", onRate],
      ["durationchange", read],
      ["loadedmetadata", read],
      ["progress", read],
      ["volumechange", read],
    ];
    for (const [name, fn] of events) media.addEventListener(name, fn);
    read();
    return () => {
      for (const [name, fn] of events) media.removeEventListener(name, fn);
    };
  }, [mediaRef]);
  React.useEffect(() => {
    const media = mediaRef.current;
    if (media && defaultPlaybackRate)
      applyDefaultPlaybackRate(media, defaultPlaybackRate);
  }, [mediaRef, defaultPlaybackRate]);

  return state;
}

function FloatingSeek({
  label,
  time,
  duration,
  buffered,
  formatTime,
  onSeek,
}: {
  label: string;
  time: number;
  duration: number;
  buffered: number;
  formatTime: (seconds: number) => string;
  onSeek: (seconds: number) => void;
}) {
  const [hover, setHover] = React.useState<{ x: number; at: number } | null>(
    null,
  );
  const pct = (value: number) =>
    duration > 0 ? `${Math.min(100, (value / duration) * 100)}%` : "0%";

  return (
    <div
      data-slot="audio-player-seek"
      className="group/seek relative flex h-8 min-w-0 flex-1 items-center max-sm:order-1 max-sm:h-6 max-sm:basis-full"
      onPointerMove={(event) => {
        if (duration <= 0) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = Math.min(Math.max(event.clientX - box.left, 0), box.width);
        setHover({ x, at: (x / box.width) * duration });
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-muted"
      >
        <div
          data-slot="audio-player-buffered"
          className="h-full bg-muted-foreground/25"
          style={{ width: pct(buffered) }}
        />
      </div>
      <Slider
        value={[Math.min(time, duration)]}
        min={0}
        max={duration || 1}
        step={0.1}
        disabled={duration <= 0}
        aria-label={`${label} seek`}
        aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
        onValueChange={(value) =>
          onSeek(Array.isArray(value) ? (value[0] ?? 0) : (value as number))
        }
        className={cn(
          "relative",
          "[&_[data-slot=slider-track]]:bg-transparent [&_[data-slot=slider-range]]:bg-foreground",
          "[&_[data-slot=slider-thumb]]:size-3 [&_[data-slot=slider-thumb]]:border-foreground [&_[data-slot=slider-thumb]]:bg-foreground",
          "[&_[data-slot=slider-thumb]]:opacity-0 [&_[data-slot=slider-thumb]]:transition-opacity",
          "group-hover/seek:[&_[data-slot=slider-thumb]]:opacity-100 focus-within:[&_[data-slot=slider-thumb]]:opacity-100 [&_[data-slot=slider-thumb][data-dragging]]:opacity-100",
          "pointer-coarse:[&_[data-slot=slider-thumb]]:opacity-100",
        )}
      />
      {hover ? (
        <span
          aria-hidden
          data-slot="audio-player-seek-tooltip"
          className="pointer-events-none absolute bottom-full mb-1 -translate-x-1/2 rounded-item bg-foreground px-1.5 py-0.5 text-xs font-medium tabular-nums text-background"
          style={{ left: hover.x }}
        >
          {formatTime(hover.at)}
        </span>
      ) : null}
    </div>
  );
}

function FloatingTransport({
  mediaRef,
  label,
  skipSeconds = 10,
  playbackRates,
  defaultPlaybackRate,
  formatTime = formatDefaultTime,
  onPlayStateChange,
  onTimeChange,
  onPlaybackRateChange,
  closeButton,
  loading,
  timeline,
}: Pick<
  AudioPlayerProps,
  | "skipSeconds"
  | "defaultPlaybackRate"
  | "onPlayStateChange"
  | "onTimeChange"
  | "onPlaybackRateChange"
> & {
  mediaRef: React.RefObject<HTMLAudioElement | null>;
  label: string;
  playbackRates: readonly number[];
  formatTime?: (seconds: number) => string;
  closeButton: React.ReactNode;
  loading: boolean;
  /** The displayed timeline when the player skips ranges of its media. */
  timeline?: MediaTimeline;
}) {
  const media = useMediaState(mediaRef, {
    onPlayStateChange,
    onTimeChange,
    onPlaybackRateChange,
    defaultPlaybackRate,
  });

  const toggle = () => {
    const el = mediaRef.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => {});
    else el.pause();
  };
  // Everything shown and every seek is on the time people hear (`timeline`); the media's own clock
  // underneath.
  const shown = (seconds: number) =>
    timeline ? timeline.toDisplay(seconds) : seconds;
  const seekTo = (displaySeconds: number) => {
    const el = mediaRef.current;
    if (el)
      el.currentTime = clampTime(
        el,
        timeline ? timeline.toMedia(displaySeconds) : displaySeconds,
      );
  };
  const skip = (delta: number) =>
    seekTo(shown(mediaRef.current?.currentTime ?? 0) + delta);
  const sortedRates = speedMenuRates(
    playbackRates,
    defaultPlaybackRate,
    media.rate,
  );
  const volume = media.muted ? 0 : media.volume;

  return (
    <div
      role="group"
      aria-label={`${label} controls`}
      data-slot="audio-player-transport"
      // A phone has no room for the rail between the buttons: it takes the row under them.
      className="flex min-w-0 flex-1 items-center gap-1 max-sm:flex-wrap sm:gap-2"
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        const onSlider = target.closest("[data-slot=slider]") != null;
        if (event.key === " " && !target.closest("button")) {
          event.preventDefault();
          toggle();
        } else if (!onSlider && event.key === "ArrowLeft") {
          event.preventDefault();
          skip(-FLOATING_KEY_SEEK);
        } else if (!onSlider && event.key === "ArrowRight") {
          event.preventDefault();
          skip(FLOATING_KEY_SEEK);
        }
      }}
    >
      <div className="flex shrink-0 items-center gap-0.5">
        <FloatingTip content={`Back ${skipSeconds}s`}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Back ${skipSeconds} seconds`}
            className={FLOATING_ICON_BUTTON}
            onClick={() => skip(-skipSeconds)}
          >
            <RotateCcw aria-hidden />
          </Button>
        </FloatingTip>
        <FloatingTip content={media.playing ? "Pause" : "Play"}>
          <Button
            size="icon"
            aria-label={media.playing ? `Pause ${label}` : `Play ${label}`}
            aria-busy={loading || undefined}
            className="size-9 shrink-0 [&_svg]:size-4"
            onClick={toggle}
          >
            {loading ? (
              <Spinner aria-hidden role={undefined} aria-label={undefined} />
            ) : media.playing ? (
              <Pause className="fill-current" aria-hidden />
            ) : (
              <Play className="fill-current" aria-hidden />
            )}
          </Button>
        </FloatingTip>
        <FloatingTip content={`Forward ${skipSeconds}s`}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Forward ${skipSeconds} seconds`}
            className={FLOATING_ICON_BUTTON}
            onClick={() => skip(skipSeconds)}
          >
            <RotateCw aria-hidden />
          </Button>
        </FloatingTip>
      </div>

      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
        {formatTime(shown(media.time))}
      </span>
      <FloatingSeek
        label={label}
        time={shown(media.time)}
        duration={shown(media.duration)}
        buffered={shown(media.buffered)}
        formatTime={formatTime}
        onSeek={seekTo}
      />
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums max-sm:me-auto max-sm:before:me-1 max-sm:before:content-['/']">
        {formatTime(shown(media.duration))}
      </span>

      <div className="flex shrink-0 items-center gap-0.5">
        <DropdownMenu>
          <FloatingTip content="Playback speed">
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  aria-label={`Playback speed, ${formatPlaybackRate(media.rate)}`}
                  className="h-8 min-w-11 shrink-0 px-2 text-xs font-medium tabular-nums"
                />
              }
            >
              {formatPlaybackRate(media.rate)}
            </DropdownMenuTrigger>
          </FloatingTip>
          <DropdownMenuContent align="end" side="top" className="min-w-24">
            <DropdownMenuRadioGroup
              value={String(Math.round(media.rate * 100) / 100)}
              onValueChange={(value) => {
                const el = mediaRef.current;
                if (el) el.playbackRate = Number(value);
              }}
            >
              {sortedRates.map((rate) => (
                <DropdownMenuRadioItem key={rate} value={String(rate)}>
                  {rate === 1 ? "Normal" : formatPlaybackRate(rate)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger
            openOnHover
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${label} volume`}
                className={cn(FLOATING_ICON_BUTTON, "max-sm:hidden")}
              />
            }
          >
            {volume === 0 ? (
              <VolumeX aria-hidden />
            ) : volume < 0.5 ? (
              <Volume1 aria-hidden />
            ) : (
              <Volume2 aria-hidden />
            )}
          </PopoverTrigger>
          <PopoverContent
            side="top"
            className="flex w-40 items-center gap-2 p-2"
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label={media.muted ? `Unmute ${label}` : `Mute ${label}`}
              className={FLOATING_ICON_BUTTON}
              onClick={() => {
                const el = mediaRef.current;
                if (el) setMediaMuted(el, !isMediaMuted(el));
              }}
            >
              {volume === 0 ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            </Button>
            <Slider
              value={[Math.round(volume * 100)]}
              min={0}
              max={100}
              step={1}
              aria-label={`${label} volume level`}
              onValueChange={(value) => {
                const el = mediaRef.current;
                if (!el) return;
                const next =
                  (Array.isArray(value) ? (value[0] ?? 0) : (value as number)) /
                  100;
                el.volume = next;
                setMediaMuted(el, next === 0);
              }}
            />
          </PopoverContent>
        </Popover>
        {closeButton}
      </div>
    </div>
  );
}

// ── Global player ────────────────────────────────────────────────────────────
// Lives in `audio-player-global`, which loads this file's UI only once a recording opens; re-exported
// here so existing imports keep working.
export {
  AudioPlayerProvider,
  GlobalAudioPlayer,
  useGlobalPlayer,
  useGlobalPlayerTime,
  type AudioPlayerProviderProps,
  type GlobalAudioPlayerProps,
  type GlobalPlayerSeekOptions,
  type GlobalPlayerTrack,
  type GlobalPlayerValue,
} from "@/components/ui/audio-player-global";
