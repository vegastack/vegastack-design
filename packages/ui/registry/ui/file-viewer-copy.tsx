// @vegastack file-viewer@0.231.5 sha256-eQuXVERgl1n8CNDcC5oDmkGA/Zr59GOEPh5iq0091VQ=

"use client";

import * as React from "react";

import {
  type GridCopy,
  type GridSheetInfo,
} from "@/components/ui/file-viewer-grid";
import { isRefusal } from "@/components/ui/file-viewer-stage";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
An Office file as it was made. A browser can't open one, so the host makes a viewing copy on its own
server (its pages or slides as a PDF, its sheets as data) and serves it at the item's `viewSrc`:

- `GET <viewSrc>` answers `{ state: "ready", stem, info }`, `{ state: "preparing" }` while the copy
  is made, or `{ state: "none", reason? }` when there won't be one.
- `GET <viewSrc>/<stem>.pdf`, `<stem>-<sheet>.json`, … are its parts.

The first person to open a file waits a moment; everyone after them doesn't. While the copy is made
the stage shows the file's own shape, and says so once it takes more than a moment.
--- */

/** What a copy holds. */
export type FileCopyInfo =
  | { kind: "pages"; pages: number }
  | {
      kind: "slides";
      pages: number;
      /** Slides the deck hides: counted, not shown. */
      hidden: number;
      /** Each slide's title, for the strip and Present. */
      titles?: readonly string[];
      /** Left out where the reader may not have them (a public link). */
      notes?: readonly string[];
    }
  | {
      kind: "sheets";
      sheets: readonly GridSheetInfo[];
      active: number;
      hidden: number;
    };

type Answer =
  | { state: "ready"; stem: string; info: FileCopyInfo }
  | { state: "preparing" }
  | { state: "none"; reason?: string };

const LazyPdf = React.lazy(() =>
  import("@/components/ui/file-viewer-pdf").then((module) => ({
    default: module.FileViewerPdf,
  })),
);
const LazySlides = React.lazy(() =>
  import("@/components/ui/file-viewer-slides").then((module) => ({
    default: module.FileViewerSlides,
  })),
);
const LazyGrid = React.lazy(() =>
  import("@/components/ui/file-viewer-grid").then((module) => ({
    default: module.FileViewerGrid,
  })),
);

const NO_TITLES: readonly string[] = [];
const SECOND = 1_000;
/** How long after `waited` to ask again; null once it is no use asking. */
function pause(waited: number): number | null {
  if (waited < 10 * SECOND) return SECOND;
  if (waited < 60 * SECOND) return 3 * SECOND;
  return waited < 10 * 60 * SECOND ? 10 * SECOND : null;
}
/** Answers in a row that may fail before the stage gives up. */
const TRIES = 3;

/** Sheets, slides or pages: what a file will show, from its name, before its copy says. */
export type FileCopyShape = FileCopyInfo["kind"];

/** A copy's own words for what it holds: "4 slides, 1 hidden". */
function factsOf(info: FileCopyInfo): string {
  const [count, one] =
    info.kind === "sheets"
      ? [info.sheets.length, "sheet"]
      : [info.pages, info.kind === "slides" ? "slide" : "page"];
  const hidden = "hidden" in info ? info.hidden : 0;
  return `${count.toLocaleString()} ${one}${count === 1 ? "" : "s"}${hidden ? `, ${hidden.toLocaleString()} hidden` : ""}`;
}

/** Props for the stage of an Office file's copy. Internal to `FileViewer`. */
export interface FileViewerCopyProps {
  /** Where the host serves the file's viewing copy. */
  viewSrc: string;
  /** File name. */
  name: string;
  /** What to draw while the copy is made. */
  shape: FileCopyShape;
  /** The slide a deck opens at, from 0. @default undefined */
  startAt?: number | null;
  /** The page a document's copy opens at, from 1. @default undefined */
  page?: number | null;
  /** The sheet a workbook's copy opens on, by name. @default undefined */
  sheet?: string | null;
  /** Words Find opens with, where the copy opens. @default undefined */
  find?: string | null;
  /** The original, for "Download all". */
  downloadHref: string;
  /** The viewer's zoom command slot: +/−/0 on the keyboard call it. */
  zoomRef: React.RefObject<((op: "in" | "out" | "reset") => void) | null>;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /** The viewer's key slot: arrows move the slide or the chosen cell. */
  keysRef: React.RefObject<((key: string) => boolean) | null>;
  /** The copy is here: what it holds, and in words. */
  onReady: (info: FileCopyInfo, facts: string) => void;
  /** Why there is no copy (`locked`, `damaged`, `too_large`, `empty`, `failed`), or the error. */
  onError: (error: unknown) => void;
  /** Shown when the host makes no copies: what the viewer could read before it did. */
  fallback: React.ReactNode;
}

/**
 * Why the host made no copy of a file. The viewer puts it in words.
 *
 * @example
 * throw new NoCopy("locked");
 */
export class NoCopy extends Error {
  constructor(readonly reason: string) {
    super(reason);
    this.name = "NoCopy";
  }
}

/**
 * `FileViewerCopy` — an Office file through its viewing copy. Rendered by `FileViewer`; not meant
 * to be used on its own.
 *
 * @example
 * <FileViewerCopy viewSrc="/api/files/f1/view" name="Q3.pptx" shape="slides" … />
 */
export function FileViewerCopy({
  viewSrc,
  name,
  shape,
  startAt,
  page,
  sheet,
  find,
  downloadHref,
  zoomRef,
  findRef,
  keysRef,
  onReady,
  onError,
  fallback,
}: FileViewerCopyProps) {
  const [answer, setAnswer] = React.useState<Answer | null>(null);
  // Asked again when a part is gone: the copy was made afresh since it was listed.
  const [asked, setAsked] = React.useState(0);
  const tell = React.useRef({ onReady, onError });
  React.useLayoutEffect(() => {
    tell.current = { onReady, onError };
  });

  React.useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    let failures = 0;
    const ask = async () => {
      let next: Answer;
      try {
        const response = await fetch(viewSrc, { signal, cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        next = (await response.json()) as Answer;
        failures = 0;
      } catch (error) {
        if (signal.aborted) return;
        // A dropped request while the copy is made isn't the end of it; a refusal is.
        if (isRefusal(error) || ++failures >= TRIES)
          return tell.current.onError(error);
        next = { state: "preparing" };
      }
      if (signal.aborted) return;
      if (next.state === "none" && next.reason)
        return tell.current.onError(new NoCopy(next.reason));
      setAnswer(next);
      if (next.state !== "preparing")
        return next.state === "ready"
          ? tell.current.onReady(next.info, factsOf(next.info))
          : undefined;
      const wait = pause(Date.now() - started);
      if (wait === null) return tell.current.onError(new NoCopy("late"));
      timer = setTimeout(() => void ask(), wait);
    };
    void ask();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [viewSrc, asked]);

  const onPartError = (error: unknown) => {
    const status = (error as { status?: unknown } | null)?.status;
    const gone =
      status === 404 || (error as Error | null)?.message === "HTTP 404";
    if (gone && asked === 0) {
      setAnswer(null);
      setAsked(1);
    } else onError(error);
  };

  const grid = React.useMemo<GridCopy | null>(
    () =>
      answer?.state === "ready" && answer.info.kind === "sheets"
        ? {
            base: `${viewSrc}/${answer.stem}`,
            sheets: answer.info.sheets,
            active: answer.info.active,
          }
        : null,
    [answer, viewSrc],
  );

  if (answer?.state === "none") return fallback;
  if (answer?.state !== "ready") return <Preparing shape={shape} />;
  const { info, stem } = answer;
  const loading = <Preparing shape={info.kind} quiet />;
  const shared = {
    name,
    zoomRef,
    findRef,
    onError: onPartError,
    loading,
    find,
  };
  return (
    <React.Suspense fallback={loading}>
      {grid ? (
        <LazyGrid
          key={asked}
          {...shared}
          source={grid}
          sheet={sheet}
          downloadHref={downloadHref}
          keysRef={keysRef}
        />
      ) : info.kind === "slides" ? (
        <LazySlides
          key={asked}
          {...shared}
          src={`${viewSrc}/${stem}.pdf`}
          titles={info.titles ?? NO_TITLES}
          notes={info.notes}
          startAt={startAt}
          keysRef={keysRef}
        />
      ) : (
        <LazyPdf
          key={asked}
          {...shared}
          src={`${viewSrc}/${stem}.pdf`}
          startAt={page}
          turns={false}
        />
      )}
    </React.Suspense>
  );
}

/** The file's shape while its copy is made, and what is going on once that takes a while. */
function Preparing({
  shape,
  quiet = false,
}: {
  shape: FileCopyShape;
  /** The copy is made: only its first part is on the way. */
  quiet?: boolean;
}) {
  const [waited, setWaited] = React.useState(0);
  React.useEffect(() => {
    if (quiet) return;
    const timers = [2, 30].map((seconds) =>
      setTimeout(() => setWaited(seconds), seconds * SECOND),
    );
    return () => timers.forEach(clearTimeout);
  }, [quiet]);
  return (
    <div
      data-slot="file-viewer-preparing"
      className="relative flex size-full justify-center overflow-hidden p-4 sm:p-6"
    >
      {shape === "sheets" ? (
        <div aria-hidden className="flex size-full flex-col gap-2">
          {Array.from({ length: 14 }, (_, row) => (
            <div key={row} className="flex shrink-0 gap-2">
              {[12, 40, 24, 24, 24, 24].map((width, column) => (
                <Skeleton
                  key={column}
                  className="h-6 rounded-inline"
                  style={{ flexGrow: width, flexBasis: 0 }}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <Skeleton
          aria-hidden
          className={
            shape === "slides"
              ? "m-auto aspect-video w-full max-w-4xl rounded-inline"
              : "aspect-[1/1.414] h-fit w-full max-w-3xl rounded-inline"
          }
        />
      )}
      <p
        role="status"
        className="absolute inset-x-4 top-1/3 mx-auto w-fit rounded-capsule bg-background px-4 py-2 text-center text-sm text-balance text-foreground empty:hidden"
      >
        {waited >= 30
          ? "Still preparing. It will be ready when you come back."
          : waited >= 2
            ? "Preparing the preview"
            : null}
      </p>
    </div>
  );
}
