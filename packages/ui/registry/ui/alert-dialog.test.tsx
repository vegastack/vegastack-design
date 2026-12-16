import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { BluetoothIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

/**
 * This lane compiles no CSS: the size tiers, the header's media column and the footer's two-column
 * layout are asserted as the `data-size`/`data-slot` contract the component publishes, and
 * `test/geometry.browser.test.tsx` measures what the stylesheet then does with it.
 */

function Subject({
  contentProps,
  media = false,
  ...rootProps
}: {
  contentProps?: React.ComponentProps<typeof AlertDialogContent>;
  media?: boolean;
} & React.ComponentProps<typeof AlertDialog>) {
  return (
    <AlertDialog {...rootProps}>
      <AlertDialogTrigger>Show dialog</AlertDialogTrigger>
      <AlertDialogContent {...contentProps}>
        <AlertDialogHeader>
          {media && (
            <AlertDialogMedia>
              <BluetoothIcon />
            </AlertDialogMedia>
          )}
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
    .poll(() => document.querySelector('[role="alertdialog"]'), {
      timeout: 2000,
    })
    .toBeNull();
}

/** The nearest ancestor (self included) whose native `inert` property is true. */
function inertOwner(start: Element | null): HTMLElement | null {
  for (let node = start; node; node = node.parentElement) {
    if (node instanceof HTMLElement && node.inert) return node;
  }
  return null;
}

test("cancel closes and action does not (Basic)", async () => {
  const screen = await render(<Subject />);
  await screen.getByRole("button", { name: "Show dialog" }).click();
  await expect.element(screen.getByRole("alertdialog")).toBeInTheDocument();

  // AlertDialogAction is a plain Button: it performs the caller's work and closes nothing itself.
  // `data-closed` rather than "is it still in the DOM": the popup outlives a close by its exit
  // animation, so presence alone would pass even if the click HAD closed it.
  clickBySlot("alert-dialog-action");
  expect(bySlot("alert-dialog-content")!.hasAttribute("data-closed")).toBe(
    false,
  );

  clickBySlot("alert-dialog-cancel");
  await waitForClosed();
});

test("Escape closes as a cancel request (Basic)", async () => {
  const screen = await render(<Subject />);
  await screen.getByRole("button", { name: "Show dialog" }).click();
  await expect.element(screen.getByRole("alertdialog")).toBeInTheDocument();

  await userEvent.keyboard("{Escape}");
  await waitForClosed();
});

test("A11Y-9: an alert dialog makes the background natively inert and restores it", async () => {
  // There is no non-modal case to contrast: Base UI's AlertDialog omits `modal` from its root, so
  // the hook is always enabled and an alert dialog is always modal.
  const outside = document.createElement("button");
  outside.textContent = "Outside action";
  document.body.prepend(outside);
  try {
    const screen = await render(<Subject />);
    await screen.getByRole("button", { name: "Show dialog" }).click();
    await expect.element(screen.getByRole("alertdialog")).toBeInTheDocument();
    await expect.poll(() => inertOwner(outside) !== null).toBe(true);
    clickBySlot("alert-dialog-cancel");
    await waitForClosed();
    await expect.poll(() => inertOwner(outside)).toBeNull();
  } finally {
    outside.remove();
  }
});
