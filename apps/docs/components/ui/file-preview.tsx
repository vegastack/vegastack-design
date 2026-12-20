// @vegastack file-preview@0.183.1 sha256-Q3r2JOc9TQVdI+Tvi2rg2l9sIfUfUU6tEpmSQVR8lH8=

"use client";

import * as React from "react";
import { ChevronRight, Download, Play } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  AttachmentPreview,
  useAttachmentPreviewItem,
} from "@/components/ui/attachment";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThreadBlock } from "@/components/ui/thread-block";
import type {
  FileViewerItem,
  FileViewerPreview,
} from "@/components/ui/file-viewer";
import type { OfficeSheet } from "@/components/ui/file-viewer-office";
import type { Agent } from "@/components/ui/person-hover-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOverflow } from "@/components/ui/use-overflow";
import {
  FileTypeIcon,
  fileKindOf,
  fileNameOf,
  formatBytes,
  type FilePartLike,
} from "@/lib/file-kind";

/* ------------------------------------------------------------------------------------------------
 * FilePreview — a file in a chat answer, previewed where it was made, on the chat's card surface:
 * the header names it (its type's icon, its name, its size or page count), and the name opens it,
 * beside Download;
 * the body shows what is in it — Markdown rendered with its formatting (the first dozen lines,
 * fading out), a CSV's first five rows as a table, a spreadsheet's first five rows with its sheet
 * tabs, a Word document's first page, a PDF's first page, an image, a video's poster, an audio
 * player — and opens the viewer on a click. A file with nothing to preview is the header alone. A
 * preview that fails to arrive says why, with Retry; a spreadsheet or document that is damaged or
 * over the Office caps is the header alone, like any file with nothing to preview.
 *
 * Without `onOpen` the card joins the nearest `AttachmentPreview` (API-60): one viewer pages
 * through every file in the scope — a chat's cards, its pictures and its players — in reading
 * order. With no scope around it the card is its own.
 *
 * It reads only the head of a text file (32 KB, one `Range` request), draws a PDF's first page
 * with pdf.js, and reads an Office file through the capped readers in `file-viewer-office` (20 MB
 * download, a zip-bomb check before anything unpacks, only the first rows parsed) — or the
 * scope's `loadPreview`, for a host that parses them in a worker. Each engine loads the first
 * time one shows. The file's own `url` must be on the app's origin (the `/content` route), so the
 * reader's browser never fetches it across origins.
 * ----------------------------------------------------------------------------------------------*/

/**
 * "Made by"'s name loads its hover-card wrapper after the card renders, as on `FileCard`: the plain
 * name shows until then, so a preview carries nothing for it up front.
 */
const AgentNameLoader = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/person-hover-card").then((m) => ({
    default: m.AgentName,
  })),
);

/** How much of a text file the preview reads. */
const HEAD_BYTES = 32 * 1024;
/** Lines of Markdown or text handed to the renderer: more than the card shows, far fewer than a file. */
const HEAD_LINES = 60;
/** Data rows a CSV preview shows. */
const TABLE_ROWS = 5;
/** The PDF thumbnail's width. */
const THUMB_WIDTH = 112;
/** Blocks (paragraphs, headings, lists, tables) of a Word document's first page. */
const DOC_BLOCKS = 12;

// The player loads the first time an audio file shows.
const LazyMediaDock = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/media-dock").then((m) => ({
    default: m.MediaDock,
  })),
);

// The capped Office readers (and, inside them, SheetJS or mammoth) load only when one shows.
const loadOffice = () => import("@/components/ui/file-viewer-office");

// The viewer's readers (the file's head, CSV, the PDF thumbnail) load the first time a preview reads
// a file: the viewer module carries the players and the deck, which a card never draws itself.
const loadViewer = () => import("@/components/ui/file-viewer");

// The Markdown renderer (and `marked`) loads the first time a Markdown or Word preview shows; its
// lines hold the space until then.
const LazyMarkdownView = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/markdown-view").then((m) => ({
    default: m.MarkdownView,
  })),
);

type PreviewKind =
  | "markdown"
  | "table"
  | "text"
  | "pdf"
  | "image"
  | "sheet"
  | "doc"
  | "video"
  | "audio"
  | "none";

/** What the card can show for a file, by its type and then its name. */
function previewKindOf(mediaType: string, filename: string): PreviewKind {
  const type = mediaType.split(";")[0]!.trim().toLowerCase();
  const extension = /\.([a-z0-9]+)$/i.exec(filename)?.[1]?.toLowerCase() ?? "";
  if (
    ["md", "markdown"].includes(extension) ||
    /^text\/(x-)?markdown$/.test(type)
  )
    return "markdown";
  if (
    ["csv", "tsv"].includes(extension) ||
    type === "text/csv" ||
    type === "text/tab-separated-values"
  )
    return "table";
  if (
    ["xlsx", "xlsm", "xls", "ods"].includes(extension) ||
    /^application\/(vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|vnd\.oasis\.opendocument\.spreadsheet)$/.test(
      type,
    )
  )
    return "sheet";
  if (
    extension === "docx" ||
    type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return "doc";
  const kind = fileKindOf(mediaType, filename);
  if (kind === "pdf") return "pdf";
  if (kind === "image") return "image";
  if (kind === "video") return "video";
  if (kind === "audio") return "audio";
  if (kind === "text" || kind === "json" || kind === "code") return "text";
  return "none";
}

type Loaded =
  | { state: "loading" }
  | { state: "failed"; reason: string }
  | { state: "text"; text: string; truncated: boolean }
  | { state: "table"; rows: string[][]; more: boolean }
  | { state: "pdf"; pages: number }
  | { state: "sheet"; sheets: readonly OfficeSheet[] }
  | { state: "doc"; html: string; more: boolean }
  /** Nothing to preview after all (a damaged file, one over a cap): the header alone. */
  | { state: "card" }
  | { state: "ready" };

/** Whether a failure is the file not arriving (worth a Retry) rather than the file itself. */
const notArrived = (error: unknown) =>
  error instanceof TypeError ||
  (error instanceof Error && /^HTTP \d{3}/.test(error.message));

/** A host's `loadPreview` answer as what the card shows. */
function fromHostPreview(
  preview: FileViewerPreview | null | undefined,
  kind: PreviewKind,
): Loaded | null {
  if (!preview) return null;
  if (preview.kind === "workbook")
    return {
      state: "sheet",
      sheets: preview.sheets.map((sheet) => ({
        name: sheet.name,
        rows: sheet.rows.slice(0, TABLE_ROWS + 1).map((row) => [...row]),
        totalRows: sheet.totalRows ?? Math.max(0, sheet.rows.length - 1),
      })),
    };
  if (preview.kind === "html")
    return { state: "doc", html: preview.html, more: true };
  if (preview.kind === "text" || preview.kind === "markdown")
    return kind === "doc"
      ? {
          state: "text",
          text: preview.kind === "text" ? preview.text : preview.markdown,
          truncated: preview.truncated ?? false,
        }
      : null;
  if (preview.kind === "card") return { state: "card" };
  return null;
}

/** Props accepted by `FilePreview`. */
export interface FilePreviewProps {
  /** The file itself, on the app's origin (`/api/files/<id>/content`). */
  url: string;
  /** Its type (`text/markdown`, `application/pdf`); the name's extension decides when it is generic. */
  mediaType: string;
  /**
   * Its name, as the header shows it. A streamed file part's name rides in `providerMetadata`, so
   * a `file` part passes as-is.
   * @default providerMetadata.vegastack.filename, else what the file is ("PDF")
   */
  filename?: string | null;
  /** A file part's provider metadata: its name when `filename` is absent. @default undefined */
  providerMetadata?: FilePartLike["providerMetadata"];
  /** Its size in bytes: "1.2 KB" in the header. @default undefined */
  size?: number | null;
  /** A PDF's page count, when the server knows it; otherwise the preview counts. @default undefined */
  pages?: number | null;
  /** Where Download goes. @default url */
  downloadHref?: string;
  /**
   * Opens the file your way. Without it the card joins the nearest `AttachmentPreview` and opens
   * that one viewer at this file (its own viewer when no scope encloses it).
   * @default the scope's viewer
   */
  onOpen?: () => void;
  /**
   * The file's stable id in the viewer (its stored file id): the viewer keys by it, and drops it
   * when the card leaves the page.
   * @default url
   */
  fileId?: string;
  /** A video's poster image. Without it the card shows the video's first frame. @default undefined */
  poster?: string | null;
  /** The file's ⋯ menu (Open in Library, Copy link, Attach to…), at the header's end. @default undefined */
  menu?: React.ReactNode;
  /** A row of actions under the preview ("Attach to #sales"). @default undefined */
  actions?: React.ReactNode;
  /**
   * The agent that made the file: "Made by <name>" after its size in the header (on its own line when
   * the header is narrow), as on `FileCard`.
   * The name opens the agent's card (loaded on first hover or focus).
   * @default undefined
   */
  madeBy?: Agent | null;
  /** Extra classes on the card. @default undefined */
  className?: string;
}

/**
 * A file the agent made, previewed in the answer: Markdown formatted, a CSV's first rows, a PDF's
 * first page, an image; the name opens it, Download sits beside it, and a click on the preview
 * opens the viewer.
 *
 * @example
 * <FilePreview url="/api/files/f1/content" mediaType="text/markdown" filename="open-tasks.md"
 *   size={1180} onOpen={() => openViewer(file)} />
 *
 * @example
 * <FilePreview url="/api/files/f2/content" mediaType="application/pdf" filename="open-tasks.pdf"
 *   pages={3} onOpen={() => openViewer(file)} menu={<FileMenu file={file} />} />
 *
 * @example
 * <FilePreview url="/api/files/f3/content" mediaType="text/csv" filename="fixtures.csv"
 *   size={2048} madeBy={scout} onOpen={() => openViewer(file)} />
 */
export function FilePreview(props: FilePreviewProps) {
  const { scoped } = useAttachmentPreviewItem(null);
  // Each file starts fresh — its own reading state and, for a PDF, its own canvas — so nothing
  // from the last file (a failure, a half-drawn page) carries over.
  const card = (
    <FilePreviewCard
      key={`${props.url}\n${props.mediaType}`}
      {...props}
      filename={fileNameOf(props)}
    />
  );
  // No `onOpen` and no scope around it: the card is a one-file scope of its own.
  return props.onOpen || scoped ? (
    card
  ) : (
    <AttachmentPreview>{card}</AttachmentPreview>
  );
}

function FilePreviewCard({
  url,
  mediaType,
  filename,
  size,
  pages,
  downloadHref,
  onOpen: onOpenProp,
  fileId,
  poster,
  menu,
  actions,
  madeBy,
  className,
}: FilePreviewProps & { filename: string }) {
  const kind = previewKindOf(mediaType, filename);
  const [attempt, setAttempt] = React.useState(0);
  const [loaded, setLoaded] = React.useState<Loaded>({ state: "loading" });
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // The file as the viewer pages to it: registered with the nearest `AttachmentPreview`.
  const item = React.useMemo<FileViewerItem>(
    () => ({
      id: fileId ?? url,
      name: filename,
      contentType: mediaType,
      size: size ?? null,
      src: url,
      pdfSrc: kind === "pdf" ? url : null,
      downloadHref: downloadHref ?? url,
      thumb: poster ? { src: poster } : null,
    }),
    [fileId, url, filename, mediaType, size, kind, downloadHref, poster],
  );
  const preview = useAttachmentPreviewItem(onOpenProp ? null : item);
  const onOpen = onOpenProp ?? preview.open;
  const loadPreviewRef = React.useRef(preview.loadPreview);
  React.useEffect(() => {
    loadPreviewRef.current = preview.loadPreview;
  });

  // Read what the card shows; again on Retry or when the file changes.
  React.useEffect(() => {
    if (
      kind === "none" ||
      kind === "image" ||
      kind === "video" ||
      kind === "audio"
    ) {
      setLoaded({ state: "ready" });
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    setLoaded({ state: "loading" });
    const fail = (error: unknown) => {
      // The viewer's own reason; when its code didn't arrive either, the generic one (Retry reads
      // again, and loads it again).
      void loadViewer().then(
        ({ previewFailureReason }) => {
          const reason = previewFailureReason(error);
          if (reason && !signal.aborted) setLoaded({ state: "failed", reason });
        },
        () => {
          if (!signal.aborted)
            setLoaded({
              state: "failed",
              reason: "something went wrong reading it",
            });
        },
      );
    };
    if (kind === "sheet" || kind === "doc") {
      // A damaged file, or one over a cap, is the header alone; one that didn't arrive, Retry.
      const settle = (next: Loaded) => {
        if (!signal.aborted) setLoaded(next);
      };
      const officeFail = (error: unknown) =>
        notArrived(error) ? fail(error) : settle({ state: "card" });
      const host = loadPreviewRef.current;
      const read: Promise<Loaded> = host
        ? Promise.resolve(host(item, { signal })).then(
            (answer) => fromHostPreview(answer, kind) ?? { state: "card" },
          )
        : loadOffice().then((office) =>
            kind === "sheet"
              ? office
                  .readWorkbook(url, size, signal, TABLE_ROWS)
                  .then((sheets): Loaded =>
                    sheets.some((sheet) => sheet.rows.length)
                      ? { state: "sheet", sheets }
                      : { state: "card" },
                  )
              : office
                  .readWordFirstPage(url, size, signal, DOC_BLOCKS)
                  .then((page): Loaded =>
                    page.html ? { state: "doc", ...page } : { state: "card" },
                  ),
          );
      read.then(settle, officeFail);
    } else if (kind === "pdf") {
      void loadViewer()
        .then(({ loadPdfThumbnail }) => loadPdfThumbnail())
        .then((renderPdfFirstPage) => {
          const canvas = canvasRef.current;
          if (!canvas || signal.aborted) return;
          return renderPdfFirstPage(url, canvas, THUMB_WIDTH, signal).then(
            (result) => {
              if (!signal.aborted)
                setLoaded({ state: "pdf", pages: result.pages });
            },
          );
        })
        .catch(fail);
    } else {
      loadViewer()
        .then(({ readFileHead, parseCsv }) =>
          readFileHead(url, { bytes: HEAD_BYTES, size, signal }).then(
            (head) => ({ ...head, parseCsv }),
          ),
        )
        .then(({ text, truncated, parseCsv }) => {
          if (signal.aborted) return;
          if (kind === "table") {
            const parsed = parseCsv(text, {
              delimiter: /\.tsv$/i.test(filename) ? "\t" : undefined,
              maxRows: TABLE_ROWS + 1,
            });
            setLoaded({
              state: "table",
              rows: parsed.rows,
              more: parsed.truncated || truncated,
            });
          } else {
            const lines = text.split("\n");
            setLoaded({
              state: "text",
              text: lines.slice(0, HEAD_LINES).join("\n"),
              truncated: truncated || lines.length > HEAD_LINES,
            });
          }
        })
        .catch(fail);
    }
    return () => controller.abort();
    // `item` changes only with the file's own facts, which are already listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, url, size, filename, attempt]);

  const [sheetIndex, setSheetIndex] = React.useState(0);
  const [clip, setClip] = React.useState<HTMLDivElement | null>(null);
  const clipped = useOverflow(clip, {
    axis: "block",
    deps: [loaded.state],
  });

  const retry = () => {
    setLoaded({ state: "loading" });
    setAttempt((n) => n + 1);
  };

  const pageCount = pages ?? (loaded.state === "pdf" ? loaded.pages : null);
  const facts = [
    pageCount ? `${pageCount} ${pageCount === 1 ? "page" : "pages"}` : null,
    size != null ? formatBytes(size) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const made = madeBy ? (
    <span
      data-slot="file-preview-made-by"
      className="max-w-full min-w-0 truncate text-xs font-normal text-muted-foreground"
    >
      Made by{" "}
      <React.Suspense fallback={madeBy.name}>
        <AgentNameLoader agent={madeBy} lazy variant="compact" />
      </React.Suspense>
    </span>
  ) : null;

  const openFull = (
    <Button
      variant="ghost"
      size="xs"
      onClick={onOpen}
      data-slot="file-preview-open-full"
      className="text-muted-foreground hover:text-foreground"
    >
      Open full
      <ChevronRight data-icon="inline-end" className="rtl:rotate-180" />
    </Button>
  );

  let body: React.ReactNode = null;
  if (loaded.state === "failed") {
    body = (
      <p
        data-slot="file-preview-error"
        className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"
      >
        <span>Couldn&rsquo;t load the preview: {loaded.reason}.</span>
        <Button
          variant="link"
          size="xs"
          onClick={retry}
          className="relative h-auto px-0 text-foreground before:absolute before:-inset-y-1 before:inset-x-0 before:content-['']"
        >
          Try again
        </Button>
      </p>
    );
  } else if (kind === "image") {
    body = (
      <div
        data-slot="file-preview-body"
        onClick={onOpen}
        className="flex cursor-pointer"
      >
        <img
          key={attempt}
          src={url}
          alt={filename}
          decoding="async"
          loading="lazy"
          className="max-h-64 max-w-full rounded-block border border-chat-hairline object-contain"
          onError={() =>
            setLoaded({ state: "failed", reason: "the image didn’t load" })
          }
        />
      </div>
    );
  } else if (kind === "pdf") {
    body = (
      <div
        data-slot="file-preview-body"
        onClick={onOpen}
        className="flex cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${filename}, page 1`}
          className={cn(
            "w-28 rounded-block border border-chat-hairline bg-white",
            loaded.state === "loading" && "aspect-3/4",
          )}
        />
      </div>
    );
  } else if (kind === "video") {
    body = (
      <div data-slot="file-preview-body" className="flex min-w-0">
        <Button
          variant="ghost"
          onClick={onOpen}
          aria-label={`Play ${filename}`}
          data-slot="file-preview-poster"
          className="group/poster relative block aspect-video h-auto w-full max-w-md overflow-hidden rounded-block border border-chat-hairline bg-muted p-0"
        >
          {poster ? (
            <img
              src={poster}
              alt=""
              decoding="async"
              loading="lazy"
              className="size-full object-cover"
            />
          ) : (
            // No poster: the video's own first frame, never played here.
            <video
              src={`${url}#t=0.1`}
              preload="metadata"
              muted
              playsInline
              aria-hidden
              tabIndex={-1}
              className="pointer-events-none size-full object-cover"
            />
          )}
          <span
            aria-hidden
            className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-capsule bg-scrim/60 text-scrim-foreground backdrop-blur-sm transition-transform duration-quick ease-standard group-hover/poster:scale-105 [&_svg]:size-4 [&_svg]:fill-current"
          >
            <Play />
          </span>
        </Button>
      </div>
    );
  } else if (kind === "audio") {
    body = (
      <div data-slot="file-preview-body" className="flex min-w-0">
        <React.Suspense
          fallback={
            <span
              aria-hidden
              className="h-14 w-full max-w-md rounded-card bg-muted"
            />
          }
        >
          <LazyMediaDock
            source={{ src: url, kind: "audio", title: filename }}
            volume
            className="w-full max-w-md"
          />
        </React.Suspense>
      </div>
    );
  } else if (
    (kind === "sheet" || kind === "doc") &&
    loaded.state !== "card" &&
    loaded.state !== "text"
  ) {
    const placeholder = loaded.state === "loading";
    const sheets = loaded.state === "sheet" ? loaded.sheets : [];
    const sheet = sheets[Math.min(sheetIndex, sheets.length - 1)];
    const shownRows = sheet
      ? Math.max(0, Math.min(sheet.rows.length - 1, TABLE_ROWS))
      : 0;
    const moreRows = sheet ? sheet.totalRows > shownRows : false;
    body = (
      <div
        data-slot="file-preview-body"
        className="flex min-w-0 flex-col gap-2"
      >
        {placeholder ? (
          <PreviewLines />
        ) : (
          <div onClick={onOpen} className="relative min-w-0 cursor-pointer">
            <div
              ref={setClip}
              inert
              data-clipped={clipped ? "" : undefined}
              className={cn(
                "min-w-0 overflow-hidden",
                loaded.state === "doc" &&
                  "max-h-72 data-clipped:mask-b-from-[calc(100%-3rem)] data-clipped:mask-b-to-100%",
              )}
            >
              {sheet ? (
                <PreviewTable rows={sheet.rows} />
              ) : loaded.state === "doc" ? (
                <React.Suspense fallback={<PreviewLines />}>
                  <LazyMarkdownView format="html" untrusted typeScale="compact">
                    {loaded.html}
                  </LazyMarkdownView>
                </React.Suspense>
              ) : null}
            </div>
          </div>
        )}
        {sheets.length > 1 ||
        moreRows ||
        (loaded.state === "doc" && (clipped || loaded.more)) ? (
          <div className="-mb-1 flex min-w-0 flex-wrap items-center gap-2">
            {sheets.length > 1 ? (
              <Tabs
                value={Math.min(sheetIndex, sheets.length - 1)}
                onValueChange={(value) => setSheetIndex(Number(value))}
                className="min-w-0 shrink"
              >
                <TabsList
                  data-slot="file-preview-sheets"
                  aria-label={`Sheets in ${filename}`}
                  className="relative max-w-full overflow-x-auto"
                >
                  {sheets.map((entry, index) => (
                    <TabsTrigger key={index} value={index}>
                      {entry.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            ) : null}
            {moreRows && sheet ? (
              <span
                data-slot="file-preview-rows"
                className="text-xs text-muted-foreground tabular-nums"
              >
                {shownRows} of {sheet.totalRows.toLocaleString()} rows
              </span>
            ) : null}
            <span className="ms-auto">{openFull}</span>
          </div>
        ) : null}
      </div>
    );
  } else if (
    kind === "markdown" ||
    kind === "text" ||
    kind === "table" ||
    (kind === "doc" && loaded.state === "text")
  ) {
    const placeholder = loaded.state === "loading";
    body = (
      <div data-slot="file-preview-body" className="flex min-w-0 flex-col">
        {placeholder ? (
          <PreviewLines />
        ) : (
          <div onClick={onOpen} className="relative min-w-0 cursor-pointer">
            <div
              ref={setClip}
              // The preview is a picture of the file: its links and cells aren't stops of their
              // own, and a click anywhere on it opens the viewer. A cut file fades out over its
              // last 48px: a mask, so it matches whatever is behind the card in either theme.
              inert
              data-clipped={clipped ? "" : undefined}
              className="max-h-72 min-w-0 overflow-hidden data-clipped:mask-b-from-[calc(100%-3rem)] data-clipped:mask-b-to-100%"
            >
              {loaded.state === "table" ? (
                <PreviewTable rows={loaded.rows} />
              ) : loaded.state === "text" && kind === "markdown" ? (
                <React.Suspense fallback={<PreviewLines />}>
                  <LazyMarkdownView untrusted typeScale="compact">
                    {loaded.text}
                  </LazyMarkdownView>
                </React.Suspense>
              ) : loaded.state === "text" ? (
                <pre className="font-mono text-xs leading-5 whitespace-pre-wrap wrap-anywhere text-foreground">
                  {loaded.text}
                </pre>
              ) : null}
            </div>
          </div>
        )}
        {!placeholder &&
        (clipped ||
          (loaded.state === "text" && loaded.truncated) ||
          (loaded.state === "table" && loaded.more)) ? (
          <div className="-mb-1 flex justify-end">{openFull}</div>
        ) : null}
      </div>
    );
  }

  return (
    <ThreadBlock
      ref={preview.ref}
      data-slot="file-preview"
      data-kind={kind}
      data-state={loaded.state}
      // The name and its facts share one centred line: a button's baseline is its icon's edge.
      className={cn(
        "max-w-2xl [&_[data-slot=thread-block-title]]:flex",
        className,
      )}
      title={
        // The name and its facts keep one line (the name truncates first); "Made by" sits after
        // them and wraps to its own line when there is no room, truncating there.
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="flex max-w-full min-w-0 items-center gap-2">
            <Button
              variant="link"
              onClick={onOpen}
              className="relative h-auto min-w-0 shrink gap-2 p-0 text-sm font-semibold text-foreground before:absolute before:-inset-y-1 before:inset-x-0 before:content-['']"
            >
              <FileTypeIcon
                contentType={mediaType}
                name={filename}
                strokeWidth={1.5}
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="min-w-0 truncate">{filename}</span>
            </Button>
            {facts ? (
              <span
                data-slot="file-preview-meta"
                className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
              >
                {facts}
              </span>
            ) : null}
          </span>
          {made}
        </span>
      }
      aside={
        <>
          <a
            href={downloadHref ?? url}
            download={filename}
            aria-label={`Download ${filename}`}
            data-slot="file-preview-download"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "text-muted-foreground hover:text-foreground",
            )}
          >
            <Download strokeWidth={1.5} />
          </a>
          {menu}
        </>
      }
      actions={actions}
      actionsAlign="start"
    >
      {body}
    </ThreadBlock>
  );
}

/** Three lines the shape of text while a preview reads. */
function PreviewLines() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 py-1">
      <span className="h-3 w-11/12 rounded-mark bg-muted" />
      <span className="h-3 w-3/4 rounded-mark bg-muted" />
      <span className="h-3 w-3/5 rounded-mark bg-muted" />
    </div>
  );
}

/** A CSV's or a sheet's first rows: the header in muted ink, cells on one line each. */
function PreviewTable({ rows }: { rows: readonly (readonly string[])[] }) {
  const [head = [], ...body] = rows;
  const data = body.slice(0, TABLE_ROWS);
  const columns = Math.max(head.length, ...data.map((row) => row.length));
  if (!columns)
    return <p className="text-sm text-muted-foreground">This file is empty.</p>;
  const cells = (row: readonly string[]) =>
    Array.from({ length: columns }, (_, index) => row[index] ?? "");
  return (
    <table className="w-max min-w-full border-collapse text-xs tabular-nums">
      <thead>
        <tr className="border-b border-chat-hairline">
          {cells(head).map((cell, index) => (
            <th
              key={index}
              scope="col"
              className="max-w-48 truncate py-1.5 pe-4 text-start font-medium text-muted-foreground"
            >
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, rowIndex) => (
          <tr
            key={rowIndex}
            className="border-b border-chat-hairline last:border-b-0"
          >
            {cells(row).map((cell, index) => (
              <td
                key={index}
                className="max-w-48 truncate py-1.5 pe-4 text-foreground"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
