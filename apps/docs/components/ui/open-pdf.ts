// @vegastack file-viewer@0.231.8 sha256-FaBKs6Xca+eqR68QrxeOXk4j+uwdOGQdhGDDPVpFbfQ=

import type {
  PDFDataRangeTransport,
  PDFDocumentLoadingTask,
  PDFWorker,
} from "pdfjs-dist";

/* ---
The one place pdf.js loads: `FileViewer`'s PDF stage, `FilePreview`'s thumbnail and an app's own
upload-time reads all open a PDF through `openPdf`, so they share one worker and one set of options.
They must: the worker keeps a decoder that failed to load, so one caller without the addresses
below would leave every later PDF on the page without its pictures.

pdf.js fetches four folders of its package on demand: the image decoders (JPEG 2000, JBIG2: most
scans), the character maps (Chinese, Japanese and Korean text that names a system font), the
standard fonts and the colour profiles. The app serves them from its own origin at
`/vendor/pdfjs/<version>/` (copied from `node_modules/pdfjs-dist` at install). A folder that isn't
there costs only what needs it: that picture or that text stays blank.
--- */

/** Where the app serves pdf.js's own files, by version: `cmaps`, `standard_fonts`, `wasm`, `iccs`. */
export const PDFJS_FILES = "/vendor/pdfjs/";

/** pdf.js itself, for what isn't opening a file (its text layer). */
export const loadPdfjs = () => import("pdfjs-dist");

/**
 * The page's one worker, handed to every document. A document that isn't given one ends the shared
 * worker when it closes, so the next file to open (or a thumbnail beside it) would fail.
 */
let worker: PDFWorker | undefined;

/** pdf.js reads a file in pieces this size; the first one is asked for before it starts. */
const CHUNK = 65_536;

type Pdfjs = Awaited<ReturnType<typeof loadPdfjs>>;

/**
 * pdf.js reads a PDF from its URL in ranges (only what the page shown needs) only when the
 * answer gives the file's length in `Content-Length`, which a server may drop: Next.js does from
 * a route handler, and a 12 MB file then downloads whole before its first page shows. The first
 * range's `Content-Range` gives the length too, so the first piece is asked for here: with it,
 * pdf.js reads the rest through a range transport. A server that ignores `Range` sends the
 * whole file, which opens from its bytes; anything else (an error, no `Content-Range`) is left
 * to pdf.js, which says why it couldn't open.
 */
async function sourceOf(
  pdfjs: Pdfjs,
  url: string,
): Promise<
  { range: PDFDataRangeTransport } | { data: Uint8Array } | { url: string }
> {
  let first: Response;
  try {
    first = await fetch(url, { headers: { Range: `bytes=0-${CHUNK - 1}` } });
  } catch {
    return { url };
  }
  if (first.status === 200)
    return { data: new Uint8Array(await first.arrayBuffer()) };
  const total = Number(
    /^bytes 0-\d+\/(\d+)$/.exec(first.headers.get("Content-Range") ?? "")?.[1],
  );
  if (first.status !== 206 || !Number.isSafeInteger(total) || total <= 0) {
    void first.body?.cancel();
    return { url };
  }
  const head = new Uint8Array(await first.arrayBuffer());
  if (head.byteLength >= total) return { data: head };
  return { range: rangeReader(pdfjs, url, total, head) };
}

/**
 * The rest of a file of `length` bytes, read in the ranges pdf.js asks for (each tried twice; a
 * range that never arrives is a page the reader asks for again). Closing the document stops them.
 */
function rangeReader(
  pdfjs: Pdfjs,
  url: string,
  length: number,
  head: Uint8Array,
): PDFDataRangeTransport {
  const stop = new AbortController();
  const transport = new pdfjs.PDFDataRangeTransport(length, head);
  const read = async (begin: number, end: number, tries: number) => {
    try {
      const answer = await fetch(url, {
        headers: { Range: `bytes=${begin}-${end - 1}` },
        signal: stop.signal,
      });
      if (answer.status !== 206) throw new Error(`range ${answer.status}`);
      transport.onDataRange(begin, new Uint8Array(await answer.arrayBuffer()));
    } catch {
      if (!stop.signal.aborted && tries > 1) await read(begin, end, tries - 1);
    }
  };
  transport.requestDataRange = (begin, end) => void read(begin, end, 2);
  transport.abort = () => stop.abort();
  return transport;
}

/**
 * Open a PDF from its URL (in ranges, only what is shown) or its bytes. Destroy the task
 * when done with it.
 *
 * @example
 * const task = await openPdf({ url: "/api/files/f1/content" });
 * const pdf = await task.promise;
 */
export async function openPdf(
  source: { url: string } | { data: Uint8Array },
): Promise<PDFDocumentLoadingTask> {
  const pdfjs = await loadPdfjs();
  worker ??= new pdfjs.PDFWorker({
    // pdf.js types its own `port` option as only ever null.
    port: new Worker(
      new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
      { type: "module" },
    ) as unknown as null,
  });
  // Absolute: the worker fetches these itself, and its own address is another folder.
  const files = new URL(
    `${PDFJS_FILES}${pdfjs.version}/`,
    window.location.origin,
  ).href;
  return pdfjs.getDocument({
    ...("url" in source ? await sourceOf(pdfjs, source.url) : source),
    worker,
    rangeChunkSize: CHUNK,
    // Both, or the rest of the file still downloads behind the page on screen.
    disableAutoFetch: true,
    disableStream: true,
    cMapUrl: `${files}cmaps/`,
    standardFontDataUrl: `${files}standard_fonts/`,
    wasmUrl: `${files}wasm/`,
    iccUrl: `${files}iccs/`,
  });
}
