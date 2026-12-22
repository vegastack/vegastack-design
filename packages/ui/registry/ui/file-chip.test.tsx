import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { FileChip } from "./file-chip";
import { InlineChipProvider } from "./inline-chip";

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

test("a resource the reader may not open is the restricted chip: no title, URL, preview or name", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (kind, id) =>
          kind === "resource:doc" &&
          id === "https://docs.google.com/document/d/9"
            ? { restricted: true }
            : null,
      }}
    >
      <FileChip
        resource={{
          kind: "doc",
          url: "https://docs.google.com/document/d/9",
          title: "Board pay review",
          meta: "Edited today",
        }}
      />
    </InlineChipProvider>,
  );
  const chip = screen.container.querySelector("[data-slot=inline-chip]")!;
  expect(chip).toHaveAttribute("data-restricted", "");
  expect(screen.container.querySelector("a")).toBeNull();
  expect(screen.container.innerHTML).not.toMatch(
    /Board pay review|docs\.google|Edited today/,
  );
});

test("a chip nobody can press copies its whole name, and a page search finds it", async () => {
  for (const name of [
    "report.final.pdf",
    "Hyatt installs and commissioning — December summary.csv",
  ]) {
    const screen = await render(
      <div style={{ width: 200 }}>
        <FileChip name={name} size={4000} />
      </div>,
    );
    const chip = chipOf(screen.container);
    getSelection()!.selectAllChildren(chip);
    expect(getSelection()!.toString().split("\n")[0]).toBe(name);
    expect(chip.innerText.split("\n")[0]).toBe(name);
    getSelection()!.removeAllRanges();
    expect(
      (window as unknown as { find(text: string): boolean }).find(name),
    ).toBe(true);
    expect(chip.scrollWidth).toBeLessThanOrEqual(chip.clientWidth);
    await screen.unmount();
  }
});
