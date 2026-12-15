/*
 * Compiled CSS: the kept cases read real layout and focus behaviour, so the token stylesheet
 * and `geometry.css` (which neutralises motion) are loaded.
 */
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeAll, expect, test } from "vitest";
import { FileTextIcon, XIcon } from "lucide-react";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentPreview,
  AttachmentProgress,
  AttachmentTitle,
} from "./attachment";
import type { FileViewerItem } from "./file-viewer";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

beforeAll(async () => {
  // The lane's own sentinel: if `geometry.css` did not reach the page, `size-6` compiles to
  // nothing and every measurement below silently becomes an assertion about an unstyled box.
  const probe = document.createElement("div");
  probe.className = "size-6";
  document.body.append(probe);
  const { width, height } = probe.getBoundingClientRect();
  probe.remove();
  expect(
    { width, height },
    "compiled CSS did not reach the page — every measurement in this file would be vacuous",
  ).toEqual({ width: 24, height: 24 });
});

/* ── API-28: layout, progress, muted, nested images ─────────────────────────────────────────── */

const fileOf = (
  name: string,
  contentType = "application/zip",
): FileViewerItem => ({
  id: name,
  name,
  contentType,
  size: 2048,
  downloadHref: `/files/${name}`,
});

function FileTile({
  name,
  ...props
}: { name: string } & Partial<React.ComponentProps<typeof Attachment>>) {
  return (
    <Attachment orientation="vertical" file={fileOf(name)} {...props}>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label={`Remove ${name}`}>
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}

test("API-28: a tile with a file opens the viewer on click and on Enter, paging through its group", async () => {
  const screen = await render(
    <AttachmentGroup layout="tiles">
      <FileTile name="one.zip" />
      <FileTile name="two.zip" />
    </AttachmentGroup>,
  );
  const open = screen.getByRole("button", { name: "Open two.zip" });
  await open.click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  // The viewer pages through the group: the second of two.
  await expect
    .poll(
      () => document.querySelector('[data-slot="file-viewer"]')?.textContent,
    )
    .toContain("2 of 2");
});

test("API-28: Enter on a focused tile opens the viewer", async () => {
  const screen = await render(<FileTile name="one.zip" />);
  (
    screen
      .getByRole("button", { name: "Open one.zip" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .poll(
      () => document.querySelector('[data-slot="file-viewer"]')?.textContent,
    )
    .toContain("one.zip");
});

test("API-28: an action click never opens the viewer, and the title carries the full name", async () => {
  const screen = await render(<FileTile name="a-very-long-file-name.zip" />);
  await screen
    .getByRole("button", { name: "Remove a-very-long-file-name.zip" })
    .click();
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(
    slot(screen.container, "attachment-title")!.getAttribute("title"),
  ).toBe("a-very-long-file-name.zip");
});

test("API-28: preview={false} keeps a plain card; onOpen replaces the viewer", async () => {
  const opened: string[] = [];
  const screen = await render(
    <>
      <AttachmentGroup preview={false}>
        <FileTile name="plain.zip" />
      </AttachmentGroup>
      <AttachmentPreview>
        <FileTile name="custom.zip" onOpen={(file) => opened.push(file.name)} />
      </AttachmentPreview>
    </>,
  );
  expect(
    screen.container.querySelector('[aria-label="Open plain.zip"]'),
  ).toBeNull();
  await screen.getByRole("button", { name: "Open custom.zip" }).click();
  expect(opened).toEqual(["custom.zip"]);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});

function ListRow({
  name,
  state = "done",
  progress,
}: {
  name: string;
  state?: React.ComponentProps<typeof Attachment>["state"];
  progress?: number;
}) {
  return (
    <Attachment state={state} file={fileOf(name)}>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        {progress !== undefined ? (
          <AttachmentProgress
            value={progress}
            aria-label={`Uploading ${name}`}
          />
        ) : (
          <AttachmentDescription>2 KB · Asha · 2 min ago</AttachmentDescription>
        )}
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label={`Remove ${name}`}>
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}

test("API-28: a list row click opens the viewer over the group", async () => {
  const screen = await render(
    <AttachmentGroup layout="list">
      <ListRow name="one.zip" />
      <ListRow name="two.zip" />
    </AttachmentGroup>,
  );
  // The whole row is the open button: a click on its name lands on the trigger.
  const name = screen.getByText("two.zip").element().getBoundingClientRect();
  expect(
    document.elementFromPoint(name.left + 4, name.top + name.height / 2),
  ).toBe(screen.getByRole("button", { name: "Open two.zip" }).element());
  await screen.getByRole("button", { name: "Open two.zip" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  await expect
    .poll(
      () => document.querySelector('[data-slot="file-viewer"]')?.textContent,
    )
    .toContain("2 of 2");
});
