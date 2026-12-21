import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
// The real compiled CSS: without it the popup has no `fixed`/`z-50` box, and Base UI's own
// inert backdrop (an inline-styled fixed layer) covers it — a test-only overlap no user sees.
import "../../test/stacking.css";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "./drawer";
import {
  FormDialog,
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "./responsive-dialog";

afterEach(async () => {
  await page.viewport(414, 896);
});

function Example() {
  return (
    <ResponsiveDialog>
      <ResponsiveDialogTrigger render={<Button />}>
        Members
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent size="md">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Members · Product</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>14 people</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          <input aria-label="Find a member" />
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <ResponsiveDialogClose render={<Button variant="secondary" />}>
            Close list
          </ResponsiveDialogClose>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

test("the form is locked while open: crossing 640px keeps it open with its typed text", async () => {
  await page.viewport(1280, 900);
  const screen = await render(<Example />);
  await screen.getByRole("button", { name: "Members" }).click();
  const field = screen.getByRole("textbox", { name: "Find a member" });
  await field.fill("Pri");
  await page.viewport(390, 844);
  await new Promise((resolve) => setTimeout(resolve, 100));
  await expect
    .element(screen.getByRole("dialog", { name: "Members · Product" }))
    .toBeVisible();
  await expect.element(field).toHaveValue("Pri");
  expect(document.querySelector('[data-slot="dialog-content"]')).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("dialog", { name: "Members · Product" }))
    .not.toBeInTheDocument();
  // Closed, it follows the viewport again: the next opening is the phone sheet.
  await screen.getByRole("button", { name: "Members" }).click();
  await vi.waitFor(() =>
    expect(
      document.querySelector(
        '[data-slot="drawer-popup"][data-swipe-direction="down"]',
      ),
    ).not.toBeNull(),
  );
});

test("OVL-33: a pending or failed save keeps the form open with what was typed", async () => {
  let fail: () => void = () => {};
  function NewCompany() {
    const [open, setOpen] = React.useState(false);
    const [pending, setPending] = React.useState(false);
    const [error, setError] = React.useState("");
    return (
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="New company"
        trigger={<Button />}
        triggerChildren="New company"
        pending={pending}
        onSubmit={async () => {
          setPending(true);
          try {
            await new Promise<void>((_, reject) => {
              fail = () => reject(new Error("offline"));
            });
            setOpen(false);
          } catch {
            setError("Couldn't save. Try again.");
          } finally {
            setPending(false);
          }
        }}
      >
        <input aria-label="Name" />
        <p>{error}</p>
      </FormDialog>
    );
  }
  await page.viewport(1280, 900);
  const screen = await render(<NewCompany />);
  await screen.getByRole("button", { name: "New company" }).click();
  const name = screen.getByRole("textbox", { name: "Name" });
  await name.fill("Acme");
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("button", { name: "Create" }))
    .toBeDisabled();

  // Not marked dirty by the host, and still Escape asks while the save is on its way.
  await userEvent.keyboard("{Escape}");
  await screen.getByRole("button", { name: "Keep editing" }).click();
  fail();
  await expect
    .element(screen.getByText("Couldn't save. Try again."))
    .toBeVisible();
  await expect.element(name).toHaveValue("Acme");
  await expect
    .element(screen.getByRole("button", { name: "Create" }))
    .toBeEnabled();
});

test("a drawer opened from a dialog returns focus to its opener in the dialog", async () => {
  await page.viewport(1280, 900);
  const screen = await render(
    <ResponsiveDialog defaultOpen>
      <ResponsiveDialogContent>
        <ResponsiveDialogTitle>Members</ResponsiveDialogTitle>
        <Drawer swipeDirection="right">
          <DrawerTrigger render={<Button />}>New member</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>New member</DrawerTitle>
            <input aria-label="Email" />
          </DrawerContent>
        </Drawer>
      </ResponsiveDialogContent>
    </ResponsiveDialog>,
  );
  const opener = screen.getByRole("button", { name: "New member" });
  // Behind the open drawer it is inert, so out of the accessibility tree.
  const element = opener.element();
  await opener.click();
  await expect
    .element(screen.getByRole("textbox", { name: "Email" }))
    .toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(element);
  await expect
    .element(screen.getByRole("dialog", { name: "Members" }))
    .toBeVisible();
});
