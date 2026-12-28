import * as React from "react";
import { render } from "vitest-browser-react";
import { page as browser, userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Button } from "./button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

/**
 * This lane compiles no CSS, so anything the stylesheet would decide (the popup's width cap, the
 * footer's band, whether a scroller actually overflows) is asserted as the class contract the
 * component publishes; `test/geometry.browser.test.tsx` measures the rendered result.
 */

function Subject({
  contentProps,
  footerProps,
  ...rootProps
}: {
  contentProps?: React.ComponentProps<typeof DialogContent>;
  footerProps?: React.ComponentProps<typeof DialogFooter>;
} & React.ComponentProps<typeof Dialog>) {
  return (
    <Dialog {...rootProps}>
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogContent {...contentProps}>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Make changes to your profile here.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter {...footerProps}>
          <DialogClose>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const bySlot = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** Fire a native click on a portaled control identified by its `data-slot`. */
function clickBySlot(slot: string) {
  const element = bySlot(slot);
  expect(element, `expected a [data-slot="${slot}"] element`).not.toBeNull();
  element!.click();
}

/** Poll until the popup has left the DOM (it outlives the state change by an exit animation). */
async function waitForClosed() {
  await expect
    .poll(() => document.querySelector('[role="dialog"]'), { timeout: 2000 })
    .toBeNull();
}

/**
 * The nearest ancestor (self included) whose native `inert` property is true. Base UI marks the
 * OUTSIDE ROOTS, not each focusable inside them, so "is this element inert" is a question about
 * its ancestor chain.
 */
function inertOwner(start: Element | null): HTMLElement | null {
  for (let node = start; node; node = node.parentElement) {
    if (node instanceof HTMLElement && node.inert) return node;
  }
  return null;
}

test("Escape closes the dialog (Usage)", async () => {
  const screen = await render(<Subject />);
  await screen.getByRole("button", { name: "Open dialog" }).click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitForClosed();
});

test("a DialogClose given a render prop closes the dialog (Custom Close Button)", async () => {
  const screen = await render(
    <Dialog>
      <DialogTrigger>Share</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription>Anyone with this link can view.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<button type="button" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>,
  );
  await screen.getByRole("button", { name: "Share" }).click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  const close = bySlot("dialog-close")!;
  expect(close.tagName).toBe("BUTTON");
  close.click();
  await waitForClosed();
});

test("A11Y-9: a modal dialog makes the background natively inert and restores it", async () => {
  const outside = document.createElement("button");
  outside.textContent = "Outside action";
  document.body.prepend(outside);
  try {
    const screen = await render(<Subject />);
    await screen.getByRole("button", { name: "Open dialog" }).click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside) !== null).toBe(true);
    clickBySlot("dialog-close");
    await waitForClosed();
    await expect.poll(() => inertOwner(outside)).toBeNull();
  } finally {
    outside.remove();
  }
});

test("A11Y-9: modal={false} keeps the background interactive", async () => {
  const outside = document.createElement("button");
  outside.textContent = "Outside action";
  document.body.prepend(outside);
  try {
    // Both dialogs share this one outside element, so the modal pass PROVES the element is
    // markable before the non-modal pass claims it was left alone.
    const screen = await render(
      <div>
        <Subject />
        <Dialog modal={false}>
          <DialogTrigger>Open non-modal</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Non-modal</DialogTitle>
              <DialogDescription>The page stays usable.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>,
    );

    await screen.getByRole("button", { name: "Open dialog" }).click();
    await expect.poll(() => inertOwner(outside) !== null).toBe(true);
    clickBySlot("dialog-close");
    await waitForClosed();
    await expect.poll(() => inertOwner(outside)).toBeNull();

    await screen.getByRole("button", { name: "Open non-modal" }).click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside)).toBeNull();
  } finally {
    outside.remove();
  }
});

/** A long dialog: header, a scrolling body, a footer. */
function LongSubject() {
  return (
    <Dialog>
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit record</DialogTitle>
          <DialogDescription>Ten fields and a footer.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {Array.from({ length: 10 }, (_, index) => (
            <label key={index} className="block">
              Field {index + 1}
              <input />
            </label>
          ))}
        </DialogBody>
        <DialogFooter>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

test("focus is trapped in a long dialog and returns to the trigger on Escape", async () => {
  const screen = await render(<LongSubject />);
  const trigger = screen.getByRole("button", { name: "Open dialog" });
  await trigger.click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  const popup = bySlot("dialog-content")!;
  await expect.poll(() => popup.contains(document.activeElement)).toBe(true);
  for (let step = 0; step < 16; step += 1) {
    await userEvent.keyboard("{Tab}");
    expect(popup.contains(document.activeElement)).toBe(true);
  }
  await userEvent.keyboard("{Escape}");
  await waitForClosed();
  await expect.poll(() => document.activeElement).toBe(trigger.element());
});

test('over="content": the scrim and the popup stand over the page alone, and follow it', async () => {
  await browser.viewport(1200, 800);
  onTestFinished(() => browser.viewport(414, 896));
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  // Another shell, first in the document and put away: never the one this dialog stands over.
  const other = document.createElement("div");
  other.hidden = true;
  other.innerHTML = '<div data-slot="shell-content"></div>';
  document.body.prepend(other);
  const page = document.createElement("div");
  page.dataset.slot = "shell-content";
  page.style.cssText =
    "position:fixed;top:60px;left:120px;right:0;bottom:0;overflow:auto";
  document.body.append(page);
  onTestFinished(() => {
    sheet.remove();
    other.remove();
    page.remove();
  });
  const shell = document.createElement("div");
  shell.dataset.slot = "shell";
  document.body.append(shell);
  shell.append(page);
  onTestFinished(() => shell.remove());
  await render(
    <Subject defaultOpen contentProps={{ over: "content", size: "xl" }} />,
    { container: shell.appendChild(document.createElement("div")) },
  );
  const over = () => {
    const scrim = bySlot("dialog-overlay")!.getBoundingClientRect();
    const popup = bySlot("dialog-content")!.getBoundingClientRect();
    const at = page.getBoundingClientRect();
    return (
      [
        scrim.left - at.left,
        scrim.top - at.top,
        scrim.width - at.width,
        scrim.height - at.height,
        popup.left + popup.right - at.left - at.right,
        popup.width - Math.min(804, at.width - 32),
      ].every((off) => Math.abs(off) <= 1) || [scrim, popup, at]
    );
  };
  await expect.poll(over).toBe(true);
  // The setup gives every element a brief transition, so a new place takes a frame to arrive.
  page.style.left = "500px";
  await expect.poll(() => page.offsetWidth).toBeLessThan(720);
  await expect.poll(over).toBe(true);
  // A shell in its phone layout inside a wide window: the ordinary dialog.
  shell.style.width = "500px";
  await expect.poll(() => shell.offsetWidth).toBe(500);
  window.dispatchEvent(new Event("resize"));
  await expect.poll(() => bySlot("dialog-content")!.offsetWidth).toBe(1024);
});

test('over="content" without a shell is the ordinary dialog over the window', async () => {
  await browser.viewport(1200, 800);
  onTestFinished(() => browser.viewport(414, 896));
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  await render(
    <Subject defaultOpen contentProps={{ over: "content", size: "xl" }} />,
  );
  const scrim = bySlot("dialog-overlay")!.getBoundingClientRect();
  // Less the strip a scroll lock may keep for the page's scrollbar.
  expect(scrim.left).toBe(0);
  expect(scrim.width).toBeGreaterThan(window.innerWidth - 20);
  expect(scrim.height).toBe(window.innerHeight);
  // Laid out, not drawn: it still grows into place.
  expect(bySlot("dialog-content")!.offsetWidth).toBe(1024);
});
