import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ConfirmDialog,
  useConfirm,
  type UseConfirmResult,
} from "./confirm-dialog";

test("asks {Verb} {name}?, runs once, and stays open with the error when it fails", async () => {
  let reject: (error: Error) => void = () => {};
  const onConfirm = vi.fn(
    () => new Promise<void>((_, fail) => (reject = fail)),
  );
  const screen = await render(
    <ConfirmDialog
      defaultOpen
      verb="Delete"
      name="Q3 plan"
      description="It moves to Trash for 30 days."
      destructive
      onConfirm={onConfirm}
    />,
  );
  const dialog = screen.getByRole("alertdialog", { name: "Delete Q3 plan?" });
  await expect.element(dialog).toBeInTheDocument();
  // A portaled control: a native click, as the alert-dialog suite does.
  const confirm = document.querySelector<HTMLElement>(
    "[data-slot=confirm-dialog-confirm]",
  );
  confirm?.click();
  confirm?.click();
  expect(onConfirm).toHaveBeenCalledOnce();
  reject(new Error("offline"));
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn’t delete Q3 plan. Try again.");
  await expect.element(dialog).toBeInTheDocument();
});

// Invariant: every `confirm()` promise settles — a displaced ask and an unmounted owner say no.
test("useConfirm settles a displaced ask and an unmounted owner's ask with false", async () => {
  let api: UseConfirmResult | null = null;
  function Owner() {
    const confirm = useConfirm();
    api = confirm;
    return <>{confirm.dialog}</>;
  }
  const screen = await render(<Owner />);
  let first!: Promise<boolean>;
  let second!: Promise<boolean>;
  React.act(() => {
    first = api!.confirm({ verb: "Delete", name: "A" });
  });
  React.act(() => {
    second = api!.confirm({ verb: "Delete", name: "B" });
  });
  await expect(first).resolves.toBe(false);
  await expect
    .element(screen.getByRole("alertdialog", { name: "Delete B?" }))
    .toBeInTheDocument();
  await screen.unmount();
  await expect(second).resolves.toBe(false);
});

test("a dialog on its way out confirms nothing, and one opened again does", async () => {
  // A long exit, so the press lands inside it.
  const slow = document.createElement("style");
  slow.textContent =
    "[data-slot=confirm-dialog][data-ending-style]{transition:opacity 2s!important;opacity:0}";
  document.head.append(slow);
  const onConfirm = vi.fn();
  let api: UseConfirmResult | null = null;
  function Page() {
    const ask = useConfirm();
    api = ask;
    return (
      <>
        <ConfirmDialog
          trigger={<button type="button">Delete page</button>}
          verb="Delete"
          onConfirm={onConfirm}
        />
        {ask.dialog}
      </>
    );
  }
  const screen = await render(<Page />);
  const press = () => {
    const button = document.querySelector<HTMLElement>(
      "[data-slot=confirm-dialog-confirm]",
    );
    expect(button).not.toBeNull();
    button!.click();
  };
  const closing = () =>
    expect
      .poll(() =>
        document.querySelector("[data-slot=confirm-dialog][data-ending-style]"),
      )
      .not.toBeNull();
  try {
    const trigger = screen.getByRole("button", { name: "Delete page" });
    await trigger.click();
    await expect.element(screen.getByRole("alertdialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await closing();
    press();
    expect(onConfirm).not.toHaveBeenCalled();
    trigger.element().dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect
      .poll(() =>
        document.querySelector("[data-slot=confirm-dialog][data-open]"),
      )
      .not.toBeNull();
    press();
    await expect.poll(() => onConfirm.mock.calls.length).toBe(1);
    await expect
      .poll(() => document.querySelector("[data-slot=confirm-dialog]"), {
        timeout: 5000,
      })
      .toBeNull();

    let answer!: Promise<boolean>;
    const asked = vi.fn();
    React.act(() => {
      answer = api!.confirm({ verb: "Remove", onConfirm: asked });
    });
    await expect.element(screen.getByRole("alertdialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await closing();
    press();
    await expect(answer).resolves.toBe(false);
    expect(asked).not.toHaveBeenCalled();
  } finally {
    slow.remove();
  }
});
