// @vegastack file-viewer@0.190.0 sha256-NYBvfEwbztsY5NCXIGYXpgks2/pkzV3UDBQmf+7VqdI=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import { DocumentLayoutFindBar } from "@/components/ui/document-layout-tools";

/* ---
Find inside a file, for the viewer's PDF and code stages (loaded with them): the matching, the
highlights over the text (the CSS Custom Highlight API, so no text node is split) and the bar.
--- */

/** One match: the line or page it is in (0-based) and its characters there. */
export type FileMatch = { at: number; start: number; end: number };

/** A find stops counting here: past it the words are too common to step through. */
const MAX_MATCHES = 1_000;

/** Lower-cased with every character kept in its place: "İ" alone would lower to two. */
const fold = (text: string) => {
  const lower = text.toLowerCase();
  return lower.length === text.length
    ? lower
    : Array.from(text, (char) => char.toLowerCase().slice(0, char.length)).join(
        "",
      );
};

/**
 * Add every match of `query` in `text` to `into`, as matches at `at`. False once the find is full.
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
  const needle = fold(query);
  if (!needle) return true;
  const haystack = fold(text);
  for (
    let start = haystack.indexOf(needle);
    start !== -1;
    start = haystack.indexOf(needle, start + needle.length)
  ) {
    if (into.length >= MAX_MATCHES) return false;
    into.push({ at, start, end: start + needle.length });
  }
  return true;
}

const ALL = "vs-file-find";
const CURRENT = "vs-file-find-current";
/** Tints, not fills: a PDF's words are in the picture under the text the highlight paints. */
const PAINT = `::highlight(${ALL}){background-color:color-mix(in oklab,var(--warning) 25%,transparent)}::highlight(${CURRENT}){background-color:color-mix(in oklab,var(--warning) 55%,transparent)}`;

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
  /** The match the find is on, by index; -1 while the only matches so far are before the reader. */
  current: number;
  /** Still reading: more matches may follow. */
  busy: boolean;
  show: () => void;
  close: () => void;
  setQuery: (query: string) => void;
  step: (by: 1 | -1) => void;
}

/**
 * A find's state over `search`, which reads the text and reports matches as they come (a PDF's
 * pages one by one). A new search aborts the last; the first match in reading order from
 * `startAt()` is the one it opens on.
 */
export function useFileFind(
  search: (
    query: string,
    report: (matches: FileMatch[], done: boolean) => void,
    signal: AbortSignal,
  ) => void,
  startAt: () => number,
): FileFind {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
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
  React.useEffect(() => {
    setPicked(null);
    setFrom(startRef.current());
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
  }, [words, search]);
  const { matches, busy } = found;
  const first = matches.findIndex((match) => match.at >= from);
  // Back to the start only once the rest has been read and has none.
  const current = Math.min(
    picked ??
      (first === -1 && busy && matches.length ? -1 : Math.max(0, first)),
    Math.max(0, matches.length - 1),
  );
  return {
    open,
    query,
    matches,
    current,
    busy,
    show: React.useCallback(() => setOpen(true), []),
    close: React.useCallback(() => setOpen(false), []),
    setQuery,
    step: (by) => {
      const { length } = matches;
      if (length)
        setPicked(
          (Math.max(current, by === 1 ? -1 : 0) + by + length) % length,
        );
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
}: {
  find: FileFind;
  stage: React.RefObject<HTMLElement | null>;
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
        : "No matches";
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
          autoFocus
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

/**
 * The floating bar of a stage's own controls, over its bottom edge.
 *
 * @example
 * <StageToolbar><Button size="icon-sm" aria-label="Zoom in">…</Button></StageToolbar>
 */
export function StageToolbar({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] z-10 flex justify-center">
      <div
        {...props}
        className={cn(
          "pointer-events-auto flex items-center gap-1 rounded-capsule border border-popover-border surface-popup bg-popover/90 corner-scope p-1 text-popover-foreground shadow-md backdrop-blur-sm",
          className,
        )}
      />
    </div>
  );
}
