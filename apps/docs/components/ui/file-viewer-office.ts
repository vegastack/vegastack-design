// @vegastack file-viewer@0.205.10 sha256-ZNtLI63BKv2dvfHHFOh+6nAGCselh4mmGFyEYJFtfKQ=

/* ---
The Excel and Word readers behind `file-viewer` and `file-preview`. Both import this file
dynamically, the first time a spreadsheet or a `.docx` shows, and this file imports its engine the
same way — SheetJS (`xlsx`) for a workbook, `mammoth` for a Word document — so neither ever reaches
a page that shows no Office file.

Every read stays inside `OFFICE_CAPS` before an engine sees a byte: the download stops (and aborts)
the moment it passes 20 MB, and the zip's central directory is checked — entry count, each entry's
and the total unpacked size — without unpacking anything, so a zip bomb never inflates. A workbook
parses only its first rows (`sheetRows`) and its first 30 columns. Anything over a cap, damaged or
not a zip (a legacy `.xls` excepted) throws, and the caller shows its file card instead.
--- */

/** The hard limits on reading an Office file (the web app's chat-artifacts C caps, moved here). */
export const OFFICE_CAPS = {
  /** Bytes downloaded at most: the read stops and aborts past it. */
  downloadBytes: 20 * 1024 * 1024,
  /** Entries a zip may hold. */
  entries: 2_000,
  /** What every entry together may unpack to. */
  unpackedBytes: 64 * 1024 * 1024,
  /** One entry's unpacked size at most. */
  entryBytes: 32 * 1024 * 1024,
  /** Columns read per row. */
  columns: 30,
  /** Sheets read per workbook. */
  sheets: 20,
} as const;

/** The largest Office file the viewer reads (20 MB); anything larger shows the Download card. */
export const OFFICE_MAX_BYTES = OFFICE_CAPS.downloadBytes;

/** One sheet of a workbook: its name, its first rows (the first is the header) and its size. */
export interface OfficeSheet {
  name: string;
  rows: string[][];
  /** Data rows in the whole sheet. */
  totalRows: number;
}

/**
 * Why an Office file was refused: over a cap, damaged, or not a zip.
 *
 * @example
 * if (error instanceof OfficeRefused) showFileCard(); // over a cap: the header alone
 */
export class OfficeRefused extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "OfficeRefused";
  }
}

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;

/**
 * Whether a zip's central directory stays within the caps: its entry count, each entry's and the
 * total unpacked size, read from the directory without unpacking anything. ZIP64 (sizes the 32-bit
 * fields can't hold) is refused: no Office preview needs it.
 *
 * @example
 * zipWithinCaps(bytes); // { ok: false, reason: "unpacks too large" } for a zip bomb
 */
export function zipWithinCaps(
  bytes: Uint8Array,
  caps: Pick<
    typeof OFFICE_CAPS,
    "entries" | "unpackedBytes" | "entryBytes"
  > = OFFICE_CAPS,
):
  | { ok: true; entries: number; unpacked: number }
  | { ok: false; reason: string } {
  if (bytes.byteLength < 22) return { ok: false, reason: "not a zip" };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The end record sits in the last 22 bytes plus a comment of at most 64 KiB.
  let end = -1;
  for (
    let i = bytes.byteLength - 22;
    i >= Math.max(0, bytes.byteLength - 22 - 0xffff);
    i--
  )
    if (view.getUint32(i, true) === EOCD) {
      end = i;
      break;
    }
  if (end < 0) return { ok: false, reason: "not a zip" };
  const count = view.getUint16(end + 10, true);
  const size = view.getUint32(end + 12, true);
  const start = view.getUint32(end + 16, true);
  if (count === 0xffff || size === 0xffffffff || start === 0xffffffff)
    return { ok: false, reason: "zip64" };
  if (count > caps.entries) return { ok: false, reason: "too many entries" };
  if (start + size > end) return { ok: false, reason: "damaged" };
  let at = start;
  let unpacked = 0;
  for (let n = 0; n < count; n++) {
    if (at + 46 > end || view.getUint32(at, true) !== CENTRAL)
      return { ok: false, reason: "damaged" };
    const entry = view.getUint32(at + 24, true);
    if (entry === 0xffffffff) return { ok: false, reason: "zip64" };
    if (entry > caps.entryBytes)
      return { ok: false, reason: "entry too large" };
    unpacked += entry;
    if (unpacked > caps.unpackedBytes)
      return { ok: false, reason: "unpacks too large" };
    at +=
      46 +
      view.getUint16(at + 28, true) +
      view.getUint16(at + 30, true) +
      view.getUint16(at + 32, true);
  }
  return { ok: true, entries: count, unpacked };
}

/**
 * A response's body, read as it streams and abandoned (the request aborted) the moment it passes
 * `max` bytes: a large file is never held whole before it is refused. A declared length over the
 * cap is refused before reading.
 *
 * @example
 * const bytes = await readCapped(response, OFFICE_CAPS.downloadBytes, () => controller.abort());
 */
export async function readCapped(
  response: Response,
  max: number,
  abort: () => void,
): Promise<Uint8Array> {
  if (Number(response.headers.get("content-length")) > max) {
    abort();
    throw new OfficeRefused("Too large to preview");
  }
  const reader = response.body?.getReader();
  if (!reader) {
    const buffer = new Uint8Array(await response.arrayBuffer());
    if (buffer.byteLength > max)
      throw new OfficeRefused("Too large to preview");
    return buffer;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      abort();
      await reader.cancel().catch(() => undefined);
      throw new OfficeRefused("Too large to preview");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.byteLength;
  }
  return out;
}

/** An OLE compound file's signature: a legacy `.xls` (or `.doc`). */
function isOleCompound(bytes: Uint8Array) {
  const magic = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  return magic.every((byte, index) => bytes[index] === byte);
}

/**
 * Fetch an Office file inside the caps: refused before the request when its known size is over the
 * download cap, stopped mid-stream past it, and refused unless its zip directory is within the
 * entry and unpacked-size caps. A legacy `.xls` (an OLE compound file, not a zip) passes only where
 * `legacyWorkbook` allows it: it never inflates, so the download cap and `sheetRows` bound it.
 */
async function fetchOffice(
  url: string,
  size: number | null | undefined,
  signal: AbortSignal,
  legacyWorkbook = false,
): Promise<Uint8Array> {
  signal.throwIfAborted();
  if ((size ?? 0) > OFFICE_CAPS.downloadBytes)
    throw new OfficeRefused("Too large to preview");
  const controller = new AbortController();
  const stop = () => controller.abort();
  signal.addEventListener("abort", stop, { once: true });
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = await readCapped(response, OFFICE_CAPS.downloadBytes, stop);
    if (legacyWorkbook && isOleCompound(bytes)) return bytes;
    const zip = zipWithinCaps(bytes);
    if (!zip.ok) throw new OfficeRefused(zip.reason);
    return bytes;
  } finally {
    signal.removeEventListener("abort", stop);
  }
}

/**
 * Read a workbook's sheets, each to its first `maxRows` data rows and first 30 columns as display
 * text (what Excel shows in the cell, not the raw value). SheetJS parses only those rows.
 *
 * @example
 * const sheets = await readWorkbook(src, size, signal, 5); // the first 5 rows of each sheet
 */
export async function readWorkbook(
  url: string,
  size: number | null | undefined,
  signal: AbortSignal,
  maxRows: number,
): Promise<OfficeSheet[]> {
  const bytes = await fetchOffice(url, size, signal, true);
  const XLSX = await import("xlsx");
  signal.throwIfAborted();
  const book = XLSX.read(bytes, {
    type: "array",
    cellDates: true,
    sheetRows: maxRows + 1,
  });
  // A sheet its author hid stays hidden (`Hidden`: 1 hidden, 2 very hidden).
  const shown = book.SheetNames.filter(
    (_, index) => !book.Workbook?.Sheets?.[index]?.Hidden,
  );
  return shown.slice(0, OFFICE_CAPS.sheets).map((name) => {
    const sheet = book.Sheets[name]!;
    const all = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: false,
      defval: "",
      blankrows: false,
    });
    const rows = all
      .slice(0, maxRows + 1)
      .map((row) =>
        row
          .slice(0, OFFICE_CAPS.columns)
          .map((cell) => (cell == null ? "" : String(cell))),
      );
    // `sheetRows` cuts `!ref`; the sheet's whole extent stays in `!fullref`.
    const extent = (sheet["!fullref"] ?? sheet["!ref"]) as string | undefined;
    const total = extent ? XLSX.utils.decode_range(extent).e.r : all.length - 1;
    return { name, rows, totalRows: Math.max(0, total, all.length - 1) };
  });
}

/**
 * Convert a `.docx` to HTML with mammoth. The viewer never injects it: `MarkdownView`'s `html`
 * format rebuilds it through its allowlist (no scripts, handlers or styles).
 *
 * @example
 * const html = await readWordDocument(src, size, signal);
 */
export async function readWordDocument(
  url: string,
  size: number | null | undefined,
  signal: AbortSignal,
): Promise<string> {
  const bytes = await fetchOffice(url, size, signal);
  const mammoth = await import("mammoth");
  signal.throwIfAborted();
  const { value } = await mammoth.convertToHtml({
    arrayBuffer: bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer,
  });
  return value;
}

/**
 * A `.docx`'s first page for a card: its first `blocks` paragraphs, headings, lists and tables as
 * HTML (for `MarkdownView`'s `html` format, never injected), and whether more follows.
 *
 * @example
 * const { html, more } = await readWordFirstPage(src, size, signal, 12);
 */
export async function readWordFirstPage(
  url: string,
  size: number | null | undefined,
  signal: AbortSignal,
  blocks: number,
): Promise<{ html: string; more: boolean }> {
  const html = await readWordDocument(url, size, signal);
  const body = new DOMParser().parseFromString(html, "text/html").body;
  const children = [...body.children].filter(
    (node) => node.textContent?.trim() || node.querySelector("img"),
  );
  return {
    html: children
      .slice(0, blocks)
      .map((node) => node.outerHTML)
      .join(""),
    more: children.length > blocks,
  };
}
