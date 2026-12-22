// @vegastack file-viewer@0.188.0 sha256-dPrZ++tWcaBwEaadHjgqOMkBhJpf5Hd8peIif0QhtV0=

import type { PDFDocumentLoadingTask } from "pdfjs-dist";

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

/** pdf.js, with its worker created once per page. */
export async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerPort ??= new Worker(
    new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
    { type: "module" },
  );
  return pdfjs;
}

/**
 * Open a PDF from its URL (in 256 KB ranges, only what is shown) or its bytes. Destroy the task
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
  // Absolute: the worker fetches these itself, and its own address is another folder.
  const files = new URL(
    `${PDFJS_FILES}${pdfjs.version}/`,
    window.location.origin,
  ).href;
  return pdfjs.getDocument({
    ...source,
    rangeChunkSize: 256 * 1024,
    disableAutoFetch: true,
    cMapUrl: `${files}cmaps/`,
    standardFontDataUrl: `${files}standard_fonts/`,
    wasmUrl: `${files}wasm/`,
    iccUrl: `${files}iccs/`,
  });
}
