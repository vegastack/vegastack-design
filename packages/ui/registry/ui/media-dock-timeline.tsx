// @vegastack media-dock@0.235.0 sha256-Ws/5lgBrIFNDnANU8zDn+6V4KDC7DR5asq9FQA4iZ1U=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import {
  Clapperboard,
  Crop,
  Gauge,
  MessageSquare,
  Minus,
  Plus,
  Scissors,
  SplitSquareHorizontal,
  Undo2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { waveformScale } from "@/components/ui/media-player-controls";

/* ---
MediaDockTimeline: the clip editor's timeline (DS-3.4). It is its own file because a page that only
plays a recording must not ship it: an editor imports it from here, and `MediaDock timeline` loads
it on demand.

It draws and reports; the edit itself stays with the host. A drag, a click, a key or the menu asks
through a callback, and what comes back in the props is what shows, so a host that snaps a range to
the words shows the snapped one while it is being dragged.

Every gesture has a key: ← → move the playhead a frame (Shift: a second); I and O mark a range;
each edge of the range and of the trim is a slider; S splits; ⌫ cuts and Shift ⌫ restores; + − \
zoom; Shift F10 opens the menu at the playhead; Escape clears the range.

Cost: only what is in view is drawn. The playhead, the played part and the time read the clock on
their own, so playback never draws the waveform or the words again. Time runs left to right on
every page, as in any editor.
--- */

/** A stretch of the media, `[from, to]` in seconds. */
export type MediaDockTimelineRange = readonly [number, number];

/**
 * A clock the timeline follows without the host rendering: `get` reads the seconds now and
 * `subscribe` calls back when they change.
 */
export interface MediaDockClock {
  get(): number;
  subscribe(listener: () => void): () => void;
}

/** A stretch that plays at another speed. */
export interface MediaDockSpeed {
  from: number;
  to: number;
  rate: number;
}

/** A spoken word: when it starts and ends, in seconds, and its text. */
export type MediaDockWord = readonly [from: number, to: number, text: string];

/** What the tools, the menu and the keys ask the host to do. One without a handler is not offered. */
export interface MediaDockTimelineActions {
  /** Split at a moment. */
  split?(at: number): void;
  /** Take a split away. */
  removeSplit?(at: number): void;
  /** Cut a range and close the gap. */
  cut?(range: MediaDockTimelineRange): void;
  /** Bring back what is cut in a range. */
  restore?(range: MediaDockTimelineRange): void;
  /** Cut everything but a range. */
  keepOnly?(range: MediaDockTimelineRange): void;
  /** Play a range at `rate` (1 is normal). */
  setSpeed?(range: MediaDockTimelineRange, rate: number): void;
  /** Make a clip from a range. */
  makeClip?(range: MediaDockTimelineRange): void;
  /** Comment at a moment (a range's start when the menu opened on one). */
  comment?(at: number): void;
}

/** What `viewRef` offers a host with zoom keys of its own. */
export interface MediaDockTimelineView {
  zoomIn(): void;
  zoomOut(): void;
  /** Shows the whole recording. */
  fit(): void;
}

/** Props accepted by `MediaDockTimeline`. Every time is in seconds. */
export interface MediaDockTimelineProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children" | "onChange"
> {
  /**
   * The playhead: seconds, or a clock it follows on its own (an editor whose player ticks many
   * times a second).
   */
  time: number | MediaDockClock;
  /** The length, in seconds; `0` while unknown. */
  duration: number;
  /**
   * Called with where a click or a key puts the playhead.
   * @default undefined
   */
  onSeek?: (seconds: number) => void;
  /**
   * Waveform amplitudes over the whole length, any count and scale; without them, flat bars.
   * @default undefined
   */
  peaks?: readonly number[];
  /**
   * One wide image of the whole recording, left to right, above the waveform.
   * @default undefined
   */
  filmstrip?: string;
  /**
   * The words under the waveform, in order. Those that fit show; zooming in brings the rest.
   * @default undefined
   */
  words?: readonly MediaDockWord[];
  /**
   * Stretches that are cut: faded, their words struck through.
   * @default undefined
   */
  cuts?: readonly MediaDockTimelineRange[];
  /**
   * Stretches at another speed, labelled with their rate. Pressing one selects it.
   * @default undefined
   */
  speeds?: readonly MediaDockSpeed[];
  /**
   * Split points. A click between two selects the part.
   * @default undefined
   */
  splits?: readonly number[];
  /**
   * Trim handles at `[start, end]`; what they leave out fades.
   * @default undefined
   */
  trim?: MediaDockTimelineRange;
  /**
   * Called once when a trim handle is let go (`dragged`), or with each key step, which is exact: ←
   * and → a frame, Shift a second, Home and End as far as it goes. A drag that is cancelled
   * reports nothing.
   * @default undefined
   */
  onTrimChange?: (
    trim: MediaDockTimelineRange,
    how: { dragged: boolean },
  ) => void;
  /**
   * The shortest stretch the trim handles leave.
   * @default 0
   */
  minLength?: number;
  /**
   * The selected range.
   * @default undefined
   */
  range?: MediaDockTimelineRange | null;
  /**
   * Called as a range is dragged out, an edge is moved, a part is picked, or I, O or Escape is
   * pressed. Pass back what to show (a host may snap it). Without it nothing can be selected.
   * @default undefined
   */
  onRangeChange?: (range: MediaDockTimelineRange | null) => void;
  /**
   * One frame, in seconds: what an arrow key moves.
   * @default 1 / 30
   */
  frame?: number;
  /**
   * What can be done with the playhead and the range. Each one given shows in the tools and the
   * right-click menu and takes its key.
   * @default undefined
   */
  actions?: MediaDockTimelineActions;
  /**
   * The row of tools above the track: the actions, the time and zoom.
   * @default true when `actions` is given
   */
  tools?: boolean;
  /**
   * The speeds the menu offers.
   * @default [0.5, 0.75, 1, 1.25, 1.5, 2, 3]
   */
  rates?: readonly number[];
  /**
   * Look and seek only (an old version previewed): no range, trim, tools or menu.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Zoom from outside (an editor's own + − keys).
   * @default undefined
   */
  viewRef?: React.Ref<MediaDockTimelineView>;
  /**
   * The timeline's accessible name.
   * @default "Timeline"
   */
  label?: string;
  /**
   * Formats the times it shows and says.
   * @default m:ss / h:mm:ss
   */
  formatTime?: (seconds: number) => string;
}

/* ------------------------------------------------------------------------------------------------
 * Numbers
 * ----------------------------------------------------------------------------------------------*/

const DEFAULT_SPEEDS: readonly number[] = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
/** Each step in or out multiplies the zoom by this. */
const ZOOM_STEP = 1.6;
/** The closest zoom: one second across the timeline. */
const CLOSEST_SECONDS = 1;
/** Within this many px of an edge, a drag scrolls. */
const EDGE_PX = 28;
/** A press that moves less than this is a click. */
const DRAG_PX = 4;
/** A split this close to a right-click can be taken away. */
const SPLIT_PX = 5;
/** A bar and its gap, and the waveform's height (the design's 2px bars, 44px tall). */
const BAR_PITCH_PX = 4;
const WAVE_PX = 44;
/** Without peaks, or where it is silent: never a hairline. */
const FLAT_LEVEL = 0.3;
const QUIET_LEVEL = 0.06;
/** Space kept between a word and the next one's start, and the most words drawn at once. */
const WORD_GAP_PX = 6;
/** A handle is 6px wide on the kept side of its moment; a word beside one stands this far off. */
const HANDLE_GAP_PX = 10;
const MAX_WORDS = 400;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function formatClock(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  // A hair under a second is that second: sums of frames never land exactly.
  const total = Math.floor(value + 1e-4);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

const rateLabel = (rate: number) => `${Math.round(rate * 100) / 100}×`;

/** The last index whose start is at or before `at`, or -1 (binary search: a long recording). */
function indexAt(
  count: number,
  start: (index: number) => number,
  at: number,
): number {
  let low = 0;
  let high = count - 1;
  let found = -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (start(middle) <= at) {
      found = middle;
      low = middle + 1;
    } else high = middle - 1;
  }
  return found;
}

/** Sorted, with overlapping or touching ranges joined. */
function join(
  ranges: readonly MediaDockTimelineRange[] | undefined,
): [number, number][] {
  const out: [number, number][] = [];
  for (const [from, to] of [...(ranges ?? [])].sort((a, b) => a[0] - b[0])) {
    if (!(to > from)) continue;
    const last = out.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

function isIn(ranges: readonly [number, number][], at: number): boolean {
  const index = indexAt(ranges.length, (i) => ranges[i]![0], at);
  return index >= 0 && at < ranges[index]![1];
}

/** The part between the split points around `at`, inside the trim; null without a split there. */
function partAt(
  splits: readonly number[] | undefined,
  bounds: MediaDockTimelineRange,
  at: number,
): [number, number] | null {
  const [low, high] = bounds;
  if (at < low || at > high) return null;
  const inside = (splits ?? [])
    .filter((split) => split > low && split < high)
    .sort((a, b) => a - b);
  if (!inside.length) return null;
  const next = inside.findIndex((split) => split > at);
  const end = next < 0 ? inside.length : next;
  return [
    end > 0 ? inside[end - 1]! : low,
    end < inside.length ? inside[end]! : high,
  ];
}

/** What is left to play: each kept stretch at its speed, with when it starts once edited. */
function piecesOf(
  cuts: readonly [number, number][],
  speeds: readonly MediaDockSpeed[] | undefined,
  duration: number,
) {
  const edges = new Set([0, duration]);
  for (const [from, to] of cuts) edges.add(from).add(to);
  for (const { from, to } of speeds ?? []) edges.add(from).add(to);
  const points = [...edges]
    .filter((at) => at >= 0 && at <= duration)
    .sort((a, b) => a - b);
  const pieces: { from: number; to: number; at: number; rate: number }[] = [];
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1]!;
    const to = points[i]!;
    const middle = (from + to) / 2;
    if (isIn(cuts, middle)) continue;
    const rate =
      speeds?.find((speed) => middle >= speed.from && middle < speed.to)
        ?.rate ?? 1;
    pieces.push({ from, to, at: length, rate });
    length += (to - from) / rate;
  }
  return { pieces, length };
}

/** A position on the track, as CSS variables. */
const place = (x: number, width?: number) =>
  ({
    "--x": `${x}px`,
    ...(width === undefined ? {} : { "--w": `${width}px` }),
  }) as React.CSSProperties;

/* ------------------------------------------------------------------------------------------------
 * The clock
 * ----------------------------------------------------------------------------------------------*/

/** `time` as a clock with one identity, so a ticking number re-renders only what reads it. */
function useClock(time: number | MediaDockClock): MediaDockClock {
  const [own] = React.useState(() => {
    let now = typeof time === "number" ? time : 0;
    const listeners = new Set<() => void>();
    return {
      get: () => now,
      subscribe(listener: () => void) {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
      set(next: number) {
        if (next === now) return;
        now = next;
        for (const listener of listeners) listener();
      },
    };
  });
  React.useLayoutEffect(() => {
    if (typeof time === "number") own.set(time);
  }, [own, time]);
  return typeof time === "number" ? own : time;
}

/** What a part shows of the clock: it renders only when that changes. */
function useNow<T extends string | number>(
  clock: MediaDockClock,
  read: (seconds: number) => T,
): T {
  const snapshot = () => read(clock.get());
  return React.useSyncExternalStore(
    React.useCallback((listener) => clock.subscribe(listener), [clock]),
    snapshot,
    snapshot,
  );
}
/** The playhead moves at most 20 times a second. */
const toTick = (seconds: number) => Math.round(seconds * 20) / 20;

/* ------------------------------------------------------------------------------------------------
 * The timeline
 * ----------------------------------------------------------------------------------------------*/

/**
 * `MediaDockTimeline` — the clip editor's timeline: a filmstrip over the waveform, the words under
 * it, cuts faded, speeds and split points, a selected range, trim handles and the playhead. Drag
 * to select a range, click to seek (between two splits, to pick the part), right-click for the
 * actions, ⌘ scroll or + and − to zoom. Every gesture has a key, and every handle is a slider with
 * its time. It draws what it is given and reports what is asked; the host owns the edit.
 *
 * Import it from `media-dock-timeline` in an editor. A page that only plays uses `MediaDock`,
 * which never loads this file unless `timeline` is set.
 *
 * @example
 * <MediaDockTimeline time={time} duration={length} peaks={peaks} trim={trim} onSeek={seek} onTrimChange={setTrim} />
 * @example
 * <MediaDockTimeline
 *   time={clock} duration={length} peaks={peaks} words={words} filmstrip={strip}
 *   cuts={cuts} splits={splits} speeds={speeds} range={range} onRangeChange={setRange}
 *   onSeek={seek} actions={{ split, cut, restore, keepOnly, setSpeed }}
 * />
 */
export function MediaDockTimeline({
  time,
  duration,
  onSeek,
  peaks,
  filmstrip,
  words,
  cuts,
  speeds,
  splits,
  trim,
  onTrimChange,
  minLength = 0,
  range,
  onRangeChange,
  frame = 1 / 30,
  actions,
  tools = actions != null,
  rates = DEFAULT_SPEEDS,
  readOnly = false,
  viewRef,
  label = "Timeline",
  formatTime = formatClock,
  className,
  onKeyDown,
  ref,
  ...props
}: MediaDockTimelineProps) {
  const clock = useClock(time);
  const root = React.useRef<HTMLDivElement | null>(null);
  const viewport = React.useRef<HTMLDivElement | null>(null);
  const track = React.useRef<HTMLDivElement | null>(null);
  const setRoot = React.useMemo(
    () => mergeRefs<HTMLDivElement>(root, ref),
    [ref],
  );
  const { announce, Announcer } = useAnnouncer();
  const hint = React.useId();

  const [width, setWidth] = React.useState(0);
  const [scroll, setScroll] = React.useState(0);
  /** 1 fits the whole recording; more is closer. */
  const [zoom, setZoom] = React.useState(1);
  React.useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const read = () => setWidth(element.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const maxZoom = Math.max(1, duration / CLOSEST_SECONDS);
  const total = width * zoom;
  const scale = duration > 0 ? total / duration : 0;
  const ready = scale > 0;
  const x = React.useCallback((seconds: number) => seconds * scale, [scale]);
  const bounds: MediaDockTimelineRange = trim ?? [0, duration];
  const canSelect = onRangeChange != null && !readOnly;
  const shownRange =
    canSelect && range && range[1] > range[0]
      ? ([clamp(range[0], 0, duration), clamp(range[1], 0, duration)] as const)
      : null;
  const [low, high] = bounds;
  // What won't play: the cuts, and what the trim leaves out.
  const removed = React.useMemo(
    () => join([...(cuts ?? []), [0, low], [high, duration]]),
    [cuts, low, high, duration],
  );
  // The trim fades its own ends; only the cuts between them are drawn here.
  const drawnCuts = React.useMemo(
    () =>
      join(
        cuts?.map(([from, to]) => [Math.max(from, low), Math.min(to, high)]),
      ),
    [cuts, low, high],
  );

  /** The moment under the pointer, past the ends too (a handle subtracts its grip first). */
  const momentAt = (clientX: number) => {
    const element = viewport.current;
    if (!element || !scale) return 0;
    const left = element.getBoundingClientRect().left;
    return (clientX - left + element.scrollLeft) / scale;
  };
  const secondsAt = (clientX: number) =>
    clamp(momentAt(clientX), 0, Math.max(0, duration));

  /* ---- zoom ---- */
  /** Where the zoom that is about to show must scroll to. */
  const landing = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    if (landing.current === null || !viewport.current) return;
    viewport.current.scrollLeft = landing.current;
    landing.current = null;
  }, [zoom]);
  /** Zooms to `next`, keeping the time `anchor` px from the left where it is (the playhead's). */
  const zoomTo = (next: number, anchor?: number) => {
    const element = viewport.current;
    const to = clamp(next, 1, maxZoom);
    if (!element || !scale || to === zoom) return;
    const at =
      anchor ?? clamp(clock.get() * scale - element.scrollLeft, 0, width);
    landing.current = Math.max(
      0,
      ((element.scrollLeft + at) / scale) * ((width * to) / duration) - at,
    );
    setZoom(to);
  };
  const zoomRef = React.useRef(zoomTo);
  const zoomNow = React.useRef(zoom);
  React.useLayoutEffect(() => {
    zoomRef.current = zoomTo;
    zoomNow.current = zoom;
  });
  React.useImperativeHandle(
    viewRef,
    () => ({
      zoomIn: () => zoomRef.current(zoomNow.current * ZOOM_STEP),
      zoomOut: () => zoomRef.current(zoomNow.current / ZOOM_STEP),
      fit: () => zoomRef.current(1),
    }),
    [],
  );
  // ⌘ or Ctrl scroll (a trackpad's pinch) zooms around the pointer. Not passive: the page must not.
  React.useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.metaKey && !event.ctrlKey) return;
      event.preventDefault();
      zoomRef.current(
        zoomNow.current * Math.exp(-event.deltaY / 300),
        event.clientX - element.getBoundingClientRect().left,
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  /* ---- a drag near an edge scrolls, and the drag follows ---- */
  const auto = React.useRef<{
    raf: number;
    clientX: number;
    follow: (clientX: number) => void;
  } | null>(null);
  const stopScrolling = React.useCallback(() => {
    if (auto.current) cancelAnimationFrame(auto.current.raf);
    auto.current = null;
  }, []);
  React.useEffect(() => stopScrolling, [stopScrolling]);
  const pull = (clientX: number) => {
    const box = viewport.current!.getBoundingClientRect();
    if (clientX < box.left + EDGE_PX) return clientX - (box.left + EDGE_PX);
    if (clientX > box.right - EDGE_PX) return clientX - (box.right - EDGE_PX);
    return 0;
  };
  /** Moves `follow` to `clientX`, and keeps moving it while the pointer rests near an edge. */
  const dragTo = (clientX: number, follow: (clientX: number) => void) => {
    follow(clientX);
    if (!viewport.current || zoom === 1) return;
    if (!pull(clientX)) return stopScrolling();
    if (auto.current) {
      auto.current.clientX = clientX;
      auto.current.follow = follow;
      return;
    }
    const tick = () => {
      const now = auto.current;
      const element = viewport.current;
      if (!now || !element) return;
      const by = pull(now.clientX);
      if (!by) return stopScrolling();
      element.scrollLeft += Math.sign(by) * Math.min(24, Math.abs(by) / 2 + 2);
      now.follow(now.clientX);
      now.raf = requestAnimationFrame(tick);
    };
    auto.current = { raf: requestAnimationFrame(tick), clientX, follow };
  };

  /* ---- the range ---- */
  /**
   * The range a key last asked for. A host that snaps may answer a one-frame step with the same
   * range; the next step builds on what was asked, so an edge never sticks to a word. A range that
   * changes later is the host's own, and the next step starts from it.
   */
  const asked = React.useRef<{
    range: MediaDockTimelineRange;
    answered: boolean;
  } | null>(null);
  const select = (next: MediaDockTimelineRange | null) => {
    asked.current = null;
    onRangeChange?.(next);
  };
  const stepTo = (next: MediaDockTimelineRange) => {
    const ask = { range: next, answered: false };
    asked.current = ask;
    onRangeChange?.(next);
    // The host answers a key at once; a snap that changes nothing answers too.
    setTimeout(() => {
      ask.answered = true;
    });
  };
  React.useLayoutEffect(() => {
    if (asked.current?.answered) asked.current = null;
    else if (asked.current) asked.current.answered = true;
  }, [shownRange?.[0], shownRange?.[1]]);
  // A range that clears takes its scrolling drag with it.
  const hasRange = shownRange != null;
  React.useEffect(() => {
    if (!hasRange) stopScrolling();
  }, [hasRange, stopScrolling]);
  const say = (seconds: number) => {
    // The frame matters here: "0:04.30".
    const cents = Math.round((seconds % 1) * 100) % 100;
    return `${formatTime(seconds)}.${String(cents).padStart(2, "0")}`;
  };
  const mark = (edge: "start" | "end") => {
    if (!canSelect) return;
    const at = clamp(clock.get(), 0, duration);
    const next: MediaDockTimelineRange =
      edge === "start"
        ? [at, shownRange && shownRange[1] > at ? shownRange[1] : bounds[1]]
        : [shownRange && shownRange[0] < at ? shownRange[0] : bounds[0], at];
    if (next[1] - next[0] < frame / 2) {
      announce(
        edge === "start"
          ? "The start is past the end."
          : "The end is before the start.",
      );
      return;
    }
    select(next);
    announce(`${edge === "start" ? "Start" : "End"} at ${say(at)}`);
  };

  /* ---- a pointer on the track: a drag selects, a click seeks ---- */
  const press = React.useRef<{
    from: number;
    clientX: number;
    moved: boolean;
  } | null>(null);
  /** The last press or key, to tell a right-click from the menu key. */
  const lastPress = React.useRef<{ at: number; key: boolean }>({
    at: 0,
    key: false,
  });
  const playhead = React.useRef<HTMLSpanElement | null>(null);
  const selectTo = (clientX: number) => {
    if (!press.current) return;
    const at = secondsAt(clientX);
    const next: MediaDockTimelineRange = [
      Math.min(press.current.from, at),
      Math.max(press.current.from, at),
    ];
    select(next[1] > next[0] ? next : null);
  };
  const endPress = () => {
    press.current = null;
    stopScrolling();
  };
  const click = (at: number) => {
    if (canSelect) {
      const part = partAt(splits, bounds, at);
      // Inside the range a click only seeks, so the range survives finding the spot to act on;
      // unless the range spans several parts, where a click picks the one under it.
      const inside = shownRange && at >= shownRange[0] && at <= shownRange[1];
      const narrower =
        part &&
        shownRange &&
        (part[0] > shownRange[0] + 0.001 || part[1] < shownRange[1] - 0.001);
      if (part && (!inside || narrower)) select(part);
      else if (!inside && shownRange) select(null);
    }
    onSeek?.(at);
  };

  /* ---- the menu acts at a point, on the range when the point is in it ---- */
  const hasMenu =
    !readOnly &&
    actions != null &&
    Object.values(actions).some((action) => action != null);
  const [menuAt, setMenuAt] = React.useState<{
    at: number;
    split: number | null;
  } | null>(null);
  /** The menu's point is settled (a long press opens it without a `contextmenu` event). */
  const aimed = React.useRef(false);
  /** The playhead's time, for a menu opened from the keyboard. */
  const keyAt = React.useRef<number | null>(null);
  const aim = (at: number) => {
    endPress();
    if (canSelect && (!shownRange || at < shownRange[0] || at > shownRange[1]))
      select(partAt(splits, bounds, at));
    setMenuAt({
      at,
      split:
        splits?.find((split) => Math.abs(x(split) - x(at)) <= SPLIT_PX) ?? null,
    });
  };
  const openMenuAtPlayhead = () => {
    const element = track.current;
    const view = viewport.current;
    if (!element || !view) return;
    const at = clamp(clock.get(), 0, duration);
    const box = element.getBoundingClientRect();
    const seen = view.getBoundingClientRect();
    keyAt.current = at;
    element.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: clamp(box.left + x(at), seen.left, seen.right),
        clientY: box.top + box.height / 2,
      }),
    );
  };

  /* ---- keys ---- */
  const cutRange = shownRange && actions?.cut ? shownRange : null;
  const holds = React.useMemo(() => {
    if (!shownRange) return { kept: false, cut: false, rate: 1 };
    const [from, to] = shownRange;
    let covered = 0;
    for (const [a, b] of removed)
      covered += Math.max(0, Math.min(b, to) - Math.max(a, from));
    return {
      kept: covered < to - from - 0.001,
      cut: covered > 0,
      rate:
        speeds?.find((speed) => speed.from <= from && speed.to >= to)?.rate ??
        1,
    };
    // The range's numbers, not its identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownRange?.[0], shownRange?.[1], removed, speeds]);
  const run = {
    split: () => actions?.split?.(clamp(clock.get(), 0, duration)),
    cut: () => {
      if (cutRange && holds.kept) actions?.cut?.(cutRange);
    },
    restore: () => {
      if (shownRange && holds.cut) actions?.restore?.(shownRange);
    },
  };
  /** Runs the key's action; false when it is not the timeline's. */
  const runKey = (event: React.KeyboardEvent): boolean => {
    const { key, shiftKey } = event;
    if (event.altKey) return false;
    if (event.metaKey || event.ctrlKey) {
      if (key.toLowerCase() !== "b" || shiftKey || !actions?.split || readOnly)
        return false;
      if (!event.repeat) run.split();
      return true;
    }
    if (key === "+" || key === "=") zoomTo(zoom * ZOOM_STEP);
    else if (key === "-") zoomTo(zoom / ZOOM_STEP);
    else if (key === "\\") zoomTo(1);
    else if (readOnly) return false;
    else if (key === "F10" && shiftKey && hasMenu) openMenuAtPlayhead();
    else if (key === "Backspace" || key === "Delete") {
      if (shiftKey ? !actions?.restore : !actions?.cut) return false;
      if (event.repeat) return true;
      if (shiftKey) run.restore();
      else run.cut();
    } else if (shiftKey) return false;
    else if (key === "Escape") {
      if (!shownRange && !press.current?.moved) return false;
      // The drag that was making it ends too, or its next move would bring the range back.
      endPress();
      select(null);
      announce("Selection cleared");
    } else if (key === "s" || key === "S") {
      if (!actions?.split) return false;
      if (!event.repeat) run.split();
    } else if ((key === "i" || key === "I") && canSelect) mark("start");
    else if ((key === "o" || key === "O") && canSelect) mark("end");
    else return false;
    return true;
  };

  /** Keeps the playhead in view while zoomed in, but never pulls back someone looking elsewhere. */
  const follow = React.useCallback((from: number, to: number) => {
    const element = viewport.current;
    if (!element || element.scrollWidth <= element.clientWidth) return;
    const left = element.scrollLeft;
    const right = left + element.clientWidth;
    if (to >= left && to <= right - 24) return;
    const playing = to > from && to - from < element.clientWidth / 8;
    if (playing && (from < left || from > right)) return;
    element.scrollLeft = Math.max(0, to - element.clientWidth / 3);
  }, []);

  const seekTo = (seconds: number) => {
    const next = clamp(seconds, 0, duration);
    onSeek?.(next);
    announce(say(next));
  };

  const edge = (which: "start" | "end") => {
    const other = which === "start" ? 1 : 0;
    return (
      <Handle
        kind="range"
        edge={which}
        label={which === "start" ? "Selection start" : "Selection end"}
        value={shownRange![which === "start" ? 0 : 1]}
        min={which === "start" ? 0 : shownRange![0]}
        max={which === "start" ? shownRange![1] : duration}
        frame={frame}
        x={x}
        say={say}
        momentAt={momentAt}
        dragTo={dragTo}
        onRelease={stopScrolling}
        onForget={() => {
          asked.current = null;
        }}
        // Dragged past the other edge, the two swap; right on it, the range stays as it was.
        onDrag={(moment, fixed) => {
          const at = clamp(moment, 0, duration);
          if (at !== fixed) select([Math.min(at, fixed), Math.max(at, fixed)]);
        }}
        fixed={shownRange![other]}
        onStep={(by) => {
          const base = asked.current?.range ?? shownRange!;
          const at =
            by === "min"
              ? which === "start"
                ? 0
                : base[0] + frame
              : by === "max"
                ? which === "start"
                  ? base[1] - frame
                  : duration
                : base[which === "start" ? 0 : 1] + by;
          stepTo(
            which === "start"
              ? [clamp(at, 0, Math.max(0, base[1] - frame)), base[1]]
              : [
                  base[0],
                  clamp(at, Math.min(duration, base[0] + frame), duration),
                ],
          );
        }}
      />
    );
  };

  return (
    <div
      ref={setRoot}
      data-slot="media-dock-timeline"
      data-readonly={readOnly || undefined}
      role="group"
      aria-label={label}
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1.5 select-none",
        className,
      )}
      onPointerDownCapture={() => {
        lastPress.current.key = false;
      }}
      onKeyDownCapture={() => {
        lastPress.current.key = true;
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        // The menu's own keys reach here through its portal: they are not the timeline's.
        if (!event.currentTarget.contains(event.target as Node)) return;
        if (!runKey(event)) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      {...props}
    >
      {tools ? (
        <Tools
          actions={readOnly ? undefined : actions}
          canSelect={canSelect}
          range={shownRange}
          holds={holds}
          onSplit={run.split}
          onCut={run.cut}
          onRestore={run.restore}
          onMark={mark}
          zoom={zoom}
          maxZoom={maxZoom}
          onZoom={zoomTo}
        >
          <Readout
            clock={clock}
            duration={duration}
            removed={removed}
            speeds={speeds}
            range={shownRange}
            formatTime={formatTime}
          />
        </Tools>
      ) : null}
      <div
        ref={viewport}
        dir="ltr"
        data-slot="media-dock-timeline-view"
        className={cn(
          "w-full",
          zoom > 1
            ? "relative overflow-x-auto overflow-y-hidden"
            : "relative overflow-hidden",
        )}
        onScroll={(event) => setScroll(event.currentTarget.scrollLeft)}
      >
        <div
          // Its new width must be there when a zoom lands: base.css gives every transition a moment
          // under reduced motion.
          className="relative w-(--w) py-1 transition-none"
          style={ready ? place(0, total) : undefined}
        >
          <ContextMenu
            disabled={!hasMenu}
            onOpenChange={(open) => {
              if (open && !aimed.current) aim(lastPress.current.at);
              aimed.current = false;
            }}
          >
            <ContextMenuTrigger
              ref={track}
              data-slot="media-dock-track"
              className="relative flex cursor-text touch-pan-y flex-col gap-1 rounded-mark has-[>[data-slot=media-dock-playhead]:focus-visible]:bg-foreground/5"
              onPointerDown={(event) => {
                if (event.button !== 0 || !ready) return;
                const at = secondsAt(event.clientX);
                lastPress.current.at = at;
                asked.current = null;
                press.current = {
                  from: at,
                  clientX: event.clientX,
                  moved: false,
                };
                event.currentTarget.setPointerCapture?.(event.pointerId);
                // The keys carry on from here. The press itself shows no focus cue.
                playhead.current?.focus({ preventScroll: true });
                event.preventDefault();
              }}
              onPointerMove={(event) => {
                const now = press.current;
                if (!now || !canSelect) return;
                if (
                  !now.moved &&
                  Math.abs(event.clientX - now.clientX) < DRAG_PX
                )
                  return;
                now.moved = true;
                dragTo(event.clientX, selectTo);
              }}
              onPointerUp={(event) => {
                const now = press.current;
                endPress();
                if (now && !now.moved) click(secondsAt(event.clientX));
              }}
              onPointerCancel={endPress}
              onContextMenu={(event) => {
                if (!hasMenu) return;
                if (keyAt.current === null && lastPress.current.key) {
                  // The menu key: open where the playhead is, not where the focus happens to be.
                  event.preventDefault();
                  event.stopPropagation();
                  (
                    event as typeof event & {
                      preventBaseUIHandler?: () => void;
                    }
                  ).preventBaseUIHandler?.();
                  openMenuAtPlayhead();
                  return;
                }
                aim(keyAt.current ?? secondsAt(event.clientX));
                aimed.current = true;
                keyAt.current = null;
              }}
            >
              {filmstrip ? (
                <div
                  aria-hidden="true"
                  data-slot="media-dock-filmstrip"
                  className="h-11 w-full rounded-mark bg-muted bg-[image:var(--strip)] bg-size-[100%_100%]"
                  style={
                    {
                      "--strip": `url(${JSON.stringify(filmstrip)})`,
                    } as React.CSSProperties
                  }
                />
              ) : null}
              {speeds?.length || actions?.setSpeed ? (
                <div
                  data-slot="media-dock-speeds"
                  className="relative h-5 w-full"
                >
                  {ready
                    ? speeds?.map((speed) => (
                        <SpeedChip
                          key={`${speed.from}-${speed.to}`}
                          speed={speed}
                          x={x}
                          room={scroll + width - x(speed.from)}
                          formatTime={formatTime}
                          onSelect={() => {
                            if (canSelect) select([speed.from, speed.to]);
                            else onSeek?.(speed.from);
                          }}
                        />
                      ))
                    : null}
                </div>
              ) : null}
              <div className="relative h-11 w-full">
                <Waveform
                  className="text-foreground/20"
                  peaks={peaks}
                  duration={duration}
                  scale={scale}
                  scroll={scroll}
                  width={width}
                />
                <Played clock={clock} x={x}>
                  <Waveform
                    className="text-foreground/75"
                    peaks={peaks}
                    duration={duration}
                    scale={scale}
                    scroll={scroll}
                    width={width}
                  />
                </Played>
              </div>
              {words ? (
                <Words
                  words={words}
                  removed={removed}
                  x={x}
                  from={scale ? scroll / scale : 0}
                  to={scale ? (scroll + width) / scale : 0}
                  low={trim?.[0]}
                  high={trim?.[1]}
                  rangeFrom={shownRange?.[0]}
                  rangeTo={shownRange?.[1]}
                />
              ) : null}
              {ready ? (
                <>
                  <Cuts cuts={drawnCuts} x={x} />
                  {splits?.map((split) => (
                    <span
                      key={split}
                      aria-hidden="true"
                      data-slot="media-dock-split"
                      className="pointer-events-none absolute -inset-y-1 left-(--x) w-px -translate-x-1/2 bg-foreground/70 before:absolute before:top-0 before:left-1/2 before:size-1.5 before:-translate-x-1/2 before:rotate-45 before:bg-foreground"
                      style={place(x(split))}
                    />
                  ))}
                  {shownRange ? (
                    <span
                      aria-hidden="true"
                      data-slot="media-dock-range"
                      className="pointer-events-none absolute -inset-y-1 left-(--x) w-(--w) bg-tag-blue/15"
                      style={place(
                        x(shownRange[0]),
                        Math.max(2, x(shownRange[1]) - x(shownRange[0])),
                      )}
                    />
                  ) : null}
                </>
              ) : null}
              <Playhead
                ref={playhead}
                clock={clock}
                x={x}
                duration={duration}
                canSeek={onSeek != null && duration > 0}
                hint={hint}
                formatTime={formatTime}
                follow={follow}
                onStep={(event) => {
                  const step = event.shiftKey ? 1 : frame;
                  if (event.key === "Home") seekTo(0);
                  else if (event.key === "End") seekTo(duration);
                  else
                    seekTo(
                      Math.round(
                        (clock.get() +
                          (event.key === "ArrowLeft" ? -step : step)) /
                          frame,
                      ) * frame,
                    );
                }}
              />
            </ContextMenuTrigger>
            {hasMenu ? (
              <ContextMenuContent className="min-w-52">
                <Menu
                  actions={actions}
                  range={shownRange}
                  holds={holds}
                  menuAt={menuAt}
                  rates={rates}
                  formatTime={formatTime}
                  onCut={run.cut}
                  onRestore={run.restore}
                />
              </ContextMenuContent>
            ) : null}
          </ContextMenu>
          {shownRange && ready ? (
            <>
              {edge("start")}
              {edge("end")}
            </>
          ) : null}
          {trim && ready ? (
            <Trim
              trim={trim}
              duration={duration}
              minLength={minLength}
              frame={frame}
              total={total}
              x={x}
              say={say}
              momentAt={momentAt}
              dragTo={dragTo}
              onRelease={stopScrolling}
              onChange={readOnly ? undefined : onTrimChange}
            />
          ) : null}
        </div>
      </div>
      <span id={hint} hidden>
        {readOnly || !canSelect
          ? "Left and right arrows move a frame, with Shift a second."
          : `Left and right arrows move a frame, with Shift a second. I and O mark a range.${hasMenu ? " Shift F10 opens the actions." : ""}`}
      </span>
      <Announcer />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Handles
 * ----------------------------------------------------------------------------------------------*/

/** One edge of the range or the trim: dragged, or a slider stepped by keys. */
function Handle({
  kind,
  edge,
  label,
  value,
  min,
  max,
  fixed,
  frame,
  locked = false,
  x,
  say,
  momentAt,
  dragTo,
  onDrag,
  onDrop,
  onCancel,
  onStep,
  onRelease,
  onForget,
}: {
  kind: "range" | "trim";
  edge: "start" | "end";
  label: string;
  value: number;
  min: number;
  max: number;
  /** The other edge as the drag begins: handed back with every move. */
  fixed: number;
  frame: number;
  locked?: boolean;
  x: (seconds: number) => number;
  say: (seconds: number) => string;
  momentAt: (clientX: number) => number;
  dragTo: (clientX: number, follow: (clientX: number) => void) => void;
  onDrag: (at: number, fixed: number) => void;
  onDrop?: () => void;
  onCancel?: () => void;
  onStep: (by: number | "min" | "max") => void;
  onRelease: () => void;
  /** Focus or a press moved on: the next step starts from what shows. */
  onForget?: () => void;
}) {
  const drag = React.useRef<{ fixed: number; grip: number } | null>(null);
  const end = () => {
    drag.current = null;
    onRelease();
  };
  // Cleared mid-drag, the handle goes with its range, and so does the scrolling it started.
  const release = React.useRef(onRelease);
  React.useLayoutEffect(() => {
    release.current = onRelease;
  });
  React.useEffect(
    () => () => {
      if (drag.current) release.current();
    },
    [],
  );
  return (
    <span
      data-slot={`media-dock-${kind}-handle`}
      data-edge={edge}
      role="slider"
      tabIndex={locked ? -1 : 0}
      aria-label={label}
      aria-disabled={locked || undefined}
      aria-orientation="horizontal"
      aria-valuemin={Math.round(min * 100) / 100}
      aria-valuemax={Math.round(max * 100) / 100}
      aria-valuenow={Math.round(value * 100) / 100}
      aria-valuetext={say(value)}
      className={cn(
        "absolute inset-y-0 left-(--x) w-1.5 cursor-ew-resize touch-none rounded-full outline-none hit-slop",
        // The handle sits on the kept side of its moment, so neither end of the track clips it.
        kind === "trim"
          ? "z-20 bg-tag-yellow focus-visible:bg-tag-yellow/70"
          : "z-10 bg-tag-blue focus-visible:bg-tag-blue/70",
        edge === "end" && "-translate-x-full",
        locked && "pointer-events-none cursor-default opacity-60",
      )}
      style={place(x(value))}
      onKeyDown={(event) => {
        // Escape clears the range (the timeline's key), so its drag ends here.
        if (event.key === "Escape" && kind === "range" && drag.current) end();
        if (locked || event.metaKey || event.ctrlKey || event.altKey) return;
        const step = event.shiftKey ? 1 : frame;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown")
          onStep(-step);
        else if (event.key === "ArrowRight" || event.key === "ArrowUp")
          onStep(step);
        else if (event.key === "Home") onStep("min");
        else if (event.key === "End") onStep("max");
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
      onBlur={onForget}
      onPointerDown={(event) => {
        if (locked || event.button !== 0) return;
        event.stopPropagation();
        onForget?.();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        // Held where it was taken, so a press alone never moves it.
        drag.current = { fixed, grip: momentAt(event.clientX) - value };
      }}
      onPointerMove={(event) => {
        const now = drag.current;
        if (!now) return;
        event.stopPropagation();
        dragTo(event.clientX, (clientX) =>
          onDrag(momentAt(clientX) - now.grip, now.fixed),
        );
      }}
      onPointerUp={(event) => {
        if (!drag.current) return;
        event.stopPropagation();
        end();
        onDrop?.();
      }}
      onPointerCancel={() => {
        if (!drag.current) return;
        end();
        onCancel?.();
      }}
    />
  );
}

/** The trim: its two handles, and what they leave out faded. A drag shows here until it is let go. */
function Trim({
  trim,
  duration,
  minLength,
  frame,
  total,
  x,
  say,
  momentAt,
  dragTo,
  onRelease,
  onChange,
}: {
  trim: MediaDockTimelineRange;
  duration: number;
  minLength: number;
  frame: number;
  total: number;
  x: (seconds: number) => number;
  say: (seconds: number) => string;
  momentAt: (clientX: number) => number;
  dragTo: (clientX: number, follow: (clientX: number) => void) => void;
  onRelease: () => void;
  onChange: MediaDockTimelineProps["onTrimChange"];
}) {
  const [live, setLive] = React.useState<MediaDockTimelineRange | null>(null);
  // Read on release: the last move may not have rendered yet.
  const latest = React.useRef<MediaDockTimelineRange | null>(null);
  const show = (next: MediaDockTimelineRange | null) => {
    latest.current = next;
    setLive(next);
  };
  const [start, end] = live ?? trim;
  const limits = {
    start: [0, Math.max(0, trim[1] - minLength)],
    end: [Math.min(duration, trim[0] + minLength), duration],
  } as const;
  const moved = (edge: "start" | "end", at: number): MediaDockTimelineRange => {
    const to = clamp(at, limits[edge][0], limits[edge][1]);
    return edge === "start" ? [to, trim[1]] : [trim[0], to];
  };
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-(--w) bg-background/70"
        style={place(0, x(start))}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-(--x) w-(--w) bg-background/70"
        style={place(x(end), Math.max(0, total - x(end)))}
      />
      {(["start", "end"] as const).map((edge) => (
        <Handle
          key={edge}
          kind="trim"
          edge={edge}
          label={edge === "start" ? "Trim start" : "Trim end"}
          value={edge === "start" ? start : end}
          min={limits[edge][0]}
          max={limits[edge][1]}
          fixed={0}
          frame={frame}
          locked={!onChange}
          x={x}
          say={say}
          momentAt={momentAt}
          dragTo={dragTo}
          onRelease={onRelease}
          onDrag={(at) => show(moved(edge, at))}
          onDrop={() => {
            const next = latest.current;
            show(null);
            if (next && (next[0] !== trim[0] || next[1] !== trim[1]))
              onChange?.(next, { dragged: true });
          }}
          onCancel={() => show(null)}
          onStep={(by) => {
            const from = trim[edge === "start" ? 0 : 1];
            const next = moved(
              edge,
              by === "min"
                ? limits[edge][0]
                : by === "max"
                  ? limits[edge][1]
                  : from + by,
            );
            if (next[0] !== trim[0] || next[1] !== trim[1])
              onChange?.(next, { dragged: false });
          }}
        />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * What is on the track
 * ----------------------------------------------------------------------------------------------*/

/** The accent line: the keyboard's way to move, and its own reader of the clock. */
function Playhead({
  ref,
  clock,
  x,
  duration,
  canSeek,
  hint,
  formatTime,
  follow,
  onStep,
}: {
  ref: React.Ref<HTMLSpanElement>;
  clock: MediaDockClock;
  x: (seconds: number) => number;
  duration: number;
  canSeek: boolean;
  hint: string;
  formatTime: (seconds: number) => string;
  follow: (from: number, to: number) => void;
  onStep: (event: React.KeyboardEvent) => void;
}) {
  const at = clamp(useNow(clock, toTick), 0, Math.max(0, duration));
  const was = React.useRef(at);
  React.useEffect(() => {
    // Only a move of its own: a zoom keeps the moment under the pointer still.
    if (was.current === at) return;
    follow(x(was.current), x(at));
    was.current = at;
  }, [at, follow, x]);
  return (
    <span
      ref={ref}
      data-slot="media-dock-playhead"
      role="slider"
      tabIndex={canSeek ? 0 : -1}
      aria-label="Playhead"
      aria-describedby={hint}
      aria-disabled={!canSeek || undefined}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={Math.ceil(duration)}
      aria-valuenow={Math.floor(at)}
      aria-valuetext={`${formatTime(at)} of ${formatTime(duration)}`}
      className="pointer-events-none absolute -inset-y-1 left-(--x) z-[5] w-0.5 -translate-x-1/2 rounded-full bg-tag-blue outline-none"
      style={place(x(at))}
      onKeyDown={(event) => {
        if (
          !canSeek ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        onStep(event);
      }}
    />
  );
}

/** The part already played, drawn darker: a window as wide as the time, over the same bars. */
function Played({
  clock,
  x,
  children,
}: {
  clock: MediaDockClock;
  x: (seconds: number) => number;
  children: React.ReactNode;
}) {
  const at = useNow(clock, toTick);
  return (
    <div
      data-slot="media-dock-played"
      className="absolute inset-y-0 left-0 w-(--w) overflow-hidden"
      style={place(0, x(at))}
    >
      {children}
    </div>
  );
}

/**
 * The waveform in view as one path of 2px bars. Bars stand at fixed places on the track, so
 * scrolling slides them and never re-samples them.
 */
const Waveform = React.memo(function Waveform({
  className,
  peaks,
  duration,
  scale,
  scroll,
  width,
}: {
  className: string;
  peaks: readonly number[] | undefined;
  duration: number;
  scale: number;
  scroll: number;
  width: number;
}) {
  // One scale per zoom (CMT-6's p10–p95 of the bars' own averages, as the player's bars are),
  // over the whole recording, so a scroll never re-scales.
  const levelHeight = React.useMemo(() => {
    if (!scale || !peaks?.length) return waveformScale([]);
    const last = duration * scale;
    const per = peaks.length / last;
    const averages: number[] = [];
    for (let px = 0; px + 2 <= last; px += BAR_PITCH_PX) {
      const from = Math.floor(px * per);
      const to = Math.max(from + 1, Math.floor((px + BAR_PITCH_PX) * per));
      let sum = 0;
      let n = 0;
      for (let i = from; i < to && i < peaks.length; i += 1) {
        sum += peaks[i]!;
        n += 1;
      }
      if (n > 0) averages.push(sum / n);
    }
    return waveformScale(averages);
  }, [duration, peaks, scale]);
  const path = React.useMemo(() => {
    if (!scale) return "";
    const last = duration * scale;
    let d = "";
    for (
      let px = Math.floor(scroll / BAR_PITCH_PX) * BAR_PITCH_PX;
      px < scroll + width && px + 2 <= last;
      px += BAR_PITCH_PX
    ) {
      let level = FLAT_LEVEL;
      if (peaks?.length) {
        const per = peaks.length / last;
        const from = Math.floor(px * per);
        const to = Math.max(from + 1, Math.floor((px + BAR_PITCH_PX) * per));
        // The slice's average loudness, as the player's bars draw it.
        let sum = 0;
        let n = 0;
        for (let i = from; i < to && i < peaks.length; i += 1) {
          sum += peaks[i]!;
          n += 1;
        }
        level = Math.max(QUIET_LEVEL, n > 0 ? levelHeight(sum / n) : 0);
      }
      // Round caps add a pixel at each end.
      const height = Math.max(0.1, level * WAVE_PX - 2);
      const top = (WAVE_PX - height) / 2;
      d += `M${(px + 1 - scroll).toFixed(1)} ${top.toFixed(1)}v${height.toFixed(1)}`;
    }
    return d;
  }, [duration, levelHeight, peaks, scale, scroll, width]);
  return (
    <svg
      aria-hidden="true"
      data-slot="media-dock-wave"
      width={width}
      height={WAVE_PX}
      className={cn("absolute top-0 left-(--x) max-w-none", className)}
      style={place(scroll)}
    >
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
});

const Cuts = React.memo(function Cuts({
  cuts,
  x,
}: {
  cuts: readonly [number, number][];
  x: (seconds: number) => number;
}) {
  return cuts.map(([from, to]) => (
    <span
      key={`${from}-${to}`}
      aria-hidden="true"
      data-slot="media-dock-cut"
      className="pointer-events-none absolute inset-y-0 left-(--x) w-(--w) bg-background/70"
      style={place(x(from), Math.max(1, x(to) - x(from)))}
    />
  ));
});

/** Px under which a chip can't hold its rate ("1.5×") whole, so it is the colour alone. */
const SPEED_LABEL_PX = 32;

function SpeedChip({
  speed,
  x,
  room,
  formatTime,
  onSelect,
}: {
  speed: MediaDockSpeed;
  x: (seconds: number) => number;
  /** Px of view from where it starts. */
  room: number;
  formatTime: (seconds: number) => string;
  onSelect: () => void;
}) {
  const width = Math.max(4, x(speed.to) - x(speed.from));
  return (
    <Button
      data-slot="media-dock-speed-range"
      variant="secondary"
      size="xs"
      aria-label={`Speed ${rateLabel(speed.rate)}, ${formatTime(speed.from)} to ${formatTime(speed.to)}`}
      className="absolute inset-y-0 left-(--x) h-5 w-(--w) min-w-0 justify-start overflow-hidden rounded-mark bg-tag-purple-subtle px-1 text-tag-purple-text tabular-nums hover:bg-tag-purple/20"
      style={place(x(speed.from), width)}
      // The press is the chip's, not a drag on the track.
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
      onClick={onSelect}
    >
      {Math.min(width, room) >= SPEED_LABEL_PX ? (
        <span>{rateLabel(speed.rate)}</span>
      ) : null}
    </Button>
  );
}

/** The text's width in the lane's own font, each word measured once (a canvas, no layout). */
function useTextWidth(lane: React.RefObject<HTMLElement | null>) {
  const [font, setFont] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    if (lane.current) setFont(getComputedStyle(lane.current).font);
  }, [lane]);
  return React.useMemo(() => {
    if (!font) return null;
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return null;
    context.font = font;
    const widths = new Map<string, number>();
    return (text: string) => {
      let found = widths.get(text);
      if (found === undefined)
        widths.set(text, (found = context.measureText(text).width));
      return found;
    };
  }, [font]);
}

/**
 * The words in view, each whole or not at all. One shows only when it fits from where it starts to
 * where the next one does, inside the view and clear of the handles, so none is ever cut, and
 * zooming in brings the rest.
 */
const Words = React.memo(function Words({
  words,
  removed,
  x,
  from,
  to,
  low,
  high,
  rangeFrom,
  rangeTo,
}: {
  words: readonly MediaDockWord[];
  removed: readonly [number, number][];
  x: (seconds: number) => number;
  from: number;
  to: number;
  /** Where the trim's and the range's handles stand, in seconds. */
  low?: number;
  high?: number;
  rangeFrom?: number;
  rangeTo?: number;
}) {
  const lane = React.useRef<HTMLDivElement | null>(null);
  const widthOf = useTextWidth(lane);
  const shown: React.ReactNode[] = [];
  for (
    let index = Math.max(
      0,
      indexAt(words.length, (i) => words[i]![0], from),
    );
    widthOf &&
    index < words.length &&
    words[index]![0] <= to &&
    shown.length < MAX_WORDS;
    index += 1
  ) {
    const [start, end, text] = words[index]!;
    const next = words[index + 1];
    const limit = x(next ? next[0] : end);
    const size = widthOf(text);
    let left = x(start);
    // A start handle stands on a word's first letters: the word moves off it.
    for (const handle of [low, rangeFrom])
      if (handle !== undefined && left >= x(handle))
        left = Math.max(left, x(handle) + HANDLE_GAP_PX);
    const right = left + size;
    if (left < x(from) || right > x(to) || right + WORD_GAP_PX > limit)
      continue;
    // Any other handle inside the word would stand on it.
    if (
      [low, high, rangeFrom, rangeTo].some(
        (handle) =>
          handle !== undefined &&
          left < x(handle) &&
          right + HANDLE_GAP_PX > x(handle),
      )
    )
      continue;
    const cut = isIn(removed, (start + end) / 2);
    shown.push(
      <span
        key={index}
        data-cut={cut || undefined}
        className={cn(
          "absolute top-0 left-(--x) whitespace-nowrap",
          cut && "line-through",
        )}
        style={place(left)}
      >
        {text}
      </span>,
    );
  }
  return (
    <div
      ref={lane}
      // The transcript is where the words are read; these are landmarks.
      aria-hidden="true"
      data-slot="media-dock-words"
      className="relative h-4 w-full overflow-hidden text-xs text-muted-foreground"
    >
      {shown}
    </div>
  );
});

/* ------------------------------------------------------------------------------------------------
 * The tools, the time and the menu
 * ----------------------------------------------------------------------------------------------*/

/** What the range holds: something that plays, something cut, and the speed over all of it. */
interface RangeHolds {
  kept: boolean;
  cut: boolean;
  rate: number;
}

function Tool({
  label,
  shortcut,
  icon,
  children,
  ...props
}: {
  label: string;
  shortcut?: string | string[];
  icon?: React.ReactNode;
} & Omit<React.ComponentProps<typeof Button>, "aria-label">) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size={children ? "xs" : "icon-xs"}
            variant="ghost"
            aria-label={label}
            {...props}
          >
            {icon}
            {children}
          </Button>
        }
      />
      <TooltipContent shortcut={shortcut}>{label}</TooltipContent>
    </Tooltip>
  );
}

function Tools({
  actions,
  canSelect,
  range,
  holds,
  onSplit,
  onCut,
  onRestore,
  onMark,
  zoom,
  maxZoom,
  onZoom,
  children,
}: {
  actions: MediaDockTimelineActions | undefined;
  canSelect: boolean;
  range: MediaDockTimelineRange | null;
  holds: RangeHolds;
  onSplit: () => void;
  onCut: () => void;
  onRestore: () => void;
  onMark: (edge: "start" | "end") => void;
  zoom: number;
  maxZoom: number;
  onZoom: (next: number) => void;
  /** The time. */
  children: React.ReactNode;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Timeline tools"
      data-slot="media-dock-timeline-tools"
      className="flex min-h-6 flex-wrap items-center gap-x-1 gap-y-0.5"
    >
      {actions?.split ? (
        <Tool
          label="Split at the playhead"
          shortcut="S"
          icon={<SplitSquareHorizontal />}
          onClick={onSplit}
        >
          Split
        </Tool>
      ) : null}
      {actions?.cut ? (
        <Tool
          label="Cut the selection and close the gap"
          shortcut="⌫"
          icon={<Scissors />}
          disabled={!holds.kept}
          onClick={onCut}
        >
          Cut
        </Tool>
      ) : null}
      {actions?.restore ? (
        <Tool
          label="Restore what is cut in the selection"
          shortcut={["⇧", "⌫"]}
          icon={<Undo2 />}
          disabled={!holds.cut}
          onClick={onRestore}
        >
          Restore
        </Tool>
      ) : null}
      {actions?.makeClip ? (
        <Tool
          label="Make a clip of the selection"
          icon={<Clapperboard />}
          disabled={!range}
          onClick={() => range && actions.makeClip?.(range)}
        >
          Make clip
        </Tool>
      ) : null}
      {canSelect ? (
        // One pair: they wrap together or not at all.
        <div className="flex items-center gap-x-1">
          <Tool
            label="Start the selection at the playhead"
            shortcut="I"
            onClick={() => onMark("start")}
          >
            In
          </Tool>
          <Tool
            label="End the selection at the playhead"
            shortcut="O"
            onClick={() => onMark("end")}
          >
            Out
          </Tool>
        </div>
      ) : null}
      {children}
      <div className="ms-auto flex items-center gap-0.5">
        <Tool
          label="Zoom out"
          shortcut="−"
          icon={<Minus />}
          disabled={zoom <= 1}
          onClick={() => onZoom(zoom / ZOOM_STEP)}
        />
        <Tool
          label="Zoom in"
          shortcut="+"
          icon={<Plus />}
          disabled={zoom >= maxZoom}
          onClick={() => onZoom(zoom * ZOOM_STEP)}
        />
        <Tool
          label="Fit the whole recording"
          shortcut="\"
          disabled={zoom === 1}
          onClick={() => onZoom(1)}
        >
          Fit
        </Tool>
      </div>
    </div>
  );
}

/**
 * "0:42 / 2:41", and once the edit changes the length, where that is in what people will get ("·
 * plays 0:12 / 0:29"); or the range while there is one. Renders once a second.
 */
function Readout({
  clock,
  duration,
  removed,
  speeds,
  range,
  formatTime,
}: {
  clock: MediaDockClock;
  duration: number;
  removed: readonly [number, number][];
  speeds: readonly MediaDockSpeed[] | undefined;
  range: MediaDockTimelineRange | null;
  formatTime: (seconds: number) => string;
}) {
  const { pieces, length } = React.useMemo(
    () => piecesOf(removed, speeds, duration),
    [removed, speeds, duration],
  );
  const edited = Math.abs(length - duration) >= 0.5;
  const text = useNow(clock, (now) => {
    const own = `${formatTime(now)} / ${formatTime(duration)}`;
    if (!edited) return own;
    const index = indexAt(pieces.length, (i) => pieces[i]!.from, now);
    const piece = pieces[index];
    const at =
      piece && now < piece.to
        ? formatTime(piece.at + (now - piece.from) / piece.rate)
        : "cut";
    return `${own} · plays ${at} / ${formatTime(length)}`;
  });
  return (
    <span
      data-slot="media-dock-timeline-time"
      className="ms-2 truncate text-xs text-muted-foreground tabular-nums"
    >
      {range
        ? `${formatTime(range[0])} to ${formatTime(range[1])} · ${(range[1] - range[0]).toFixed(1)} s`
        : text}
    </span>
  );
}

function Menu({
  actions,
  range,
  holds,
  menuAt,
  rates,
  formatTime,
  onCut,
  onRestore,
}: {
  actions: MediaDockTimelineActions;
  range: MediaDockTimelineRange | null;
  holds: RangeHolds;
  menuAt: { at: number; split: number | null } | null;
  rates: readonly number[];
  formatTime: (seconds: number) => string;
  onCut: () => void;
  onRestore: () => void;
}) {
  const at = range?.[0] ?? menuAt?.at ?? 0;
  return (
    <>
      {actions.cut ? (
        <ContextMenuItem disabled={!holds.kept} onClick={onCut}>
          <Scissors />
          Cut
          <ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      ) : null}
      {actions.split ? (
        <ContextMenuItem
          disabled={!menuAt}
          onClick={() => menuAt && actions.split?.(menuAt.at)}
        >
          <SplitSquareHorizontal />
          Split here
          <ContextMenuShortcut>S</ContextMenuShortcut>
        </ContextMenuItem>
      ) : null}
      {actions.removeSplit && menuAt && menuAt.split !== null ? (
        <ContextMenuItem onClick={() => actions.removeSplit?.(menuAt.split!)}>
          <X />
          Remove this split
        </ContextMenuItem>
      ) : null}
      {actions.keepOnly ? (
        <ContextMenuItem
          disabled={!range}
          onClick={() => range && actions.keepOnly?.(range)}
        >
          <Crop />
          Keep only this
        </ContextMenuItem>
      ) : null}
      {actions.setSpeed ? (
        <ContextMenuSub>
          <ContextMenuSubTrigger disabled={!range}>
            <Gauge />
            Speed
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={String(holds.rate)}
              onValueChange={(value: string) =>
                range && actions.setSpeed?.(range, Number(value))
              }
            >
              {rates.map((rate) => (
                <ContextMenuRadioItem key={rate} value={String(rate)}>
                  {rate === 1 ? "Normal" : rateLabel(rate)}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      ) : null}
      {actions.makeClip ? (
        <ContextMenuItem
          disabled={!range}
          onClick={() => range && actions.makeClip?.(range)}
        >
          <Clapperboard />
          Make clip
        </ContextMenuItem>
      ) : null}
      {actions.comment ? (
        <ContextMenuItem onClick={() => actions.comment?.(at)}>
          <MessageSquare />
          Comment at {formatTime(at)}
        </ContextMenuItem>
      ) : null}
      {actions.restore && holds.cut ? (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={onRestore}>
            <Undo2 />
            Restore
            <ContextMenuShortcut>⇧⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </>
      ) : null}
    </>
  );
}
