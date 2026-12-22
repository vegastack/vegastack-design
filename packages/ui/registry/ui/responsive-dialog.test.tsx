import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
// The real compiled CSS: without it the popup has no `fixed`/`z-50` box, and Base UI's own
// inert backdrop (an inline-styled fixed layer) covers it — a test-only overlap no user sees.
import "../../test/stacking.css";
import { Button } from "./button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";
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
  let land: () => void = () => {};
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
        error={error}
        onSubmit={async () => {
          setPending(true);
          try {
            await new Promise<void>((resolve, reject) => {
              land = resolve;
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
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't save. Try again.");
  await expect.element(name).toHaveValue("Acme");
  const create = screen.getByRole("button", { name: "Create" });
  await expect.element(create).toBeEnabled();

  // The save that lands closes it, and takes a question still open with it.
  const question = () => document.querySelector('[data-slot="confirm-dialog"]');
  await create.click();
  await expect.element(create).toBeDisabled();
  await userEvent.keyboard("{Escape}");
  await expect.poll(question).not.toBeNull();
  land();
  await expect
    .poll(() => document.querySelector('[data-slot="form-dialog"]'))
    .toBeNull();
  await expect.poll(question).toBeNull();
});

test("OVL-33: on a phone the form is a bottom drawer: its footer sits on the keyboard and only its body scrolls", async () => {
  await page.viewport(390, 844);
  const keyboard = 336;
  const viewport = window.visualViewport!;
  const filler = document.createElement("div");
  filler.style.height = "3000px";
  document.body.append(filler);
  try {
    const screen = await render(
      <FormDialog defaultOpen title="New company" onSubmit={() => {}}>
        {Array.from({ length: 20 }, (_, i) => (
          <input
            key={i}
            aria-label={`Field ${i + 1}`}
            className="h-10 shrink-0"
          />
        ))}
      </FormDialog>,
    );
    const popup = () =>
      document.querySelector<HTMLElement>('[data-slot="form-dialog"]')!;
    await expect
      .poll(() => popup()?.dataset.swipeDirection, { timeout: 3000 })
      .toBe("down");
    const last = screen.getByRole("textbox", { name: "Field 20" });
    (last.element() as HTMLElement).focus({ preventScroll: true });

    // The keyboard comes up: the visual viewport shrinks, the layout viewport doesn't.
    Object.defineProperty(viewport, "height", {
      configurable: true,
      get: () => window.innerHeight - keyboard,
    });
    viewport.dispatchEvent(new Event("resize"));

    const top = window.innerHeight - keyboard;
    const box = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect();
    const footer = '[data-slot="form-dialog-footer"]';
    await expect
      .poll(() => Math.round(box(footer).bottom))
      .toBeLessThanOrEqual(top);
    expect(box(footer).bottom).toBeGreaterThan(top - 24);
    // The field being typed in scrolled up over the footer, inside the body.
    const body = document.querySelector<HTMLElement>(
      '[data-slot="form-dialog-body"]',
    )!;
    await expect
      .poll(() => last.element().getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(box(footer).top);
    expect(body.scrollTop).toBeGreaterThan(0);
    expect(box('[data-slot="drawer-title"]').top).toBeGreaterThan(0);

    // The page behind it stays put, even once the body has no more to scroll.
    body.scrollTop = body.scrollHeight;
    await userEvent.wheel(body, { delta: { y: 600 } });
    expect(window.scrollY).toBe(0);
  } finally {
    delete (viewport as unknown as { height?: number }).height;
    filler.remove();
  }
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

test("a dialog opened from a drawer returns focus to its opener in the drawer", async () => {
  await page.viewport(1280, 900);
  const screen = await render(
    <Drawer swipeDirection="right" defaultOpen>
      <DrawerContent>
        <DrawerTitle>New company</DrawerTitle>
        <DrawerBody>
          <ResponsiveDialog>
            <ResponsiveDialogTrigger render={<Button />}>
              Choose a file
            </ResponsiveDialogTrigger>
            <ResponsiveDialogContent>
              <ResponsiveDialogTitle>Files</ResponsiveDialogTitle>
              <input aria-label="Find a file" />
            </ResponsiveDialogContent>
          </ResponsiveDialog>
        </DrawerBody>
      </DrawerContent>
    </Drawer>,
  );
  const opener = screen.getByRole("button", { name: "Choose a file" });
  const element = opener.element();
  await opener.click();
  await expect
    .element(screen.getByRole("textbox", { name: "Find a file" }))
    .toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(element);
  await expect
    .element(screen.getByRole("dialog", { name: "New company" }))
    .toBeVisible();
});

test("the phone form asks about dirty input, and the drawer form honours every root prop it takes", async () => {
  await page.viewport(390, 844);
  const question = () => document.querySelector('[data-slot="confirm-dialog"]');
  const phone = await render(
    <ResponsiveDialog defaultOpen dirty>
      <ResponsiveDialogContent>
        <ResponsiveDialogTitle>New field</ResponsiveDialogTitle>
        <input aria-label="Name" />
      </ResponsiveDialogContent>
    </ResponsiveDialog>,
  );
  await expect
    .element(phone.getByRole("textbox", { name: "Name" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(question).not.toBeNull();
  await phone.unmount();

  const done = vi.fn();
  const onOpenChange = vi.fn();
  await page.viewport(1280, 900);
  const form = await render(
    <FormDialog
      title="New company"
      trigger={<Button />}
      triggerChildren="New company"
      disablePointerDismissal
      onOpenChange={onOpenChange}
      onOpenChangeComplete={done}
      onSubmit={() => {}}
    >
      <input aria-label="Name" />
    </FormDialog>,
  );
  await form.getByRole("button", { name: "New company" }).click();
  await vi.waitFor(() => expect(done).toHaveBeenLastCalledWith(true));
  await page.elementLocator(document.body).click({
    position: { x: 8, y: 400 },
    force: true,
  });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
  await expect
    .element(form.getByRole("dialog", { name: "New company" }))
    .toBeVisible();
});
