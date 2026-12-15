import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { AttachmentGroup } from "./attachment";
import { FileCard, UploadCard } from "./file-card";
import type { FileViewerItem } from "./file-viewer";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

const List = ({ children }: { children: React.ReactNode }) => (
  <div role="list">{children}</div>
);

const PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const fileOf = (name: string): FileViewerItem => ({
  id: name,
  name,
  contentType: "image/png",
  src: PIXEL,
  downloadHref: `/files/${name}`,
});

test("a file makes the whole card open the viewer", async () => {
  const screen = await render(
    <AttachmentGroup role="list">
      <FileCard name="a.png" file={fileOf("a.png")} />
      <FileCard name="b.png" file={fileOf("b.png")} />
    </AttachmentGroup>,
  );
  await screen.getByRole("button", { name: "Open b.png" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  await expect
    .poll(
      () => document.querySelector('[data-slot="file-viewer"]')?.textContent,
    )
    .toContain("2 of 2");
});

test("onOpen replaces the viewer and gets the file", async () => {
  const onOpen = vi.fn();
  const file = fileOf("a.png");
  const screen = await render(
    <FileCard name="a.png" file={file} onOpen={onOpen} />,
  );
  await screen.getByRole("button", { name: "Open a.png" }).click();
  expect(onOpen).toHaveBeenCalledWith(file);
  expect(document.querySelector('[data-slot="file-viewer"]')).toBeNull();
});

test("href with download downloads, and target _blank opens safely in a new tab", async () => {
  const screen = await render(
    <>
      <FileCard name="a.zip" href="/files/a.zip" download />
      <FileCard name="b" href="https://example.com" target="_blank" />
    </>,
  );
  const download = screen
    .getByRole("link", { name: "Download a.zip" })
    .element();
  expect(download.hasAttribute("download")).toBe(true);
  const blank = screen
    .getByRole("link", { name: "Open b in a new tab" })
    .element();
  expect(blank.getAttribute("target")).toBe("_blank");
  expect(blank.getAttribute("rel")).toBe("noopener");
});

test("UploadCard shows a named progress bar and a Cancel that calls back", async () => {
  const onCancel = vi.fn();
  const screen = await render(
    <List>
      <UploadCard
        name="photo.jpg"
        type="image/jpeg"
        progress={40}
        error={null}
        onCancel={onCancel}
        onRetry={() => {}}
      />
    </List>,
  );
  expect(slot(screen.container, "attachment")!.dataset.state).toBe("uploading");
  const bar = screen.getByRole("progressbar", { name: "Uploading photo.jpg" });
  expect(bar.element().getAttribute("aria-valuetext")).toBe("40%");
  await screen.getByRole("button", { name: "Cancel photo.jpg" }).click();
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test("UploadCard error shows the reason and Try again, and no bar", async () => {
  const onRetry = vi.fn();
  const screen = await render(
    <List>
      <UploadCard
        name="photo.jpg"
        type="image/jpeg"
        progress={10}
        error="Upload failed"
        onCancel={() => {}}
        onRetry={onRetry}
      />
    </List>,
  );
  expect(slot(screen.container, "attachment")!.dataset.state).toBe("error");
  expect(slot(screen.container, "attachment-progress")).toBeNull();
  await expect.element(screen.getByText("Upload failed")).toBeVisible();
  await screen.getByRole("button", { name: "Try again: photo.jpg" }).click();
  expect(onRetry).toHaveBeenCalledTimes(1);
});

test("UploadCard finishing swaps the bar for text and disables Cancel; cancellable=false does too", async () => {
  const screen = await render(
    <>
      <UploadCard
        name="a.jpg"
        type="image/jpeg"
        progress={100}
        error={null}
        finishing
        onCancel={() => {}}
        onRetry={() => {}}
      />
      <UploadCard
        name="b.jpg"
        type="image/jpeg"
        progress={5}
        error={null}
        cancellable={false}
        onCancel={() => {}}
        onRetry={() => {}}
      />
    </>,
  );
  await expect.element(screen.getByText("Finishing upload")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Cancel a.jpg" }))
    .toBeDisabled();
  await expect
    .element(screen.getByRole("button", { name: "Cancel b.jpg" }))
    .toBeDisabled();
});

test("a menu action's shortcut key picks it", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <List>
      <FileCard
        name="a.zip"
        actions={[{ label: "Remove", shortcut: "R", onSelect }]}
      />
    </List>,
  );
  screen.getByRole("button", { name: "Actions for a.zip" }).element().focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("menuitem", { name: /Remove/ }))
    .toBeVisible();
  await userEvent.keyboard("r");
  expect(onSelect).toHaveBeenCalledTimes(1);
});

test("a row that opens nothing keeps its actions reachable by Tab", async () => {
  const screen = await render(
    <ul>
      <FileCard
        variant="row"
        name="notes.txt"
        descriptions={["1 KB"]}
        actions={[{ label: "Remove", onSelect: () => {} }]}
      />
    </ul>,
  );
  const actions = slot(screen.container, "attachment-actions")!;
  expect(getComputedStyle(actions).display).not.toBe("none");
  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Actions for notes.txt" }))
    .toHaveFocus();
});
