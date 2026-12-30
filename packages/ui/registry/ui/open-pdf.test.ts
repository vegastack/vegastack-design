import { afterEach, expect, test, vi } from "vitest";

// pdf.js stands in: what `getDocument` is handed is what's under test. Its range transport keeps
// what it's told.
const opened = vi.hoisted(() => ({ params: [] as Record<string, unknown>[] }));
vi.mock("pdfjs-dist", () => {
  class PDFDataRangeTransport {
    ranges: [number, number][] = [];
    constructor(
      readonly length: number,
      readonly initialData: Uint8Array,
    ) {}
    onDataRange(begin: number, chunk: Uint8Array) {
      this.ranges.push([begin, chunk.byteLength]);
    }
    requestDataRange() {}
    abort() {}
  }
  return {
    version: "0.0.0-test",
    PDFWorker: class {},
    PDFDataRangeTransport,
    getDocument: (params: Record<string, unknown>) => {
      opened.params.push(params);
      return { promise: new Promise(() => {}) };
    },
  };
});

import { openPdf } from "./open-pdf";

type Transport = {
  length: number;
  initialData: Uint8Array;
  ranges: [number, number][];
  requestDataRange(begin: number, end: number): void;
};

/** A server's answers: each `Range` asked for, and what it sends back. */
function serve(answer: (range: string | null) => Response) {
  const asked: (string | null)[] = [];
  vi.stubGlobal("Worker", class {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      const range = new Headers(init?.headers).get("Range");
      asked.push(range);
      return answer(range);
    }),
  );
  return asked;
}

afterEach(() => {
  opened.params.length = 0;
  vi.unstubAllGlobals();
});

// A server may drop `Content-Length` (Next.js does from a route handler): pdf.js then reads the
// whole file before its first page. The first range's `Content-Range` gives the length instead.
test("a PDF whose answers carry no Content-Length still opens in ranges", async () => {
  const asked = serve((range) => {
    const [, from, to] = /bytes=(\d+)-(\d+)/.exec(range ?? "")!;
    const bytes = Number(to) - Number(from) + 1;
    return new Response(new Uint8Array(bytes), {
      status: 206,
      headers: { "Content-Range": `bytes ${from}-${to}/12000000` },
    });
  });
  await openPdf({ url: "/files/brochure.pdf" });
  const params = opened.params[0]!;
  expect(params.url).toBeUndefined();
  const range = params.range as Transport;
  expect(range.length).toBe(12_000_000);
  expect(range.initialData.byteLength).toBe(65_536);
  expect(params.rangeChunkSize).toBe(65_536);

  range.requestDataRange(6_553_600, 6_684_672);
  await expect.poll(() => range.ranges).toEqual([[6_553_600, 131_072]]);
  expect(asked).toEqual(["bytes=0-65535", "bytes=6553600-6684671"]);
});

test("a server that ignores Range sends the whole file, which opens from its bytes", async () => {
  serve(() => new Response(new Uint8Array(4_000), { status: 200 }));
  await openPdf({ url: "/files/small.pdf" });
  expect((opened.params[0]!.data as Uint8Array).byteLength).toBe(4_000);
});

test("an answer that isn't the file is left to pdf.js, which says why", async () => {
  serve(() => new Response("Not found", { status: 404 }));
  await openPdf({ url: "/files/gone.pdf" });
  expect(opened.params[0]!.url).toBe("/files/gone.pdf");
});
