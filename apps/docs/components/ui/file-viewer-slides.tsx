// @vegastack file-viewer@0.226.0 sha256-fURBN8fsAs2ypSO42lStEV284nYwXgreiqgdRV9JzG4=

"use client";

import * as React from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@vegastack/design";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DeckPresenter } from "@/components/ui/deck-preview";
import {
  FileViewerFindBar,
  type FileMatch,
} from "@/components/ui/file-viewer-find";
import {
  bringIntoView,
  PdfPage,
  pdfPageOf,
  PdfPages,
  PdfTextStyle,
  usePdf,
  usePdfFind,
  ZOOM_STEPS,
  type FileViewerPdfProps,
  type OpenedPdf,
} from "@/components/ui/file-viewer-pdf";
import {
  FindAction,
  StageActions,
  StageCount,
  StageDivider,
  StageToolbar,
  StageZoom,
  useStageZoom,
} from "@/components/ui/file-viewer-stage";

/* ---
A PowerPoint deck's own slides, from the PDF the host made of it: a strip of every slide, the one
being read with its words, links and speaker notes, and Present. Loaded with pdf.js the first time
a deck opens. In a narrow stage (a phone, a peek) the slides read one under another instead.
--- */

/** Below this the stage has no room for the strip beside a slide. */
const STRIP_FROM = 640;
const THUMB_WIDTH = 112;
const PAD = 16;
/** The bar's own height and its gap, kept clear under a slide when there are no notes. */
const BAR = 64;

/** Props for the lazily loaded slide stage. Internal to `FileViewer`. */
export interface FileViewerSlidesProps extends Omit<
  FileViewerPdfProps,
  "turns" | "onPages" | "startAt"
> {
  /** Each slide's title, for its name in the strip; empty where it has none. */
  titles: readonly string[];
  /**
   * The speaker's notes, one per slide. Left out, no notes show at all (a public link).
   * @default undefined
   */
  notes?: readonly string[];
  /** The slide it opens at, from 0; past the end, the last. @default undefined */
  startAt?: number | null;
  /** The viewer's key slot: arrows, Page Up/Down, Home and End move between slides. */
  keysRef: React.RefObject<((key: string) => boolean) | null>;
}

/**
 * `FileViewerSlides` — a deck, slide by slide. Rendered by `FileViewer`; not meant to be used on
 * its own.
 *
 * @example
 * <FileViewerSlides src={copy.pdf} name="Q3.pptx" titles={copy.titles} notes={copy.notes} … />
 */
export function FileViewerSlides({
  src,
  onError,
  loading,
  ...rest
}: FileViewerSlidesProps) {
  const { doc, prompt, reopen } = usePdf(src, onError);
  if (!doc) return prompt ?? <div className="absolute inset-0">{loading}</div>;
  return (
    <Deck
      // A new slide or new words open the deck afresh there; the document stays open.
      key={`${rest.startAt ?? 0}:${rest.find ?? ""}`}
      {...rest}
      doc={doc}
      onReopen={reopen}
    />
  );
}

/** The slide a key moves to; null for a key that doesn't move. */
function slideAfter(key: string, at: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
      return Math.min(count - 1, at + 1);
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
      return Math.max(0, at - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

function useSize() {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      setSize((known) =>
        known.width === el.clientWidth && known.height === el.clientHeight
          ? known
          : { width: el.clientWidth, height: el.clientHeight },
      );
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

function Deck({
  doc,
  name,
  titles,
  notes,
  startAt,
  find,
  zoomRef,
  findRef,
  keysRef,
  onReopen,
}: Omit<FileViewerSlidesProps, "src" | "onError" | "loading"> & {
  doc: OpenedPdf;
  onReopen: () => void;
}) {
  const count = doc.pdf.numPages;
  const [at, setAt] = React.useState(() =>
    Math.max(0, Math.min(count - 1, startAt ?? 0)),
  );
  // Words opened on a slide the host asked for stay on it; without one they go to their first
  // match. Read once: words carried to the other layout go on from the slide the reader is on.
  const [hold] = React.useState(startAt != null);
  const [presenting, setPresenting] = React.useState(false);
  const [stageRef, { width }] = useSize();
  const narrow = width > 0 && width < STRIP_FROM;
  // The words Find holds, carried to the other layout when the window crosses to it: words the
  // reader typed go on there, and words they closed don't come back. The layout reads them when it
  // mounts, so the words changing under it don't seed it again.
  const [carried, setCarried] = React.useState<string | null>(find ?? null);

  React.useEffect(() => {
    if (narrow) return;
    keysRef.current = (key) => {
      const next = slideAfter(key, at, count);
      if (next === null) return false;
      setAt(next);
      return true;
    };
    return () => {
      keysRef.current = null;
    };
  }, [keysRef, at, count, narrow]);

  // The presenter counts and names slides from these; the pictures come from the PDF.
  const slides = React.useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({ title: titles[index] })),
    [count, titles],
  );
  const present = () => setPresenting(true);
  const layout = narrow ? (
    <PdfPages
      doc={doc}
      name={name}
      counts="Slide"
      startAt={at + 1}
      hold={hold}
      find={carried}
      onFind={setCarried}
      zoomRef={zoomRef}
      findRef={findRef}
      onReopen={onReopen}
      onPage={(page) => setAt(page - 1)}
      tools={
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Present"
          title="Present"
          onClick={present}
          className="pointer-coarse:size-11"
        >
          <PlayIcon />
        </Button>
      }
    />
  ) : width ? (
    <SlideByside
      doc={doc}
      name={name}
      titles={titles}
      notes={notes}
      at={at}
      onAt={setAt}
      hold={hold}
      find={carried}
      onFind={setCarried}
      zoomRef={zoomRef}
      findRef={findRef}
      onReopen={onReopen}
      onPresent={present}
    />
  ) : null;

  return (
    <div
      ref={stageRef}
      data-slot="file-viewer-slides"
      className="relative size-full"
    >
      {layout}
      <DeckPresenter
        slides={slides}
        name={name}
        open={presenting}
        startAt={at}
        onOpenChange={setPresenting}
        // The reader ends on the slide they presented last; the narrow scroller keeps its place.
        onSlideChange={narrow ? undefined : setAt}
        renderSlide={(index, go) => (
          <PresentedSlide
            doc={doc}
            at={index}
            onGo={go}
            onReopen={onReopen}
            name={name}
          />
        )}
      />
    </div>
  );
}

/** The strip, the slide being read, its notes and the bar. */
function SlideByside({
  doc,
  name,
  titles,
  notes,
  at,
  onAt,
  hold,
  find: seedWords,
  onFind,
  zoomRef,
  findRef,
  onReopen,
  onPresent,
}: {
  doc: OpenedPdf;
  name: string;
  titles: readonly string[];
  notes?: readonly string[];
  at: number;
  onAt: (index: number) => void;
  /** Whether `find` stays on the slide it opens at, or goes to its first match from there. */
  hold: boolean;
  /** Words Find opens with, on the slide it opens at. Read when it mounts. */
  find?: string | null;
  /** Called with the words Find holds, null when it is closed or empty. */
  onFind?: (words: string | null) => void;
  zoomRef: FileViewerPdfProps["zoomRef"];
  findRef: FileViewerPdfProps["findRef"];
  onReopen: () => void;
  onPresent: () => void;
}) {
  const { pdf, first } = doc;
  const count = pdf.numPages;
  const { zoom, step } = useStageZoom(zoomRef, ZOOM_STEPS);
  const [scrollerRef, room] = useSize();
  const { find, byPage, match } = usePdfFind(
    pdf,
    () => at,
    findRef,
    { words: seedWords, at: hold ? at : null, from: at },
    onFind,
  );

  // A find's match turns to its slide, then the slide brings the words into view.
  const matchAt = match?.at;
  React.useEffect(() => {
    if (matchAt !== undefined) onAt(matchAt);
  }, [match, matchAt, onAt]);
  const placed = React.useRef<FileMatch | null>(null);
  const onMatchPlaced = React.useCallback(
    (each: FileMatch, range: Range) => {
      if (!scrollerRef.current || placed.current === each) return;
      placed.current = each;
      bringIntoView(scrollerRef.current, range);
    },
    [scrollerRef],
  );

  const fit = Math.max(
    0.05,
    Math.min(
      (room.width - PAD * 2) / first.width,
      (room.height - PAD * 2 - (notes ? 0 : BAR - PAD)) / first.height,
    ),
  );
  const said = notes?.[at]?.trim();
  return (
    <div className="flex size-full min-h-0">
      <PdfTextStyle />
      <SlideStrip
        pdf={pdf}
        ratio={first.height / first.width}
        titles={titles}
        at={at}
        onAt={onAt}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          ref={scrollerRef}
          role="group"
          aria-label={`Slide ${at + 1} of ${count}${titles[at] ? `: ${titles[at]}` : ""}`}
          tabIndex={0}
          className="relative flex min-h-0 flex-1 overflow-auto overscroll-contain focus-visible:-outline-offset-2"
        >
          {room.width ? (
            <div
              className="m-auto shrink-0"
              style={{ padding: PAD, paddingBottom: notes ? PAD : BAR }}
            >
              <SlidePages
                doc={doc}
                at={at}
                scale={fit * zoom}
                name={name}
                onGo={onAt}
                onReopen={onReopen}
                byPage={byPage}
                match={match}
                onMatchPlaced={onMatchPlaced}
              />
            </div>
          ) : null}
        </div>
        {notes ? (
          <div
            data-slot="file-viewer-notes"
            role="region"
            aria-label="Speaker notes"
            tabIndex={0}
            // The bar sits at the end of this row.
            className="relative max-h-1/4 min-h-16 shrink-0 overflow-y-auto py-1 ps-4 pe-72 pb-3 text-sm whitespace-pre-line focus-visible:-outline-offset-2"
          >
            <span className="me-2 text-muted-foreground">
              {said ? "Notes" : "No notes on this slide"}
            </span>
            {said}
          </div>
        ) : null}
      </div>
      <FileViewerFindBar find={find} stage={scrollerRef} unit="slide" />
      <StageActions>
        <FindAction find={find} />
      </StageActions>
      <StageActions at="main">
        <Button
          data-slot="file-viewer-present"
          aria-label="Present"
          title="Present from this slide"
          onClick={onPresent}
          className="pointer-coarse:h-11 max-sm:aspect-square max-sm:px-0 max-sm:[&>span]:sr-only"
        >
          <PlayIcon data-icon="inline-start" />
          <span>Present</span>
        </Button>
      </StageActions>
      <StageToolbar align="end" data-slot="file-viewer-slides-toolbar">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous slide"
          disabled={at === 0}
          onClick={() => onAt(at - 1)}
          className="pointer-coarse:size-11"
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
        </Button>
        <StageCount at={at + 1} of={count} label="Slide" />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next slide"
          disabled={at === count - 1}
          onClick={() => onAt(at + 1)}
          className="pointer-coarse:size-11"
        >
          <ChevronRightIcon className="rtl:rotate-180" />
        </Button>
        <StageDivider />
        <StageZoom zoom={zoom} onStep={step} steps={ZOOM_STEPS} />
      </StageToolbar>
    </div>
  );
}

const NO_MATCHES: ReadonlyMap<number, FileMatch[]> = new Map();
const nothing = () => {};

/**
 * The slide at `at`, with the ones either side drawn behind it, so moving on is instant. A slide
 * further off keeps the last one on screen until its own picture is whole.
 */
function SlidePages({
  doc: { pdf, first },
  at,
  scale,
  name,
  onGo,
  onReopen,
  byPage = NO_MATCHES,
  match = null,
  onMatchPlaced = nothing,
  words = true,
}: {
  doc: OpenedPdf;
  at: number;
  scale: number;
  name: string;
  /** A link on the slide leads to another one. */
  onGo: (index: number) => void;
  onReopen: () => void;
  byPage?: ReadonlyMap<number, FileMatch[]>;
  match?: FileMatch | null;
  onMatchPlaced?: (match: FileMatch, range: Range) => void;
  words?: boolean;
}) {
  const [drawn, setDrawn] = React.useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const onDrawn = React.useCallback(
    (number: number, is: boolean) =>
      setDrawn((known) => {
        if (known.has(number) === is) return known;
        const next = new Set(known);
        if (is) next.add(number);
        else next.delete(number);
        return next;
      }),
    [],
  );
  const [shown, setShown] = React.useState(at);
  if (shown !== at && drawn.has(at + 1)) setShown(at);
  const goRef = React.useRef(onGo);
  React.useEffect(() => {
    goRef.current = onGo;
  });
  const onGoTo = React.useCallback(
    async (dest: unknown) => {
      const page = await pdfPageOf(pdf, dest);
      if (page !== null) goRef.current(page - 1);
    },
    [pdf],
  );
  const layers = [...new Set([at, at + 1, at - 1, shown])].filter(
    (index) => index >= 0 && index < pdf.numPages,
  );
  return (
    <div
      className="relative"
      style={{ width: first.width * scale, height: first.height * scale }}
    >
      {layers.map((index) => (
        <div
          key={index}
          className={cn("absolute inset-0", index !== shown && "invisible")}
        >
          <PdfPage
            pdf={pdf}
            number={index + 1}
            scale={scale}
            turn={0}
            size={first}
            near
            label={`${name}, slide ${index + 1}`}
            onSize={nothing}
            onReopen={onReopen}
            onGoTo={onGoTo}
            matches={byPage.get(index + 1)}
            match={match?.at === index ? match : null}
            onMatchPlaced={onMatchPlaced}
            words={words}
            onDrawn={onDrawn}
          />
        </div>
      ))}
    </div>
  );
}

/** One slide filling the presenter's stage. */
function PresentedSlide({
  doc,
  at,
  onGo,
  onReopen,
  name,
}: {
  doc: OpenedPdf;
  at: number;
  onGo: (index: number) => void;
  onReopen: () => void;
  name: string;
}) {
  const [ref, { width, height }] = useSize();
  return (
    <div ref={ref} className="flex size-full items-center justify-center">
      {width && height ? (
        <SlidePages
          doc={doc}
          at={at}
          scale={Math.min(width / doc.first.width, height / doc.first.height)}
          name={name}
          onGo={onGo}
          onReopen={onReopen}
          words={false}
        />
      ) : null}
    </div>
  );
}

/** Every slide, small, the one being read marked. */
function SlideStrip({
  pdf,
  ratio,
  titles,
  at,
  onAt,
}: {
  pdf: PDFDocumentProxy;
  ratio: number;
  titles: readonly string[];
  at: number;
  onAt: (index: number) => void;
}) {
  const stripRef = React.useRef<HTMLDivElement | null>(null);
  // The strip alone scrolls to the slide being read, never a page the viewer sits in.
  React.useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[at] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    const top = thumb.offsetTop - PAD;
    const bottom = thumb.offsetTop + thumb.offsetHeight + PAD;
    if (top < strip.scrollTop) strip.scrollTop = top;
    else if (bottom > strip.scrollTop + strip.clientHeight)
      strip.scrollTop = bottom - strip.clientHeight;
  }, [at]);
  const pick = React.useCallback((index: number) => onAt(index), [onAt]);
  return (
    <div
      ref={stripRef}
      role="listbox"
      aria-label="Slides"
      data-slot="file-viewer-strip"
      className="relative flex shrink-0 flex-col gap-2.5 overflow-y-auto py-4 ps-2 pe-3"
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const next = slideAfter(event.key, at, pdf.numPages);
        if (next === null) return;
        event.preventDefault();
        onAt(next);
        (stripRef.current?.children[next] as HTMLElement | undefined)?.focus({
          preventScroll: true,
        });
      }}
    >
      {Array.from({ length: pdf.numPages }, (_, index) => (
        <SlideThumb
          key={index}
          pdf={pdf}
          index={index}
          ratio={ratio}
          title={titles[index]}
          current={index === at}
          onPick={pick}
        />
      ))}
    </div>
  );
}

const SlideThumb = React.memo(function SlideThumb({
  pdf,
  index,
  ratio,
  title,
  current,
  onPick,
}: {
  pdf: PDFDocumentProxy;
  index: number;
  ratio: number;
  title: string | undefined;
  current: boolean;
  onPick: (index: number) => void;
}) {
  const optionRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  // Drawn the first time it comes near the strip's view, and kept: a thumbnail is small.
  React.useEffect(() => {
    const option = optionRef.current;
    if (!option) return;
    let task: RenderTask | undefined;
    let cancelled = false;
    const draw = async () => {
      try {
        const page = await pdf.getPage(index + 1);
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const viewport = page.getViewport({
          scale:
            (THUMB_WIDTH / page.getViewport({ scale: 1 }).width) *
            Math.min(2, window.devicePixelRatio || 1),
        });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        task = page.render({ canvas, viewport });
        await task.promise;
      } catch {
        // Its number and title still name it; the slide itself offers Try again.
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void draw();
      },
      { root: option.parentElement, rootMargin: "50% 0px" },
    );
    observer.observe(option);
    return () => {
      cancelled = true;
      observer.disconnect();
      task?.cancel();
    };
  }, [pdf, index]);
  return (
    <div
      ref={optionRef}
      role="option"
      aria-selected={current}
      aria-label={`Slide ${index + 1}${title ? `: ${title}` : ""}`}
      tabIndex={current ? 0 : -1}
      onClick={() => onPick(index)}
      className="group/thumb flex cursor-pointer shrink-0 items-start gap-1.5 text-small text-muted-foreground tabular-nums aria-selected:text-foreground"
    >
      <span aria-hidden className="w-6 text-end">
        {index + 1}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="block rounded-inline bg-white shadow-xs outline-2 outline-offset-2 outline-transparent group-hover/thumb:outline-border group-aria-selected/thumb:outline-tag-orange"
        style={{ width: THUMB_WIDTH, height: THUMB_WIDTH * ratio }}
      />
    </div>
  );
});
