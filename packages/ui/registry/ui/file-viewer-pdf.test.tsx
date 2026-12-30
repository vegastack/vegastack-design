import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { FileViewerPdf } from "./file-viewer-pdf";

// pdf.js stands in as a document that behaves as its own does once destroyed: asking it for a page
// throws at once (its transport is gone). Each open hands out a new document of `pages` pages, whose
// words are `words(n)`; it notes each page drawn and each page whose words were read, in order.
const opened = vi.hoisted(() => ({
  count: 0,
  pages: 2,
  words: (_n: number) => "",
  drawn: [] as number[],
  read: [] as number[],
}));
vi.mock("@/components/ui/open-pdf", () => ({
  loadPdfjs: async () => ({
    TextLayer: class {
      textDivs: HTMLElement[] = [];
      render() {
        return Promise.resolve();
      }
      cancel() {}
    },
  }),
  openPdf: async () => {
    opened.count += 1;
    let open = true;
    const pageOf = (n: number) => ({
      rotate: 0,
      userUnit: 1,
      getViewport: ({ scale = 1 }: { scale?: number } = {}) => ({
        width: 600 * scale,
        height: 800 * scale,
        convertToViewportPoint: (x: number, y: number) => [x, y],
      }),
      render: () => {
        opened.drawn.push(n);
        return { promise: Promise.resolve(), cancel() {} };
      },
      getTextContent: async () => {
        opened.read.push(n);
        return { items: [{ str: opened.words(n), hasEOL: false }], styles: {} };
      },
      getAnnotations: async () => [],
      cleanup() {},
    });
    const pdf = {
      numPages: opened.pages,
      getPage(n: number) {
        if (!open)
          throw new TypeError(
            "Cannot read properties of null (reading 'sendWithPromise')",
          );
        return Promise.resolve(pageOf(n));
      },
    };
    return {
      promise: Promise.resolve(pdf),
      onPassword: null,
      destroy: async () => {
        open = false;
      },
    };
  },
}));

function Host({ mode }: { mode: "visible" | "hidden" }) {
  return (
    <React.Activity mode={mode}>
      <div style={{ position: "relative", width: 600, height: 700 }}>
        <FileViewerPdf
          src="/files/terms.pdf"
          name="terms.pdf"
          zoomRef={{ current: null }}
          findRef={{ current: null }}
          onError={() => {}}
          loading={<p>Loading</p>}
        />
      </div>
    </React.Activity>
  );
}

// Next.js keeps a page it left under <Activity> and shows it again on Back: hiding it runs the
// viewer's cleanups, which close the document. Shown again, it must open the file anew rather
// than draw from the closed one (which threw, and the page said it couldn't load).
test("a PDF hidden by Activity and shown again opens anew and shows its pages", async () => {
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.error);
  window.addEventListener("error", onError);
  try {
    const screen = await render(<Host mode="visible" />);
    await expect.element(screen.getByText("1 / 2")).toBeVisible();
    await screen.rerender(<Host mode="hidden" />);
    await screen.rerender(<Host mode="visible" />);
    await expect.element(screen.getByText("1 / 2")).toBeVisible();
    await expect.poll(() => opened.count).toBe(2);
    await expect
      .element(screen.getByRole("img", { name: "terms.pdf, page 1" }))
      .toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    window.removeEventListener("error", onError);
  }
});

/** A brochure of 8 pages, "Lamp Corvo" on pages 2 and 6, opened at page 2 with find's words. */
async function openBrochure() {
  Object.assign(opened, {
    pages: 8,
    words: (n: number) => (n === 2 || n === 6 ? "Lamp Corvo" : `Lamp ${n}`),
    drawn: [],
    read: [],
  });
  return render(
    <div style={{ position: "relative", width: 600, height: 700 }}>
      <FileViewerPdf
        src="/files/brochure.pdf"
        name="brochure.pdf"
        startAt={2}
        find="corvo"
        zoomRef={{ current: null }}
        findRef={{ current: null }}
        onError={() => {}}
        loading={<p>Loading</p>}
      />
    </div>,
  );
}

const pagesAfter3 = () => opened.read.filter((n) => n > 3);

afterEach(() => {
  Object.assign(opened, { pages: 2, words: () => "" });
  delete (navigator as { connection?: unknown }).connection;
});

// On a slow line the page asked for is read first: its neighbours share the download only once it
// is drawn.
test("a PDF opened at a page draws that page before the pages either side", async () => {
  const screen = await openBrochure();
  await expect.element(screen.getByText("2 / 8")).toBeVisible();
  await expect.poll(() => opened.drawn.length).toBeGreaterThanOrEqual(3);
  expect(opened.drawn[0]).toBe(2);
  expect(opened.drawn.slice(1, 3).sort()).toEqual([1, 3]);
});

// A large file on a phone line isn't downloaded behind the page just to count matches: find reads
// the asked page, marks it, and reads on only as the reader steps past the last match found.
test("on a line that saves data, find reads on only when the reader steps past its matches", async () => {
  Object.defineProperty(navigator, "connection", {
    value: { saveData: true, effectiveType: "4g" },
    configurable: true,
  });
  const screen = await openBrochure();
  await expect.element(screen.getByText("1 of 1+")).toBeVisible();
  await new Promise((resolve) => setTimeout(resolve, 800));
  expect(pagesAfter3()).toEqual([]);

  await screen.getByRole("button", { name: "Next match" }).click();
  await expect.element(screen.getByText("2 of 2+")).toBeVisible();
  // Page 6 scrolls into view and draws: it is not read a second time for that.
  await new Promise((resolve) => setTimeout(resolve, 500));
  expect(pagesAfter3()).toEqual([4, 5, 6]);
});

// On a phone line the pages either side aren't downloaded behind the page: each draws once the
// reader scrolls it into view.
test("on a line that saves data, only the pages in view are drawn", async () => {
  Object.defineProperty(navigator, "connection", {
    value: { saveData: true, effectiveType: "4g" },
    configurable: true,
  });
  const screen = await openBrochure();
  await expect.element(screen.getByText("2 / 8")).toBeVisible();
  await new Promise((resolve) => setTimeout(resolve, 800));
  expect(opened.drawn).toEqual([2]);

  const scroller = document.querySelector<HTMLElement>(
    '[data-slot="file-viewer-pdf"] [role="group"]',
  )!;
  const page3 = document.querySelector<HTMLElement>('[data-page-number="3"]')!;
  scroller.scrollTop = page3.offsetTop - 200;
  await expect.poll(() => opened.drawn).toContain(3);
  expect(opened.drawn).not.toContain(4);
});

test("on a fast line, find counts the rest of the file once the page is drawn", async () => {
  const screen = await openBrochure();
  await expect.element(screen.getByText("1 of 2")).toBeVisible();
  expect(pagesAfter3()).toEqual([4, 5, 6, 7, 8]);
  expect(opened.drawn[0]).toBe(2);
});
