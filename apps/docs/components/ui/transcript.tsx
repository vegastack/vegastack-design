// @vegastack transcript@0.205.10 sha256-tjm/9iAPl/leB+s+PdvbkMsnzCz/1QbtTIDlJvfcs7Y=

"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  LocateFixed,
  Pencil,
  Star,
} from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { EditableCell } from "@/components/ui/editable-cell";
import { Input } from "@/components/ui/input";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { formatDefaultTime } from "@/components/ui/media-dock";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerVisibility,
} from "@/components/ui/message-scroller";
import { PanelSearch, PanelSearchField } from "@/components/ui/panel-search";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnnouncer } from "@/components/ui/use-announcer";
import {
  useMediaQuery,
  usePrefersReducedMotion,
} from "@/components/ui/use-media-query";

/* ---
Transcript (DS-49) is a THIN layer on MessageScroller's primitive, and it owns no scroll logic.

- Every scroll goes through the engine: `defaultScrollPosition="start"` places a fresh list, follow
  and search both call `scrollToMessage(id, { align: "center" })`, and `autoScroll` stays off, so
  appending segments (live captions) never pins the list to its end.
- The engine's own user-intent signal (wheel, touch, the scroll keys) is what pauses follow: the
  viewport forwards those events to our handlers after the engine has seen them.
- "Back to current line" reads the engine's `visibleMessageIds`; nothing here measures a rect.
- Lazy rendering is progressive MOUNTING, never render skipping: the first `batchSize` rows mount
  at once and the rest follow in idle-time batches; the current row and the current search match
  are always mounted before anything scrolls to them. Rows still opt OUT of MessageScrollerItem's
  `content-visibility: auto`. `scrollToMessage` measures the target against the heights laid out
  at that moment, and skipped rows report their intrinsic ESTIMATE; as soon as the rows near the
  target render, the real heights replace the estimate and a long jump lands hundreds of pixels
  past its row (measured: 270px on a 40-row list), with nothing to correct it short of scroll logic
  of our own. Laying every row out costs once, at mount; a `currentTime` tick still re-renders two
  rows at most, because the active id lives in a tiny store each row subscribes to with a boolean
  selector.

Two structural rulings, both recorded with the change (DS-49):
- The content is a `list` of `listitem` rows, not the engine's `log`. A recording's transcript is a
  document the reader moves through, not a feed; `log` + `aria-relevant="additions"` would also
  announce every `<mark>` a search inserts, and A11Y-4 allows one live region per component, which
  is our `useAnnouncer` (search positions).
- Each row IS an `Item` rendered through `MessageScrollerItem` (one element: the engine's
  `data-message-id` and Item's row classes). It takes `listitem` explicitly, because its list is
  the engine's content element, not an `ItemGroup` (A11Y-7 licenses the role by context; here the
  context is that list).
--- */

/** One timed line of speech. `start`/`end` are seconds from the start of the recording. */
export type TranscriptSegment = {
  /** Stable id; becomes the engine's `messageId`. */
  id: string;
  /** Start, in seconds. Segments are sorted by `start`. */
  start: number;
  /** End, in seconds. Past it (in a gap before the next start) no row is current. */
  end?: number;
  /** Speaker id; `speakerName` turns it into the displayed name. */
  speaker: string;
  /** What was said. */
  text: string;
  /**
   * The line's words with their times (seconds, sorted). With them the row shows these words, and
   * the one playing at `currentWordTime` is highlighted; without them, `text`. A search shows
   * `text` with its matches marked.
   * @default undefined
   */
  words?: readonly TranscriptWord[];
};

/** One timed word of a segment. */
export type TranscriptWord = {
  /** Start, in seconds. */
  start: number;
  /** End, in seconds. */
  end: number;
  /** The word as written, punctuation included. */
  text: string;
};

/**
 * A line that is not speech — a note typed while recording — shown in time order among the turns.
 * It has no speaker, is never the current line, is not searched, and never moves a segment's
 * `start` or `end`.
 */
export type TranscriptNote = {
  /** Stable id, unique among the notes. */
  id: string;
  /** When it was written, in seconds from the start of the recording (the segments' unit). */
  time: number;
  /** What was written. */
  text: string;
  /**
   * A marked moment: the row shows a star in the warning ink in place of the pen.
   * @default false
   */
  marked?: boolean;
};

/** Props accepted by `Transcript`. */
export interface TranscriptProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "aria-label"
> {
  /** The segments, sorted by `start`. */
  segments: TranscriptSegment[];
  /**
   * Notes shown among the turns, each after the last segment that starts at or before its `time`
   * (before the first turn when it is earlier). A quiet, indented row: its time (a seek button
   * with `onSeek`), a pen — or a star when `marked` — then `noteLabel` and the text. Notes are
   * never current, never searched and have no speaker; with no segments the list stays empty.
   * @default undefined — no notes
   */
  notes?: TranscriptNote[];
  /**
   * The words before a note's text, and the start of its row's accessible name — the host's
   * words, punctuation included.
   * @default "Note:"
   */
  noteLabel?: string;
  /**
   * What a marked note's star says to assistive technology; its row's name starts with it.
   * @default "Marked moment"
   */
  markedNoteLabel?: string;
  /**
   * Called when a speaker is renamed — by clicking the name in any turn of `TranscriptList`
   * (every turn with that id takes the new name). Without it, names are read-only.
   * @default undefined
   */
  onSpeakerRename?: (id: string, name: string) => void;
  /**
   * The most characters a speaker's name may hold while renamed (`String.length`, as a server
   * counts it). Nothing typed or pasted is cut: a quiet `n/max` count shows from 90% of it, past
   * it the count turns destructive with `speakerNameMaxLengthMessage`, and the name doesn't save
   * until it is shorter.
   * @default undefined
   */
  speakerNameMaxLength?: number;
  /**
   * What a speaker's name says while past `speakerNameMaxLength`, given how many characters are
   * over — the host's words.
   * @default (excess) => `Remove ${excess} characters`
   */
  speakerNameMaxLengthMessage?: (excess: number) => string;
  /**
   * Rows mounted in the first paint; the rest mount in idle-time batches of the same size. The
   * current row and the current search match are always mounted.
   * @default 100
   */
  batchSize?: number;
  /**
   * Maps a speaker id to the name shown on its rows. Keep it referentially stable (module level
   * or `useCallback`) on a long transcript — it is a render dependency of every row.
   * @default (id) => id
   */
  speakerName?: (id: string) => string;
  /**
   * The playback position in seconds; the row it falls in gets `aria-current="true"`.
   * @default undefined — no row is current
   */
  currentTime?: number;
  /**
   * The playback position in seconds, for the word highlight: the current row's word playing at
   * this time is marked (a highlight, never an underline). Pass it as finely as the words change;
   * only the current row re-renders as it moves.
   * @default undefined — no word is marked
   */
  currentWordTime?: number;
  /**
   * Called with a segment's `start` when its timestamp is activated. Without it, timestamps are
   * plain text and no row has a button.
   * @default undefined
   */
  onSeek?: (seconds: number) => void;
  /**
   * Controlled follow: while true the current row is kept centred.
   * @default undefined — uncontrolled, starting at `defaultFollow`
   */
  follow?: boolean;
  /**
   * Initial follow state when uncontrolled.
   * @default true
   */
  defaultFollow?: boolean;
  /**
   * Called when follow pauses (a user scroll, a search jump) or resumes (the back button).
   * @default undefined
   */
  onFollowChange?: (follow: boolean) => void;
  /**
   * Controlled search query. Matches are wrapped in `<mark>`.
   * @default undefined — uncontrolled, starting empty
   */
  query?: string;
  /**
   * Called with the new query as the reader types in `TranscriptSearch`.
   * @default undefined
   */
  onQueryChange?: (query: string) => void;
  /**
   * Formats a segment's start for display. Keep it referentially stable on a long transcript.
   * @default m:ss, or h:mm:ss past an hour
   */
  formatTime?: (seconds: number) => string;
  /**
   * The seek button's accessible name, given the formatted time. Keep the visible time inside it
   * (WCAG 2.5.3).
   * @default (time) => `Play from ${time}`
   */
  seekLabel?: (time: string) => string;
  /**
   * Visually hidden text on the current row.
   * @default "Now playing"
   */
  nowPlayingLabel?: string;
  /**
   * Shows skeleton rows while there are no segments, and marks the list busy.
   * @default false
   */
  loading?: boolean;
  /**
   * Text for the loading state, read by screen readers.
   * @default "Loading transcript…"
   */
  loadingLabel?: string;
  /**
   * Shown when there are no segments and nothing is loading.
   * @default "No transcript yet"
   */
  emptyState?: React.ReactNode;
  /**
   * The button that brings a paused list back to the current row.
   * @default "Back to current line"
   */
  backLabel?: string;
  /**
   * A segment to point at (a summary citation's source). Whenever `id` or `key` changes the row is
   * scrolled to centre (mounted first if progressive mounting has not reached it) and washed in the
   * accent tint for a moment, and follow pauses until the reader resumes it — so a seek to just
   * before the line does not pull the list away. Bump `key` to reveal the same line again.
   * @default undefined
   */
  reveal?: { id: string; key: number };
  /**
   * What stands beside a line (its comments), under it where the list is narrow; `null` for a line
   * with none. Keep it referentially stable (`useCallback`) on a long transcript, as every line
   * reads it.
   * @default undefined
   */
  lineAside?: (segment: TranscriptSegment) => React.ReactNode;
  /**
   * One action on a line ("Comment on this line"), at the end of its first row: it shows on the
   * line the pointer or the focus is on. `anchor` is the button, to open something beside it: once
   * pressed it stays, out of sight, so what it opened keeps its place and can give the focus back.
   * @default undefined
   */
  lineAction?: {
    /** The button's accessible name. */
    label: string;
    /** Its icon. */
    icon: React.ReactNode;
    onSelect: (segment: TranscriptSegment, anchor: HTMLElement) => void;
  };
  /** Names the scrollable transcript region. */
  "aria-label": string;
  /** `TranscriptSearch` (optional) and `TranscriptList`. */
  children: React.ReactNode;
}

/** Props accepted by `TranscriptList`. */
export interface TranscriptListProps {
  /**
   * Classes for the list's scroll frame (give it a height, or let it flex).
   * @default undefined
   */
  className?: string;
  /**
   * Accessible name of a turn's speaker-name field, used when the Transcript has
   * `onSpeakerRename`.
   * @default "Speaker name"
   */
  speakerInputLabel?: string;
}

/** Props accepted by `TranscriptSearch`. */
export interface TranscriptSearchProps {
  /**
   * The search field's accessible name.
   * @default "Search transcript"
   */
  label?: string;
  /**
   * Placeholder text in the empty field.
   * @default "Search…"
   */
  placeholder?: string;
  /**
   * The position text, shown and announced after each move.
   * @default (i, n) => `${i} of ${n}`
   */
  matchLabel?: (index: number, total: number) => string;
  /**
   * Shown and announced when the query matches nothing.
   * @default "No matches"
   */
  noMatchesLabel?: string;
  /**
   * Name of the button that moves to the previous match.
   * @default "Previous match"
   */
  previousLabel?: string;
  /**
   * Name of the button that moves to the next match.
   * @default "Next match"
   */
  nextLabel?: string;
  /**
   * Classes for the search row.
   * @default undefined
   */
  className?: string;
}

// ── internals ─────────────────────────────────────────────────────────────────────────────────

/** The last segment whose `start` is at or before `time`; -1 before the first or inside a gap. */
function findActiveIndex(segments: TranscriptSegment[], time?: number) {
  if (time === undefined || !Number.isFinite(time)) return -1;
  let lo = 0;
  let hi = segments.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (segments[mid]!.start <= time) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  const end = found >= 0 ? segments[found]!.end : undefined;
  return end !== undefined && time >= end ? -1 : found;
}

type ListEntry =
  | { kind: "segment"; segment: TranscriptSegment; index: number }
  | { kind: "note"; note: TranscriptNote; before: number };

/**
 * Segments and notes in time order. A note goes after every segment that starts at or before its
 * `time`; `before` is how many segments precede it, which is what progressive mounting counts.
 */
function interleave(
  segments: TranscriptSegment[],
  notes: TranscriptNote[] | undefined,
): ListEntry[] {
  const entries: ListEntry[] = [];
  const sorted = notes?.length
    ? [...notes].sort((a, b) => a.time - b.time)
    : [];
  let n = 0;
  segments.forEach((segment, index) => {
    while (n < sorted.length && sorted[n]!.time < segment.start) {
      entries.push({ kind: "note", note: sorted[n++]!, before: index });
    }
    entries.push({ kind: "segment", segment, index });
  });
  while (n < sorted.length) {
    entries.push({ kind: "note", note: sorted[n++]!, before: segments.length });
  }
  return entries;
}

/**
 * Every occurrence of `needle` in `text`, case-insensitively, as `[start, end)` ranges in `text`
 * itself. Matched on the original string: lower-casing first can change its length ("İ" becomes
 * two code units), which would shift every highlight after it.
 */
function occurrences(text: string, needle: string) {
  if (!needle) return [];
  const pattern = new RegExp(
    needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "giu",
  );
  return [...text.matchAll(pattern)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));
}

type Match = { id: string; occurrence: number };

/** Speaker dot colours, assigned in order of first appearance and cycled past eight speakers. */
const SPEAKER_DOTS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
  "bg-chart-6",
  "bg-chart-7",
  "bg-chart-8",
] as const;

function SpeakerDot({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      data-slot="transcript-speaker-dot"
      className={cn("size-2 shrink-0 rounded-full", className)}
    />
  );
}

/** A one-value store rows subscribe to, so a new active id re-renders two rows, not the list. */
function createActiveStore(initial: string | null) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    initial,
    get: () => value,
    set(next: string | null) {
      if (next === value) return;
      value = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
type ActiveStore = ReturnType<typeof createActiveStore>;

function useIsActive(store: ActiveStore, id: string) {
  return React.useSyncExternalStore(
    store.subscribe,
    () => store.get() === id,
    () => store.initial === id,
  );
}

function useActiveId(store: ActiveStore) {
  return React.useSyncExternalStore(
    store.subscribe,
    store.get,
    () => store.initial,
  );
}

/** The word-highlight time, in a store only the current row reads. */
function createTimeStore(initial: number | undefined) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    initial,
    get: () => value,
    set(next: number | undefined) {
      if (next === value) return;
      value = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
type TimeStore = ReturnType<typeof createTimeStore>;

/** The index of the word playing at the store's time, or -1; a primitive, so a row re-renders
 * only when the word changes. */
function wordIndexAt(
  words: readonly TranscriptWord[],
  time: number | undefined,
) {
  if (time === undefined) return -1;
  let lo = 0;
  let hi = words.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid]!.start <= time) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  // Between two words the earlier one stays marked, so the highlight never flickers off; past
  // the line's last word (a pause before the next line) none is.
  if (found === words.length - 1 && time > words[found]!.end) return -1;
  return found;
}

function useWordIndex(
  store: TimeStore,
  words: readonly TranscriptWord[] | undefined,
  enabled: boolean,
) {
  const select = () =>
    enabled && words?.length ? wordIndexAt(words, store.get()) : -1;
  return React.useSyncExternalStore(store.subscribe, select, () =>
    enabled && words?.length ? wordIndexAt(words, store.initial) : -1,
  );
}

interface TranscriptContextValue {
  segments: TranscriptSegment[];
  /** Segments and notes in time order. */
  entries: ListEntry[];
  noteLabel: string;
  markedNoteLabel: string;
  activeStore: ActiveStore;
  wordStore: TimeStore;
  following: boolean;
  setFollowing: (next: boolean) => void;
  /** The trimmed, lower-cased needle the matches were computed from. */
  query: string;
  /** What the reader typed. */
  rawQuery: string;
  setQuery: (next: string) => void;
  matches: Match[];
  matchIndex: number;
  setMatchIndex: (next: number) => void;
  seek: ((seconds: number) => void) | null;
  /** The row being revealed, washed in the accent tint for a moment. */
  flashId: string | null;
  speakerName: (id: string) => string;
  /** Speaker ids in order of first appearance. */
  speakers: string[];
  speakerDot: (id: string) => string;
  onSpeakerRename: ((id: string, name: string) => void) | null;
  speakerNameMaxLength: number | undefined;
  speakerNameMaxLengthMessage: ((excess: number) => string) | undefined;
  /** Rows mounted so far. */
  renderedCount: number;
  /** Make sure segment `index` is mounted. */
  ensureRendered: (index: number) => void;
  formatTime: (seconds: number) => string;
  seekLabel: (time: string) => string;
  nowPlayingLabel: string;
  loading: boolean;
  loadingLabel: string;
  emptyState: React.ReactNode;
  backLabel: string;
  label: string;
  announce: (text: string) => void;
  viewportRef: React.RefObject<HTMLDivElement | null>;
}

const TranscriptContext = React.createContext<TranscriptContextValue | null>(
  null,
);

function useTranscript(part: string) {
  const context = React.useContext(TranscriptContext);
  if (!context) throw new Error(`${part} must be used within a Transcript.`);
  return context;
}

const identity = (id: string) => id;
const defaultSeekLabel = (time: string) => `Play from ${time}`;
const defaultMatchLabel = (index: number, total: number) =>
  `${index} of ${total}`;

/** Scroll behaviour for a jump the reader asked for; instant under reduced motion (MOT-5). */
function useJumpBehavior(): ScrollBehavior {
  return usePrefersReducedMotion() ? "auto" : "smooth";
}

/** Keeps the current row centred while following. Renders nothing. */
function TranscriptFollow({
  activeId,
  following,
}: {
  activeId: string | null;
  following: boolean;
}) {
  const { scrollToMessage } = useMessageScroller();
  const behavior = useJumpBehavior();
  const placedRef = React.useRef(false);
  React.useEffect(() => {
    if (!following || activeId === null) return;
    // The first placement is instant: a mid-recording mount lands on the row, it does not glide.
    scrollToMessage(activeId, {
      align: "center",
      behavior: placedRef.current ? behavior : "auto",
    });
    placedRef.current = true;
  }, [activeId, following, scrollToMessage, behavior]);
  return null;
}

/** How long a revealed row keeps the accent wash. */
const REVEAL_FLASH_MS = 1600;

/** Scrolls a revealed row to centre and pauses follow. Renders nothing. */
function TranscriptReveal({
  reveal,
  setFollowing,
  onFlash,
}: {
  reveal: { id: string; key: number } | undefined;
  setFollowing: (next: boolean) => void;
  onFlash: (id: string) => void;
}) {
  const { scrollToMessage } = useMessageScroller();
  const behavior = useJumpBehavior();
  const id = reveal?.id;
  const key = reveal?.key;
  React.useEffect(() => {
    if (id === undefined) return;
    setFollowing(false);
    scrollToMessage(id, { align: "center", behavior });
    onFlash(id);
    // Only a new id or key reveals; the callbacks are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, key]);
  return null;
}

// ── Transcript ────────────────────────────────────────────────────────────────────────────────

/**
 * `Transcript` — a timestamped, speaker-labelled list of what was said in a recording, on
 * MessageScroller's primitive. It marks the row playing at `currentTime`, keeps it centred while
 * following, pauses when the reader scrolls, and offers "Back to current line". Compose
 * `TranscriptSearch` (optional) and `TranscriptList` inside it.
 *
 * @example
 * <Transcript
 *   aria-label="Meeting transcript"
 *   segments={segments}
 *   speakerName={(id) => people[id].name}
 *   currentTime={time}
 *   onSeek={(s) => player.current?.seek(s)}
 *   className="h-96"
 * >
 *   <TranscriptSearch />
 *   <TranscriptList />
 * </Transcript>
 */
export function Transcript({
  segments,
  notes,
  noteLabel = "Note:",
  markedNoteLabel = "Marked moment",
  onSpeakerRename,
  speakerNameMaxLength,
  speakerNameMaxLengthMessage,
  batchSize = 100,
  speakerName = identity,
  currentTime,
  currentWordTime,
  onSeek,
  follow,
  defaultFollow = true,
  onFollowChange,
  query: queryProp,
  onQueryChange,
  formatTime = formatDefaultTime,
  seekLabel = defaultSeekLabel,
  nowPlayingLabel = "Now playing",
  loading = false,
  loadingLabel = "Loading transcript…",
  emptyState,
  backLabel = "Back to current line",
  reveal,
  lineAside,
  lineAction,
  "aria-label": label,
  className,
  children,
  ...props
}: TranscriptProps) {
  const coarse = useMediaQuery("(pointer: coarse)");
  const activeIndex = findActiveIndex(segments, currentTime);
  const activeId = activeIndex >= 0 ? segments[activeIndex]!.id : null;

  const storeRef = React.useRef<ActiveStore | null>(null);
  storeRef.current ??= createActiveStore(activeId);
  const activeStore = storeRef.current;
  React.useLayoutEffect(() => {
    activeStore.set(activeId);
  }, [activeStore, activeId]);
  const wordStoreRef = React.useRef<TimeStore | null>(null);
  wordStoreRef.current ??= createTimeStore(currentWordTime);
  const wordStore = wordStoreRef.current;
  React.useLayoutEffect(() => {
    wordStore.set(currentWordTime);
  }, [wordStore, currentWordTime]);

  // Event callbacks are read through refs, so an inline handler never re-renders the list.
  const callbacks = React.useRef({ onSeek, onFollowChange, onQueryChange });
  React.useLayoutEffect(() => {
    callbacks.current = { onSeek, onFollowChange, onQueryChange };
  });

  const [followState, setFollowState] = React.useState(defaultFollow);
  const following = follow ?? followState;
  const followingRef = React.useRef(following);
  followingRef.current = following;
  const setFollowing = React.useCallback(
    (next: boolean) => {
      if (followingRef.current === next) return;
      followingRef.current = next;
      if (follow === undefined) setFollowState(next);
      callbacks.current.onFollowChange?.(next);
    },
    [follow],
  );

  const [queryState, setQueryState] = React.useState("");
  const query = queryProp ?? queryState;
  const setQuery = React.useCallback(
    (next: string) => {
      if (queryProp === undefined) setQueryState(next);
      callbacks.current.onQueryChange?.(next);
    },
    [queryProp],
  );

  const needle = query.trim().toLowerCase();
  const matches = React.useMemo(() => {
    const out: Match[] = [];
    if (!needle) return out;
    for (const segment of segments) {
      const found = occurrences(segment.text, needle);
      for (let occurrence = 0; occurrence < found.length; occurrence++) {
        out.push({ id: segment.id, occurrence });
      }
    }
    return out;
  }, [segments, needle]);

  // The position resets to the first match whenever the query changes.
  const [position, setPosition] = React.useState({ needle, index: 0 });
  const matchIndex =
    position.needle === needle && position.index < matches.length
      ? position.index
      : 0;
  const setMatchIndex = React.useCallback(
    (index: number) => setPosition({ needle, index }),
    [needle],
  );

  const speakers = React.useMemo(() => {
    const seen = new Set<string>();
    for (const segment of segments) seen.add(segment.speaker);
    return [...seen];
  }, [segments]);
  const speakerDot = React.useCallback(
    (id: string) =>
      SPEAKER_DOTS[Math.max(0, speakers.indexOf(id)) % SPEAKER_DOTS.length]!,
    [speakers],
  );
  const hasRename = onSpeakerRename !== undefined;
  const renameRef = React.useRef(onSpeakerRename);
  React.useLayoutEffect(() => {
    renameRef.current = onSpeakerRename;
  });
  const rename = React.useMemo(
    () =>
      hasRename
        ? (id: string, name: string) => renameRef.current?.(id, name)
        : null,
    [hasRename],
  );

  // ── Progressive mounting ──
  const [grown, setGrown] = React.useState(batchSize);
  const currentMatchSegment = matches[matchIndex]
    ? segments.findIndex((segment) => segment.id === matches[matchIndex]!.id)
    : -1;
  const revealIndex = reveal
    ? segments.findIndex((segment) => segment.id === reveal.id)
    : -1;
  const renderedCount = Math.min(
    segments.length,
    Math.max(grown, activeIndex + 1, currentMatchSegment + 1, revealIndex + 1),
  );

  const [flashId, setFlashId] = React.useState<string | null>(null);
  const flashTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = React.useCallback((id: string) => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlashId(id);
    flashTimer.current = setTimeout(() => setFlashId(null), REVEAL_FLASH_MS);
  }, []);
  React.useEffect(
    () => () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    },
    [],
  );
  React.useEffect(() => {
    if (grown >= segments.length) return;
    const idle =
      typeof window !== "undefined" && "requestIdleCallback" in window
        ? window.requestIdleCallback(() => setGrown((n) => n + batchSize))
        : setTimeout(() => setGrown((n) => n + batchSize), 16);
    return () => {
      if (typeof window !== "undefined" && "cancelIdleCallback" in window)
        window.cancelIdleCallback(idle as number);
      clearTimeout(idle as ReturnType<typeof setTimeout>);
    };
  }, [grown, segments.length, batchSize]);
  const ensureRendered = React.useCallback(
    (index: number) => setGrown((n) => Math.max(n, index + 1)),
    [],
  );

  const hasSeek = onSeek !== undefined;
  const seek = React.useMemo(
    () =>
      hasSeek ? (seconds: number) => callbacks.current.onSeek?.(seconds) : null,
    [hasSeek],
  );

  const entries = React.useMemo(
    () => interleave(segments, notes),
    [segments, notes],
  );

  const { announce, Announcer } = useAnnouncer();
  const viewportRef = React.useRef<HTMLDivElement | null>(null);

  const context = React.useMemo<TranscriptContextValue>(
    () => ({
      segments,
      entries,
      noteLabel,
      markedNoteLabel,
      activeStore,
      wordStore,
      following,
      setFollowing,
      query: needle,
      rawQuery: query,
      setQuery,
      matches,
      matchIndex,
      setMatchIndex,
      seek,
      flashId,
      speakerName,
      speakers,
      speakerDot,
      onSpeakerRename: rename,
      speakerNameMaxLength,
      speakerNameMaxLengthMessage,
      renderedCount,
      ensureRendered,
      formatTime,
      seekLabel,
      nowPlayingLabel,
      loading,
      loadingLabel,
      emptyState,
      backLabel,
      label,
      announce,
      viewportRef,
    }),
    [
      segments,
      entries,
      noteLabel,
      markedNoteLabel,
      activeStore,
      wordStore,
      following,
      setFollowing,
      needle,
      query,
      setQuery,
      matches,
      matchIndex,
      setMatchIndex,
      seek,
      flashId,
      speakerName,
      speakers,
      speakerDot,
      rename,
      speakerNameMaxLength,
      speakerNameMaxLengthMessage,
      renderedCount,
      ensureRendered,
      formatTime,
      seekLabel,
      nowPlayingLabel,
      loading,
      loadingLabel,
      emptyState,
      backLabel,
      label,
      announce,
    ],
  );

  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <TranscriptContext.Provider value={context}>
        <div
          data-slot="transcript"
          className={cn("flex min-h-0 flex-col", className)}
          {...props}
        >
          <LineAsideContext.Provider value={lineAside}>
            <LineActionContext.Provider value={lineAction}>
              <LineActionAlways.Provider value={coarse}>
                {children}
              </LineActionAlways.Provider>
            </LineActionContext.Provider>
          </LineAsideContext.Provider>
          <Announcer />
        </div>
        <TranscriptFollow activeId={activeId} following={following} />
        <TranscriptReveal
          reveal={reveal}
          setFollowing={setFollowing}
          onFlash={flash}
        />
      </TranscriptContext.Provider>
    </MessageScrollerProvider>
  );
}

// ── rows ──────────────────────────────────────────────────────────────────────────────────────

function Highlighted({
  text,
  needle,
  current,
}: {
  text: string;
  needle: string;
  current: number;
}) {
  const found = occurrences(text, needle);
  if (found.length === 0) return text;
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  found.forEach(({ start, end }, index) => {
    if (start > cursor) parts.push(text.slice(cursor, start));
    const isCurrent = index === current;
    parts.push(
      <mark
        key={start}
        data-current={isCurrent ? "true" : undefined}
        className={cn(
          "rounded-mark px-0.5 text-foreground",
          isCurrent ? "bg-primary text-primary-foreground" : "bg-mark",
        )}
      >
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

/**
 * Where each word sits in the line's own text, in order, or null when one can't be found (the
 * words and the text disagree): the line then shows its text with no highlight, so the words
 * never rewrite what it says — spacing, punctuation and scripts without spaces stay exactly as
 * written.
 */
function wordRanges(
  text: string,
  words: readonly TranscriptWord[],
): Array<[number, number]> | null {
  const ranges: Array<[number, number]> = [];
  let cursor = 0;
  for (const word of words) {
    const token = word.text.trim();
    if (!token) return null;
    const at = text.indexOf(token, cursor);
    if (at < 0) return null;
    ranges.push([at, at + token.length]);
    cursor = at + token.length;
  }
  return ranges;
}

/**
 * A line's text with the word playing washed in the mark ink (a highlight that reads as "here",
 * never an underline, and never a box that moves the words around it).
 */
function Words({
  text,
  ranges,
  current,
}: {
  text: string;
  ranges: ReadonlyArray<[number, number]>;
  current: number;
}) {
  const range = ranges[current];
  if (!range) return text;
  return (
    <>
      {text.slice(0, range[0])}
      <mark
        data-slot="transcript-current-word"
        className="rounded-mark bg-mark text-foreground [box-decoration-break:clone]"
      >
        {text.slice(range[0], range[1])}
      </mark>
      {text.slice(range[1])}
    </>
  );
}

/** What stands beside a line and the action on it, read by the lines themselves, so a host's inline
 *  handler never re-renders the list. */
const LineAsideContext =
  React.createContext<TranscriptProps["lineAside"]>(undefined);
const LineActionContext =
  React.createContext<TranscriptProps["lineAction"]>(undefined);
/** On a touch screen, where nothing hovers, every line shows its action. */
const LineActionAlways = React.createContext(false);

function LineAside({ segment }: { segment: TranscriptSegment }) {
  const aside = React.useContext(LineAsideContext)?.(segment);
  if (aside == null || aside === false) return null;
  return (
    <div
      data-slot="transcript-line-aside"
      className="flex w-full min-w-0 flex-col gap-1.5 @lg/transcript:w-47 @lg/transcript:shrink-0"
    >
      {aside}
    </div>
  );
}

function LineAction({
  segment,
  shown,
  onUsed,
}: {
  segment: TranscriptSegment;
  shown: boolean;
  onUsed: () => void;
}) {
  const action = React.useContext(LineActionContext);
  if (!action) return null;
  return (
    <Button
      data-slot="transcript-line-action"
      variant="ghost"
      size="icon-xs"
      aria-label={action.label}
      className={cn("ms-auto text-muted-foreground", !shown && "opacity-0")}
      onClick={(event) => {
        onUsed();
        action.onSelect(segment, event.currentTarget);
      }}
    >
      {action.icon}
    </Button>
  );
}

interface RowProps {
  segment: TranscriptSegment;
  activeStore: ActiveStore;
  wordStore: TimeStore;
  speaker: string;
  dot: string;
  time: string;
  seekName: string;
  seek: ((seconds: number) => void) | null;
  /** Washed in the accent tint: the row a `reveal` pointed at. */
  flashed: boolean;
  needle: string;
  currentOccurrence: number;
  nowPlayingLabel: string;
  /** Renames this turn's speaker (every turn with the same id); `null` shows the name read-only. */
  onRename: ((id: string, name: string) => void) | null;
  speakerInputLabel: string;
  speakerNameMaxLength: number | undefined;
  speakerNameMaxLengthMessage: ((excess: number) => string) | undefined;
}

const TranscriptRow = React.memo(function TranscriptRow({
  segment,
  activeStore,
  wordStore,
  speaker,
  dot,
  time,
  seekName,
  seek,
  flashed,
  needle,
  currentOccurrence,
  nowPlayingLabel,
  onRename,
  speakerInputLabel,
  speakerNameMaxLength,
  speakerNameMaxLengthMessage,
}: RowProps) {
  const active = useIsActive(activeStore, segment.id);
  const ranges = React.useMemo(
    () =>
      segment.words?.length ? wordRanges(segment.text, segment.words) : null,
    [segment.text, segment.words],
  );
  const words = needle || !ranges ? undefined : segment.words;
  const wordIndex = useWordIndex(wordStore, words, active);
  // The line's action mounts on the line the pointer or the focus is on, not on hundreds of them;
  // a line with nothing else to focus keeps it, or the keyboard could never reach it.
  const [pointed, setPointed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  // Once pressed it stays mounted: something may be open beside it, and gives the focus back to it.
  const [used, setUsed] = React.useState(false);
  const always = React.useContext(LineActionAlways) || (!seek && !onRename);
  return (
    <Item
      size="sm"
      role="listitem"
      data-slot="transcript-segment"
      aria-current={active ? "true" : undefined}
      highlighted={flashed}
      // Narrow, what stands beside the line wraps under it.
      className="items-start [content-visibility:visible] aria-[current=true]:bg-muted @lg/transcript:flex-nowrap"
      onPointerEnter={() => setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      render={<MessageScrollerItem messageId={segment.id} />}
    >
      <ItemContent className="min-w-0 basis-full gap-1 @lg/transcript:basis-0">
        <div
          data-slot="transcript-turn-header"
          className="flex min-h-6 min-w-0 items-center gap-2"
        >
          {active ? (
            <span data-slot="transcript-now-playing" className="sr-only">
              {nowPlayingLabel}
            </span>
          ) : null}
          {seek ? (
            <Button
              variant="ghost"
              size="xs"
              aria-label={seekName}
              className="-mx-1.5 text-muted-foreground tabular-nums"
              onClick={() => seek(segment.start)}
            >
              {time}
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground tabular-nums">
              {time}
            </span>
          )}
          <SpeakerDot className={dot} />
          <ItemTitle
            className={cn(
              "min-w-0",
              // The rename field's box hangs its padding outside the name (as in PropertyValue), so
              // the name keeps the read-only turn's column and its 8px gap after the dot.
              onRename &&
                "[&_[data-slot=editable-cell-display]]:-mx-1.5 [&_[data-slot=editable-cell-display]]:-my-0.5 [&_[data-slot=editable-cell-display]]:max-w-[calc(100%+0.75rem)] [&_[data-slot=editable-cell-display]]:px-1.5 [&_[data-slot=editable-cell-display]]:py-0.5 [&_[data-slot=editable-cell-input]]:px-1.5 [&_[data-slot=editable-cell-input]]:py-0.5",
            )}
          >
            {onRename ? (
              // Click the name to rename; Enter or blur saves, Escape cancels. The rename is by
              // speaker id, so every turn with this speaker takes the new name.
              <EditableCell
                variant="inline"
                required
                saveErrorToast={false}
                label={speakerInputLabel}
                editor={{
                  type: "text",
                  maxLength: speakerNameMaxLength,
                  overflow: "allow",
                  maxLengthMessage: speakerNameMaxLengthMessage,
                }}
                value={speaker}
                onSave={(next) => {
                  const name = next.trim();
                  if (name && name !== speaker) onRename(segment.speaker, name);
                }}
              />
            ) : (
              <span className="truncate">{speaker}</span>
            )}
          </ItemTitle>
          {pointed || focused || always || used ? (
            <LineAction
              segment={segment}
              shown={pointed || focused || always}
              onUsed={() => setUsed(true)}
            />
          ) : null}
        </div>
        <p data-slot="transcript-text" className="text-sm text-foreground">
          {words?.length && ranges ? (
            <Words text={segment.text} ranges={ranges} current={wordIndex} />
          ) : (
            <Highlighted
              text={segment.text}
              needle={needle}
              current={currentOccurrence}
            />
          )}
        </p>
      </ItemContent>
      <LineAside segment={segment} />
    </Item>
  );
});

interface NoteRowProps {
  note: TranscriptNote;
  time: string;
  seekName: string;
  seek: ((seconds: number) => void) | null;
  noteLabel: string;
  markedNoteLabel: string;
}

/**
 * A note among the turns: quiet, indented and smaller than speech. It is not a
 * `MessageScrollerItem` — it carries no `messageId`, so follow, search, reveal and "Back to current
 * line", which all address rows by id, never land on it — and it never reads the active store.
 */
const TranscriptNoteRow = React.memo(function TranscriptNoteRow({
  note,
  time,
  seekName,
  seek,
  noteLabel,
  markedNoteLabel,
}: NoteRowProps) {
  const id = React.useId();
  const marked = note.marked === true;
  return (
    <div
      role="listitem"
      data-slot="transcript-note"
      data-marked={marked ? "" : undefined}
      aria-labelledby={
        marked ? `${id}-mark ${id}-label ${id}-text` : `${id}-label ${id}-text`
      }
      className="ms-6 me-1 flex min-w-0 items-start gap-2 rounded-item bg-muted/50 px-2 py-1 text-xs text-muted-foreground"
    >
      {seek ? (
        <Button
          variant="ghost"
          size="xs"
          aria-label={seekName}
          className="-ms-1.5 shrink-0 text-muted-foreground tabular-nums"
          onClick={() => seek(note.time)}
        >
          {time}
        </Button>
      ) : (
        <span className="flex h-6 shrink-0 items-center tabular-nums">
          {time}
        </span>
      )}
      <span className="flex h-6 shrink-0 items-center">
        {marked ? (
          <>
            <Star
              aria-hidden
              data-slot="transcript-note-mark"
              className="size-3.5 fill-current text-warning-text"
            />
            <span id={`${id}-mark`} className="sr-only">
              {markedNoteLabel}
            </span>
          </>
        ) : (
          <Pencil aria-hidden className="size-3.5" />
        )}
      </span>
      <p className="min-w-0 py-1 wrap-break-word">
        <span id={`${id}-label`} className="font-medium text-foreground">
          {noteLabel}
        </span>{" "}
        <span id={`${id}-text`} data-slot="transcript-note-text">
          {note.text}
        </span>
      </p>
    </div>
  );
});

// ── back to current line ──────────────────────────────────────────────────────────────────────

/** How long "Back to current line" stays after the reader's last scroll before it fades. */
const BACK_IDLE_MS = 1500;
/** What counts as the reader moving the list: a real scroll, or the engine's intent signals. */
const ACTIVITY_EVENTS = [
  "scroll",
  "wheel",
  "touchmove",
  "pointerdown",
  "keydown",
] as const;

/** True while the reader moves the viewport, and for `BACK_IDLE_MS` after. */
function useViewportActivity(
  viewportRef: React.RefObject<HTMLDivElement | null>,
) {
  const [active, setActive] = React.useState(false);
  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ping = () => {
      setActive(true);
      clearTimeout(timer);
      timer = setTimeout(() => setActive(false), BACK_IDLE_MS);
    };
    for (const event of ACTIVITY_EVENTS)
      viewport.addEventListener(event, ping, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const event of ACTIVITY_EVENTS)
        viewport.removeEventListener(event, ping);
    };
  }, [viewportRef]);
  return active;
}

function TranscriptBack() {
  const { activeStore, following, setFollowing, backLabel, viewportRef } =
    useTranscript("TranscriptList");
  const activeId = useActiveId(activeStore);
  const { visibleMessageIds } = useMessageScrollerVisibility();
  const moving = useViewportActivity(viewportRef);
  const [engaged, setEngaged] = React.useState(false);
  const away =
    !following && activeId !== null && !visibleMessageIds.includes(activeId);
  if (!away) return null;
  // Only while the reader is moving the list (or reaching for the button); it fades when they settle.
  const shown = moving || engaged;
  return (
    <Button
      data-slot="transcript-back"
      data-shown={shown ? "" : undefined}
      variant="secondary"
      size="sm"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      className={cn(
        "absolute bottom-3 inset-s-1/2 -translate-x-1/2 rounded-capsule border-border shadow-md transition-[opacity,translate] duration-state ease-enter rtl:translate-x-1/2",
        shown ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0",
      )}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      onClick={() => {
        setEngaged(false);
        // Focus moves to the list before this button unmounts, so it never falls to the body.
        viewportRef.current?.focus({ preventScroll: true });
        setFollowing(true);
      }}
    >
      <LocateFixed aria-hidden />
      {backLabel}
    </Button>
  );
}

// ── TranscriptList ────────────────────────────────────────────────────────────────────────────

/** The keys the engine treats as a user scroll. Space only counts on the viewport itself. */
const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
  " ",
]);

/**
 * `TranscriptList` — the scrollable list of segments inside a `Transcript`: one row per segment
 * with the speaker, the timestamp (a "Play from m:ss" button when the Transcript has `onSeek`)
 * and the text, and a quiet indented row for each of the Transcript's `notes` at its time. Also
 * renders the loading and empty states and the "Back to current line" button.
 *
 * @example
 * <Transcript aria-label="Transcript" segments={segments} className="h-96">
 *   <TranscriptList />
 * </Transcript>
 */
export function TranscriptList({
  className,
  speakerInputLabel = "Speaker name",
}: TranscriptListProps) {
  const {
    segments,
    entries,
    noteLabel,
    markedNoteLabel,
    activeStore,
    wordStore,
    setFollowing,
    matches,
    matchIndex,
    query,
    seek,
    flashId,
    speakerName,
    speakerDot,
    onSpeakerRename,
    speakerNameMaxLength,
    speakerNameMaxLengthMessage,
    renderedCount,
    formatTime,
    seekLabel,
    nowPlayingLabel,
    loading,
    loadingLabel,
    emptyState,
    label,
    viewportRef,
  } = useTranscript("TranscriptList");

  // Memoised, so a parent re-render (every `currentTime` tick) hands React the same row elements
  // and the list costs nothing; only the two rows whose `aria-current` flips re-render.
  const current = matches[matchIndex];
  const rows = React.useMemo(
    () =>
      entries.flatMap((entry) => {
        if (entry.kind === "note") {
          // A note mounts with the segment before it (or at once, before the first segment).
          if (entry.before > renderedCount) return [];
          const time = formatTime(entry.note.time);
          return (
            <TranscriptNoteRow
              key={`note:${entry.note.id}`}
              note={entry.note}
              time={time}
              seekName={seekLabel(time)}
              seek={seek}
              noteLabel={noteLabel}
              markedNoteLabel={markedNoteLabel}
            />
          );
        }
        const { segment } = entry;
        if (entry.index >= renderedCount) return [];
        const time = formatTime(segment.start);
        return (
          <TranscriptRow
            // Namespaced like the notes' keys, so a segment id can never collide with a note's.
            key={`segment:${segment.id}`}
            segment={segment}
            activeStore={activeStore}
            wordStore={wordStore}
            speaker={speakerName(segment.speaker)}
            dot={speakerDot(segment.speaker)}
            time={time}
            seekName={seekLabel(time)}
            seek={seek}
            flashed={flashId === segment.id}
            needle={query}
            currentOccurrence={
              current?.id === segment.id ? current.occurrence : -1
            }
            nowPlayingLabel={nowPlayingLabel}
            onRename={onSpeakerRename}
            speakerInputLabel={speakerInputLabel}
            speakerNameMaxLength={speakerNameMaxLength}
            speakerNameMaxLengthMessage={speakerNameMaxLengthMessage}
          />
        );
      }),
    [
      entries,
      noteLabel,
      markedNoteLabel,
      renderedCount,
      activeStore,
      wordStore,
      formatTime,
      speakerName,
      speakerDot,
      seekLabel,
      seek,
      flashId,
      query,
      current,
      nowPlayingLabel,
      onSpeakerRename,
      speakerInputLabel,
      speakerNameMaxLength,
      speakerNameMaxLengthMessage,
    ],
  );

  if (segments.length === 0) {
    return (
      <div
        data-slot="transcript-list"
        data-state={loading ? "loading" : "empty"}
        aria-busy={loading || undefined}
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden",
          className,
        )}
      >
        {loading ? (
          <div className="flex flex-col gap-4 p-3">
            <span role="status" className="sr-only">
              {loadingLabel}
            </span>
            {[0, 1, 2].map((row) => (
              <div key={row} aria-hidden className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground">
            {emptyState ?? "No transcript yet"}
          </div>
        )}
      </div>
    );
  }

  const pause = () => setFollowing(false);

  return (
    <MessageScroller
      data-slot="transcript-list"
      className={cn("min-h-0 flex-1", className)}
    >
      <MessageScrollerViewport
        ref={viewportRef}
        aria-label={label}
        onWheel={pause}
        onTouchMove={pause}
        onPointerDown={(event) => {
          // A press on the viewport itself, not on a row, is its scrollbar: a drag is coming.
          if (event.target === event.currentTarget) pause();
        }}
        onKeyDown={(event) => {
          if (!SCROLL_KEYS.has(event.key)) return;
          if (event.key === " " && event.target !== event.currentTarget) return;
          pause();
        }}
      >
        <MessageScrollerContent
          role="list"
          aria-busy={loading || undefined}
          className="@container/transcript gap-0.5 p-1"
        >
          {rows}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <TranscriptBack />
    </MessageScroller>
  );
}

// ── TranscriptSearch ──────────────────────────────────────────────────────────────────────────

/**
 * `TranscriptSearch` — the search row for a `Transcript`. Matches are wrapped in `<mark>`; Enter
 * and Shift+Enter (or the arrow buttons) move between them, each move scrolls the match into view,
 * pauses follow, and announces "{i} of {n}" (or "No matches"). Focus stays in the field.
 *
 * @example
 * <Transcript aria-label="Transcript" segments={segments} className="h-96">
 *   <TranscriptSearch />
 *   <TranscriptList />
 * </Transcript>
 */
export function TranscriptSearch({
  label = "Search transcript",
  placeholder = "Search…",
  matchLabel = defaultMatchLabel,
  noMatchesLabel = "No matches",
  previousLabel = "Previous match",
  nextLabel = "Next match",
  className,
}: TranscriptSearchProps) {
  const {
    query,
    rawQuery,
    setQuery,
    matches,
    matchIndex,
    setMatchIndex,
    setFollowing,
    announce,
    segments,
    renderedCount,
    ensureRendered,
  } = useTranscript("TranscriptSearch");
  const { scrollToMessage } = useMessageScroller();
  const behavior = useJumpBehavior();
  const total = matches.length;

  const goTo = React.useCallback(
    (index: number) => {
      const match = matches[index];
      if (!match) return;
      setFollowing(false);
      const target = segments.findIndex((segment) => segment.id === match.id);
      if (target >= renderedCount) {
        // Mount the target first, then scroll once it is laid out.
        ensureRendered(target);
        requestAnimationFrame(() =>
          scrollToMessage(match.id, { align: "center", behavior }),
        );
        return;
      }
      scrollToMessage(match.id, { align: "center", behavior });
    },
    [
      matches,
      setFollowing,
      scrollToMessage,
      behavior,
      segments,
      renderedCount,
      ensureRendered,
    ],
  );

  // A new query (or a first match arriving for it) settles on its first match and says where the
  // reader is. Later segments that only add matches (live captions) leave the position alone: the
  // visible count updates, and nothing is announced, scrolled or paused under the reader.
  const labels = React.useRef({ matchLabel, noMatchesLabel });
  React.useLayoutEffect(() => {
    labels.current = { matchLabel, noMatchesLabel };
  });
  const settled = React.useRef({ query: "", total: 0 });
  React.useEffect(() => {
    const previous = settled.current;
    settled.current = { query, total };
    if (!query || (previous.query === query && previous.total > 0)) return;
    announce(
      total > 0
        ? labels.current.matchLabel(1, total)
        : labels.current.noMatchesLabel,
    );
    goTo(0);
    // `goTo` changes with `matches`, which `query` and `total` already track.
  }, [query, total, announce]);

  const step = (delta: number) => {
    if (total === 0) return;
    const next = (matchIndex + delta + total) % total;
    setMatchIndex(next);
    announce(matchLabel(next + 1, total));
    goTo(next);
  };

  const status = query
    ? total > 0
      ? matchLabel(matchIndex + 1, total)
      : noMatchesLabel
    : null;

  return (
    <PanelSearch
      data-slot="transcript-search"
      className={cn("static z-auto h-9 w-full bg-transparent pe-1", className)}
    >
      <PanelSearchField
        aria-label={label}
        placeholder={placeholder}
        value={rawQuery}
        onChange={(event) => setQuery(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // An IME's Enter confirms its candidate, not a search step.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          event.preventDefault();
          step(event.shiftKey ? -1 : 1);
        }}
      />
      {status !== null ? (
        <span
          aria-hidden
          className="shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
        >
          {status}
        </span>
      ) : null}
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={previousLabel}
        disabled={total === 0}
        onClick={() => step(-1)}
      >
        <ChevronUp aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={nextLabel}
        disabled={total === 0}
        onClick={() => step(1)}
      >
        <ChevronDown aria-hidden />
      </Button>
    </PanelSearch>
  );
}
