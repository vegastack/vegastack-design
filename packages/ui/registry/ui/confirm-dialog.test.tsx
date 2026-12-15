import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ConfirmDialog } from "./confirm-dialog";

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
  await expectNoA11yViolations(document.body);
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
