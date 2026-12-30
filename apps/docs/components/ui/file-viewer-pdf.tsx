// @vegastack file-viewer@0.231.6 sha256-5/Q8r2nqwEPaWV5LQ3ok0hQ15Tu8PoNi0dwbP+AlDkQ=

"use client";

import * as React from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@vegastack/design";
import { LockIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  addMatches,
  FileViewerFindBar,
  useFileFind,
  useFindPaint,
  type FileMatch,
  type FindSeed,
} from "@/components/ui/file-viewer-find";
import {
  FindAction,
  PaperSketch,
  StageActions,
  StageCount,
  StageDivider,
  StageToolbar,
  StageZoom,
  useStageZoom,
} from "@/components/ui/file-viewer-stage";
import { loadPdfjs, openPdf } from "@/components/ui/open-pdf";
import { Input } from "@/components/ui/input";

/* ---
The PDF half of `FileViewer`, in its own file so pdf.js loads only when a PDF is shown:
`file-viewer.tsx` imports this module through `React.lazy`, and `open-pdf.ts` imports
`pdfjs-dist` dynamically on mount and opens the document.

The document loads with range requests, so opening page 1 of a 40 MB drawing set fetches the first
chunks, not the file. Pages render into canvases at `devicePixelRatio` in a vertical scroller,
windowed: only the pages in view and one either side are drawn; the rest are placeholders sized
from page 1 until they are read (a drawing set mixes sheet sizes), so the scrollbar is close from
the start. Fit-width is zoom 1 — the scroller's width, capped at a reader's page width (920px) so a
wide screen shows the page centred on the dark stage, and a sheet wider than page 1 shrinks to fit;
the toolbar and +/−/0 step it from there.

Over each canvas sits the page's own text, transparent (pdf.js's `TextLayer`), so its words select,
copy, are read aloud and are found, and its links as real links. A locked file asks for its
password here; it is handed to pdf.js and forgotten when the file closes.
--- */

/** Props for the lazily loaded PDF stage. Internal to `FileViewer`. */
export interface FileViewerPdfProps {
  /** Inline-disposition, range-capable URL of the PDF, on the app's own origin. */
  src: string;
  /** File name, for the pages' accessible labels. */
  name: string;
  /** The viewer's zoom command slot: +/−/0 on the keyboard call it. */
  zoomRef: React.RefObject<((op: "in" | "out" | "reset") => void) | null>;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /** Called with pdf.js's error when the document cannot be loaded; the viewer says why. */
  onError: (error: unknown) => void;
  /** Shown until page 1 is ready (the preview image or a spinner). */
  loading: React.ReactNode;
  /**
   * The reader may turn the pages. Off for a document made from a Word file: its pages are upright.
   * @default true
   */
  turns?: boolean;
  /** Called with the page count, once it is known. @default undefined */
  onPages?: (count: number) => void;
  /**
   * The page it opens at, from 1, already in place on the first frame; past the end, the last.
   * @default 1
   */
  startAt?: number | null;
  /**
   * Words Find opens with, landing on their first match on the page it opens at, or on none when
   * that page doesn't hold them. @default undefined
   */
  find?: string | null;
}

/**
 * Draw a PDF's first page into `canvas`, `width` CSS pixels wide (at the screen's pixel ratio),
 * over range requests; resolves to the page count. Rejects with pdf.js's error when the file can't
 * be read (`previewFailureReason` puts it in words). For `FilePreview`'s thumbnail.
 *
 * @example
 * const { pages } = await renderPdfFirstPage("/api/files/f1/content", canvas, 96, signal);
 */
export async function renderPdfFirstPage(
  src: string,
  canvas: HTMLCanvasElement,
  width: number,
  signal: AbortSignal,
): Promise<{ pages: number }> {
  const aborted = () => new DOMException("Aborted", "AbortError");
  await loadPdfjs();
  // A preview that moved on while pdf.js loaded never fetches or paints.
  if (signal.aborted) throw aborted();
  const task = await openPdf({ url: src });
  if (signal.aborted) {
    void task.destroy();
    throw aborted();
  }
  let render: { cancel: () => void } | undefined;
  const stop = () => {
    render?.cancel();
    void task.destroy();
  };
  signal.addEventListener("abort", stop, { once: true });
  try {
    const pdf = await task.promise;
    const page = await pdf.getPage(1);
    if (signal.aborted) throw aborted();
    const scale = width / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({
      scale: scale * (window.devicePixelRatio || 1),
    });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const drawing = page.render({ canvas, viewport });
    render = drawing;
    await drawing.promise;
    if (signal.aborted) throw aborted();
    return { pages: pdf.numPages };
  } finally {
    signal.removeEventListener("abort", stop);
    void task.destroy();
  }
}

/** The zooms a page or slide steps through; 1 is its fitted size. */
export const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const;
const PAGE_GAP = 16;
const PAD = 16;
/** Pages drawn past each end of the ones in view. */
const OVERSCAN = 1;
/** Fit-width stops at a reader's page width: a wide screen shows the page centred on the dark stage. */
const MAX_FIT_WIDTH = 920;
/** The largest canvas every browser draws (iOS Safari shows a bigger one blank): 4096 × 4096. */
const MAX_CANVAS_PIXELS = 4096 * 4096;

/** A page's size at scale 1, before the reader's own rotation. */
export type PageSize = { width: number; height: number };
type PageLink = {
  /** Its box, in percent of the page. */
  box: { left: string; top: string; width: string; height: string };
  url?: string;
  dest?: unknown;
};
type TextContent = Awaited<
  ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["getTextContent"]>
>;
/**
 * A page's words as one string, with where each of pdf.js's text items starts in it. A line ends
 * in a line break, so find can join a word a hyphen splits over two lines.
 */
function pageTextOf(content: TextContent): { text: string; starts: number[] } {
  let text = "";
  const starts: number[] = [];
  for (const item of content.items) {
    if (!("str" in item)) continue;
    starts.push(text.length);
    text += item.str + (item.hasEOL ? "\n" : "");
  }
  return { text, starts };
}

/**
 * What pdf.js's `TextLayer` leaves to a stylesheet: it writes each run's place, font height and
 * stretch as custom properties on it, over the defaults here; these rules turn them into boxes over
 * the drawn glyphs.
 */
const TEXT_LAYER = `
[data-slot=file-viewer-pdf-text]{--min-font-size:1;--total-scale-factor:calc(var(--page-scale)*var(--user-unit,1));position:absolute;top:0;left:0;overflow:clip;line-height:1;text-align:initial;letter-spacing:normal;word-spacing:normal;transform-origin:0 0;text-size-adjust:none;-webkit-text-size-adjust:none;forced-color-adjust:none;--text-scale:calc(var(--total-scale-factor)*var(--min-font-size))}
[data-slot=file-viewer-pdf-text][data-main-rotation="90"]{transform:rotate(90deg) translateY(-100%)}
[data-slot=file-viewer-pdf-text][data-main-rotation="180"]{transform:rotate(180deg) translate(-100%,-100%)}
[data-slot=file-viewer-pdf-text][data-main-rotation="270"]{transform:rotate(270deg) translateX(-100%)}
[data-slot=file-viewer-pdf-text] :is(span,br){position:absolute;color:transparent;white-space:pre;cursor:text;user-select:text;-webkit-user-select:text;transform-origin:0 0}
[data-slot=file-viewer-pdf-text] span{--font-height:0;--rotate:0deg;--scale-x:1;font-size:calc(var(--text-scale)*var(--font-height));transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(calc(1/var(--min-font-size)))}
[data-slot=file-viewer-pdf-text] ::selection{color:transparent;background:color-mix(in oklab,var(--info) 35%,transparent)}
`;

/** A PDF once it is open: the document and its first page's size. */
export type OpenedPdf = { pdf: PDFDocumentProxy; first: PageSize };

/**
 * Open the PDF at `src` for as long as the caller is mounted. `prompt` is the password form while
 * the file is locked; `reopen` opens it anew, which is the only way to ask again for a page that
 * didn't arrive (pdf.js never does), with what is on screen kept.
 *
 * @example
 * const { doc, prompt, reopen } = usePdf(src, onError);
 */
export function usePdf(
  src: string,
  onError: (error: unknown) => void,
): { doc: OpenedPdf | null; prompt: React.ReactNode; reopen: () => void } {
  const [doc, setDoc] = React.useState<OpenedPdf | null>(null);
  const [lock, setLock] = React.useState<{
    wrong: boolean;
    submit: (password: string) => void;
  } | null>(null);
  /** Counts the times the reader asked for a page again: each opens the file anew. */
  const [opened, setOpened] = React.useState(0);
  /** Set by `reopen`: the pages on screen stay while the file opens anew. */
  const reopeningRef = React.useRef(false);
  const passwordRef = React.useRef<string | null>(null);
  const onErrorRef = React.useRef(onError);
  React.useEffect(() => {
    onErrorRef.current = onError;
  });

  React.useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;
    (async () => {
      try {
        const task = await openPdf({ url: src });
        destroy = () => task.destroy();
        if (cancelled) return void destroy();
        // Called again after a wrong password (reason 2, `PasswordResponses.INCORRECT_PASSWORD`).
        task.onPassword = (
          submit: (password: string) => void,
          reason: number,
        ) => {
          if (cancelled) return;
          const wrong = reason === 2;
          if (!wrong && passwordRef.current !== null) {
            submit(passwordRef.current);
            return;
          }
          setLock({
            wrong,
            submit: (password) => {
              passwordRef.current = password;
              submit(password);
            },
          });
        };
        const pdf = await task.promise;
        const { width, height } = (await pdf.getPage(1)).getViewport({
          scale: 1,
        });
        if (cancelled) return;
        setLock(null);
        setDoc({ pdf, first: { width, height } });
      } catch (error) {
        if (!cancelled) onErrorRef.current(error);
      }
    })();
    return () => {
      cancelled = true;
      // After the pages' own cleanups, which run after this one and still ask it for pages.
      queueMicrotask(() => void destroy?.());
      // Hidden (Next.js keeps a page it left under <Activity>) or another file: nothing draws
      // from the closed document when it shows again; it opens anew. `reopen` keeps the pages.
      if (!reopeningRef.current) setDoc(null);
      reopeningRef.current = false;
    };
  }, [src, opened]);

  return {
    doc,
    reopen: React.useCallback(() => {
      reopeningRef.current = true;
      setOpened((times) => times + 1);
    }, []),
    prompt: lock ? (
      <PasswordForm
        wrong={lock.wrong}
        onSubmit={lock.submit}
        onEdit={() =>
          setLock((current) => current && { ...current, wrong: false })
        }
      />
    ) : null,
  };
}

/**
 * Find over a PDF's words, page by page from where it opens, then on to the end and round from the
 * first, so the cap never leaves out the page it opens at: the find, and its matches on each page
 * (from 1), in the file's order. `startAt` is the page the reader is on, from 0; `seed` the words
 * it opens with; `onWords` hears the words Find holds (null when it is closed or empty), so a host
 * that swaps one view of the file for another can carry them over.
 */
export function usePdfFind(
  pdf: PDFDocumentProxy,
  startAt: () => number,
  findRef: React.RefObject<(() => void) | null>,
  seed?: FindSeed,
  onWords?: (words: string | null) => void,
  /** Resolves once the pages in view are drawn: the rest of the file is read for find after. */
  drawn?: () => Promise<void>,
) {
  const drawnRef = React.useRef(drawn);
  React.useEffect(() => {
    drawnRef.current = drawn;
  });
  // Each page's words, read once for find. Only the words: where they sit is read again by the page
  // that draws them, so a long file's find doesn't keep every page.
  const texts = React.useRef(new Map<number, Promise<string>>());
  React.useEffect(() => {
    const cache = texts.current;
    return () => cache.clear();
  }, [pdf]);
  const search = React.useCallback(
    (
      query: string,
      report: (matches: FileMatch[], done: boolean) => void,
      signal: AbortSignal,
      from: number,
      more: () => Promise<void>,
    ) => {
      const readText = (number: number) => {
        const known = texts.current.get(number);
        if (known) return known;
        const read = readPageText(pdf, number).then(
          (content) => pageTextOf(content).text,
        );
        read.catch(() => texts.current.delete(number));
        texts.current.set(number, read);
        return read;
      };
      const count = pdf.numPages;
      const first = Math.min(Math.max(0, from), count - 1);
      const matches: FileMatch[] = [];
      const inOrder = () =>
        [...matches].sort((a, b) => a.at - b.at || a.start - b.start);
      const stopped = new Promise<void>((resolve) =>
        signal.addEventListener("abort", () => resolve(), { once: true }),
      );
      void (async () => {
        // It reads on without waiting until it has more matches than this.
        let until = 0;
        for (let step = 0; step < count && !signal.aborted; step++) {
          // Once a match is found, the rest of the file waits: for the pages in view to draw and the
          // browser to be idle, or on a thin line for the reader to step on past the last match
          // (then up to the next one). A large file isn't downloaded behind the page just to
          // count its matches.
          if (matches.length > until) {
            const woke = await Promise.race([
              readLater(drawnRef.current).then(() => "idle"),
              more().then(() => "asked"),
              stopped.then(() => "stopped"),
            ]);
            if (woke === "asked") until = matches.length;
          }
          if (signal.aborted) break;
          const at = (first + step) % count;
          const before = matches.length;
          // A page that can't be read has nothing to find; the rest still do.
          const read = await readText(at + 1).catch(() => null);
          if (read && !addMatches(read, query, at, matches)) break;
          if (matches.length > before) report(inOrder(), false);
        }
      })()
        // What it found stands, and the find stops searching, whatever stopped it.
        .catch(() => undefined)
        .finally(() => report(inOrder(), true));
    },
    [pdf],
  );
  const find = useFileFind(search, startAt, seed);
  const { show } = find;
  const onWordsRef = React.useRef(onWords);
  React.useEffect(() => {
    onWordsRef.current = onWords;
  });
  const words = find.open && find.query.trim() ? find.query : null;
  React.useEffect(() => {
    onWordsRef.current?.(words);
  }, [words]);
  React.useEffect(() => {
    findRef.current = show;
    return () => {
      findRef.current = null;
    };
  }, [findRef, show]);
  const byPage = React.useMemo(() => {
    const pages = new Map<number, FileMatch[]>();
    if (find.open)
      for (const each of find.matches) {
        const list = pages.get(each.at + 1);
        if (list) list.push(each);
        else pages.set(each.at + 1, [each]);
      }
    return pages;
  }, [find.open, find.matches]);
  return {
    find,
    byPage,
    match: find.open ? (find.matches[find.current] ?? null) : null,
  };
}

/** The page (from 1) a link inside the file leads to; null for a place it doesn't have. */
export async function pdfPageOf(
  pdf: PDFDocumentProxy,
  dest: unknown,
): Promise<number | null> {
  try {
    const place = (
      typeof dest === "string" ? await pdf.getDestination(dest) : dest
    ) as [unknown] | null;
    const target = Array.isArray(place) ? place[0] : null;
    if (target === null || target === undefined) return null;
    const index =
      typeof target === "number"
        ? target
        : await pdf.getPageIndex(
            target as Parameters<PDFDocumentProxy["getPageIndex"]>[0],
          );
    return index + 1;
  } catch {
    return null;
  }
}

/**
 * The stylesheet a page's text needs; React keeps one copy however many stages render it.
 *
 * @example
 * <PdfTextStyle />
 */
export function PdfTextStyle() {
  return (
    <style href="file-viewer-pdf-text" precedence="default">
      {TEXT_LAYER}
    </style>
  );
}

/**
 * `FileViewerPdf` — windowed pages with their text and links, fit-width by default, with a bar
 * ("3 / 20", zoom, rotate) and Find in the header. Rendered by `FileViewer`; not meant to be used
 * on its own.
 *
 * @example
 * <FileViewerPdf src={file.pdfSrc} name={file.name} zoomRef={zoomRef} findRef={findRef} onError={fallBack} loading={<Spinner />} />
 */
export function FileViewerPdf({
  src,
  name,
  zoomRef,
  findRef,
  onError,
  loading,
  turns = true,
  onPages,
  startAt,
  find,
}: FileViewerPdfProps) {
  const { doc, prompt, reopen } = usePdf(src, onError);
  const count = doc?.pdf.numPages;
  const onPagesRef = React.useRef(onPages);
  React.useEffect(() => {
    onPagesRef.current = onPages;
  });
  React.useEffect(() => {
    if (count !== undefined) onPagesRef.current?.(count);
  }, [count]);
  if (!doc) return prompt ?? <div className="absolute inset-0">{loading}</div>;
  return (
    <PdfPages
      // A new place or new words open the pages afresh there; the document stays open.
      key={`${startAt ?? 1}:${find ?? ""}`}
      doc={doc}
      name={name}
      startAt={startAt ?? 1}
      // Words without a page go to their first match; with one, they stay on it.
      hold={startAt != null}
      find={find}
      zoomRef={zoomRef}
      findRef={findRef}
      onReopen={reopen}
      turns={turns}
    />
  );
}

/**
 * An open PDF's pages in a vertical scroller. `FileViewerPdf` shows a document with it, and the
 * slide stage a deck's slides where there is no room for its strip.
 *
 * @example
 * <PdfPages doc={doc} name="Q3.pptx" counts="Slide" … />
 */
export function PdfPages({
  doc,
  name,
  counts = "Page",
  startAt: askedAt = 1,
  hold = true,
  find: seedWords,
  onFind,
  zoomRef,
  findRef,
  onReopen,
  onPage,
  turns = false,
  tools,
}: {
  doc: OpenedPdf;
  name: string;
  /** What a page is called. */
  counts?: "Page" | "Slide";
  /** The page it opens at, from 1; past the end, the last. Read when it mounts. */
  startAt?: number;
  /**
   * Whether `find` stays on the page it opens at: a page asked for by the host is where its words
   * are, so a page without them says so. Without one, Find goes to the first match from there.
   * @default true
   */
  hold?: boolean;
  /** Words Find opens with, on the page it opens at. Read when it mounts. */
  find?: string | null;
  /** Called with the words Find holds, null when it is closed or empty. */
  onFind?: (words: string | null) => void;
  zoomRef: FileViewerPdfProps["zoomRef"];
  findRef: FileViewerPdfProps["findRef"];
  /** A page didn't arrive and the reader asked for it again. */
  onReopen: () => void;
  /** Called with the page the reader is on, from 1. */
  onPage?: (page: number) => void;
  turns?: boolean;
  /** Controls at the end of the bar. */
  tools?: React.ReactNode;
}) {
  const { pdf, first: firstSize } = doc;
  const count = pdf.numPages;
  const startAt = Math.min(count, Math.max(1, Math.floor(askedAt) || 1));
  // Pages that aren't page 1's size, by number, once each is read.
  const [sizes, setSizes] = React.useState<ReadonlyMap<number, PageSize>>(
    () => new Map(),
  );
  const { zoom, step } = useStageZoom(zoomRef, ZOOM_STEPS);
  const [turn, setTurn] = React.useState(0);
  const [page, setPage] = React.useState(startAt);
  /** The pages in view, first and last. */
  const [view, setView] = React.useState({ first: startAt, last: startAt });
  const [width, setWidth] = React.useState(0);
  const [height, setHeight] = React.useState(0);
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const ratio = React.useRef(0);

  // Track the scroller's size: fit-width follows its width, the pages in view its height.
  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      setHeight(el.clientHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);

  const turned = turn % 180 !== 0;
  /** A page's width as shown at scale 1, with the reader's rotation. */
  const across = (size: PageSize) => (turned ? size.height : size.width);
  const room = width - PAD * 2;
  const fit = width
    ? Math.max(0.1, Math.min(room, MAX_FIT_WIDTH) / across(firstSize))
    : 0;

  const lookAtPages = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    /** The last page that starts at or above `y`. */
    const pageAt = (y: number) => {
      let low = 1;
      let high = count;
      while (low < high) {
        const mid = (low + high + 1) >> 1;
        const frame = el.querySelector<HTMLElement>(
          `[data-page-number="${mid}"]`,
        );
        if ((frame?.offsetTop ?? 0) <= y) low = mid;
        else high = mid - 1;
      }
      return low;
    };
    // What the find bar leaves in view: on a phone it floats across the pages.
    const view = el.getBoundingClientRect();
    const covered = findBarOver(
      el,
      new DOMRect(view.left + view.width / 2, view.top, 1, 1),
    );
    const last = pageAt(el.scrollTop + el.clientHeight);
    // Not the end of the page before, a gap's height or under the bar: it draws after these.
    const first = Math.min(last, pageAt(el.scrollTop + covered + PAGE_GAP));
    // The one being read: a third of the way down what the bar leaves in view, or the last once
    // there is nothing under it. No further than half a page, so slides that fit several to a view
    // count from the top one.
    const half =
      (el.querySelector<HTMLElement>(`[data-page-number="${first}"]`)
        ?.offsetHeight ?? 0) / 2;
    const ended =
      el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    setPage(
      ended
        ? count
        : pageAt(
            el.scrollTop +
              covered +
              Math.min((el.clientHeight - covered) / 3, half + PAD || Infinity),
          ),
    );
    setView((known) =>
      known.first === first && known.last === last ? known : { first, last },
    );
  }, [count]);

  const scrollToPage = React.useCallback((number: number) => {
    const el = scrollerRef.current;
    const frame = el?.querySelector<HTMLElement>(
      `[data-page-number="${number}"]`,
    );
    // The scroller alone: `scrollIntoView` would also move a page this viewer sits in.
    if (el && frame) el.scrollTop = frame.offsetTop - PAD - findRoom(el, frame);
  }, []);

  // The page it opens at, once there is a width to lay the pages out in.
  const placed = React.useRef(startAt === 1);
  React.useLayoutEffect(() => {
    if (!fit || placed.current) return;
    placed.current = true;
    scrollToPage(startAt);
  }, [fit, startAt, scrollToPage]);
  // Keep the reading position when the zoom or the rotation changes.
  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el && fit && ratio.current)
      el.scrollTop = ratio.current * el.scrollHeight;
  }, [fit, zoom, turn]);
  // Then what is in view, which a page's real size or the window's changes too.
  React.useLayoutEffect(() => {
    if (fit) lookAtPages();
  }, [fit, zoom, turn, height, sizes, lookAtPages]);

  const onPageRef = React.useRef(onPage);
  React.useEffect(() => {
    onPageRef.current = onPage;
  });
  React.useEffect(() => onPageRef.current?.(page), [page]);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    ratio.current = el.scrollTop / Math.max(1, el.scrollHeight);
    lookAtPages();
  };

  const onSize = React.useCallback(
    (number: number, size: PageSize) =>
      setSizes((known) => {
        const had = known.get(number);
        return had?.width === size.width && had.height === size.height
          ? known
          : new Map(known).set(number, size);
      }),
    [],
  );

  const goTo = React.useCallback(
    async (dest: unknown) => {
      const number = await pdfPageOf(pdf, dest);
      if (number !== null) scrollToPage(number);
    },
    [pdf, scrollToPage],
  );

  // The pages either side draw once the ones in view are drawn: on a slow line the page asked for
  // isn't kept waiting while its neighbours share the download. One already drawn stays drawn.
  const [drawn, setDrawn] = React.useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const onDrawn = React.useCallback(
    (number: number, isDrawn: boolean) =>
      setDrawn((known) => {
        if (known.has(number) === isDrawn) return known;
        const next = new Set(known);
        if (isDrawn) next.add(number);
        else next.delete(number);
        return next;
      }),
    [],
  );
  let viewDrawn = true;
  for (let number = view.first; number <= view.last; number++)
    if (!drawn.has(number)) viewDrawn = false;
  // Find reads the rest of the file once the pages in view are first drawn.
  const [viewFirstDrawn] = React.useState(() => {
    let resolve = () => {};
    const promise = new Promise<void>((done) => (resolve = done));
    return { promise, resolve };
  });
  React.useEffect(() => {
    if (viewDrawn) viewFirstDrawn.resolve();
  }, [viewDrawn, viewFirstDrawn]);
  const whenDrawn = React.useCallback(
    () => viewFirstDrawn.promise,
    [viewFirstDrawn],
  );
  const inWindow = (number: number) =>
    number >= view.first - OVERSCAN && number <= view.last + OVERSCAN;
  // On a thin line a page draws only once it comes into view: the ones either side would download
  // pages the reader may never scroll to.
  const [thin] = React.useState(thinLine);
  const near = (number: number) =>
    (number >= view.first && number <= view.last) ||
    (inWindow(number) && (drawn.has(number) || (viewDrawn && !thin)));
  const { find, byPage, match } = usePdfFind(
    pdf,
    () => page - 1,
    findRef,
    { words: seedWords, at: hold ? startAt - 1 : null, from: startAt - 1 },
    onFind,
    whenDrawn,
  );

  // The find's match: its page scrolls near first, then the page brings the words into view.
  const shown = React.useRef<FileMatch | null>(null);
  const matchFar = match !== null && !inWindow(match.at + 1);
  React.useEffect(() => {
    if (!match) shown.current = null;
    else if (shown.current !== match && matchFar) scrollToPage(match.at + 1);
  }, [match, matchFar, scrollToPage]);
  const onMatchPlaced = React.useCallback((placed: FileMatch, range: Range) => {
    const el = scrollerRef.current;
    if (!el || shown.current === placed) return;
    shown.current = placed;
    bringIntoView(
      el,
      range,
      el.querySelector<HTMLElement>(`[data-page-number="${placed.at + 1}"]`),
    );
  }, []);

  return (
    <div data-slot="file-viewer-pdf" className="relative size-full">
      <PdfTextStyle />
      {/* A11Y-6: the pages hold nothing focusable but links, so the scroller is the tab stop a
          keyboard scrolls it from (a named group, as TerminalBody). */}
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        role="group"
        aria-label={name}
        tabIndex={0}
        className="relative size-full overflow-auto overscroll-contain focus-visible:-outline-offset-2"
      >
        {fit ? (
          <div
            className="mx-auto flex w-max min-w-full flex-col items-center"
            // Room under the last page, so the bar never covers its end.
            style={{ gap: PAGE_GAP, padding: PAD, paddingBottom: PAD + 56 }}
          >
            {Array.from({ length: count }, (_, i) => {
              const size = sizes.get(i + 1) ?? firstSize;
              return (
                <PdfPage
                  key={i}
                  pdf={pdf}
                  number={i + 1}
                  scale={Math.min(fit, room / across(size)) * zoom}
                  turn={turn}
                  size={size}
                  near={near(i + 1)}
                  onDrawn={onDrawn}
                  label={`${name}, ${counts.toLowerCase()} ${i + 1}`}
                  onSize={onSize}
                  onReopen={onReopen}
                  onGoTo={goTo}
                  matches={byPage.get(i + 1)}
                  match={match?.at === i ? match : null}
                  onMatchPlaced={onMatchPlaced}
                />
              );
            })}
          </div>
        ) : null}
      </div>
      <FileViewerFindBar
        find={find}
        stage={scrollerRef}
        unit={counts === "Slide" ? "slide" : "page"}
      />
      <StageActions>
        <FindAction find={find} />
      </StageActions>
      <StageToolbar data-slot="file-viewer-pdf-toolbar">
        <StageCount at={page} of={count} label={counts} />
        <StageDivider />
        <StageZoom zoom={zoom} onStep={step} steps={ZOOM_STEPS} />
        {turns ? (
          <>
            <StageDivider />
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Rotate"
              title="Rotate"
              onClick={() => setTurn((current) => (current + 90) % 360)}
              className="pointer-coarse:size-11"
            >
              <RotateCwIcon />
            </Button>
          </>
        ) : null}
        {tools ? (
          <>
            <StageDivider />
            {tools}
          </>
        ) : null}
      </StageToolbar>
    </div>
  );
}

/**
 * How far down from the top of `scroller` the find bar covers, where it floats across `box` (the
 * part a page or a match takes across); 0 where it sits beside it, or is closed.
 */
function findBarOver(scroller: HTMLElement, box: DOMRect): number {
  const bar = scroller
    .closest('[data-slot="file-viewer-pdf"],[data-slot="file-viewer-slides"]')
    ?.querySelector<HTMLElement>(
      '[data-slot="document-layout-find-bar"] [data-slot="input-group"]',
    );
  if (!bar) return 0;
  const over = bar.getBoundingClientRect();
  if (over.right <= box.left || over.left >= box.right) return 0;
  return Math.max(0, over.bottom - scroller.getBoundingClientRect().top);
}

/**
 * How much further down a page goes so it starts below the find bar, where the bar floats across
 * the page's middle (a phone, a narrow stage): the end of the page before it is under the bar, not
 * the page's own top.
 */
function findRoom(scroller: HTMLElement, frame: HTMLElement): number {
  const page = frame.getBoundingClientRect();
  const middle = page.left + page.width / 2;
  const covered = findBarOver(scroller, new DOMRect(middle, page.top, 1, 1));
  return covered ? Math.max(0, covered + PAGE_GAP - PAD) : 0;
}

/** How many pages' text `readPageText` keeps: the pages in view and the ones find just read. */
const TEXT_KEPT = 6;
const textReads = new WeakMap<
  PDFDocumentProxy,
  Map<number, Promise<TextContent>>
>();

/**
 * A page's text as pdf.js reads it. Find and the page that draws it share one read, so a page find
 * has just read is not read again when it scrolls into view. Only the last few pages are kept.
 */
function readPageText(
  pdf: PDFDocumentProxy,
  number: number,
): Promise<TextContent> {
  let kept = textReads.get(pdf);
  if (!kept) textReads.set(pdf, (kept = new Map()));
  const known = kept.get(number);
  if (known) {
    // The latest read last: the oldest goes first.
    kept.delete(number);
    kept.set(number, known);
    return known;
  }
  const pages = kept;
  const read = pdf.getPage(number).then((p) => p.getTextContent());
  read.catch(() => pages.delete(number));
  pages.set(number, read);
  while (pages.size > TEXT_KEPT) pages.delete(pages.keys().next().value!);
  return read;
}

/**
 * A line that saves data or is slower than 4G: nothing is read just to count matches, and only
 * the pages in view are drawn.
 */
function thinLine(): boolean {
  const line = (
    navigator as { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return !!line && (!!line.saveData || (line.effectiveType ?? "4g") !== "4g");
}

/** When find may read the next page on its own: after `drawn`, once the browser is idle. */
async function readLater(drawn?: () => Promise<void>): Promise<void> {
  if (thinLine()) return new Promise<void>(() => {});
  await drawn?.();
  await new Promise<void>((resolve) =>
    typeof requestIdleCallback === "function"
      ? requestIdleCallback(() => resolve(), { timeout: 2000 })
      : setTimeout(resolve, 200),
  );
}

/**
 * Scroll `el` until a match's words are in view. Given their page, it starts at the top of the
 * view when the words then sit in its upper two thirds, so no strip of the page before shows above
 * it; otherwise the words go a third of the way down. Where the find bar floats over them, the
 * view starts below the bar, so it never hides the match.
 */
export function bringIntoView(
  el: HTMLElement,
  range: Range,
  page?: HTMLElement | null,
) {
  const box = range.getBoundingClientRect();
  const view = el.getBoundingClientRect();
  const top = view.top + findBarOver(el, box);
  const height = view.bottom - top;
  const margin = Math.min(120, height / 4);
  if (box.top < top + margin || box.bottom > view.bottom - margin) {
    // How far its page's top is from where a page starts in the view: a gap under the bar.
    const fromTop = page
      ? page.getBoundingClientRect().top - top - PAGE_GAP
      : null;
    el.scrollTop +=
      fromTop !== null && box.bottom - fromTop <= top + (height * 2) / 3
        ? fromTop
        : box.top - top - height / 3;
  }
  if (box.left < view.left || box.right > view.right)
    el.scrollLeft += box.left - view.left - view.width / 3;
}

/** A locked PDF's own password, asked in the stage. */
function PasswordForm({
  wrong,
  onSubmit,
  onEdit,
}: {
  wrong: boolean;
  onSubmit: (password: string) => void;
  onEdit: () => void;
}) {
  const [password, setPassword] = React.useState("");
  const errorId = React.useId();
  return (
    <form
      data-slot="file-viewer-pdf-password"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 overflow-y-auto p-6 text-center"
      onSubmit={(event) => {
        event.preventDefault();
        if (password) onSubmit(password);
      }}
    >
      <LockIcon aria-hidden className="size-8 text-muted-foreground" />
      <p className="text-base font-medium text-balance">
        Enter the password to open this PDF
      </p>
      <div className="flex w-full max-w-xs items-start gap-2">
        <Input
          type="password"
          // The file's password, not the person's: nothing to save or fill in.
          autoComplete="off"
          aria-label="Password"
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? errorId : undefined}
          autoFocus
          value={password}
          onChange={(event) => {
            setPassword(event.currentTarget.value);
            if (wrong) onEdit();
          }}
        />
        <Button type="submit" disabled={!password}>
          Open
        </Button>
      </div>
      <p
        id={errorId}
        role="status"
        className="min-h-5 text-sm text-destructive-text"
      >
        {wrong ? "Wrong password. Try again." : ""}
      </p>
    </form>
  );
}

/** One page: its picture, words and links while it is near the view, a sized placeholder otherwise. */
export const PdfPage = React.memo(function PdfPage({
  pdf,
  number,
  scale,
  turn,
  size,
  near,
  label,
  onSize,
  onReopen,
  onGoTo,
  matches,
  match,
  onMatchPlaced,
  words = true,
  onDrawn,
}: {
  pdf: PDFDocumentProxy;
  number: number;
  scale: number;
  /** The reader's own rotation, over the page's. */
  turn: number;
  size: PageSize;
  near: boolean;
  label: string;
  onSize: (number: number, size: PageSize) => void;
  /** The page didn't arrive and the reader asked for it again. */
  onReopen: () => void;
  onGoTo: (dest: unknown) => void;
  /** The find's matches on this page. */
  matches: readonly FileMatch[] | undefined;
  /** The match the find is on, when it is on this page. */
  match: FileMatch | null;
  onMatchPlaced: (match: FileMatch, range: Range) => void;
  /** Its words can be selected and found; a slide being presented is only its picture and links. */
  words?: boolean;
  /** Called with `true` once its picture (or that it failed) shows, and `false` when that goes. */
  onDrawn?: (number: number, drawn: boolean) => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const textRef = React.useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  /** The rotation its picture was drawn at; null while there is none. */
  const drawnRef = React.useRef<number | null>(null);
  const settled = ready || failed;
  React.useEffect(() => {
    if (!settled) return;
    onDrawn?.(number, true);
    return () => onDrawn?.(number, false);
  }, [settled, number, onDrawn]);
  const [links, setLinks] = React.useState<readonly PageLink[]>([]);
  /** The page's text runs on screen, beside where each starts in the page's words. */
  const [runs, setRuns] = React.useState<{
    divs: readonly HTMLElement[];
    starts: readonly number[];
  } | null>(null);

  React.useEffect(() => {
    setFailed(false);
    if (!near) {
      drawnRef.current = null;
      setReady(false);
      return;
    }
    let cancelled = false;
    let task: RenderTask | undefined;
    (async () => {
      try {
        const p = await pdf.getPage(number);
        if (cancelled) return;
        const { width, height } = p.getViewport({ scale: 1 });
        onSize(number, { width, height });
        const rotation = (p.rotate + turn) % 360;
        const css = p.getViewport({ scale, rotation });
        const sharp = Math.min(
          window.devicePixelRatio || 1,
          Math.sqrt(MAX_CANVAS_PIXELS / (css.width * css.height)),
        );
        const viewport = p.getViewport({ scale: scale * sharp, rotation });
        const canvas = canvasRef.current;
        if (!canvas) return;
        // Drawn again at another zoom, the page keeps its last picture until the new one is whole.
        const again = drawnRef.current === turn;
        const sheet = again ? document.createElement("canvas") : canvas;
        sheet.width = Math.floor(viewport.width);
        sheet.height = Math.floor(viewport.height);
        task = p.render({ canvas: sheet, viewport });
        await task.promise;
        if (cancelled) return;
        if (again) {
          canvas.width = sheet.width;
          canvas.height = sheet.height;
          canvas.getContext("2d")?.drawImage(sheet, 0, 0);
          // Safari frees a canvas's memory only when it is emptied.
          sheet.width = 0;
        }
        drawnRef.current = turn;
        setReady(true);
      } catch {
        // A cancelled render rejects too; the next pass draws the page.
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, number, scale, turn, near, onSize]);

  // A page out of view gives back its pictures and drawing steps, once nothing is still using them.
  React.useEffect(() => {
    if (!near) return;
    return () => {
      void pdf.getPage(number).then(
        (p) => p.cleanup(),
        () => {},
      );
    };
  }, [pdf, number, near]);

  // The words and links: laid out once per rotation, in units the zoom scales by CSS alone.
  React.useEffect(() => {
    const container = textRef.current;
    if (!near || !container) return;
    let cancelled = false;
    let layer: { cancel: () => void } | undefined;
    (async () => {
      try {
        const [pdfjs, p] = await Promise.all([
          loadPdfjs(),
          pdf.getPage(number),
        ]);
        if (cancelled) return;
        const viewport = p.getViewport({
          scale: 1,
          rotation: (p.rotate + turn) % 360,
        });
        if (words) {
          const content = await readPageText(pdf, number);
          if (cancelled) return;
          // A page may count in larger units than a point; its picture's size already does.
          container.style.setProperty("--user-unit", String(p.userUnit));
          const drawn = new pdfjs.TextLayer({
            textContentSource: content,
            container,
            viewport,
          });
          layer = drawn;
          await drawn.render();
          if (cancelled) return;
          setRuns({ divs: drawn.textDivs, starts: pageTextOf(content).starts });
        }
        const annotations = (await p.getAnnotations({
          intent: "display",
        })) as {
          subtype?: string;
          url?: string;
          dest?: unknown;
          rect: number[];
        }[];
        if (cancelled) return;
        const percent = (part: number, whole: number) =>
          `${(part / whole) * 100}%`;
        setLinks(
          annotations.flatMap(({ subtype, url, dest, rect }) => {
            if (subtype !== "Link" || (!url && !dest)) return [];
            const [x1, y1] = viewport.convertToViewportPoint(
              rect[0]!,
              rect[1]!,
            ) as [number, number];
            const [x2, y2] = viewport.convertToViewportPoint(
              rect[2]!,
              rect[3]!,
            ) as [number, number];
            return {
              box: {
                left: percent(Math.min(x1, x2), viewport.width),
                top: percent(Math.min(y1, y2), viewport.height),
                width: percent(Math.abs(x2 - x1), viewport.width),
                height: percent(Math.abs(y2 - y1), viewport.height),
              },
              url,
              dest,
            };
          }),
        );
      } catch {
        // A page whose words can't be read still shows its picture.
      }
    })();
    return () => {
      cancelled = true;
      layer?.cancel();
      container.replaceChildren();
      setRuns(null);
      setLinks([]);
    };
  }, [pdf, number, turn, near, words]);

  const paint = useFindPaint();
  React.useEffect(() => {
    if (!runs || !matches) {
      paint([], []);
      return;
    }
    const current = match ? rangesOf(match, runs) : [];
    paint(
      matches.flatMap((each) => rangesOf(each, runs)),
      current,
    );
    if (match && current[0]) onMatchPlaced(match, current[0]);
  }, [runs, matches, match, paint, onMatchPlaced]);

  const turned = turn % 180 !== 0;
  return (
    <div
      data-slot="file-viewer-pdf-page-frame"
      data-page-number={number}
      data-ready={ready ? "" : undefined}
      className="relative shrink-0 bg-white shadow-md"
      style={
        {
          width: (turned ? size.height : size.width) * scale,
          height: (turned ? size.width : size.height) * scale,
          "--page-scale": scale,
          "--scale-round-x": "1px",
          "--scale-round-y": "1px",
        } as React.CSSProperties
      }
    >
      {!ready && !failed ? <PaperSketch /> : null}
      {near ? (
        <>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={label}
            className="block size-full"
          />
          <div ref={textRef} data-slot="file-viewer-pdf-text" />
          {links.map(({ box, url, dest }, index) =>
            url ? (
              <a
                key={index}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={url}
                title={url}
                style={box}
                className="absolute hover:bg-info/15 focus-visible:bg-info/25"
              />
            ) : (
              <a
                key={index}
                href="#"
                aria-label="Go to the linked page"
                onClick={(event) => {
                  event.preventDefault();
                  onGoTo(dest);
                }}
                style={box}
                className="absolute hover:bg-info/15 focus-visible:bg-info/25"
              />
            ),
          )}
          {failed ? (
            <div
              data-slot="file-viewer-pdf-page-error"
              className="absolute inset-0 bg-card text-card-foreground"
            >
              {/* In the middle of the view while the page fills it. */}
              <div className="sticky top-2/5 flex flex-col items-center gap-3 p-4 text-center">
                <p className="text-sm font-medium">This page didn’t load</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setFailed(false);
                    onReopen();
                  }}
                  className="pointer-coarse:h-11"
                >
                  Try again
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
});

/** A match as DOM ranges, one per text run it crosses. */
function rangesOf(
  { start, end }: FileMatch,
  { divs, starts }: { divs: readonly HTMLElement[]; starts: readonly number[] },
): Range[] {
  const ranges: Range[] = [];
  // The last run that starts at or before the match.
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid]! <= start) low = mid;
    else high = mid - 1;
  }
  for (let run = low; run < starts.length && starts[run]! < end; run++) {
    const node = divs[run]?.firstChild;
    if (!(node instanceof Text)) continue;
    const from = Math.max(0, start - starts[run]!);
    const to = Math.min(node.length, end - starts[run]!);
    if (from >= to) continue;
    const range = document.createRange();
    range.setStart(node, from);
    range.setEnd(node, to);
    ranges.push(range);
  }
  return ranges;
}
