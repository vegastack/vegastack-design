import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

function Subject({
  contentProps,
  ...rootProps
}: {
  contentProps?: React.ComponentProps<typeof SheetContent>;
} & React.ComponentProps<typeof Sheet>) {
  return (
    <Sheet {...rootProps}>
      <SheetTrigger>Open sheet</SheetTrigger>
      <SheetContent {...contentProps}>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const bySlot = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** Poll until the panel has left the DOM (it outlives the state change by an exit transition). */
async function waitForClosed() {
  await expect
    .poll(() => document.querySelector('[role="dialog"]'), { timeout: 2000 })
    .toBeNull();
}

/** The nearest ancestor (self included) whose native `inert` property is true. */
function inertOwner(start: Element | null): HTMLElement | null {
  for (let node = start; node; node = node.parentElement) {
    if (node instanceof HTMLElement && node.inert) return node;
  }
  return null;
}

test("the old names draw a Drawer: a side at the root, SheetClose and Escape close it", async () => {
  await page.viewport(1024, 768);
  const screen = await render(
    <Subject contentProps={{ side: "left", showCloseButton: false }} />,
  );
  const trigger = screen.getByRole("button", { name: "Open sheet" });
  await trigger.click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  const panel = bySlot("sheet-content")!;
  await expect
    .poll(() => panel.getAttribute("data-swipe-direction"))
    .toBe("left");
  expect(panel.dataset.side).toBe("left");
  await screen.getByRole("button", { name: "Cancel" }).click();
  await waitForClosed();
  await trigger.click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitForClosed();
  await expect.poll(() => document.activeElement).toBe(trigger.element());
});

test("A11Y-9: a modal sheet makes the background natively inert and restores it", async () => {
  const outside = document.createElement("button");
  outside.textContent = "Outside action";
  document.body.prepend(outside);
  try {
    const screen = await render(<Subject />);
    await screen.getByRole("button", { name: "Open sheet" }).click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside) !== null).toBe(true);
    bySlot("drawer-dismiss")!.click();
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
    // Both sheets share this one outside element, so the modal pass PROVES the element is markable
    // before the non-modal pass claims it was left alone.
    const screen = await render(
      <div>
        <Subject />
        <Sheet modal={false}>
          <SheetTrigger>Open non-modal</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Non-modal</SheetTitle>
              <SheetDescription>The page stays usable.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>,
    );

    await screen.getByRole("button", { name: "Open sheet" }).click();
    await expect.poll(() => inertOwner(outside) !== null).toBe(true);
    bySlot("drawer-dismiss")!.click();
    await waitForClosed();
    await expect.poll(() => inertOwner(outside)).toBeNull();

    await screen.getByRole("button", { name: "Open non-modal" }).click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside)).toBeNull();
  } finally {
    outside.remove();
  }
});
