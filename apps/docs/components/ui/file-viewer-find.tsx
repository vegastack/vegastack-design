// @vegastack file-viewer@0.231.6 sha256-5/Q8r2nqwEPaWV5LQ3ok0hQ15Tu8PoNi0dwbP+AlDkQ=

"use client";

import * as React from "react";

import { DocumentLayoutFindBar } from "@/components/ui/document-layout-tools";

/* ---
Find inside a file, for the viewer's PDF, slide, sheet and code stages (loaded with them): the
matching, the highlights over the text (the CSS Custom Highlight API, so no text node is split) and
the bar.

Matching goes by words, as the app's search does: the text is cut into words at every run of
characters that are not letters, their marks or digits (`[^\p{L}\p{M}\p{N}]+`), lower-cased, both
sides in NFC, with no accent folding. A query word matches a word that starts with it ("lift" finds
"Lifts"); the query's words match words that follow each other in the text across any separators,
a line end included, and a hyphen at a line end joins a word's halves ("deliv-" + line end + "ery"
is "delivery"). Where the words never stand together, the find falls back, for the whole file, to
the query as typed inside words ("1234" in "INV-001234"), then to each word on its own.
--- */

/**
 * One match: the line or page it is in (0-based) and its characters there. `to` is the line a
 * text's match ends on, when it runs over a line end; `end` is then on that line. `loose` marks a
 * match of a fallback: `"inside"` the query as typed inside a word, `"apart"` one of its words on
 * its own. A find shows those only when no match has the words together at word starts.
 */
export type FileMatch = {
  at: number;
  start: number;
  end: number;
  to?: number;
  loose?: "inside" | "apart";
};

/** A find stops counting here: past it the words are too common to step through. */
export const MAX_MATCHES = 1_000;

/**
 * Lower-cased with every character kept in its place ("İ" alone would lower to two), and a final
 * sigma read as any sigma, so "ΟΣ" finds the start of "ΟΣΟΙ".
 */
const fold = (text: string) => {
  const lower = text.toLowerCase();
  return (
    lower.length === text.length
      ? lower
      : Array.from(text, (char) =>
          char.toLowerCase().slice(0, char.length),
        ).join("")
  ).replaceAll("ς", "σ");
};

/** A run of letters, their marks and digits: a word. */
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const NOT_WORD = /[^\p{L}\p{M}\p{N}]+/u;
/** A hyphen at a line end inside a word: its halves on the two lines are one word. */
const LINE_HYPHEN =
  /(?<=[\p{L}\p{M}\p{N}])[-\u00AD\u2010\u2011][ \t\r]*\n\s*(?=[\p{L}\p{M}\p{N}])/gu;
const MAY_HYPHEN = /[-\u00AD\u2010\u2011][ \t\r]*\n/;
/** Marks and joiners after a match's end: they belong to its last character. */
const TAIL = /[\p{M}\u200C\u200D]+/uy;
/** Grapheme clusters, so a letter and everything that composes with it normalise together. */
const graphemes =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

/** A query, read once for every page, line or cell it is matched in. */
type Compiled = {
  /** The query as typed: NFC, lower-cased, trimmed. */
  typed: string;
  /** Its words, in order. Empty when it has none ("%"). */
  words: string[];
  /** Its different words, longest first, for each word on its own. */
  apart: string[];
};
const compiled = new Map<string, Compiled>();
function compile(query: string): Compiled {
  const known = compiled.get(query);
  if (known) return known;
  const typed = fold(query.normalize("NFC")).trim();
  const words = typed.split(NOT_WORD).filter(Boolean);
  const apart =
    words.length > 1
      ? [...new Set(words)].sort((a, b) => b.length - a.length)
      : [];
  const entry = { typed, words, apart };
  // A few recent queries: each keystroke reads one.
  if (compiled.size > 32) compiled.clear();
  compiled.set(query, entry);
  return entry;
}

/**
 * `text` as find reads it: NFC by whole grapheme, lower-cased, with a hyphen at a line end taken
 * out so a word's halves are one word. `start` and `end` give, for each of its characters, where the
 * grapheme it came from starts and ends in `text`; null when every character is where it was.
 * `joints` are where a hyphen was taken out: a word may also end there, as the app's search reads
 * "self-" + line end + "contained".
 */
type Prepared = {
  text: string;
  start: number[] | null;
  end: number[] | null;
  joints: number[];
};
function prepare(text: string): Prepared {
  const composed = text.normalize("NFC") === text;
  if (composed && !MAY_HYPHEN.test(text))
    return { text: fold(text), start: null, end: null, joints: [] };
  let out = "";
  let start: number[] = [];
  let end: number[] = [];
  if (composed) {
    out = fold(text);
    for (let i = 0; i < text.length; i++) {
      start.push(i);
      end.push(i + 1);
    }
  } else {
    const pieces = graphemes
      ? Array.from(graphemes.segment(text), ({ segment, index }) => ({
          segment,
          index,
        }))
      : Array.from(text.matchAll(/\P{M}\p{M}*|\p{M}+/gu), (each) => ({
          segment: each[0],
          index: each.index,
        }));
    for (const { segment, index } of pieces) {
      const made = segment.normalize("NFC");
      out += made;
      for (let i = 0; i < made.length; i++) {
        start.push(index);
        end.push(index + segment.length);
      }
    }
    // Lower-cased whole once composed, so a letter's case can follow its neighbours (a final sigma).
    out = fold(out);
  }
  const joints: number[] = [];
  if (MAY_HYPHEN.test(out)) {
    let joined = "";
    const keptStart: number[] = [];
    const keptEnd: number[] = [];
    let from = 0;
    const keep = (to: number) => {
      joined += out.slice(from, to);
      for (let i = from; i < to; i++) {
        keptStart.push(start[i]!);
        keptEnd.push(end[i]!);
      }
    };
    for (const hyphen of out.matchAll(LINE_HYPHEN)) {
      keep(hyphen.index);
      // A soft hyphen only ever breaks a word; any other may also stand between two.
      if (hyphen[0][0] !== "\u00AD") joints.push(joined.length);
      from = hyphen.index + hyphen[0].length;
    }
    keep(out.length);
    out = joined;
    start = keptStart;
    end = keptEnd;
  }
  return { text: out, start, end, joints };
}

/** Matches per kind already in a find's list, so each kind stops at `MAX_MATCHES`. */
const counts = new WeakMap<
  FileMatch[],
  Record<"tight" | "inside" | "apart", number>
>();

/**
 * Add every match of `query` in `text` to `into`, as matches at `at`: the words together at word
 * starts, and the fallbacks marked `loose`. False once the find is full.
 *
 * @example
 * const matches: FileMatch[] = [];
 * pages.every((page, at) => addMatches(page, "fade", at, matches));
 */
export function addMatches(
  text: string,
  query: string,
  at: number,
  into: FileMatch[],
): boolean {
  const { typed, words, apart } = compile(query);
  if (!typed) return true;
  let count = counts.get(into);
  if (!count) counts.set(into, (count = { tight: 0, inside: 0, apart: 0 }));
  if (count.tight >= MAX_MATCHES) return false;
  const prepared = prepare(text);
  const read = prepared.text;
  const found: FileMatch[] = [];
  // The joined reading's matches of each kind, in order: one the split reading finds over the same
  // place is the same match, once. `seen` walks them, as the split reading's come in order too.
  const first = { tight: [] as number[], inside: [], apart: [] } as Record<
    "tight" | "inside" | "apart",
    number[]
  >;
  const seen = { tight: 0, inside: 0, apart: 0 };
  const add = (
    from: number,
    to: number,
    loose?: FileMatch["loose"],
    split = false,
  ) => {
    const kind = loose ?? "tight";
    if (count[kind] >= MAX_MATCHES || to <= from) return;
    const known = first[kind];
    if (split) {
      while (seen[kind] < known.length && known[seen[kind] + 1]! <= from)
        seen[kind] += 2;
      if (seen[kind] < known.length && known[seen[kind]]! < to) return;
    } else known.push(from, to);
    count[kind]++;
    const start = prepared.start?.[from] ?? from;
    let end = prepared.end?.[to - 1] ?? to;
    // A match that ends on a letter ends after its marks, so it never cuts a grapheme.
    TAIL.lastIndex = end;
    end += TAIL.exec(text)?.[0].length ?? 0;
    found.push({ at, start, end, ...(loose && { loose }) });
  };
  if (words.length) {
    // Each word's start and end, read once.
    const joined: number[] = [];
    for (const word of read.matchAll(WORD))
      joined.push(word.index, word.index + word[0].length);
    // The other reading of a hyphen at a line end: a word ends there too, as the app's search
    // reads it, so "self contained" finds "self-" + line end + "contained" as "selfcontained" does.
    const readings = [joined];
    if (prepared.joints.length) {
      const split: number[] = [];
      let joint = 0;
      for (let token = 0; token < joined.length; token += 2) {
        let from = joined[token]!;
        const to = joined[token + 1]!;
        while (
          joint < prepared.joints.length &&
          prepared.joints[joint]! <= from
        )
          joint++;
        for (
          ;
          joint < prepared.joints.length && prepared.joints[joint]! < to;
          joint++
        ) {
          split.push(from, prepared.joints[joint]!);
          from = prepared.joints[joint]!;
        }
        split.push(from, to);
      }
      readings.push(split);
    }
    for (const bounds of readings) {
      const split = bounds !== joined;
      const begins = (token: number, word: string) =>
        bounds[2 * token + 1]! - bounds[2 * token]! >= word.length &&
        read.startsWith(word, bounds[2 * token]!);
      const tokens = bounds.length / 2;
      // The words together, each the start of a word that follows the last.
      for (let token = 0; token + words.length <= tokens; token++) {
        if (!words.every((word, k) => begins(token + k, word))) continue;
        const last = token + words.length - 1;
        add(
          bounds[2 * token]!,
          bounds[2 * last]! + words.at(-1)!.length,
          undefined,
          split,
        );
        token = last;
      }
      // Each word on its own.
      if (apart.length)
        for (let token = 0; token < tokens; token++) {
          const word = apart.find((each) => begins(token, each));
          if (word)
            add(
              bounds[2 * token]!,
              bounds[2 * token]! + word.length,
              "apart",
              split,
            );
        }
    }
  }
  // The query as typed, inside words.
  for (
    let start = read.indexOf(typed);
    start !== -1;
    start = read.indexOf(typed, start + typed.length)
  )
    add(start, start + typed.length, "inside");
  // In reading order, whatever kind each is.
  found.sort((a, b) => a.start - b.start);
  into.push(...found);
  return count.tight < MAX_MATCHES;
}

/**
 * The matches a find shows, of all it found: the words together at word starts; once the whole
 * file is read without one, the query inside words; then each word on its own.
 */
function shownOf(all: readonly FileMatch[], busy: boolean): FileMatch[] {
  const tight = all.filter((match) => !match.loose);
  if (tight.length || busy) return tight;
  const inside = all.filter((match) => match.loose === "inside");
  return inside.length
    ? inside
    : all.filter((match) => match.loose === "apart");
}

const ALL = "vs-file-find";
const CURRENT = "vs-file-find-current";
/**
 * Tints, not fills. The current match is the stronger tint over an underline, so it is told apart
 * without its colour: in the page's ink on a themed ground, and in `ink`'s dark on a PDF's page,
 * which stays white in both themes. A PDF's words are in the picture under the text the highlight
 * paints, so its marks are a highlighter's (`paper-mark`, pale for the others) multiplied over
 * the page: the words under them keep their black.
 */
const PAINT = `::highlight(${ALL}){background-color:color-mix(in oklab,var(--tag-yellow) 25%,transparent)}::highlight(${CURRENT}){background-color:color-mix(in oklab,var(--tag-yellow) 55%,transparent);text-decoration:underline 2px var(--foreground)}[data-slot=file-viewer-pdf-text]{mix-blend-mode:multiply}[data-slot=file-viewer-pdf-text] ::highlight(${ALL}){background-color:color-mix(in oklab,var(--paper-mark) 45%,transparent)}[data-slot=file-viewer-pdf-text] ::highlight(${CURRENT}){background-color:var(--paper-mark);text-decoration-color:var(--ink)}.dark [data-slot=file-viewer-pdf-text] ::highlight(${CURRENT}){text-decoration-color:var(--ink-foreground)}`;

/** Every open stage's (or page's) ranges: the two highlight names are the document's own. */
const painted = new Map<string, { all: Range[]; current: Range[] }>();
function repaint() {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  for (const [name, key] of [
    [ALL, "all"],
    [CURRENT, "current"],
  ] as const) {
    const ranges = [...painted.values()].flatMap((entry) => entry[key]);
    if (!ranges.length) {
      CSS.highlights.delete(name);
      continue;
    }
    const highlight = new Highlight(...ranges);
    if (key === "current") highlight.priority = 1;
    CSS.highlights.set(name, highlight);
  }
}

/**
 * Paint `all` and, over them, `current`, until they change or the caller unmounts.
 *
 * @example
 * const paint = useFindPaint();
 * React.useEffect(() => paint(ranges, current), [paint, ranges, current]);
 */
export function useFindPaint() {
  const id = React.useId();
  const paint = React.useCallback(
    (all: Range[], current: Range[]) => {
      if (!all.length && !current.length && !painted.has(id)) return;
      if (all.length || current.length) painted.set(id, { all, current });
      else painted.delete(id);
      repaint();
    },
    [id],
  );
  React.useEffect(() => () => paint([], []), [paint]);
  return paint;
}

/** Where a find stands: the words, the matches so far and the one it is on. */
export interface FileFind {
  open: boolean;
  query: string;
  matches: readonly FileMatch[];
  /** The match the find is on, by index; -1 while it is on none (none yet, or none where it opened). */
  current: number;
  /** Still reading: more matches may follow. */
  busy: boolean;
  /**
   * It opened with the host's words at a place that doesn't hold them: it stays there, and the
   * matches elsewhere wait for the arrows.
   */
  elsewhere: boolean;
  /** It opened with the host's words, and the reader hasn't opened it since. */
  seeded: boolean;
  /** Counts the reader's own asks for Find (the button, Ctrl/Cmd+F): each one focuses the field. */
  asked: number;
  show: () => void;
  close: () => void;
  setQuery: (query: string) => void;
  step: (by: 1 | -1) => void;
}

/**
 * Words a find opens with, from the host: where search found them. `at` is the page or slide
 * (0-based) the file opens at; the find lands on its first match there, and on none when it has
 * none. Without `at` it lands on the first match from the top.
 */
/**
 * Words a find opens with. `at`: the page, slide or line (from 0) they must land on, saying so
 * when it doesn't hold them. `from`: where to look from when they needn't land there, such as the
 * slide the reader is on; the top when absent.
 */
export type FindSeed = {
  words?: string | null;
  at?: number | null;
  from?: number | null;
};

/**
 * A find's state over `search`, which reads the text and reports matches as they come (a PDF's
 * pages one by one). A new search aborts the last; the first match in reading order from
 * `startAt()` is the one it opens on. With `seed` it opens with those words; the seed is read when
 * the hook mounts, so a host seeds again by keying the part that holds it. A search may wait for
 * `more()` before reading on: it resolves when the reader steps on past the last match found, and
 * the find then moves to the next match as it comes.
 */
export function useFileFind(
  search: (
    query: string,
    report: (matches: FileMatch[], done: boolean) => void,
    signal: AbortSignal,
    /** Where the find opens from (a page or line, 0-based): a search reads there first. */
    from: number,
    /** Resolves when the reader steps on past the last match found while the search reads. */
    more: () => Promise<void>,
  ) => void,
  startAt: () => number,
  seed?: FindSeed,
): FileFind {
  // Read once: a host seeds again by keying the stage that holds the find.
  const [{ words: seedWords, at: seedAt, from: seedFrom }] = React.useState<{
    words: string;
    at: number | null;
    from: number;
  }>(() => ({
    words: seed?.words?.trim() ?? "",
    at: seed?.at ?? null,
    from: seed?.from ?? 0,
  }));
  const [open, setOpen] = React.useState(seedWords !== "");
  const [query, setQueryState] = React.useState(seedWords);
  // Where a seeded find must land, until the reader types or closes it.
  const [held, setHeld] = React.useState<{
    at: number | null;
    from: number;
  } | null>(seedWords ? { at: seedAt, from: seedFrom } : null);
  const [seeded, setSeeded] = React.useState(seedWords !== "");
  const [found, setFound] = React.useState<{
    matches: FileMatch[];
    busy: boolean;
    // A seeded find is searching from its first frame, not saying "No matches".
  }>({ matches: [], busy: seedWords !== "" });
  // Null until the reader steps: the find then sits on the first match from where they are.
  // Kept as the match itself, not its number: matches read later (a PDF's earlier pages, read
  // after the page it opened at) come in before it and move the numbers, never the place.
  const [picked, setPicked] = React.useState<FileMatch | null>(null);
  const [from, setFrom] = React.useState(0);
  const startRef = React.useRef(startAt);
  React.useLayoutEffect(() => {
    startRef.current = startAt;
  });
  const [asked, setAsked] = React.useState(0);
  /** The search's `more`: wakes it, or tells it to read on when it next asks. */
  const moreRef = React.useRef<() => void>(() => {});
  /** The match the reader stepped on from while the next was still to be read. */
  const [onward, setOnward] = React.useState<FileMatch | null>(null);
  const words = open ? query.trim() : "";
  const holding = held !== null;
  const heldAt = held?.at ?? null;
  const heldFrom = held?.from ?? 0;
  React.useEffect(() => {
    // A seeded find reads from where it must land, or from where it was told to look; the
    // reader's from their place.
    const start = holding ? (heldAt ?? heldFrom) : startRef.current();
    setPicked(null);
    setOnward(null);
    setFrom(start);
    setFound({ matches: [], busy: words !== "" });
    if (!words) return;
    const controller = new AbortController();
    let wake: (() => void) | null = null;
    let wanted = false;
    moreRef.current = () => {
      if (wake) wake();
      else wanted = true;
      wake = null;
    };
    try {
      search(
        words,
        (matches, done) => {
          if (!controller.signal.aborted)
            setFound({ matches: [...matches], busy: !done });
        },
        controller.signal,
        start,
        () =>
          new Promise<void>((resolve) => {
            if (wanted) {
              wanted = false;
              resolve();
            } else wake = resolve;
          }),
      );
    } catch {
      // A search that fails has found nothing; it never stays on "Searching…".
      setFound({ matches: [], busy: false });
    }
    return () => controller.abort();
  }, [words, search, holding, heldAt, heldFrom]);
  const { busy } = found;
  const matches = React.useMemo(
    () => shownOf(found.matches, busy),
    [found.matches, busy],
  );
  const first = matches.findIndex((match) => match.at >= from);
  const landed =
    held && heldAt !== null
      ? // A seeded find lands only where it opened: a scan, or a file changed since it was read,
        // stays on its page and says so.
        first !== -1 && matches[first]!.at === heldAt
        ? first
        : -1
      : // Back to the start only once the rest has been read and has none.
        first === -1 && busy && matches.length
        ? -1
        : Math.max(0, first);
  const pickedAt = picked
    ? matches.findIndex(
        (match) =>
          match.at === picked.at &&
          match.start === picked.start &&
          match.end === picked.end,
      )
    : -1;
  const current = Math.min(
    pickedAt !== -1 ? pickedAt : landed,
    Math.max(0, matches.length - 1),
  );
  // Stepped on past the last match found: the next one read, or back to the first once all is read.
  React.useEffect(() => {
    if (!onward) return;
    const at = matches.findIndex(
      (match) =>
        match.at === onward.at &&
        match.start === onward.start &&
        match.end === onward.end,
    );
    const next = matches[at + 1];
    if (next && at !== -1) {
      setPicked(next);
      setOnward(null);
    } else if (!busy) {
      setPicked(matches[0] ?? null);
      setOnward(null);
    }
  }, [onward, matches, busy]);
  return {
    open,
    query,
    matches,
    current,
    busy,
    elsewhere: held !== null && current === -1 && !busy && matches.length > 0,
    seeded,
    asked,
    show: React.useCallback(() => {
      setOpen(true);
      setSeeded(false);
      setAsked((times) => times + 1);
    }, []),
    close: React.useCallback(() => {
      setOpen(false);
      setHeld(null);
      setSeeded(false);
    }, []),
    // Words the reader edits are a find of their own, from where they are.
    setQuery: React.useCallback((next: string) => {
      setQueryState(next);
      setHeld(null);
      setSeeded(false);
    }, []),
    step: (by) => {
      const { length } = matches;
      if (!length) return;
      // From no match, the next is the first after the reader's place and the previous the last
      // before it.
      // On past the last match found while the rest is still to be read: read on, then move. Once
      // only: a second press while it reads would read on past the next match too.
      if (onward) return;
      if (
        busy &&
        by === 1 &&
        (current === -1 ? first === -1 : current === length - 1)
      ) {
        setOnward(matches[current === -1 ? length - 1 : current] ?? null);
        moreRef.current();
        return;
      }
      const next =
        current === -1
          ? by === 1
            ? Math.max(0, first)
            : ((first === -1 ? length : first) - 1 + length) % length
          : (current + by + length) % length;
      setPicked(matches[next] ?? null);
    },
  };
}

/**
 * The find bar over a stage's top end; the reader's focus goes back to the stage when it closes.
 *
 * @example
 * <FileViewerFindBar find={find} stage={stageRef} />
 */
export function FileViewerFindBar({
  find,
  stage,
  unit = "page",
}: {
  find: FileFind;
  stage: React.RefObject<HTMLElement | null>;
  /** What the stage opens at, for "No matches on this page". @default "page" */
  unit?: "page" | "slide";
}) {
  // The reader asking for Find focuses its field, open already or not (a phone's keyboard, say).
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const askedRef = React.useRef(find.asked);
  React.useEffect(() => {
    if (askedRef.current === find.asked) return;
    askedRef.current = find.asked;
    barRef.current?.querySelector("input")?.focus();
  }, [find.asked]);
  if (!find.open) return null;
  const { matches, current, busy, query } = find;
  const full = matches.length >= MAX_MATCHES;
  const close = () => {
    find.close();
    stage.current?.focus({ preventScroll: true });
  };
  const status = !query.trim()
    ? undefined
    : matches.length && current >= 0
      ? `${current + 1} of ${matches.length.toLocaleString()}${full || busy ? "+" : ""}`
      : busy
        ? "Searching…"
        : find.elsewhere
          ? `No matches on this ${unit}`
          : "No matches";
  // Words the host opened the find with don't open a phone's keyboard: the reader came to read.
  const typing =
    !find.seeded ||
    typeof window === "undefined" ||
    !window.matchMedia("(pointer: coarse)").matches;
  return (
    <>
      <style href="file-viewer-find" precedence="default">
        {PAINT}
      </style>
      <div
        ref={barRef}
        className="contents"
        // Escape anywhere in the bar closes the find, not the viewer around it.
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.stopPropagation();
          close();
        }}
      >
        <DocumentLayoutFindBar
          autoFocus={typing}
          label="Find in this file"
          value={query}
          onValueChange={find.setQuery}
          status={status}
          hasMatches={matches.length > 0}
          onPrevious={() => find.step(-1)}
          onNext={() => find.step(1)}
          onClose={close}
          className="pointer-events-none absolute inset-x-2 top-0 z-20 mx-0 bg-transparent [&_[data-slot=input-group]]:pointer-events-auto [&_[data-slot=input-group]]:bg-popover"
        />
      </div>
    </>
  );
}
