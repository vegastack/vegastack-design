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
  await expect.poll(() => card().dataset.state).toBe("text");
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
