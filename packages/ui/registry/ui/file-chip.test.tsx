import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import { FileChip } from "./file-chip";

const chipOf = (c: HTMLElement) =>
  c.querySelector<HTMLElement>('[data-slot="file-chip"]')!;

test("a file shows its type's icon, name and size, and opens on click", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <FileChip
      name="Q3 pricing.pdf"
      size={2_516_582}
      mimeType="application/pdf"
      onOpen={onOpen}
    />,
  );
  const button = screen.getByRole("button", { name: /Q3 pricing\.pdf/ });
  expect((button.element() as HTMLElement).textContent).toContain("2.4 MB");
  expect(chipOf(screen.container).dataset.kind).toBe("pdf");
  await button.click();
  expect(onOpen).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});

test("a Google Doc, Sheet or Slides deck shows Google's mark through the shared map", async () => {
  for (const [mime, kind] of [
    ["application/vnd.google-apps.document", "doc"],
    ["application/vnd.google-apps.spreadsheet", "sheet"],
    ["application/vnd.google-apps.presentation", "slides"],
  ] as const) {
    const screen = await render(
      <FileChip name="Plan" mimeType={mime} href="https://docs.google.com/x" />,
    );
    expect(
      screen.container
        .querySelector('[data-slot="file-chip-icon"]')!
        .getAttribute("data-drive-kind"),
    ).toBe(kind);
    expect(screen.container.querySelector("a")!.getAttribute("href")).toBe(
      "https://docs.google.com/x",
    );
  }
});

test("an image with a thumbnail shows a 20px picture", async () => {
  const screen = await render(
    <FileChip
      name="site.png"
      mimeType="image/png"
      thumbnailUrl="data:image/gif;base64,R0lGODlhAQABAAAAACw="
    />,
  );
  const img = screen.container.querySelector<HTMLImageElement>(
    '[data-slot="file-chip-thumbnail"]',
  )!;
  expect(img.getBoundingClientRect().width).toBe(20);
});

test("uploading shows a spinner and does not open; failed says so and keeps the name", async () => {
  const onOpen = vi.fn();
  const up = await render(
    <FileChip name="a.pdf" status="uploading" onOpen={onOpen} />,
  );
  expect(
    up.container
      .querySelector('[data-slot="file-chip-icon"]')!
      .getAttribute("role"),
  ).toBe("status");
  expect(up.container.querySelector("button")).toBeNull();
  expect(chipOf(up.container).getAttribute("aria-busy")).toBe("true");
  const failed = await render(<FileChip name="b.pdf" status="failed" />);
  await expect.element(failed.getByText("b.pdf")).toBeInTheDocument();
  await expect.element(failed.getByText("Upload failed")).toBeInTheDocument();
  await expectNoA11yViolations(failed.container);
});
