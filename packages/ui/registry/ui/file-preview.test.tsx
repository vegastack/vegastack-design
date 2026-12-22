import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { FilePreview } from "./file-preview";

const dataUrl = (text: string, type: string) =>
  `data:${type};charset=utf-8,${encodeURIComponent(text)}`;

const card = () =>
  document.querySelector<HTMLElement>('[data-slot="file-preview"]')!;

const MARKDOWN = `# Open tasks\n\n- **P9 skip test** — To do\n- [Q3 review](https://example.org/q3) — overdue\n`;

test("the preview is a picture of the file: inert, and a click on it opens the viewer", async () => {
  const onOpen = vi.fn();
  await render(
    <FilePreview
      url={dataUrl(MARKDOWN, "text/markdown")}
      mediaType="text/markdown"
      filename="open-tasks.md"
      onOpen={onOpen}
    />,
  );
  // The first preview loads the viewer's reader: 210 ms measured alone, 724 to 1,098 ms beside three
  // other suites, past the default 1 s.
  await expect.poll(() => card().dataset.state, { timeout: 5000 }).toBe("text");
  // The Markdown renderer loads the first time a Markdown preview shows.
  await expect
    .poll(() => card().querySelector('[data-slot="markdown-view"] a'))
    .not.toBeNull();
  const link = card().querySelector<HTMLAnchorElement>(
    '[data-slot="markdown-view"] a',
  )!;
  expect(link.getAttribute("href")).toBe("https://example.org/q3");
  expect(link.closest("[inert]")).not.toBeNull();
  (
    card().querySelector('[data-slot="file-preview-body"] > div') as HTMLElement
  ).click();
  expect(onOpen).toHaveBeenCalledOnce();
});

test("a preview that can't load says why, and Retry reads again", async () => {
  const fetchSpy = vi.spyOn(window, "fetch");
  onTestFinished(() => fetchSpy.mockRestore());
  const screen = await render(
    <FilePreview
      url="/definitely-not-here.md"
      mediaType="text/markdown"
      filename="notes.md"
      onOpen={() => {}}
    />,
  );
  await expect.poll(() => card().dataset.state).toBe("failed");
  expect(
    card().querySelector('[data-slot="file-preview-error"]')?.textContent,
  ).toMatch(/^Couldn.t load the preview: the file is no longer there\./);
  const reads = () =>
    fetchSpy.mock.calls.filter(([url]) => String(url).includes("not-here"))
      .length;
  const before = reads();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  await expect.poll(reads).toBe(before + 1);
});

test("a new file starts fresh: a failed preview given a readable file shows it", async () => {
  const props = {
    mediaType: "text/markdown",
    filename: "notes.md",
    onOpen: () => {},
  };
  const screen = await render(
    <FilePreview url="/definitely-not-here.md" {...props} />,
  );
  await expect.poll(() => card().dataset.state).toBe("failed");
  await screen.rerender(
    <FilePreview url={dataUrl("# Fresh", "text/markdown")} {...props} />,
  );
  await expect.poll(() => card().dataset.state).toBe("text");
  expect(card().querySelector("h1")?.textContent).toBe("Fresh");
});

/** A zip's directory as its bytes say it: each entry's declared unpacked size, no data. */
function zipDirectory(entries: readonly number[]): Uint8Array {
  const central = entries.map((size) => {
    const b = new Uint8Array(47);
    const v = new DataView(b.buffer);
    v.setUint32(0, 0x02014b50, true);
    v.setUint32(24, size, true);
    v.setUint16(28, 1, true);
    b[46] = 0x78;
    return b;
  });
  const dir = central.reduce((n, b) => n + b.length, 0);
  const out = new Uint8Array(dir + 22);
  let at = 0;
  for (const b of central) {
    out.set(b, at);
    at += b.length;
  }
  const v = new DataView(out.buffer);
  v.setUint32(at, 0x06054b50, true);
  v.setUint16(at + 8, entries.length, true);
  v.setUint16(at + 10, entries.length, true);
  v.setUint32(at + 12, dir, true);
  return out;
}

test("an Office preview never unpacks a zip bomb: its directory is refused before anything inflates", async () => {
  const { zipWithinCaps, OFFICE_CAPS } = await import("./file-viewer-office");
  expect(zipWithinCaps(zipDirectory([1_000, 20_000]))).toMatchObject({
    ok: true,
    entries: 2,
  });
  // Each entry within its cap, together past the unpacked cap.
  expect(
    zipWithinCaps(
      zipDirectory([30 * 1024 * 1024, 30 * 1024 * 1024, 30 * 1024 * 1024]),
    ),
  ).toEqual({ ok: false, reason: "unpacks too large" });
  expect(zipWithinCaps(zipDirectory([OFFICE_CAPS.entryBytes + 1]))).toEqual({
    ok: false,
    reason: "entry too large",
  });
  expect(
    zipWithinCaps(
      zipDirectory(Array.from({ length: OFFICE_CAPS.entries + 1 }, () => 1)),
    ),
  ).toEqual({ ok: false, reason: "too many entries" });
  expect(
    zipWithinCaps(new TextEncoder().encode("%PDF-1.7 not a zip at all")),
  ).toEqual({
    ok: false,
    reason: "not a zip",
  });
});

test("an Office download stops and aborts the moment it passes its cap", async () => {
  const { readCapped } = await import("./file-viewer-office");
  let pulled = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      pulled += 1;
      controller.enqueue(new Uint8Array(1024));
      if (pulled > 1000) controller.close();
    },
  });
  const abort = vi.fn();
  await expect(readCapped(new Response(stream), 4096, abort)).rejects.toThrow(
    "Too large to preview",
  );
  expect(abort).toHaveBeenCalledOnce();
  expect(pulled).toBeLessThan(10);
  // A declared length over the cap is refused before a byte is read.
  const declared = vi.fn();
  await expect(
    readCapped(
      new Response("x", { headers: { "content-length": "999999" } }),
      4096,
      declared,
    ),
  ).rejects.toThrow("Too large to preview");
  expect(declared).toHaveBeenCalledOnce();
});

test("a spreadsheet that isn't one is the header alone, never a parse of the bytes", async () => {
  await render(
    <FilePreview
      url={dataUrl("%PDF-1.7 a pdf named like a workbook", "application/pdf")}
      mediaType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      filename="budget.xlsx"
      onOpen={() => {}}
    />,
  );
  await expect.poll(() => card().dataset.state).toBe("card");
  expect(card().querySelector('[data-slot="file-preview-body"]')).toBeNull();
  expect(card().querySelector('[data-slot="file-preview-error"]')).toBeNull();
});
