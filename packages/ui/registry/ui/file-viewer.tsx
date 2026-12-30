// @vegastack file-viewer@0.231.5 sha256-eQuXVERgl1n8CNDcC5oDmkGA/Zr59GOEPh5iq0091VQ=

"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn, mergeRefs } from "@vegastack/design";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  MaximizeIcon,
  MinimizeIcon,
  PanelRightIcon,
  PlayIcon,
  XIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogPortal } from "@/components/ui/dialog";
import {
  DeckPresenter,
  DeckSlideFace,
  type DeckSlide,
} from "@/components/ui/deck-preview";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { FileTile } from "@/components/ui/file-tile";
import {
  FileViewerCopy,
  type FileCopyInfo,
  type FileCopyShape,
} from "@/components/ui/file-viewer-copy";
import type { GridTables } from "@/components/ui/file-viewer-grid";
import {
  FileViewerStageSlots,
  PaperSketch,
} from "@/components/ui/file-viewer-stage";
import { Image } from "@/components/ui/image";
import { MediaDock } from "@/components/ui/media-dock";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Thumbnail } from "@/components/ui/thumbnail";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { useModalInert } from "@/components/ui/use-modal-inert";
import { VideoPlayer } from "@/components/ui/video-player";
import {
  FILE_KIND_LABEL,
  FileTypeIcon,
  fileKindOf,
  fileNameOf,
  formatBytes,
  type FilePartLike,
} from "@/lib/file-kind";

/* ---
`FileViewer` is the full-screen look at a stored file: an image you can zoom and pan, a PDF you
can scroll page by page, select from and search, a video or audio file in the system's players, the
first megabyte of a text, code, CSV or Markdown file, an Excel or Word file — or, for anything else, a card with its name, size, a preview picture
when it has one, and a Download button. It is a controlled overlay over a list of files (`index`
opens it at one, `null` closes it), so a gallery of `Attachment` tiles, a product's files or a
message's attachments all open it the same way.

The stage is always dark whatever the page theme: the popup carries the `dark` theme class, so
its buttons and ink resolve against the dark tokens, and the scrim is upstream's `bg-black/…`
vocabulary under an opaque dark `background`. PDF rendering is the one heavy part and lives in `file-viewer-pdf.tsx`, loaded with
`React.lazy` the first time a PDF is shown — pdf.js never loads for an image gallery.

A video or audio file with a `src` plays on the stage in the system's own `VideoPlayer` /
`MediaDock`, which pause when the viewer pages away or closes; neither autoplays.

A text or Markdown file with a `src` is read here — its first 1 MB, with a `Range` request, in the
encoding it was saved in (UTF-8, UTF-16 or Windows-1252). Code and text show through
`file-viewer-code.tsx`: line numbers, colours, wrap and find. A CSV is read whole up to 20 MB (a
small built-in parser) and shows in the spreadsheet grid, `file-viewer-grid.tsx`.

A browser can't open a Word, PowerPoint or Excel file, so the host makes a viewing copy on its
server and serves it at the item's `viewSrc` (`file-viewer-copy.tsx`): a document's pages, a deck's
slides with its notes and Present, a workbook's sheets with their widths, colours, formulas and
charts. Without a copy the viewer reads what it can itself, through `file-viewer-office.ts`, which
imports SheetJS or mammoth in turn: a workbook's first 500 rows a sheet, a document's text. A larger
file shows the Download card. Anything else is the app's to parse: `loadPreview` hands back text, a
table, a workbook, HTML, a richer card — or a deck's slides (`kind: "deck"`), which read one after
another, with Present in the header (`DeckPresenter`). Each stage loads the first time it is needed.

On a phone the overlay can be a bottom drawer with detents (`phoneLayout="drawer"`): drag its
grab handle between them or down to close; the stage still swipes sideways to page. The rail's
`files` tab is the built-in "In this thread" list of every item, the open one marked. `className`
and `ref` reach the popup itself, for a host's View Transition from a tile into the viewer.

Deliberately NOT done here: signing URLs (the caller passes resolved `src`/`pdfSrc`/
`downloadHref`, and `refreshSrc` renews an expired one), making the copies, and wrap-around paging.
--- */

/** One file the viewer can show. */
export type FileViewerItem = {
  /** Stable id — keys the stage, so zoom and scroll reset when the file changes. */
  id: string;
  /** The file name: the dialog's title and the image's alt text. */
  name: string;
  /**
   * MIME type. `image/*` shows the image, `application/pdf` the PDF, `video/*` and `audio/*` a
   * player (given `src`), anything else the file card.
   */
  contentType: string | null;
  /** Size in bytes, shown on the file card ("2.4 MB"). */
  size?: number | null;
  /**
   * The small preview: a blurred placeholder while the full image loads, a PDF's loading frame,
   * a video's poster, and the picture on a file card (an Office file's embedded thumbnail).
   */
  thumb?: { src: string; srcSet?: string; blur?: string | null } | null;
  /**
   * Full-size image URL (falls back to `thumb.src`); the video or audio file's URL; or a text,
   * CSV or Markdown file's URL, whose first 1 MB the viewer reads with a `Range` request.
   */
  src?: string | null;
  /** Full-size `srcset`, so the browser picks the largest variant the screen needs. Falls back to `thumb.srcSet`. */
  srcSet?: string | null;
  /**
   * A PDF's URL on the app's own origin, served inline with range requests: pdf.js reads it with
   * `fetch`, so a link that redirects to another origin needs that origin's CORS. Without it a PDF
   * shows the file card.
   */
  pdfSrc?: string | null;
  /**
   * Where the host serves an Office file's viewing copy, on the app's own origin: a document's pages,
   * a deck's slides, a workbook's sheets. `GET` answers `{ state: "ready", stem, info }`,
   * `{ state: "preparing" }` while the copy is made, or `{ state: "none", reason? }`; its parts are at
   * `<viewSrc>/<stem>.pdf` and `<viewSrc>/<stem>-<part>`, with range requests.
   */
  viewSrc?: string | null;
  /** The rest of the line under the name, after its type and size: where it is, who added it. */
  meta?: React.ReactNode;
  /** The download URL (attachment disposition). */
  downloadHref: string;
  /**
   * Resolve a fresh `src` when a video's or audio file's signed URL has expired; the player
   * calls it once and resumes where it stopped (its `onSourceExpired`).
   */
  refreshSrc?: () => Promise<string>;
  /**
   * An audio file's precomputed waveform (`probeAudio` from `media-probe`). With it the audio
   * plays in the waveform player, without downloading the file to decode it.
   */
  peaks?: readonly number[] | null;
  /**
   * A deck opens scrolled to this slide (0-based), and Present starts there.
   * @default undefined
   */
  slide?: number | null;
  /**
   * A PDF, or an Office document's PDF copy, opens at this page (from 1), already in place on its
   * first frame; past the end, at the last. A new value for the open file opens it there.
   * @default undefined
   */
  page?: number | null;
  /**
   * A workbook opens on this sheet, by name in any case; a name it doesn't have opens as usual.
   * @default undefined
   */
  sheet?: string | null;
  /**
   * Words Find opens with, where the host's search found them: on their first match at or after
   * the page, slide or sheet the file opens at (PDFs, Office copies, sheets, text and code). When
   * the page or slide it opens at doesn't hold them (a scan, a file changed since it was read),
   * the file stays there and Find says so; with no `page` or `slide` it opens on the first
   * match. New words for the open file find again; another file
   * opens without them unless it has its own.
   * @default undefined
   */
  find?: string | null;
};

/**
 * Content the app parsed for a file the viewer cannot read itself — what `loadPreview` returns.
 * `text` shows monospaced, coloured and numbered when the file's name says it is code; `table` rows (the first is the header) show in the spreadsheet grid; `markdown` and `html` render through `MarkdownView` (HTML is rebuilt through its
 * allowlist, never injected); `card` is the file card with a picture and facts ("12 slides").
 */
export type FileViewerPreview =
  | { kind: "text"; text: string; truncated?: boolean }
  | {
      kind: "table";
      rows: readonly (readonly string[])[];
      /** Data rows in the whole file, when known: "Showing the first 500 of 12,400 rows". */
      totalRows?: number;
      truncated?: boolean;
    }
  | { kind: "markdown"; markdown: string; truncated?: boolean }
  | { kind: "html"; html: string }
  | {
      kind: "workbook";
      /** Each sheet's rows (the first is the header). */
      sheets: readonly {
        name: string;
        rows: readonly (readonly string[])[];
        totalRows?: number;
      }[];
    }
  | { kind: "card"; thumb?: string | null; facts?: readonly string[] }
  | {
      kind: "deck";
      /** The deck's slides, as the host read them: words, or pictures of rendered pages. */
      slides: readonly DeckSlide[];
    };

/**
 * A chat message's `file` part as a viewer item, as-is: its name is `filename` or
 * `providerMetadata.vegastack.filename`; the part's own URL (on the app's origin, range-capable)
 * is the source, the PDF source and, unless given, the download.
 *
 * @example
 * <FileViewer mode="side" items={parts.map((part) => fileViewerItemOf(part))} … />
 */
export function fileViewerItemOf(
  part: FilePartLike,
  options: {
    id?: string;
    size?: number | null;
    viewSrc?: string | null;
    downloadHref?: string;
  } = {},
): FileViewerItem {
  const name = fileNameOf(part);
  const pdf = fileKindOf(part.mediaType, name) === "pdf";
  return {
    id: options.id ?? part.url,
    name,
    contentType: part.mediaType,
    size: options.size ?? null,
    src: part.url,
    pdfSrc: pdf ? part.url : null,
    viewSrc: options.viewSrc ?? null,
    downloadHref: options.downloadHref ?? part.url,
  };
}

/** Props accepted by `FileViewer`. */
export interface FileViewerProps {
  /** The files to page through, in order. */
  items: readonly FileViewerItem[];
  /** The open file's index; `null` closes the viewer. */
  index: number | null;
  /** Called with the next index when the user pages (arrows, buttons, swipe). */
  onIndexChange: (index: number) => void;
  /**
   * Called with `false` when the user closes the overlay (Esc, ×, swipe down) — set `index` to
   * `null`. Required in `mode="overlay"`; a page has nothing to close.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Parse a file the viewer has no stage for — an Office file with SheetJS or mammoth, say — and
   * return what to show. Called for every file that is not an image, PDF, video or audio; return
   * `null` to keep the built-in text, CSV and Markdown reading or the plain file card. The signal
   * aborts when the user pages away.
   * @default undefined
   */
  loadPreview?: (
    item: FileViewerItem,
    options: { signal: AbortSignal },
  ) => Promise<FileViewerPreview | null | undefined>;
  /**
   * Extra top-bar controls for the open file, placed before Download — a "Details" button that
   * opens the file's page, say. Pass ghost `Button`s with an icon, a `<span>` label and an
   * `aria-label`: below `sm` the viewer keeps them at icon size (the label is visually hidden).
   * @default undefined
   */
  actions?: (item: FileViewerItem) => React.ReactNode;
  /**
   * `overlay` is the full-screen dark lightbox (a modal dialog). `side` is a sheet at the page's
   * end in the page's theme — half the window up to 44rem from 1024px, the whole window below —
   * for reading a document beside what opened it (a chat); an image still opens in the lightbox.
   * `page` renders the viewer in place — a file's own page — filling its container, in the page's
   * theme, with no close button.
   * @default "overlay"
   */
  mode?: "overlay" | "page" | "side";
  /**
   * With `mode="page"`: the file fills the page on a neutral ground — the viewer takes the room its
   * flex or grid parent leaves, with no border, no corner and no height to work out. For a file's
   * own page, where the file is the page.
   * @default false
   */
  fill?: boolean;
  /**
   * Header controls beside Download, for the open file: `share` and `watch` sit before it, `menu`
   * (a ⋯ menu) after it. Each is a node, or a function of the open file. Pass ghost icon `Button`s
   * with an `aria-label`.
   * @default undefined
   */
  header?: FileViewerHeaderSlots;
  /**
   * The rail beside the stage: a tab per slot given — Details, Comments, Activity, in that order —
   * each a node or a function of the open file. A header button opens and closes it; below 768px it
   * is a bottom sheet.
   * @default undefined
   */
  rail?: FileViewerRail;
  /**
   * Controlled rail state. Pair with `onRailOpenChange`.
   * @default undefined
   */
  railOpen?: boolean;
  /**
   * The rail's initial state, uncontrolled. On a phone an initially open rail waits for the reader:
   * the sheet opens only from the header button.
   * @default false
   */
  defaultRailOpen?: boolean;
  /**
   * Fired when the reader opens or closes the rail.
   * @default undefined
   */
  onRailOpenChange?: (open: boolean) => void;
  /**
   * Controlled rail tab. Pair with `onRailTabChange`.
   * @default undefined
   */
  railTab?: FileViewerRailTab;
  /**
   * The rail tab shown first, uncontrolled.
   * @default the first slot given
   */
  defaultRailTab?: FileViewerRailTab;
  /**
   * Fired when the reader picks a rail tab.
   * @default undefined
   */
  onRailTabChange?: (tab: FileViewerRailTab) => void;
  /**
   * The rail's text: its tabs, its region name and the header button's name.
   * @default { details: "Details", comments: "Comments", activity: "Activity", rail: "File details", toggle: "Details" }
   */
  railLabels?: Partial<Record<FileViewerRailTab | "rail" | "toggle", string>>;
  /**
   * Which side of the stage the rail sits on: `start` for a list to pick from ("In this thread"),
   * `end` for a file's own details.
   * @default "end"
   */
  railSide?: "start" | "end";
  /**
   * The overlay's form below 768px: `fullscreen`, or `drawer` — a bottom drawer with `detents`,
   * dragged by its grab handle between them and down to close, the stage still swiping sideways to page.
   * The form is chosen when the viewer opens and held until it closes.
   * @default "fullscreen"
   */
  phoneLayout?: "fullscreen" | "drawer";
  /**
   * The drawer's detents, lowest first: fractions of the viewport's height, pixels, or `rem`/`px`
   * strings. It opens at the first.
   * @default [0.6, 1]
   */
  detents?: readonly (number | string)[];
  /**
   * Fired when the drawer settles on a detent.
   * @default undefined
   */
  onDetentChange?: (detent: number | string) => void;
  /**
   * Called when Present is pressed on a deck, before it goes full screen — to read the deck afresh
   * (and check the reader may still see it). Resolve with the slides to present; resolve `null` or
   * throw to stay put. Without it Present shows the slides the viewer already has.
   * @default undefined
   */
  onPresent?: (item: FileViewerItem) => Promise<readonly DeckSlide[] | null>;
  /**
   * Extra classes on the viewer's own element (the popup, the side sheet, the drawer or the page
   * section) — a host's `view-transition-name` hook, say.
   * @default undefined
   */
  className?: string;
  /**
   * The viewer's own element, once it renders (the popup in an overlay): what a View Transition
   * grows a tile into.
   * @default undefined
   */
  ref?: React.Ref<HTMLElement>;
}

/** A slot for the open file: a node, or a function of the file. */
export type FileViewerSlot =
  React.ReactNode | ((item: FileViewerItem) => React.ReactNode);

/** The header controls beside Download. */
export interface FileViewerHeaderSlots {
  /**
   * Before Download — a Share button.
   * @default undefined
   */
  share?: FileViewerSlot;
  /**
   * Before Download, after Share — a Watch (bell) toggle.
   * @default undefined
   */
  watch?: FileViewerSlot;
  /**
   * After Download — the file's ⋯ menu.
   * @default undefined
   */
  menu?: FileViewerSlot;
}

/** A rail tab. */
export type FileViewerRailTab = "files" | "details" | "comments" | "activity";

/** The rail's content: a tab appears only for a slot that is given. */
export interface FileViewerRail {
  /**
   * The built-in "In this thread" list: every item in order, with its picture or type and "2 of 6",
   * the open one marked; picking one pages to it. Relabel it with `railLabels.files`.
   * @default false
   */
  files?: boolean;
  /**
   * The file's facts — type, size, who uploaded it, where it lives.
   * @default undefined
   */
  details?: FileViewerSlot;
  /**
   * The file's discussion.
   * @default undefined
   */
  comments?: FileViewerSlot;
  /**
   * The file's history of changes.
   * @default undefined
   */
  activity?: FileViewerSlot;
}

const RAIL_TABS: readonly FileViewerRailTab[] = [
  "files",
  "details",
  "comments",
  "activity",
];

const RAIL_LABELS: Record<FileViewerRailTab | "rail" | "toggle", string> = {
  files: "In this thread",
  details: "Details",
  comments: "Comments",
  activity: "Activity",
  rail: "File details",
  toggle: "Details",
};

function resolveSlot(
  slot: FileViewerSlot | undefined,
  item: FileViewerItem,
): React.ReactNode {
  return typeof slot === "function" ? slot(item) : slot;
}

type Kind =
  | "image"
  | "pdf"
  | "video"
  | "audio"
  | "text"
  | "table"
  | "markdown"
  | "html"
  | "workbook"
  | "word"
  | "card"
  | "deck"
  | "slides"
  | "office"
  | "error";
type ReadKind = "text" | "table" | "markdown" | "workbook" | "word";

/** The first megabyte of a text, CSV or Markdown file is what the viewer reads. */
const DEFAULT_PREVIEW_BYTES = 1024 * 1024;
/** A CSV is read whole up to this, and shows this many data rows. */
const TABLE_BYTES = 20 * 1024 * 1024;
const TABLE_ROWS = 100_000;
/** The most rows read of each sheet of a workbook that has no viewing copy. */
const WORKBOOK_ROWS = 500;
type ZoomOp = "in" | "out" | "reset";

// Markdown and HTML previews load the renderer (and its `marked` lexer) the first time one shows.
const LazyMarkdown = React.lazy(() =>
  import("@/components/ui/markdown-view").then((module) => ({
    default: module.MarkdownView,
  })),
);

// Excel and Word files load their reader (and, inside it, SheetJS or mammoth) only when one opens.
const loadOffice = () => import("@/components/ui/file-viewer-office");

/**
 * pdf.js's first-page renderer, loaded on first use: what `FilePreview` draws a PDF's thumbnail
 * with, so pdf.js still loads only once a PDF shows.
 *
 * @example
 * const render = await loadPdfThumbnail();
 * const { pages } = await render(src, canvas, 112, signal);
 */
export const loadPdfThumbnail = () =>
  import("@/components/ui/file-viewer-pdf").then(
    (module) => module.renderPdfFirstPage,
  );

const LazyCode = React.lazy(() =>
  import("@/components/ui/file-viewer-code").then((module) => ({
    default: module.FileViewerCode,
  })),
);

const LazyPdf = React.lazy(() =>
  import("@/components/ui/file-viewer-pdf").then((module) => ({
    default: module.FileViewerPdf,
  })),
);

const LazyGrid = React.lazy(() =>
  import("@/components/ui/file-viewer-grid").then((module) => ({
    default: module.FileViewerGrid,
  })),
);

/** A text file the viewer reads itself, by extension first (browsers mislabel these), then type. */
function readKindOf(item: FileViewerItem): ReadKind | null {
  const dot = item.name.lastIndexOf(".");
  const extension = dot > 0 ? item.name.slice(dot + 1).toLowerCase() : "";
  const type = (item.contentType ?? "").split(";")[0]!.trim().toLowerCase();
  if (
    extension === "csv" ||
    extension === "tsv" ||
    type === "text/csv" ||
    type === "text/tab-separated-values"
  )
    return "table";
  if (
    extension === "md" ||
    extension === "markdown" ||
    extension === "mdx" ||
    /^text\/(x-)?(markdown|mdx)$/.test(type)
  )
    return "markdown";
  if (
    ["xlsx", "xlsm", "xls", "ods"].includes(extension) ||
    /^application\/(vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|vnd\.oasis\.opendocument\.spreadsheet)$/.test(
      type,
    )
  )
    return "workbook";
  if (
    extension === "docx" ||
    type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return "word";
  const kind = fileKindOf(item.contentType, item.name);
  if (
    kind === "code" ||
    kind === "json" ||
    kind === "config" ||
    kind === "script" ||
    kind === "text"
  )
    return "text";
  return null;
}

function kindOf(item: FileViewerItem): Kind {
  const kind = fileKindOf(item.contentType, item.name);
  if (kind === "image" && (item.src || item.thumb?.src)) return "image";
  if (kind === "pdf" && item.pdfSrc) return "pdf";
  if ((kind === "video" || kind === "audio") && item.src) return kind;
  if (item.viewSrc) return "office";
  if (item.src) return readKindOf(item) ?? "card";
  return "card";
}

const KIND_LABEL: Record<Kind, string> = {
  image: "Image",
  pdf: "PDF",
  video: "Video",
  audio: "Audio",
  text: "Text",
  table: "Table",
  markdown: "Document",
  html: "Document",
  workbook: "Spreadsheet",
  word: "Document",
  card: "File",
  deck: "Presentation",
  slides: "Presentation",
  office: "File",
  error: "File",
};

/** A file's type as its name line says it: "Spreadsheet", "CSV". */
function typeLabelOf(item: FileViewerItem): string {
  if (readKindOf(item) === "table")
    return /\.tsv$/i.test(item.name) ? "TSV" : "CSV";
  return FILE_KIND_LABEL[fileKindOf(item.contentType, item.name)];
}

/** What an Office file will show, before its copy says so. */
function shapeOf(item: FileViewerItem): FileCopyShape {
  const kind = fileKindOf(item.contentType, item.name);
  return kind === "presentation"
    ? "slides"
    : kind === "document" || kind === "pdf"
      ? "pages"
      : "sheets";
}

const counted = (count: number, one: string) =>
  `${count.toLocaleString()} ${one}${count === 1 ? "" : "s"}`;

/**
 * Parse CSV (RFC 4180) into rows of fields: quoted fields with `,`, line breaks and `""` escapes
 * inside, CRLF or LF rows, a leading byte-order mark, and the delimiter: the one given, else the one
 * an Excel `sep=;` first line names (that line is dropped), else the one of `,`, `;`, a tab and `|`
 * that splits the first lines most evenly. Blank lines are skipped. Stops after `maxRows` rows and
 * reports whether more followed. `cut`: the text is the start of a longer file, so a last row still
 * inside its quotes is left out.
 *
 * @example
 * parseCsv('name,notes\n"Ada","said ""hi"", twice"');
 * // { rows: [["name", "notes"], ["Ada", 'said "hi", twice']], truncated: false }
 */
export function parseCsv(
  text: string,
  {
    delimiter,
    maxRows = Number.POSITIVE_INFINITY,
    cut = false,
  }: { delimiter?: string; maxRows?: number; cut?: boolean } = {},
): { rows: string[][]; truncated: boolean } {
  let source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const named = delimiter
    ? null
    : /^"?sep=([^\r\n])"?[ \t]*(?:\r\n?|\n|$)/i.exec(source);
  if (named) source = source.slice(named[0].length);
  const separator = delimiter ?? named?.[1] ?? sniffDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let fieldStarted = false;
  const endRow = () => {
    row.push(field);
    // A blank line is one empty, unquoted field: skip it.
    if (row.length > 1 || fieldStarted || field !== "") rows.push(row);
    row = [];
    field = "";
    fieldStarted = false;
  };
  let i = 0;
  while (i < source.length) {
    const char = source[i]!;
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
      } else field += char;
      i++;
      continue;
    }
    if (char === '"' && field === "") {
      quoted = true;
      fieldStarted = true;
      i++;
    } else if (char === separator) {
      row.push(field);
      field = "";
      fieldStarted = true;
      i++;
    } else if (char === "\n" || char === "\r") {
      endRow();
      i += char === "\r" && source[i + 1] === "\n" ? 2 : 1;
      if (rows.length >= maxRows)
        return { rows, truncated: source.slice(i).trim() !== "" };
    } else {
      field += char;
      i++;
    }
  }
  if (cut && quoted) return { rows, truncated: true };
  if (field !== "" || row.length > 0 || fieldStarted) endRow();
  if (rows.length > maxRows)
    return { rows: rows.slice(0, maxRows), truncated: true };
  return { rows, truncated: false };
}

/**
 * The candidate that appears, outside quotes, the same number of times on the most of the first
 * ten lines: "Lamp;1,50" is a `;` file whose prices have commas.
 */
function sniffDelimiter(source: string): string {
  const candidates = [",", ";", "\t", "|"];
  const lines: number[][] = [];
  let counts = candidates.map(() => 0);
  let quoted = false;
  let blank = true;
  for (
    let i = 0;
    i < source.length && i < 64 * 1024 && lines.length < 10;
    i++
  ) {
    const char = source[i]!;
    if (char === '"') quoted = !quoted;
    if (!quoted && (char === "\n" || char === "\r")) {
      if (!blank) lines.push(counts);
      counts = candidates.map(() => 0);
      blank = true;
      continue;
    }
    blank = false;
    const at = quoted ? -1 : candidates.indexOf(char);
    if (at >= 0) counts[at]!++;
  }
  if (!blank && lines.length < 10) lines.push(counts);
  let best = { delimiter: ",", lines: 0, count: 0 };
  candidates.forEach((delimiter, at) => {
    const alike = new Map<number, number>();
    for (const line of lines)
      if (line[at]) alike.set(line[at], (alike.get(line[at]) ?? 0) + 1);
    for (const [count, same] of alike)
      if (same > best.lines || (same === best.lines && count > best.count))
        best = { delimiter, lines: same, count };
  });
  return best.delimiter;
}

/**
 * A file's bytes as text, in the encoding it was saved in: what its byte-order mark says; UTF-16
 * without one, by the empty half of its Latin letters (Excel's "Unicode Text"); else UTF-8, or
 * Windows-1252 when more of its accented letters are broken UTF-8 than whole (Excel's plain "CSV").
 */
function decodeText(bytes: Uint8Array, truncated: boolean): string {
  const [first, second] = bytes;
  if (first === 0xff && second === 0xfe)
    return new TextDecoder("utf-16le").decode(bytes);
  if (first === 0xfe && second === 0xff)
    return new TextDecoder("utf-16be").decode(bytes);
  const pairs = Math.min(bytes.length, 4096) >> 1;
  let high = 0;
  let low = 0;
  for (let i = 0; i < pairs; i++) {
    if (bytes[i * 2] === 0) high++;
    if (bytes[i * 2 + 1] === 0) low++;
  }
  if (low > pairs * 0.4 && high < pairs * 0.05)
    return new TextDecoder("utf-16le").decode(bytes);
  if (high > pairs * 0.4 && low < pairs * 0.05)
    return new TextDecoder("utf-16be").decode(bytes);
  // `stream` leaves out a last character the cut went through.
  const options = { stream: truncated };
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes, options);
  } catch {
    const text = new TextDecoder().decode(bytes, options);
    let broken = 0;
    let whole = 0;
    for (const char of text)
      if (char === "\ufffd") broken++;
      else if (char > "\u007f") whole++;
    return broken > whole
      ? new TextDecoder("windows-1252").decode(bytes)
      : text;
  }
}

/**
 * Read the first `bytes` of a file (1 MB by default) as text, in the encoding it was saved in
 * (UTF-8, UTF-16 or Windows-1252), asking for just that range. A server that ignores the range still costs no more than that: the rest is never read. A truncated
 * read ends at its last complete line. A failed request throws `HTTP <status>`, which
 * `previewFailureReason` puts in words.
 *
 * @example
 * const { text, truncated } = await readFileHead("/api/files/f1/content", { bytes: 16384, signal });
 */
export async function readFileHead(
  url: string,
  {
    bytes: PREVIEW_BYTES = DEFAULT_PREVIEW_BYTES,
    size,
    signal,
  }: {
    /** How much to read. @default 1 MB */
    bytes?: number;
    /** The file's size, when known: a file larger than `bytes` is truncated. */
    size?: number | null;
    signal?: AbortSignal;
  } = {},
): Promise<{ text: string; truncated: boolean }> {
  const response = await fetch(url, {
    headers: { Range: `bytes=0-${PREVIEW_BYTES - 1}` },
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const total = Number(response.headers.get("content-range")?.split("/")[1]);
  const chunks: Uint8Array[] = [];
  let length = 0;
  let more = false;
  const reader = response.body?.getReader();
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      length += value.byteLength;
      if (length >= PREVIEW_BYTES) {
        const { done: ended } =
          length > PREVIEW_BYTES ? { done: false } : await reader.read();
        more = length > PREVIEW_BYTES || !ended;
        void reader.cancel().catch(() => {});
        break;
      }
    }
  } else {
    const all = new Uint8Array(await response.arrayBuffer());
    chunks.push(all);
    length = all.byteLength;
    more = length > PREVIEW_BYTES;
  }
  const bytes = new Uint8Array(Math.min(length, PREVIEW_BYTES));
  let offset = 0;
  for (const chunk of chunks) {
    if (offset >= bytes.length) break;
    const part = chunk.subarray(0, bytes.length - offset);
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  const truncated =
    more ||
    (size ?? 0) > PREVIEW_BYTES ||
    (Number.isFinite(total) && total > PREVIEW_BYTES) ||
    (response.status === 206 &&
      !Number.isFinite(total) &&
      bytes.length >= PREVIEW_BYTES);
  let text = decodeText(bytes, truncated);
  if (truncated) {
    const cut = text.lastIndexOf("\n");
    if (cut > 0) text = text.slice(0, cut);
  }
  return { text: text.replace(/\r\n?/g, "\n"), truncated };
}

/** A file that is too large for its preview: the Download card, not a failure. */
const TOO_LARGE = "Too large to preview";

/** Why a file has no viewing copy, in words. */
const NO_COPY: Record<string, string> = {
  locked: "the file has a password",
  damaged: "the file is damaged",
  too_large: "the file is too large to preview",
  empty: "the file has nothing to show",
  failed: "the preview couldn't be made",
  late: "the preview is taking too long",
};

/**
 * Why a preview couldn't load, as the words after "Couldn't load the preview:" — from a failed
 * request (`HTTP 404`), a dropped connection or pdf.js. `null` when it isn't a failure: a file too
 * large to preview shows the Download card, and an aborted read shows nothing.
 *
 * @example
 * previewFailureReason(new Error("HTTP 404")); // "the file is no longer there"
 */
export function previewFailureReason(error: unknown): string | null {
  if (!(error instanceof Error)) return "the file couldn't be read";
  if (
    error.name === "AbortError" ||
    error.name === "AbortException" ||
    error.name === "RenderingCancelledException"
  )
    return null;
  if (error.message === TOO_LARGE) return null;
  if (error.name === "NoCopy") return NO_COPY[error.message] ?? NO_COPY.failed!;
  const status =
    Number(/^HTTP (\d{3})/.exec(error.message)?.[1]) ||
    Number((error as { status?: unknown }).status) ||
    0;
  if (status === 404 || status === 410) return "the file is no longer there";
  if (status === 401 || status === 403) return "you don't have access to it";
  if (status >= 500) return `the server had a problem (HTTP ${status})`;
  if (status >= 400) return `the server refused it (HTTP ${status})`;
  if ((error as { missing?: unknown }).missing === true)
    return "the file is no longer there";
  if (error.name === "InvalidPDFException")
    return "the PDF is damaged or isn't a PDF";
  if (error.name === "PasswordException")
    return "the PDF is password-protected";
  if (error instanceof TypeError) return "the connection failed";
  return "the file couldn't be read";
}

/** The built-in preview of a text, CSV, Markdown, Excel or Word file. */
async function readPreview(
  item: FileViewerItem,
  kind: ReadKind,
  signal: AbortSignal,
): Promise<FileViewerPreview> {
  if (kind === "workbook") {
    const office = await loadOffice();
    const sheets = await office.readWorkbook(
      item.src ?? "",
      item.size,
      signal,
      WORKBOOK_ROWS,
    );
    return { kind: "workbook", sheets };
  }
  if (kind === "word") {
    const office = await loadOffice();
    const html = await office.readWordDocument(
      item.src ?? "",
      item.size,
      signal,
    );
    return { kind: "html", html };
  }
  const { text, truncated } = await readFileHead(item.src ?? "", {
    bytes: kind === "table" ? TABLE_BYTES : undefined,
    size: item.size,
    signal,
  });
  if (kind === "table") {
    const tab = /\.tsv$/i.test(item.name) ? "\t" : undefined;
    const parsed = parseCsv(text, {
      delimiter: tab,
      maxRows: TABLE_ROWS + 1,
      cut: truncated,
    });
    return {
      kind: "table",
      rows: parsed.rows,
      truncated: truncated || parsed.truncated,
    };
  }
  if (kind === "markdown")
    return { kind: "markdown", markdown: text, truncated };
  return { kind: "text", text, truncated };
}

/** Warm the browser cache for a neighbouring image, at the variant the stage will ask for. */
function preload(item: FileViewerItem | undefined) {
  if (!item || kindOf(item) !== "image" || typeof window === "undefined")
    return;
  const img = new window.Image();
  img.decoding = "async";
  img.sizes = "100vw";
  const srcSet = item.srcSet ?? item.thumb?.srcSet;
  if (srcSet) img.srcset = srcSet;
  img.src = item.src ?? item.thumb?.src ?? "";
}

type Swipe = "prev" | "next" | "close";

/**
 * One-finger swipe on an unzoomed stage: left/right pages, down closes. The offset drags the
 * content along for feedback and snaps back on release.
 */
function useSwipe(onSwipe: (direction: Swipe) => void) {
  const start = React.useRef<{ id: number; x: number; y: number } | null>(null);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const begin = (event: React.PointerEvent) => {
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const move = (event: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== event.pointerId) return;
    const dx = event.clientX - s.x;
    const dy = event.clientY - s.y;
    setOffset(
      Math.abs(dx) >= Math.abs(dy)
        ? { x: dx, y: 0 }
        : { x: 0, y: Math.max(0, dy) },
    );
  };
  const end = (event: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== event.pointerId) return 0;
    start.current = null;
    const dx = event.clientX - s.x;
    const dy = event.clientY - s.y;
    setOffset({ x: 0, y: 0 });
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
      onSwipe(dx < 0 ? "next" : "prev");
    else if (dy > 100 && dy > Math.abs(dx) * 1.5) onSwipe("close");
    return Math.hypot(dx, dy);
  };
  const cancel = () => {
    start.current = null;
    setOffset({ x: 0, y: 0 });
  };
  return { offset, begin, move, end, cancel };
}

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;

type View = { s: number; x: number; y: number };

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

interface StageProps {
  item: FileViewerItem;
  onSwipe: (direction: Swipe) => void;
  zoomRef: React.RefObject<((op: ZoomOp) => void) | null>;
}

/**
 * The image stage: fit to the viewport, the blurred thumb fading into the full image. Double-click
 * or double-tap zooms to 2.5× at the pointer, pinch zooms, a drag pans while zoomed, and
 * ctrl/⌘+wheel (a trackpad pinch) zooms. Unzoomed, a swipe pages or closes.
 */
function ImageStage({
  item,
  onSwipe,
  zoomRef,
  onFail,
}: StageProps & { onFail: () => void }) {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<View>({ s: 1, x: 0, y: 0 });
  const [gesturing, setGesturing] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const viewRef = React.useRef(view);
  viewRef.current = view;
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const gesture = React.useRef<
    | { kind: "pan"; x: number; y: number; from: View }
    | { kind: "pinch"; dist: number; mid: { x: number; y: number }; from: View }
    | { kind: "swipe" }
    | null
  >(null);
  const lastTap = React.useRef({ t: 0, x: 0, y: 0 });
  const swipe = useSwipe(onSwipe);

  const clampView = React.useCallback((next: View): View => {
    const el = stageRef.current;
    const s = clampNumber(next.s, 1, MAX_SCALE);
    if (!el || s === 1) return { s, x: 0, y: 0 };
    const maxX = (el.clientWidth * (s - 1)) / 2;
    const maxY = (el.clientHeight * (s - 1)) / 2;
    return {
      s,
      x: clampNumber(next.x, -maxX, maxX),
      y: clampNumber(next.y, -maxY, maxY),
    };
  }, []);

  /** Point relative to the stage's centre — the transform origin. */
  const local = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - rect.left - rect.width / 2,
      y: clientY - rect.top - rect.height / 2,
    };
  };

  /** Zoom to `s` keeping the content under `at` where it is. */
  const zoomAt = React.useCallback(
    (from: View, s: number, at: { x: number; y: number }) => {
      const qx = (at.x - from.x) / from.s;
      const qy = (at.y - from.y) / from.s;
      return clampView({ s, x: at.x - qx * s, y: at.y - qy * s });
    },
    [clampView],
  );

  const toggleAt = (at: { x: number; y: number }) =>
    setView((v) =>
      v.s > 1 ? { s: 1, x: 0, y: 0 } : zoomAt(v, DOUBLE_TAP_SCALE, at),
    );

  React.useEffect(() => {
    zoomRef.current = (op) =>
      setView((v) =>
        op === "reset"
          ? { s: 1, x: 0, y: 0 }
          : zoomAt(v, op === "in" ? v.s * 1.5 : v.s / 1.5, { x: 0, y: 0 }),
      );
    return () => {
      zoomRef.current = null;
    };
  }, [zoomRef, zoomAt]);

  // ctrl/⌘+wheel is how a trackpad pinch arrives; a plain wheel pans while zoomed. Native and
  // non-passive, because React's wheel listener cannot cancel the page zoom.
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      const v = viewRef.current;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const rect = el.getBoundingClientRect();
        const at = {
          x: event.clientX - rect.left - rect.width / 2,
          y: event.clientY - rect.top - rect.height / 2,
        };
        setView(zoomAt(v, v.s * Math.exp(-event.deltaY * 0.01), at));
      } else if (v.s > 1) {
        event.preventDefault();
        setView(
          clampView({ ...v, x: v.x - event.deltaX, y: v.y - event.deltaY }),
        );
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, clampView]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const points = [...pointers.current.values()];
    if (points.length === 2) {
      swipe.cancel();
      const [a, b] = points as [
        { x: number; y: number },
        { x: number; y: number },
      ];
      gesture.current = {
        kind: "pinch",
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mid: local((a.x + b.x) / 2, (a.y + b.y) / 2),
        from: viewRef.current,
      };
      setGesturing(true);
    } else if (points.length === 1) {
      if (viewRef.current.s > 1) {
        gesture.current = {
          kind: "pan",
          x: event.clientX,
          y: event.clientY,
          from: viewRef.current,
        };
        setGesturing(true);
      } else if (event.pointerType !== "mouse") {
        gesture.current = { kind: "swipe" };
        swipe.begin(event);
        setGesturing(true);
      }
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch") {
      const [a, b] = [...pointers.current.values()] as [
        { x: number; y: number },
        { x: number; y: number },
      ];
      if (!a || !b) return;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = local((a.x + b.x) / 2, (a.y + b.y) / 2);
      const s = clampNumber((g.from.s * dist) / g.dist, 1, MAX_SCALE);
      const qx = (g.mid.x - g.from.x) / g.from.s;
      const qy = (g.mid.y - g.from.y) / g.from.s;
      setView(clampView({ s, x: mid.x - qx * s, y: mid.y - qy * s }));
    } else if (g.kind === "pan") {
      setView(
        clampView({
          s: g.from.s,
          x: g.from.x + event.clientX - g.x,
          y: g.from.y + event.clientY - g.y,
        }),
      );
    } else {
      swipe.move(event);
    }
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.delete(event.pointerId);
    const g = gesture.current;
    let moved = 0;
    if (g?.kind === "swipe") moved = swipe.end(event);
    const remaining = [...pointers.current.entries()][0];
    if (g?.kind === "pinch" && remaining) {
      // One finger left after a pinch keeps panning from where the pinch ended.
      gesture.current = {
        kind: "pan",
        x: remaining[1].x,
        y: remaining[1].y,
        from: viewRef.current,
      };
      return;
    }
    gesture.current = null;
    setGesturing(false);
    // Double-tap (touch and pen; a mouse gets `dblclick`).
    if (event.pointerType !== "mouse" && g?.kind !== "pinch" && moved < 10) {
      const now = event.timeStamp;
      const tap = lastTap.current;
      if (
        now - tap.t < 300 &&
        Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 30
      ) {
        lastTap.current = { t: 0, x: 0, y: 0 };
        toggleAt(local(event.clientX, event.clientY));
      } else {
        lastTap.current = { t: now, x: event.clientX, y: event.clientY };
      }
    }
  };

  const src = item.src ?? item.thumb?.src ?? undefined;
  const srcSet = item.srcSet ?? item.thumb?.srcSet ?? undefined;
  const placeholder = item.thumb?.blur ?? item.thumb?.src ?? undefined;
  const zoomed = view.s > 1;

  return (
    <div
      ref={stageRef}
      data-slot="file-viewer-image"
      data-zoomed={zoomed ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={(event) => toggleAt(local(event.clientX, event.clientY))}
      className={cn(
        "relative size-full touch-none overflow-hidden select-none",
        zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
      )}
    >
      <div
        className={cn(
          "size-full will-change-transform",
          !gesturing && "transition-transform duration-state ease-standard",
        )}
        style={{
          transform: `translate3d(${view.x + swipe.offset.x}px, ${view.y + swipe.offset.y}px, 0) scale(${view.s})`,
        }}
      >
        <Image
          src={src}
          srcSet={srcSet}
          sizes="100vw"
          alt={item.name}
          placeholder={placeholder}
          priority
          rounded="none"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={onFail}
          className="size-full bg-transparent [&_[data-slot=image-img]]:object-scale-down [&_[data-slot=image-placeholder]]:scale-100 [&_[data-slot=image-placeholder]]:bg-contain [&_[data-slot=image-placeholder]]:bg-no-repeat [&_[data-slot=image-skeleton]]:hidden"
        />
      </div>
      {!loaded && !placeholder ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Spinner className="size-6 text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}

/** Drag a stage's content along with a swipe, snapping back when it ends. */
function swipeStyle(offset: { x: number; y: number }): React.CSSProperties {
  return { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` };
}

/**
 * The file card — anything with no richer preview: the file's picture when it has one (an Office
 * file's embedded thumbnail) or its type icon, the name, the size and any facts ("12 slides"),
 * and Download as the one primary action.
 */
function CardStage({
  item,
  thumb,
  facts,
  onSwipe,
}: {
  item: FileViewerItem;
  thumb?: string | null;
  facts?: readonly string[];
  onSwipe: (direction: Swipe) => void;
}) {
  const swipe = useSwipe(onSwipe);
  const picture = thumb ?? item.thumb?.src ?? null;
  const details = [
    ...(item.size != null ? [formatBytes(item.size)] : []),
    ...(facts ?? []),
  ].join(" · ");
  return (
    <div
      data-slot="file-viewer-file"
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") swipe.begin(event);
      }}
      onPointerMove={swipe.move}
      onPointerUp={swipe.end}
      onPointerCancel={swipe.cancel}
      className="flex size-full touch-none items-center justify-center p-6"
    >
      <div
        className={cn(
          "flex max-w-sm min-w-0 flex-col items-center gap-3 text-center",
          swipe.offset.x === 0 &&
            swipe.offset.y === 0 &&
            "transition-transform duration-state ease-standard",
        )}
        style={swipeStyle(swipe.offset)}
      >
        {picture ? (
          <Image
            src={picture}
            alt=""
            rounded="tile"
            draggable={false}
            data-slot="file-viewer-file-thumb"
            className="aspect-4/3 w-72 max-w-full border border-border bg-card [&_[data-slot=image-img]]:object-contain"
          />
        ) : (
          <FileTypeIcon
            contentType={item.contentType}
            name={item.name}
            className="size-16"
          />
        )}
        <div className="flex max-w-full min-w-0 flex-col gap-1">
          <p className="text-base font-medium wrap-anywhere">{item.name}</p>
          {details ? (
            <p className="text-sm text-muted-foreground tabular-nums">
              {details}
            </p>
          ) : null}
        </div>
        <a
          href={item.downloadHref}
          download
          className={cn(
            buttonVariants({ variant: "default" }),
            "mt-2 pointer-coarse:h-11 pointer-coarse:px-4",
          )}
        >
          <DownloadIcon data-icon="inline-start" />
          Download
        </a>
      </div>
    </div>
  );
}

/** How the viewer is laid out, for the stages that read differently in a side sheet. */
const ViewerModeContext =
  React.createContext<FileViewerProps["mode"]>("overlay");

/** The line under a preview that says it is not the whole file. */
function PreviewNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      data-slot="file-viewer-note"
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {children}
    </p>
  );
}

const FIRST_MB = "Showing the first 1 MB. Download the file to see all of it.";

/**
 * The shell every read preview sits in: a scrollable sheet, keyboard-focusable and named, with the
 * note below it. A horizontal swipe still pages; vertical drags scroll.
 */
function SheetStage({
  item,
  slot,
  note,
  onSwipe,
  children,
  sheetClassName,
  scrollerRef,
  overlay,
}: {
  item: FileViewerItem;
  slot: string;
  note?: React.ReactNode;
  onSwipe: (direction: Swipe) => void;
  children: React.ReactNode;
  sheetClassName?: string;
  scrollerRef?: React.Ref<HTMLDivElement>;
  /** What floats over the sheet and stays put as it scrolls: a stage's find bar and controls. */
  overlay?: React.ReactNode;
}) {
  const swipe = useSwipe((direction) => {
    if (direction !== "close") onSwipe(direction);
  });
  // In a side sheet the text sits on the sheet itself: no second frame inside the first.
  const side = React.useContext(ViewerModeContext) === "side";
  return (
    <div
      data-slot={slot}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") swipe.begin(event);
      }}
      onPointerMove={swipe.move}
      onPointerUp={swipe.end}
      onPointerCancel={swipe.cancel}
      className={cn(
        "flex size-full touch-pan-y flex-col items-center gap-2 px-4 pb-4",
        // Room for the previous and next buttons, where there are other files.
        side ? "px-0 pb-3" : "pointer-fine:in-data-paged:px-20",
      )}
    >
      <div
        className={cn(
          "relative flex min-h-0 w-full max-w-5xl flex-col",
          sheetClassName,
          side && "max-w-none flex-1",
        )}
        style={
          swipe.offset.x ? swipeStyle({ x: swipe.offset.x, y: 0 }) : undefined
        }
      >
        <div
          ref={scrollerRef}
          role="region"
          aria-label={`${item.name} preview`}
          tabIndex={0}
          className={cn(
            "relative min-h-0 w-full overflow-auto rounded-card border border-border bg-card text-card-foreground focus-visible:-outline-offset-2",
            side && "flex-1 rounded-none border-0 bg-transparent",
          )}
        >
          {children}
        </div>
        {overlay}
      </div>
      {note ? <PreviewNote>{note}</PreviewNote> : null}
    </div>
  );
}

/** A table or a workbook the viewer or the app read, as the grid takes it; null when it is empty. */
function tablesOf(preview: FileViewerPreview | null): GridTables | null {
  if (preview?.kind === "table") {
    const { rows, totalRows, truncated } = preview;
    const total =
      totalRows ?? (truncated ? null : Math.max(0, rows.length - 1));
    return rows.some((row) => row.length)
      ? { tables: [{ name: "Rows", rows, total }] }
      : null;
  }
  if (preview?.kind === "workbook" && preview.sheets.length)
    return {
      tables: preview.sheets.map(({ name, rows, totalRows }) => ({
        name,
        rows,
        total: totalRows ?? Math.max(0, rows.length - 1),
      })),
    };
  return null;
}

/** What a preview holds, in words, for the line under the file's name. */
function factsOf(
  preview: FileViewerPreview,
  item: FileViewerItem,
): string | null {
  if (preview.kind === "table") {
    const total =
      preview.totalRows ??
      (preview.truncated ? null : Math.max(0, preview.rows.length - 1));
    return total === null ? null : counted(total, "row");
  }
  if (preview.kind === "workbook")
    return counted(preview.sheets.length, "sheet");
  if (preview.kind === "deck") return counted(preview.slides.length, "slide");
  // JSON shows laid out, so its own line count would match nothing on screen.
  if (
    preview.kind === "text" &&
    preview.text &&
    !preview.truncated &&
    fileKindOf(item.contentType, item.name) !== "json"
  )
    return counted(preview.text.replace(/\n$/, "").split("\n").length, "line");
  return null;
}

/**
 * Everything that is not an image, a PDF, video or audio: the app's `loadPreview` first, then the
 * built-in reading of a text, CSV or Markdown file, and the file card when neither has anything.
 * Reports what it settled on, so the viewer's `data-kind` names the stage on screen.
 */
function PreviewStage({
  item,
  kind,
  loadPreview,
  onSwipe,
  onResolve,
  onFail,
  onSlideInView,
  zoomRef,
  findRef,
  keysRef,
}: {
  item: FileViewerItem;
  kind: ReadKind | "card";
  loadPreview: FileViewerProps["loadPreview"];
  onSwipe: (direction: Swipe) => void;
  onResolve: (
    kind: Kind,
    facts?: string | null,
    slides?: readonly DeckSlide[],
  ) => void;
  /** A deck's slide scrolled into view: Present starts there. */
  onSlideInView: (index: number) => void;
  /** The built-in read failed: the viewer shows why, with Retry and Download. */
  onFail: (reason: string) => void;
  zoomRef: React.RefObject<((op: ZoomOp) => void) | null>;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /** The viewer's key slot: a grid's arrows move its chosen cell. */
  keysRef: React.RefObject<((key: string) => boolean) | null>;
}) {
  const immediate = kind === "card" && !loadPreview;
  const [preview, setPreview] = React.useState<FileViewerPreview | null>(
    immediate ? { kind: "card" } : null,
  );
  // Read through refs: a host that rebuilds its items (or passes an inline `loadPreview`) on
  // every render must not refetch. The stage is keyed by the item's id.
  const itemRef = React.useRef(item);
  const loadRef = React.useRef(loadPreview);
  const resolveRef = React.useRef(onResolve);
  const failRef = React.useRef(onFail);
  React.useLayoutEffect(() => {
    itemRef.current = item;
    loadRef.current = loadPreview;
    resolveRef.current = onResolve;
    failRef.current = onFail;
  });
  React.useEffect(() => {
    if (immediate) return;
    const controller = new AbortController();
    const { signal } = controller;
    void (async () => {
      const current = itemRef.current;
      let next: FileViewerPreview | null | undefined = null;
      const load = loadRef.current;
      // The app's own parse failing falls back to the built-in reading; that failing is a failure.
      if (load) next = await load(current, { signal }).catch(() => null);
      if (!next && kind !== "card" && !signal.aborted) {
        try {
          next = await readPreview(current, kind, signal);
        } catch (error) {
          if (signal.aborted) return;
          const reason = previewFailureReason(error);
          if (reason) {
            failRef.current(reason);
            return;
          }
        }
      }
      if (signal.aborted) return;
      setPreview(next ?? { kind: "card" });
    })();
    return () => controller.abort();
  }, [immediate, kind]);
  React.useEffect(() => {
    if (preview)
      resolveRef.current(
        preview.kind,
        factsOf(preview, itemRef.current),
        preview.kind === "deck" ? preview.slides : undefined,
      );
  }, [preview]);
  const tables = React.useMemo(() => tablesOf(preview), [preview]);

  const loading = (
    <div
      data-slot="file-viewer-loading"
      className="flex size-full items-center justify-center"
    >
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  );
  if (!preview) return loading;
  switch (preview.kind) {
    case "text":
      if (!preview.text)
        return (
          <SheetStage item={item} slot="file-viewer-text" onSwipe={onSwipe}>
            <p className="p-4 text-sm text-muted-foreground">
              This file is empty.
            </p>
          </SheetStage>
        );
      return (
        <React.Suspense fallback={loading}>
          <LazyCode
            // New words for the open file find again.
            key={item.find ?? ""}
            text={preview.text}
            name={item.name}
            contentType={item.contentType}
            truncated={preview.truncated}
            findRef={findRef}
            find={item.find}
            renderSheet={(sheet) => (
              <SheetStage
                item={item}
                slot="file-viewer-text"
                onSwipe={onSwipe}
                note={preview.truncated ? FIRST_MB : null}
                {...sheet}
              />
            )}
          />
        </React.Suspense>
      );
    case "table":
    case "workbook":
      return tables ? (
        <React.Suspense fallback={loading}>
          <LazyGrid
            source={tables}
            name={item.name}
            sheet={item.sheet}
            find={item.find}
            downloadHref={item.downloadHref}
            zoomRef={zoomRef}
            findRef={findRef}
            keysRef={keysRef}
            onError={(error) =>
              onFail(previewFailureReason(error) ?? NO_COPY.failed!)
            }
            loading={loading}
          />
        </React.Suspense>
      ) : (
        <SheetStage
          item={item}
          slot={`file-viewer-${preview.kind}`}
          onSwipe={onSwipe}
        >
          <p className="p-4 text-sm text-muted-foreground">
            This file is empty.
          </p>
        </SheetStage>
      );
    case "deck":
      return (
        <DeckStage
          item={item}
          slides={preview.slides}
          onSwipe={onSwipe}
          onSlideInView={onSlideInView}
        />
      );
    case "markdown":
    case "html": {
      const source = preview.kind === "html" ? preview.html : preview.markdown;
      return (
        <SheetStage
          item={item}
          slot={`file-viewer-${preview.kind}`}
          onSwipe={onSwipe}
          sheetClassName="max-w-3xl"
          note={
            preview.kind === "markdown" && preview.truncated ? FIRST_MB : null
          }
        >
          {source.trim() ? (
            <React.Suspense
              fallback={
                <div className="flex justify-center p-6">
                  <Spinner className="size-6 text-muted-foreground" />
                </div>
              }
            >
              <LazyMarkdown
                format={preview.kind === "html" ? "html" : "markdown"}
                className="p-6"
              >
                {source}
              </LazyMarkdown>
            </React.Suspense>
          ) : (
            <p className="p-4 text-sm text-muted-foreground">
              This file is empty.
            </p>
          )}
        </SheetStage>
      );
    }
    default:
      return (
        <CardStage
          item={item}
          thumb={preview.thumb}
          facts={preview.facts}
          onSwipe={onSwipe}
        />
      );
  }
}

/**
 * A deck's slides, one after another, every word shown, on a quiet ground. It opens at the item's
 * `slide`, and reports the slide in view so Present starts there.
 */
function DeckStage({
  item,
  slides,
  onSwipe,
  onSlideInView,
}: {
  item: FileViewerItem;
  slides: readonly DeckSlide[];
  onSwipe: (direction: Swipe) => void;
  onSlideInView: (index: number) => void;
}) {
  const list = React.useRef<HTMLOListElement | null>(null);
  const viewRef = React.useRef(onSlideInView);
  React.useLayoutEffect(() => {
    viewRef.current = onSlideInView;
  });
  const start = item.slide ?? 0;
  React.useEffect(() => {
    const root = list.current;
    if (!root) return;
    const faces = Array.from(root.children) as HTMLElement[];
    if (start > 0) faces[start]?.scrollIntoView({ block: "start" });
    viewRef.current(Math.min(start, faces.length - 1));
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) viewRef.current(faces.indexOf(seen.target as HTMLElement));
      },
      { root: root.closest("[role=region]"), threshold: 0.6 },
    );
    faces.forEach((face) => observer.observe(face));
    return () => observer.disconnect();
  }, [start, slides]);
  if (!slides.length) return <CardStage item={item} onSwipe={onSwipe} />;
  return (
    <SheetStage
      item={item}
      slot="file-viewer-deck"
      onSwipe={onSwipe}
      sheetClassName="max-w-4xl bg-muted"
    >
      <ol
        ref={list}
        aria-label="Slides"
        className="flex flex-col gap-4 p-4 sm:p-6"
      >
        {slides.map((slide, index) => (
          <li key={index} className="scroll-mt-4">
            <DeckSlideFace
              slide={slide}
              cover={index === 0}
              whole
              role="group"
              aria-label={`Slide ${index + 1} of ${slides.length}`}
            />
          </li>
        ))}
      </ol>
    </SheetStage>
  );
}

/** The rail's "In this thread": every item in order, the open one marked; picking one pages to it. */
function FileList({
  items,
  index,
  label,
  onPick,
}: {
  items: readonly FileViewerItem[];
  index: number;
  label: string;
  onPick: (index: number) => void;
}) {
  return (
    <ol
      data-slot="file-viewer-files"
      aria-label={label}
      className="flex flex-col gap-0.5"
    >
      {items.map((file, i) => {
        const picture =
          fileKindOf(file.contentType, file.name) === "image"
            ? (file.thumb?.src ?? file.src ?? null)
            : null;
        return (
          <li key={file.id}>
            <Button
              variant="ghost"
              aria-current={i === index ? "true" : undefined}
              data-slot="file-viewer-files-item"
              onClick={() => onPick(i)}
              className="h-auto w-full min-w-0 justify-start gap-2.5 rounded-item px-2 py-1.5 text-start font-normal aria-[current=true]:bg-state-selected"
            >
              <span className="flex w-12 shrink-0 items-center justify-center">
                {picture ? (
                  <Thumbnail
                    src={picture}
                    alt=""
                    size="video"
                    className="rounded-inline"
                  />
                ) : (
                  <FileTypeIcon
                    contentType={file.contentType}
                    name={file.name}
                    tinted
                    className="size-4"
                  />
                )}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{file.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {i + 1} of {items.length}
                </span>
              </span>
            </Button>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * What a failed preview says and which button leads on, by its reason: a read that may work the
 * next time leads with Try again, a file only its own app might open with Download, and one that is
 * gone or closed to the reader with neither, since both would fail the same way.
 */
function failureOf(reason: string): {
  title: string;
  detail: string;
  main: "retry" | "download" | null;
} {
  switch (reason) {
    case "the file is no longer there":
      return {
        title: "This file is no longer here",
        detail: "It may have been moved or deleted.",
        main: null,
      };
    case "you don't have access to it":
      return {
        title: "You don’t have access to this file",
        detail: "Ask the person who shared it.",
        main: null,
      };
    case "the PDF is damaged or isn't a PDF":
      return {
        title: "This PDF is damaged",
        detail: "Another app may still open it.",
        main: "download",
      };
    case NO_COPY.locked:
      return {
        title: "This document has a password",
        detail: "Download it and open it in its own app.",
        main: "download",
      };
    case NO_COPY.damaged:
      return {
        title: "This file is damaged",
        detail: "Another app may still open it.",
        main: "download",
      };
    case NO_COPY.too_large:
      return {
        title: "This file is too large to preview",
        detail: "Download it to see all of it.",
        main: "download",
      };
    case NO_COPY.empty:
      return {
        title: "This file has nothing to show",
        detail: "Every slide or sheet in it is hidden, or it has none.",
        main: "download",
      };
    case NO_COPY.failed:
      return {
        title: "The preview couldn’t be made",
        detail: "The file itself is fine to download.",
        main: "download",
      };
    case NO_COPY.late:
      return {
        title: "The preview isn’t ready yet",
        detail: "It’s taking longer than usual to prepare.",
        main: "retry",
      };
    case "the connection failed":
      return {
        title: "The connection dropped",
        detail: "The file didn’t finish loading.",
        main: "retry",
      };
    default:
      return {
        title: "This file didn’t load",
        detail: `${reason[0]?.toUpperCase() ?? ""}${reason.slice(1)}.`,
        main: "retry",
      };
  }
}

/**
 * A preview that couldn't load: the file's type icon, one line on what happened, one on why, and
 * one main button for the next step (`failureOf`) — never a silent fall back to the card.
 */
function ErrorStage({
  item,
  reason,
  onRetry,
}: {
  item: FileViewerItem;
  reason: string;
  onRetry: () => void;
}) {
  const { title, detail, main } = failureOf(reason);
  return (
    <div
      data-slot="file-viewer-error"
      className="relative flex size-full items-center justify-center overflow-y-auto p-6"
    >
      <div className="flex max-w-sm min-w-0 flex-col items-center gap-4 text-center">
        <FileTypeIcon
          contentType={item.contentType}
          name={item.name}
          className="size-12"
        />
        <div className="flex flex-col gap-1">
          <p className="text-base font-medium text-balance">{title}</p>
          <p className="text-sm text-muted-foreground">{detail}</p>
        </div>
        {main ? (
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <a
              href={item.downloadHref}
              download
              className={cn(
                buttonVariants({
                  variant: main === "download" ? "default" : "outline",
                }),
                "pointer-coarse:h-11 pointer-coarse:px-4",
              )}
            >
              Download
            </a>
            {main === "retry" ? (
              <Button
                onClick={onRetry}
                data-slot="file-viewer-retry"
                className="pointer-coarse:h-11 pointer-coarse:px-4"
              >
                Try again
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * A video or audio file on the stage, in the system's own player — never autoplaying. The player
 * pauses when the viewer pages away (the stage is keyed by the file, so it unmounts) or closes
 * (`active` false): a detached media element would otherwise keep playing. A swipe on the stage
 * around the player pages or closes, as elsewhere; the player keeps its own gestures and keys. An
 * expired signed URL is renewed through the item's `refreshSrc`, and a video the browser cannot
 * play shows "Can’t play this video here" with Download.
 */
function MediaStage({
  item,
  kind,
  active,
  onSwipe,
}: {
  item: FileViewerItem;
  kind: "video" | "audio";
  active: boolean;
  onSwipe: (direction: Swipe) => void;
}) {
  const swipe = useSwipe(onSwipe);
  const media = React.useRef<HTMLMediaElement | null>(null);
  React.useEffect(() => {
    if (!active) media.current?.pause();
  }, [active]);
  React.useEffect(() => {
    const element = media.current;
    return () => element?.pause();
  }, []);
  const src = item.src ?? "";
  return (
    <div
      data-slot={`file-viewer-${kind}`}
      onPointerDown={(event) => {
        if (
          event.target === event.currentTarget &&
          event.pointerType !== "mouse"
        )
          swipe.begin(event);
      }}
      onPointerMove={swipe.move}
      onPointerUp={swipe.end}
      onPointerCancel={swipe.cancel}
      className="flex size-full items-center justify-center p-6 pointer-fine:in-data-paged:px-20"
    >
      {kind === "video" ? (
        <VideoPlayer
          src={src}
          label={item.name}
          mediaRef={media as React.RefObject<HTMLVideoElement | null>}
          poster={item.thumb?.src ?? undefined}
          downloadHref={item.downloadHref}
          onSourceExpired={item.refreshSrc}
          // Letterbox, never crop: a portrait phone clip keeps its whole frame. The width cap reads
          // the stage's own height (a size container), so a page-mode viewer in a short box fits.
          videoClassName="object-contain"
          className="w-full max-w-[min(64rem,calc((100cqh-7rem)*16/9))]"
        />
      ) : (
        <div
          data-slot="file-viewer-audio-player"
          className="flex w-full max-w-lg min-w-0 flex-col gap-2"
        >
          <div
            data-slot="file-viewer-audio-header"
            className="flex min-w-0 flex-col gap-1"
          >
            <span className="truncate text-sm font-medium text-foreground">
              {item.name}
            </span>
            {item.size != null ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatBytes(item.size)}
              </span>
            ) : null}
          </div>
          <MediaDock
            source={{ src, kind: "audio", title: item.name }}
            mediaRef={media}
            onSourceExpired={item.refreshSrc}
            // A precomputed waveform when the upload stored one; never a whole-file decode here.
            peaks={item.peaks ?? undefined}
            volume
          />
        </div>
      )}
    </div>
  );
}

/** The phone drawer's detents: most of the screen, then all of it. */
const DEFAULT_DETENTS: readonly (number | string)[] = [0.6, 1];

const chromeButton =
  "text-foreground pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-5";

/**
 * `FileViewer` — a full-screen, dark overlay for a list of stored files. Images open fit to the
 * screen with their blurred thumb fading into the full-size variant, and zoom (double-click or
 * double-tap, pinch, +/−/0) and pan; PDFs render page by page with pdf.js, loaded lazily, with
 * fit-width, zoom and a page indicator; video and audio play in `VideoPlayer` / `MediaDock`;
 * text, CSV and Markdown show their first 1 MB as text, a table or rendered Markdown;
 * `loadPreview` lets the app supply parsed content for anything else (an Office file); and the
 * rest shows a card with its picture or type icon, size and Download.
 * ←/→ and the side buttons page, a swipe pages on a phone, Esc or a swipe down closes, and focus
 * returns to whatever opened it.
 *
 * Controlled: `index` is the open file (`null` closed). The caller resolves every URL.
 *
 * @example
 * const [index, setIndex] = React.useState<number | null>(null);
 * <AttachmentGroup>
 *   {files.map((file, i) => (
 *     <Attachment key={file.id} orientation="vertical">
 *       <AttachmentTrigger aria-label={`Open ${file.name}`} onClick={() => setIndex(i)} />
 *       …
 *     </Attachment>
 *   ))}
 * </AttachmentGroup>
 * <FileViewer
 *   items={files}
 *   index={index}
 *   onIndexChange={setIndex}
 *   onOpenChange={(open) => !open && setIndex(null)}
 * />
 */
export function FileViewer({
  items,
  index,
  onIndexChange,
  onOpenChange,
  loadPreview,
  actions,
  mode = "overlay",
  fill = false,
  header,
  rail,
  railOpen: railOpenProp,
  defaultRailOpen = false,
  onRailOpenChange,
  railTab: railTabProp,
  defaultRailTab,
  onRailTabChange,
  railLabels,
  railSide = "end",
  phoneLayout = "fullscreen",
  detents = DEFAULT_DETENTS,
  onDetentChange,
  onPresent,
  className,
  ref,
}: FileViewerProps) {
  const page = mode === "page";
  const side = mode === "side";
  // A page always shows a file (the first when `index` is null); an overlay is open while it has one.
  const open = items.length > 0 && (page || index !== null);
  // Keep showing the last file while the close animation runs, after `index` became null.
  const [shown, setShown] = React.useState(index ?? 0);
  if (index !== null && index !== shown) setShown(index);
  const current = clampNumber(shown, 0, Math.max(0, items.length - 1));
  const item = items[current];
  const count = items.length;

  // Why each file's preview couldn't load, and how often it was retried (each retry remounts its
  // stage, so it reads again).
  const [failed, setFailed] = React.useState<ReadonlyMap<string, string>>(
    () => new Map(),
  );
  const [attempts, setAttempts] = React.useState<ReadonlyMap<string, number>>(
    () => new Map(),
  );
  const markFailed = React.useCallback((id: string, reason: string) => {
    setFailed((prev) =>
      prev.get(id) === reason ? prev : new Map(prev).set(id, reason),
    );
  }, []);
  const retry = (id: string) => {
    setFailed((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    setAttempts((prev) => new Map(prev).set(id, (prev.get(id) ?? 0) + 1));
  };

  const baseKind: Kind = item
    ? failed.has(item.id)
      ? "error"
      : kindOf(item)
    : "card";
  // What a preview stage settled on (the app's HTML for a .docx, the card when a read failed, a
  // deck's slides).
  const [resolved, setResolved] = React.useState<{
    id: string;
    kind: Kind;
    facts?: string | null;
    slides?: readonly DeckSlide[];
  } | null>(null);
  const settled =
    item && resolved?.id === item.id && !failed.has(item.id) ? resolved : null;
  const kind: Kind = settled ? settled.kind : baseKind;
  const slides = settled?.slides?.length ? settled.slides : null;
  const itemId = item?.id;
  const onResolve = React.useCallback(
    (next: Kind, facts?: string | null, deck?: readonly DeckSlide[]) => {
      if (itemId != null)
        setResolved({ id: itemId, kind: next, facts, slides: deck });
    },
    [itemId],
  );
  // Where a server makes no copies the viewer reads the file itself, without its charts and layout:
  // a blank slide would look like a broken file, so the facts say it.
  const onBasic = React.useCallback(
    (next: Kind, facts?: string | null, deck?: readonly DeckSlide[]) =>
      onResolve(
        next,
        next === "card"
          ? facts
          : ["Basic preview", facts].filter(Boolean).join(" · "),
        deck,
      ),
    [onResolve],
  );
  const onCopy = React.useCallback(
    (info: FileCopyInfo, facts: string) =>
      onResolve(
        info.kind === "pages"
          ? "word"
          : info.kind === "slides"
            ? "slides"
            : "workbook",
        facts,
      ),
    [onResolve],
  );
  const onPages = React.useCallback(
    (pages: number) => onResolve("pdf", counted(pages, "page")),
    [onResolve],
  );
  // The deck slide in view: Present starts there.
  const slideInView = React.useRef(0);
  const onSlideInView = React.useCallback((index: number) => {
    slideInView.current = Math.max(0, index);
  }, []);
  const [presenting, setPresenting] = React.useState<{
    id: string;
    at: number;
    /** The slides the host read afresh in `onPresent`. */
    slides?: readonly DeckSlide[];
    /** `false` while the presenter plays its exit, still on the slides it showed. */
    open: boolean;
  } | null>(null);
  // The latest Present press: one that settles after another press, after paging or after the
  // viewer closed never presents.
  const presentPress = React.useRef(0);
  const shownId = open ? item?.id : undefined;
  React.useLayoutEffect(() => {
    presentPress.current++;
    // A presentation belongs to the file on screen: paging or closing ends it.
    setPresenting((current) => (current?.id === shownId ? current : null));
  }, [shownId]);
  const present = (file: FileViewerItem, at: number) => {
    const press = ++presentPress.current;
    if (!onPresent) return setPresenting({ id: file.id, at, open: true });
    Promise.resolve()
      .then(() => onPresent(file))
      .then(
        (fresh) => {
          if (press === presentPress.current && fresh?.length)
            setPresenting({ id: file.id, at, slides: fresh, open: true });
        },
        () => {},
      );
  };
  const zoomRef = React.useRef<((op: ZoomOp) => void) | null>(null);
  const findRef = React.useRef<(() => void) | null>(null);
  const keysRef = React.useRef<((key: string) => boolean) | null>(null);
  // Where the stage on screen puts its own controls in the header.
  const [tools, setTools] = React.useState<HTMLElement | null>(null);
  const [mainSlot, setMainSlot] = React.useState<HTMLElement | null>(null);
  const slots = React.useMemo(
    () => ({ tools, main: mainSlot }),
    [tools, mainSlot],
  );
  // Full screen is the viewer's own element's, so the page's menus and sheets can't show over it:
  // the controls that open one are away meanwhile.
  const [full, setFull] = React.useState(false);
  const [canFill, setCanFill] = React.useState(false);
  const fullNode = React.useRef<Element | null>(null);
  React.useEffect(() => {
    // Not on an iPhone, where only a video may.
    setCanFill(document.fullscreenEnabled === true);
    const changed = () =>
      setFull(
        document.fullscreenElement !== null &&
          document.fullscreenElement === fullNode.current,
      );
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  const toggleFull = (from: Element) => {
    if (full) void document.exitFullscreen().catch(() => {});
    else {
      fullNode.current = from.closest("[data-slot=file-viewer]");
      // Refused (an embedded page, a browser's own rule): the viewer stays as it is.
      void fullNode.current?.requestFullscreen().catch(() => {});
    }
  };
  // The popup itself takes focus on open (a `tabindex="-1"` region, so no tint): the default —
  // the first tabbable, the Download link — would open with it looking hovered.
  const popupNode = React.useRef<HTMLDivElement | null>(null);
  const popupRef = useModalInert<HTMLDivElement>({ ref: popupNode });
  const sideNode = React.useRef<HTMLDivElement | null>(null);
  const drawerNode = React.useRef<HTMLDivElement | null>(null);
  // The host's ref joins the viewer's own on whichever element renders.
  const overlayRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(popupRef, ref as React.Ref<HTMLDivElement>),
    [popupRef, ref],
  );
  const sideRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(sideNode, ref as React.Ref<HTMLDivElement>),
    [ref],
  );
  const drawerRef = React.useMemo(
    () =>
      mergeRefs<HTMLDivElement>(drawerNode, ref as React.Ref<HTMLDivElement>),
    [ref],
  );
  const { announce, Announcer } = useAnnouncer();

  const go = React.useCallback(
    (delta: number) => {
      const next = current + delta;
      if (next >= 0 && next < count) onIndexChange(next);
    },
    [current, count, onIndexChange],
  );

  const onSwipe = React.useCallback(
    (direction: Swipe) => {
      if (direction === "close") {
        if (!page) onOpenChange?.(false);
      } else go(direction === "next" ? 1 : -1);
    },
    [go, onOpenChange, page],
  );

  // Announce the destination on a page turn, never on open (the dialog's name covers that).
  const announced = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!open) {
      announced.current = null;
      return;
    }
    if (announced.current !== null && announced.current !== current) {
      announce(`${KIND_LABEL[kind]} ${current + 1} of ${count}`);
    }
    announced.current = current;
  }, [open, current, count, kind, announce]);

  // Warm the neighbours so paging to them is instant.
  React.useEffect(() => {
    if (!open) return;
    preload(items[current + 1]);
    preload(items[current - 1]);
  }, [open, current, items]);

  const onKey = (event: React.KeyboardEvent | KeyboardEvent, host: Element) => {
    const target = event.target as HTMLElement;
    // Keys that belong to a control of their own — the rail's tabs and panels, a header menu, a
    // listbox, Present — never page the files (React events bubble through portals, so the rail
    // sheet and the menus count too).
    const elsewhere = target.closest(
      "[data-slot=file-viewer-rail], [data-slot=file-viewer-rail-sheet], [role=menu], [role=dialog]:not([data-slot=file-viewer])",
    );
    // A button that is off (Next, at the last file) keeps focus and stops every key's default: the
    // key is still the viewer's.
    const handled =
      event.defaultPrevented && !target.closest("button[aria-disabled=true]");
    // A stage with its own words finds in them; anywhere else the browser's find opens.
    if (
      findRef.current &&
      !elsewhere &&
      !handled &&
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      !event.shiftKey &&
      event.key.toLowerCase() === "f"
    ) {
      event.preventDefault();
      findRef.current();
      return;
    }
    if (handled || event.altKey || event.ctrlKey || event.metaKey) return;
    if (
      elsewhere ||
      target.closest(
        "input, textarea, [contenteditable='true'], [role=tablist], [role=listbox]",
      )
    )
      return;
    const zoom = (op: ZoomOp) => {
      event.preventDefault();
      zoomRef.current?.(op);
    };
    // A focused sheet wider than its view scrolls sideways; the files page from anywhere else.
    if (
      event.key.startsWith("Arrow") &&
      target.scrollWidth > target.clientWidth &&
      /auto|scroll/.test(getComputedStyle(target).overflowX)
    )
      return;
    // As does one taller than its view: a slide's long notes, a slide zoomed in on.
    if (
      /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key) &&
      target.scrollHeight > target.clientHeight &&
      /auto|scroll/.test(getComputedStyle(target).overflowY)
    )
      return;
    // A deck's slides and a sheet's chosen cell move before the files page.
    if (keysRef.current?.(event.key)) {
      event.preventDefault();
      return;
    }
    switch (event.key) {
      case "f":
      case "F":
        if (!canFill || event.repeat) return;
        event.preventDefault();
        toggleFull(host);
        break;
      case "ArrowLeft":
        event.preventDefault();
        go(-1);
        break;
      case "ArrowRight":
        event.preventDefault();
        go(1);
        break;
      case "+":
      case "=":
        zoom("in");
        break;
      case "-":
      case "_":
        zoom("out");
        break;
      case "0":
        zoom("reset");
        break;
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) =>
    onKey(event, event.currentTarget);
  // A file's own page is all there is to read: its keys work before anything in it is pressed.
  const pageNode = React.useRef<HTMLElement | null>(null);
  const pageRef = React.useMemo(
    () => mergeRefs<HTMLElement>(pageNode, ref as React.Ref<HTMLElement>),
    [ref],
  );
  const onKeyRef = React.useRef(onKey);
  React.useEffect(() => {
    onKeyRef.current = onKey;
  });
  React.useEffect(() => {
    if (!page) return;
    const listen = (event: KeyboardEvent) => {
      if (event.target === document.body && pageNode.current)
        onKeyRef.current(event, pageNode.current);
    };
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, [page]);

  // The rail: a tab per slot given; a column beside the stage, a bottom sheet on a phone.
  const labels = { ...RAIL_LABELS, ...railLabels };
  const railTabs = RAIL_TABS.filter((key) =>
    key === "files"
      ? rail?.files === true
      : rail?.[key] !== undefined && rail?.[key] !== null,
  );
  const hasRail = railTabs.length > 0;
  const phone = useMediaQuery("(max-width: 767px)");
  const [innerRailOpen, setInnerRailOpen] = React.useState(defaultRailOpen);
  const railOpen = railOpenProp ?? innerRailOpen;
  const setRailOpen = (next: boolean) => {
    if (railOpenProp === undefined) setInnerRailOpen(next);
    onRailOpenChange?.(next);
  };
  // On a phone the sheet opens only once the rail is opened after mount (the header button, or the
  // host opening it): a rail that starts open never covers the file on arrival.
  const [sheetAsked, setSheetAsked] = React.useState(false);
  const [lastRailOpen, setLastRailOpen] = React.useState(railOpen);
  if (lastRailOpen !== railOpen) {
    setLastRailOpen(railOpen);
    setSheetAsked(railOpen);
  }
  // Controlled, the host decides outright; uncontrolled, an initially open rail waits for the reader.
  const sheetOpen =
    hasRail && phone && railOpen && (railOpenProp !== undefined || sheetAsked);
  const railShown = hasRail && (phone ? sheetOpen : railOpen);
  const [innerRailTab, setInnerRailTab] = React.useState<FileViewerRailTab>(
    defaultRailTab ?? railTabs[0] ?? "details",
  );
  const wantedTab = railTabProp ?? innerRailTab;
  const railTab = railTabs.includes(wantedTab) ? wantedTab : railTabs[0];
  const railId = React.useId();
  const titleId = React.useId();

  // The phone drawer: its form is chosen when the viewer opens and held until it closes, so a
  // resize never swaps the component out from under the reader.
  const [drawerForm, setDrawerForm] = React.useState(
    phoneLayout === "drawer" && phone,
  );
  const wantsDrawer = mode === "overlay" && phoneLayout === "drawer" && phone;
  const [lastOpen, setLastOpen] = React.useState(open);
  if (lastOpen !== open) {
    setLastOpen(open);
    if (open && drawerForm !== wantsDrawer) setDrawerForm(wantsDrawer);
  } else if (!open && drawerForm !== wantsDrawer) setDrawerForm(wantsDrawer);
  const drawer = mode === "overlay" && drawerForm;
  const [detent, setDetent] = React.useState<number | string>(detents[0] ?? 1);
  const [detentOpen, setDetentOpen] = React.useState(open);
  if (detentOpen !== open) {
    setDetentOpen(open);
    if (open) setDetent(detents[0] ?? 1);
  }
  const Title = drawer ? DrawerPrimitive.Title : DialogPrimitive.Title;
  const Close = drawer ? DrawerPrimitive.Close : DialogPrimitive.Close;

  if (!item) return null;

  const failure = failed.get(item.id);
  const stageKey = `${item.id}:${attempts.get(item.id) ?? 0}`;
  const onFail = (reason: string) => {
    markFailed(item.id, reason);
    announce(`${failureOf(reason).title}.`);
  };
  const onReadError = (error: unknown) => {
    const reason = previewFailureReason(error);
    if (reason) onFail(reason);
  };

  const reading = {
    item,
    loadPreview,
    onSwipe,
    onResolve,
    onFail,
    onSlideInView,
    zoomRef,
    findRef,
    keysRef,
  };

  const railBody = hasRail ? (
    <Tabs
      value={railTab}
      onValueChange={(value) => {
        const next = value as FileViewerRailTab;
        if (railTabProp === undefined) setInnerRailTab(next);
        onRailTabChange?.(next);
      }}
      data-slot="file-viewer-rail-tabs"
      className="min-h-0 flex-1 gap-0"
    >
      {/* The spacing sits on a wrapper: a sheet leaves room for its own × at the end. */}
      <div
        data-slot="file-viewer-rail-tablist"
        className={cn("shrink-0 px-2 pt-2", phone && "pe-12")}
      >
        <TabsList
          size="sm"
          // A few tabs never scroll, so a finger keeps its 44px (the trigger's own hit area).
          overflow="visible"
          aria-label={labels.rail}
        >
          {railTabs.map((key) => (
            <TabsTrigger key={key} value={key}>
              {labels[key]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {railTabs.map((key) => (
        <TabsContent
          key={key}
          value={key}
          data-slot="file-viewer-rail-panel"
          className={cn(
            "relative min-h-0 overflow-y-auto p-4",
            key === "files" && "p-2",
          )}
        >
          {key === "files" ? (
            <FileList
              items={items}
              index={current}
              label={labels.files}
              onPick={(next) => {
                if (next !== current) onIndexChange(next);
              }}
            />
          ) : (
            resolveSlot(rail?.[key], item)
          )}
        </TabsContent>
      ))}
    </Tabs>
  ) : null;

  // Below 768px the rail is a bottom sheet over the stage, in the viewer's own theme.
  const railSheet =
    hasRail && phone ? (
      <Drawer
        showSwipeHandle
        open={sheetOpen}
        onOpenChange={(next) => {
          if (!next) {
            setSheetAsked(false);
            setRailOpen(false);
          }
        }}
      >
        <DrawerContent
          showCloseButton
          data-slot="file-viewer-rail-sheet"
          className={cn("h-[70dvh]", mode === "overlay" && "dark")}
        >
          <DrawerHeader className="sr-only">
            <DrawerTitle>{labels.rail}</DrawerTitle>
            <DrawerDescription>{item.name}</DrawerDescription>
          </DrawerHeader>
          {railBody}
        </DrawerContent>
      </Drawer>
    ) : null;

  const facts = [
    typeLabelOf(item),
    settled?.facts,
    item.size != null ? formatBytes(item.size) : null,
  ].filter(Boolean);
  // Beside the name where the stage goes edge to edge: over it the buttons would cover its words.
  const pagesInHeader =
    side ||
    kind === "slides" ||
    kind === "workbook" ||
    kind === "table" ||
    (baseKind === "office" && !settled);
  // Pages scroll under a finger, with no swipe to the next file: a touch screen pages up here too.
  const pagesByTouch = !pagesInHeader && (kind === "word" || kind === "pdf");

  const frame = (
    <>
      <div
        data-slot="file-viewer-header"
        className="flex min-w-0 shrink-0 items-center gap-2 ps-[calc(var(--spacing)*4+env(safe-area-inset-left))] pe-[calc(var(--spacing)*2+env(safe-area-inset-right))] pt-[calc(var(--spacing)*2+env(safe-area-inset-top))] pb-2"
      >
        <div className="flex min-w-16 flex-1 items-center gap-3">
          <FileTile
            contentType={item.contentType}
            name={item.name}
            size={36}
            aria-hidden
            className="max-sm:hidden"
          />
          <div className="flex min-w-0 flex-col">
            {page ? (
              <h1
                id={titleId}
                data-slot="file-viewer-title"
                className="min-w-0 text-base font-semibold"
              >
                <span className="block truncate">{item.name}</span>
              </h1>
            ) : (
              <Title
                data-slot="file-viewer-title"
                className="min-w-0 text-base font-semibold"
              >
                <span className="block truncate">{item.name}</span>
              </Title>
            )}
            <p
              data-slot="file-viewer-meta"
              className="truncate text-small text-muted-foreground tabular-nums"
            >
              {/* On a phone the name needs the room beside it. */}
              {count > 1 ? (
                <span className="sm:hidden">
                  {current + 1} of {count} ·{" "}
                </span>
              ) : null}
              {facts.join(" · ")}
              {item.meta ? <> · {item.meta}</> : null}
            </p>
          </div>
          {count > 1 ? (
            <span
              data-slot="file-viewer-count"
              className="shrink-0 text-sm text-muted-foreground tabular-nums max-sm:hidden"
            >
              {current + 1} of {count}
            </span>
          ) : null}
          {(pagesInHeader || pagesByTouch) && count > 1 ? (
            <span
              data-slot="file-viewer-paging"
              className={cn(
                "flex shrink-0 items-center self-center",
                pagesByTouch && "pointer-fine:hidden",
              )}
            >
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Previous file"
                disabled={current === 0}
                onClick={() => go(-1)}
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Next file"
                disabled={current === count - 1}
                onClick={() => go(1)}
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </span>
          ) : null}
        </div>
        {/* Every control but Close: on a narrow screen they scroll sideways rather than push the
            header past the edge, so each stays reachable and the name keeps some room. */}
        <div
          data-slot="file-viewer-controls"
          className="relative flex min-w-0 items-center gap-2 overflow-x-auto scrollbar-none"
        >
          <div
            ref={setTools}
            data-slot="file-viewer-stage-actions"
            className="flex shrink-0 items-center gap-1 empty:hidden"
          />
          {canFill && kind !== "error" && kind !== "card" ? (
            <Button
              variant="ghost"
              size="icon"
              data-slot="file-viewer-full-screen"
              aria-label={full ? "Exit full screen" : "Full screen"}
              title={full ? "Exit full screen" : "Full screen"}
              onClick={(event) => toggleFull(event.currentTarget)}
              className={cn(chromeButton, "max-sm:hidden")}
            >
              {full ? <MinimizeIcon /> : <MaximizeIcon />}
            </Button>
          ) : null}
          {actions && !full ? (
            <div
              data-slot="file-viewer-actions"
              className="flex shrink-0 items-center gap-1 [&_[data-slot=button]]:text-foreground max-sm:[&_[data-slot=button]]:aspect-square max-sm:[&_[data-slot=button]]:px-0 max-sm:[&_[data-slot=button]>span]:sr-only"
            >
              {actions(item)}
            </div>
          ) : null}
          {!full &&
          (header?.share !== undefined || header?.watch !== undefined) ? (
            <div
              data-slot="file-viewer-header-slots"
              className="flex shrink-0 items-center gap-1 [&_[data-slot=button]]:text-foreground max-sm:[&_[data-slot=button]]:aspect-square max-sm:[&_[data-slot=button]]:px-0 max-sm:[&_[data-slot=button]>span]:sr-only"
            >
              {resolveSlot(header?.share, item)}
              {resolveSlot(header?.watch, item)}
            </div>
          ) : null}
          {/* A real link, so it reads as one and the browser downloads it natively. */}
          <a
            href={item.downloadHref}
            download
            data-slot="file-viewer-download"
            aria-label={`Download ${item.name}`}
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              chromeButton,
            )}
          >
            <DownloadIcon />
          </a>
          {header?.menu !== undefined && !full ? (
            <div
              data-slot="file-viewer-menu"
              className="flex shrink-0 items-center [&_[data-slot=button]]:text-foreground"
            >
              {resolveSlot(header.menu, item)}
            </div>
          ) : null}
          {hasRail && !(full && phone) ? (
            <Button
              variant="ghost"
              size="icon"
              data-slot="file-viewer-rail-toggle"
              aria-label={labels.toggle}
              aria-pressed={railShown}
              aria-controls={railShown && !phone ? railId : undefined}
              className={chromeButton}
              onClick={() => {
                const next = !railShown;
                if (phone) setSheetAsked(next);
                if (next !== railOpen) setRailOpen(next);
              }}
            >
              <PanelRightIcon className="rtl:-scale-x-100" />
            </Button>
          ) : null}
          <div
            ref={setMainSlot}
            data-slot="file-viewer-stage-main"
            className="flex shrink-0 items-center empty:hidden"
          />
          {kind === "deck" && slides ? (
            <Button
              data-slot="file-viewer-present"
              aria-label="Present"
              onClick={() => present(item, slideInView.current)}
              className="pointer-coarse:h-11 max-sm:aspect-square max-sm:px-0 max-sm:[&>span]:sr-only"
            >
              <PlayIcon data-icon="inline-start" />
              <span>Present</span>
            </Button>
          ) : null}
        </div>
        {page ? null : (
          <Close
            data-slot="file-viewer-close"
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                className={chromeButton}
              />
            }
          >
            <XIcon />
          </Close>
        )}
      </div>

      <div data-slot="file-viewer-body" className="flex min-h-0 flex-1">
        <div
          data-slot="file-viewer-stage"
          data-paged={count > 1 ? "" : undefined}
          // In the drawer the stage keeps its own gestures (pan, pinch, paging, swipe down to
          // close); the drawer moves by its grab handle.
          data-base-ui-swipe-ignore={drawer ? "" : undefined}
          className={cn(
            "relative min-h-0 min-w-0 flex-1 pb-[env(safe-area-inset-bottom)] [container-type:size]",
            // At a lower detent the drawer's bottom is off screen: the stage keeps its file in the
            // part that shows (Base UI's offset is the height hidden below the screen's edge).
            drawer &&
              "pb-[max(env(safe-area-inset-bottom),var(--viewer-hidden,0px))] transition-[padding] duration-layout ease-enter",
            // A PDF's white pages need a ground to sit on in the page's own theme.
            (side || page) &&
              (baseKind === "pdf" || kind === "word" || kind === "slides") &&
              "bg-muted",
          )}
        >
          {baseKind === "error" ? (
            <ErrorStage
              key={stageKey}
              item={item}
              reason={failure ?? ""}
              onRetry={() => retry(item.id)}
            />
          ) : baseKind === "image" ? (
            <ImageStage
              key={stageKey}
              item={item}
              onSwipe={onSwipe}
              zoomRef={zoomRef}
              onFail={() => onFail("the image didn’t load")}
            />
          ) : baseKind === "pdf" ? (
            <React.Suspense fallback={<PdfLoading item={item} />}>
              <LazyPdf
                key={`${stageKey}:${item.pdfSrc}`}
                src={item.pdfSrc ?? ""}
                name={item.name}
                startAt={item.page}
                find={item.find}
                zoomRef={zoomRef}
                findRef={findRef}
                onError={onReadError}
                loading={<PdfLoading item={item} />}
                onPages={onPages}
              />
            </React.Suspense>
          ) : baseKind === "office" ? (
            <FileViewerCopy
              key={`${stageKey}:${item.viewSrc}`}
              viewSrc={item.viewSrc ?? ""}
              name={item.name}
              shape={shapeOf(item)}
              startAt={item.slide}
              page={item.page}
              sheet={item.sheet}
              find={item.find}
              downloadHref={item.downloadHref}
              zoomRef={zoomRef}
              findRef={findRef}
              keysRef={keysRef}
              onReady={onCopy}
              onError={onReadError}
              fallback={
                <PreviewStage
                  {...reading}
                  onResolve={onBasic}
                  kind={(item.src && readKindOf(item)) || "card"}
                />
              }
            />
          ) : baseKind === "video" || baseKind === "audio" ? (
            <MediaStage
              key={stageKey}
              item={item}
              kind={baseKind}
              active={open}
              onSwipe={onSwipe}
            />
          ) : (
            <PreviewStage
              key={stageKey}
              {...reading}
              kind={
                baseKind === "text" ||
                baseKind === "table" ||
                baseKind === "markdown" ||
                baseKind === "workbook" ||
                baseKind === "word"
                  ? baseKind
                  : "card"
              }
            />
          )}

          {count > 1 && !pagesInHeader ? (
            <>
              {/* Centred with `inset-y-0 my-auto`, not a translate: the button's press
                    `translate-y-px` shares `translate` and would drop it by half its height. */}
              <Button
                variant="secondary"
                size="icon-lg"
                aria-label="Previous file"
                disabled={current === 0}
                onClick={() => go(-1)}
                className="absolute start-[calc(var(--spacing)*3+env(safe-area-inset-left))] inset-y-0 my-auto hidden rounded-capsule pointer-fine:inline-flex"
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                variant="secondary"
                size="icon-lg"
                aria-label="Next file"
                disabled={current === count - 1}
                onClick={() => go(1)}
                className="absolute end-[calc(var(--spacing)*3+env(safe-area-inset-right))] inset-y-0 my-auto hidden rounded-capsule pointer-fine:inline-flex"
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </>
          ) : null}
        </div>
        {railShown && !phone ? (
          <aside
            id={railId}
            data-slot="file-viewer-rail"
            data-side={railSide}
            aria-label={labels.rail}
            className={cn(
              "flex w-80 min-h-0 shrink-0 flex-col border-border bg-background pb-[env(safe-area-inset-bottom)] xl:w-96",
              railSide === "start" ? "order-first border-e" : "border-s",
            )}
          >
            {railBody}
          </aside>
        ) : null}
      </div>
      {railSheet}
      {slides ? (
        <DeckPresenter
          slides={
            presenting?.id === item.id && presenting.slides
              ? presenting.slides
              : slides
          }
          name={item.name}
          open={presenting?.id === item.id && presenting.open}
          startAt={presenting?.at ?? 0}
          onOpenChange={(next) => {
            // Ends on the slides it showed: the fresh ones stay through the exit.
            if (!next)
              setPresenting(
                (current) => current && { ...current, open: false },
              );
          }}
        />
      ) : null}
      <Announcer />
    </>
  );

  const framed = (
    <ViewerModeContext.Provider value={mode}>
      <FileViewerStageSlots.Provider value={slots}>
        {frame}
      </FileViewerStageSlots.Provider>
    </ViewerModeContext.Provider>
  );

  if (page)
    return (
      <section
        ref={pageRef}
        data-slot="file-viewer"
        data-mode="page"
        data-fill={fill ? "" : undefined}
        data-kind={kind}
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-full min-h-96 min-w-0 flex-col bg-background text-foreground",
          fill && "flex-1 self-stretch bg-surface",
          className,
        )}
      >
        {framed}
      </section>
    );

  // A side drawer for reading; an image still opens in the lightbox below.
  if (side && baseKind !== "image")
    return (
      <Drawer
        swipeDirection="right"
        open={open}
        onOpenChange={(next) => onOpenChange?.(next)}
      >
        <DrawerContent
          ref={sideRef}
          size="xl"
          showCloseButton={false}
          initialFocus={sideNode}
          data-slot="file-viewer"
          data-mode="side"
          data-kind={kind}
          onKeyDown={onKeyDown}
          // Half the window beside the page, the whole of it below `lg`, and nearly all of a phone.
          className={cn(
            "bg-background text-foreground data-[size=xl]:[--drawer-size:100vw] data-[size=xl]:lg:[--drawer-size:min(44rem,50vw)] data-[swipe-axis=y]:[--drawer-content-height:100dvh]",
            className,
          )}
        >
          {framed}
        </DrawerContent>
      </Drawer>
    );

  // On a phone, a bottom drawer with detents: dragged by its grab handle, down past the lowest to close.
  if (drawer)
    return (
      <Drawer
        open={open}
        onOpenChange={(next) => onOpenChange?.(next)}
        flush
        showSwipeHandle
        snapPoints={[...detents]}
        snapPoint={detent}
        onSnapPointChange={(next) => {
          if (next == null) return;
          setDetent(next);
          onDetentChange?.(next);
        }}
      >
        <DrawerContent
          ref={drawerRef}
          initialFocus={drawerNode}
          showCloseButton={false}
          data-slot="file-viewer"
          data-mode="drawer"
          data-kind={kind}
          onKeyDown={onKeyDown}
          // Base UI's snap offset doesn't inherit: the popup hands it on to the stage.
          className={cn(
            "dark bg-background text-foreground [--viewer-hidden:var(--drawer-snap-point-offset,0px)]",
            className,
          )}
        >
          {framed}
        </DrawerContent>
      </Drawer>
    );

  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      <DialogPortal>
        <DialogPrimitive.Backdrop
          data-slot="file-viewer-backdrop"
          // The one modal backdrop: dim + blur, as Dialog, AlertDialog and Drawer draw it.
          className="fixed inset-0 z-50 bg-black/10 data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        />
        <DialogPrimitive.Popup
          ref={overlayRef}
          data-slot="file-viewer"
          data-mode="overlay"
          data-kind={kind}
          initialFocus={popupNode}
          onKeyDown={onKeyDown}
          // LAY-24: in the desktop app the viewer starts below the window's title row.
          className={cn(
            "dark fixed inset-0 z-50 flex flex-col in-data-desktop-titlebar:top-(--shell-globalbar-height) bg-background text-foreground outline-none data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
            className,
          )}
        >
          {framed}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

/** A PDF's loading frame: its preview image when it has one, else a spinner. */
function PdfLoading({ item }: { item: FileViewerItem }) {
  // The thumbnail is page 1: a file opening at another page shows a page-shaped frame instead.
  const thumb = (item.page ?? 1) > 1 ? undefined : item.thumb?.src;
  if (!thumb)
    // Where the page it opens at will be (the viewer's padding, its width up to a reader's page),
    // A4 until the file says its own size.
    return (
      <div
        role="status"
        aria-label={`Opening ${item.name}`}
        data-slot="file-viewer-pdf-loading"
        className="size-full overflow-hidden p-4"
      >
        <div className="relative mx-auto aspect-[210/297] w-full max-w-[920px] bg-white shadow-md">
          <PaperSketch />
        </div>
      </div>
    );
  return (
    <div className="flex size-full items-center justify-center p-6">
      <Image
        src={thumb}
        srcSet={item.thumb?.srcSet}
        sizes="100vw"
        placeholder={item.thumb?.blur ?? undefined}
        alt=""
        priority
        rounded="none"
        className="size-full bg-transparent opacity-60 [&_[data-slot=image-img]]:object-contain [&_[data-slot=image-placeholder]]:scale-100 [&_[data-slot=image-placeholder]]:bg-contain [&_[data-slot=image-placeholder]]:bg-no-repeat"
      />
    </div>
  );
}
