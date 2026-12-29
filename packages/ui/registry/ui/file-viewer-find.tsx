// @vegastack file-viewer@0.226.0 sha256-BuQfVLzSTgABEvN1KA/TcQyNPYM2GXVYTa5g42+3pd8=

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
 * One match: the line or page it is in (0-based) and its characters there. `loose` marks a match
 * of a fallback: `"inside"` the query as typed inside a word, `"apart"` one of its words on its
 * own. A find shows those only when no match has the words together at word starts.
 */
export type FileMatch = {
  at: number;
  start: number;
  end: number;
  loose?: "inside" | "apart";
};

/** A find stops counting here: past it the words are too common to step through. */
export const MAX_MATCHES = 1_000;

/** Lower-cased with every character kept in its place: "İ" alone would lower to two. */
const fold = (text: string) => {
  const lower = text.toLowerCase();
  return lower.length === text.length
    ? lower
    : Array.from(text, (char) => char.toLowerCase().slice(0, char.length)).join(
        "",
      );
};

const LETTER = "\\p{L}\\p{M}\\p{N}";
/** A hyphen at a line end: the word goes on on the next line. */
const LINE_HYPHEN = "[-\\u00AD\\u2010\\u2011][ \\t\\r]*\\n\\s*";
/**
 * A query word, any of whose letters a hyphen at a line end may split. Its characters are letters,
 * marks and digits only (the query was cut at everything else), so none needs escaping.
 */
const wordPattern = (word: string) =>
  Array.from(word).join(`(?:${LINE_HYPHEN})?`);
const WORD_START = `(?<![${LETTER}])`;
/** The rest of a word that started with the query's word, over a line end's hyphen too. */
const WORD_REST = `(?:[${LETTER}]|${LINE_HYPHEN}(?=[${LETTER}]))*`;

/** A query, compiled once for every page or line it is matched in. */
type Compiled = {
  /** The words together, each at a word start. Null when the query has no words ("%"). */
  together: RegExp | null;
  /** The query as typed, lower-cased. */
  typed: string;
  /** Each word on its own, when there are several. */
  apart: RegExp | null;
};
const compiled = new Map<string, Compiled>();
function compile(query: string): Compiled {
  const known = compiled.get(query);
  if (known) return known;
  const typed = fold(query.normalize("NFC")).trim();
  const words = typed.split(new RegExp(`[^${LETTER}]+`, "u")).filter(Boolean);
  const together = words.length
    ? new RegExp(
        WORD_START +
          words
            .map((word, index) =>
              index < words.length - 1
                ? `${wordPattern(word)}${WORD_REST}[^${LETTER}]+?`
                : wordPattern(word),
            )
            .join(""),
        "gu",
      )
    : null;
  const apart =
    words.length > 1
      ? new RegExp(
          `${WORD_START}(?:${[...new Set(words)]
            .sort((a, b) => b.length - a.length)
            .map(wordPattern)
            .join("|")})`,
          "gu",
        )
      : null;
  const entry = { together, typed, apart };
  // A few recent queries: each keystroke compiles one.
  if (compiled.size > 32) compiled.clear();
  compiled.set(query, entry);
  return entry;
}

/** `text` in NFC and lower case, with where each of its characters was in `text` (null: the same). */
function prepare(text: string): { text: string; from: number[] | null } {
  const composed = text.normalize("NFC");
  if (composed === text) return { text: fold(text), from: null };
  // A letter and its marks compose on their own: each keeps its place, at its start.
  let out = "";
  const from: number[] = [];
  for (const { 0: group, index } of text.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const made = group.normalize("NFC");
    for (let i = 0; i < made.length; i++)
      from.push(made === group ? index + i : index);
    out += made;
  }
  from.push(text.length);
  return { text: fold(out), from };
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
 * lines.every((line, at) => addMatches(line, "fade", at, matches));
 */
export function addMatches(
  text: string,
  query: string,
  at: number,
  into: FileMatch[],
): boolean {
  const { together, typed, apart } = compile(query);
  if (!typed) return true;
  let count = counts.get(into);
  if (!count) counts.set(into, (count = { tight: 0, inside: 0, apart: 0 }));
  if (count.tight >= MAX_MATCHES) return false;
  const prepared = prepare(text);
  const place = (index: number) => prepared.from?.[index] ?? index;
  const found: FileMatch[] = [];
  const add = (start: number, end: number, loose?: FileMatch["loose"]) => {
    const kind = loose ?? "tight";
    if (count[kind] >= MAX_MATCHES) return;
    count[kind]++;
    found.push({
      at,
      start: place(start),
      end: place(end),
      ...(loose && { loose }),
    });
  };
  if (together)
    for (const match of prepared.text.matchAll(together))
      add(match.index, match.index + match[0].length);
  for (
    let start = prepared.text.indexOf(typed);
    start !== -1;
    start = prepared.text.indexOf(typed, start + typed.length)
  )
    add(start, start + typed.length, "inside");
  if (apart)
    for (const match of prepared.text.matchAll(apart))
      add(match.index, match.index + match[0].length, "apart");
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
 * Tints, not fills: a PDF's words are in the picture under the text the highlight paints. The
 * current match is the stronger tint over an underline, so it is told apart without its colour: in
 * the page's ink on a themed ground, and in `ink`'s dark on a PDF's page, which stays white in both
 * themes.
 */
const PAINT = `::highlight(${ALL}){background-color:color-mix(in oklab,var(--tag-yellow) 25%,transparent)}::highlight(${CURRENT}){background-color:color-mix(in oklab,var(--tag-yellow) 55%,transparent);text-decoration:underline 2px var(--foreground)}[data-slot=file-viewer-pdf-text] ::highlight(${CURRENT}){text-decoration-color:var(--ink)}.dark [data-slot=file-viewer-pdf-text] ::highlight(${CURRENT}){text-decoration-color:var(--ink-foreground)}`;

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
  show: () => void;
  close: () => void;
  setQuery: (query: string) => void;
  step: (by: 1 | -1) => void;
}

/**
 * Words a find opens with, from the host: where search found them. `at` is the page or slide
 * (0-based) the file opens at; the find lands on its first match there, and on none when it has
 * none. Without `at` it lands on the first match from the reader's place.
 */
export type FindSeed = { words?: string | null; at?: number | null };

/**
 * A find's state over `search`, which reads the text and reports matches as they come (a PDF's
 * pages one by one). A new search aborts the last; the first match in reading order from
 * `startAt()` is the one it opens on. With `seed` it opens with those words; the seed is read when
 * the hook mounts, so a host seeds again by keying the part that holds it.
 */
export function useFileFind(
  search: (
    query: string,
    report: (matches: FileMatch[], done: boolean) => void,
    signal: AbortSignal,
  ) => void,
  startAt: () => number,
  seed?: FindSeed,
): FileFind {
  // Read once: a host seeds again by keying the stage that holds the find.
  const [{ words: seedWords, at: seedAt }] = React.useState(() => ({
    words: seed?.words?.trim() ?? "",
    at: seed?.at ?? null,
  }));
  const [open, setOpen] = React.useState(seedWords !== "");
  const [query, setQueryState] = React.useState(seedWords);
  // Where a seeded find must land, until the reader types or closes it.
  const [held, setHeld] = React.useState<{ at: number | null } | null>(
    seedWords ? { at: seedAt } : null,
  );
  const [seeded, setSeeded] = React.useState(seedWords !== "");
  const [found, setFound] = React.useState<{
    matches: FileMatch[];
    busy: boolean;
  }>({ matches: [], busy: false });
  // Null until the reader steps: the find then sits on the first match from where they are.
  const [picked, setPicked] = React.useState<number | null>(null);
  const [from, setFrom] = React.useState(0);
  const startRef = React.useRef(startAt);
  React.useLayoutEffect(() => {
    startRef.current = startAt;
  });
  const words = open ? query.trim() : "";
  const heldAt = held?.at ?? null;
  React.useEffect(() => {
    setPicked(null);
    setFrom(heldAt ?? startRef.current());
    setFound({ matches: [], busy: words !== "" });
    if (!words) return;
    const controller = new AbortController();
    search(
      words,
      (matches, done) => {
        if (!controller.signal.aborted)
          setFound({ matches: [...matches], busy: !done });
      },
      controller.signal,
    );
    return () => controller.abort();
  }, [words, search, heldAt]);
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
  const current = Math.min(picked ?? landed, Math.max(0, matches.length - 1));
  return {
    open,
    query,
    matches,
    current,
    busy,
    elsewhere: held !== null && current === -1 && !busy && matches.length > 0,
    seeded,
    show: React.useCallback(() => {
      setOpen(true);
      setSeeded(false);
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
      if (current === -1)
        setPicked(
          by === 1
            ? Math.max(0, first)
            : ((first === -1 ? length : first) - 1 + length) % length,
        );
      else setPicked((current + by + length) % length);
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
