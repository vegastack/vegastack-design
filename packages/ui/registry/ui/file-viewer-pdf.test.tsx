import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { FileViewerPdf } from "./file-viewer-pdf";

// pdf.js stands in as a document that behaves as its own does once destroyed: asking it for a page
// throws at once (its transport is gone). Each open hands out a new document.
const opened = vi.hoisted(() => ({ count: 0 }));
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
    const page = {
      rotate: 0,
      userUnit: 1,
      getViewport: ({ scale = 1 }: { scale?: number } = {}) => ({
        width: 600 * scale,
        height: 800 * scale,
        convertToViewportPoint: (x: number, y: number) => [x, y],
      }),
      render: () => ({ promise: Promise.resolve(), cancel() {} }),
      getTextContent: async () => ({ items: [], styles: {} }),
      getAnnotations: async () => [],
      cleanup() {},
    };
    const pdf = {
      numPages: 2,
      getPage() {
        if (!open)
          throw new TypeError(
            "Cannot read properties of null (reading 'sendWithPromise')",
          );
        return Promise.resolve(page);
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
