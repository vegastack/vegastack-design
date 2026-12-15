import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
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
});
