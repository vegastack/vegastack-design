import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { Button } from "./button";
import {
  Sheet,
  SheetAction,
  SheetBody,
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

test("a SheetClose in the footer closes the panel (Composition)", async () => {
  const screen = await render(
    <Subject contentProps={{ showCloseButton: false }} />,
  );
  await screen.getByRole("button", { name: "Open sheet" }).click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  const close = bySlot("sheet-close")!;
  expect(bySlot("sheet-footer")!.contains(close)).toBe(true);
  close.click();
  await waitForClosed();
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
    bySlot("sheet-close")!.click();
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
    bySlot("sheet-close")!.click();
    await waitForClosed();
    await expect.poll(() => inertOwner(outside)).toBeNull();

    await screen.getByRole("button", { name: "Open non-modal" }).click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside)).toBeNull();
  } finally {
    outside.remove();
  }
});

test("Escape closes the panel (Usage)", async () => {
  const screen = await render(<Subject />);
  await screen.getByRole("button", { name: "Open sheet" }).click();
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitForClosed();
});

/** A long sheet: header with an action seat, a scrolling body, a footer. */
function LongSubject({
  contentProps,
}: {
  contentProps?: React.ComponentProps<typeof SheetContent>;
}) {
  return (
    <Sheet>
      <SheetTrigger>Open sheet</SheetTrigger>
      <SheetContent {...contentProps}>
        <SheetHeader>
          <SheetTitle>Edit record</SheetTitle>
          <SheetDescription>Ten fields and a footer.</SheetDescription>
          <SheetAction>
            <Button size="sm" variant="outline">
              Duplicate
            </Button>
          </SheetAction>
        </SheetHeader>
        <SheetBody>
          {Array.from({ length: 10 }, (_, index) => (
            <label key={index} className="block">
              Field {index + 1}
              <input />
            </label>
          ))}
        </SheetBody>
        <SheetFooter>
          <Button>Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// Four test files share one Chromium page in CI (`maxWorkers: 4`); a neighbour moving focus between
// two Tabs here moves this frame's focus with it. A retry separates that from a real trap failure,
// which fails every attempt.
test(
  "focus is trapped in a long sheet and returns to the trigger on Escape",
  { retry: 2 },
  async () => {
    const screen = await render(<LongSubject />);
    const trigger = screen.getByRole("button", { name: "Open sheet" });
    await trigger.click();
    await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
    const panel = bySlot("sheet-content")!;
    await expect.poll(() => panel.contains(document.activeElement)).toBe(true);
    for (let step = 0; step < 16; step += 1) {
      await userEvent.keyboard("{Tab}");
      expect(panel.contains(document.activeElement)).toBe(true);
    }
    await userEvent.keyboard("{Escape}");
    await waitForClosed();
    await expect.poll(() => document.activeElement).toBe(trigger.element());
  },
);
