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

test("OVL-33: a save on its way traps nobody: every way out asks, and only a second submit is blocked", async () => {
  let fail: () => void = () => {};
  let land: () => void = () => {};
  const onSubmit = vi.fn();
  function NewCompany() {
    const [open, setOpen] = React.useState(false);
    const [pending, setPending] = React.useState(false);
    const [typed, setTyped] = React.useState("");
    const [error, setError] = React.useState("");
    return (
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="New company"
        trigger={<Button />}
        triggerChildren="New company"
        dirty={typed !== ""}
        pending={pending}
        error={error}
        onSubmit={async () => {
          onSubmit();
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
        <input
          aria-label="Name"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
      </FormDialog>
    );
  }
  await page.viewport(1280, 900);
  const screen = await render(<NewCompany />);
  await screen.getByRole("button", { name: "New company" }).click();
  const name = screen.getByRole("textbox", { name: "Name" });
  await name.fill("Acme");
  await userEvent.keyboard("{Enter}");
  const create = screen.getByRole("button", { name: "Create" });
  await expect.element(create).toBeDisabled();
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledOnce();

  const question = () => document.querySelector('[data-slot="confirm-dialog"]');
  const press = (selector: string) =>
    document.querySelector<HTMLElement>(selector)!.click();
  const keepEditing = () =>
    [...question()!.querySelectorAll("button")]
      .find((button) => button.textContent === "Keep editing")!
      .click();
  for (const leave of [
    () => userEvent.keyboard("{Escape}"),
    () => press('[data-slot="drawer-close"]'),
    () => press('[data-slot="drawer-dismiss"]'),
    () => {
      const backdrop = document.querySelector('[data-slot="drawer-overlay"]')!;
      for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"])
        backdrop.dispatchEvent(
          new PointerEvent(type, { bubbles: true, cancelable: true }),
        );
      (backdrop as HTMLElement).click();
    },
  ]) {
    await leave();
    await expect.poll(question).not.toBeNull();
    keepEditing();
    await expect.poll(question).toBeNull();
    await expect.element(name).toHaveValue("Acme");
  }

  // A save that fails has lost nothing.
  fail();
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't save. Try again.");
  await expect.element(name).toHaveValue("Acme");
  await expect.element(create).toBeEnabled();

  // One that lands closes the form, and the question with it.
  await create.click();
  await expect.element(create).toBeDisabled();
  await userEvent.keyboard("{Escape}");
  await expect.poll(question).not.toBeNull();
  land();
  await expect
    .poll(() => document.querySelector('[data-slot="form-dialog"]'))
    .toBeNull();
  await expect.poll(question).toBeNull();

  // And one that never answers can be left.
  await screen.getByRole("button", { name: "New company" }).click();
  await userEvent.click(create);
  await userEvent.keyboard("{Escape}");
  await expect.poll(question).not.toBeNull();
  [...question()!.querySelectorAll("button")]
    .find((button) => button.textContent === "Discard")!
    .click();
  await expect
    .poll(() => document.querySelector('[data-slot="form-dialog"]'))
    .toBeNull();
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

test.each(["drawer", "dialog"] as const)(
  "FormDialog: a %s on its way out submits nothing, by its button or Enter, and one opened again does",
  async (layout) => {
    await page.viewport(1280, 900);
    // A long exit, so the press lands inside it.
    const slow = document.createElement("style");
    slow.textContent =
      "[data-slot=form-dialog][data-ending-style]{transition:opacity 2s!important;opacity:0}";
    document.head.append(slow);
    const onSubmit = vi.fn();
    try {
      // Uncontrolled: only the dialog knows that it is closing.
      const screen = await render(
        <FormDialog
          layout={layout}
          title="New company"
          trigger={<Button />}
          triggerChildren="New"
          onSubmit={onSubmit}
        >
          <input aria-label="Name" />
        </FormDialog>,
      );
      const trigger = screen.getByRole("button", { name: "New", exact: true });
      const popup = (state: string) =>
        expect
          .poll(() =>
            document.querySelector(`[data-slot=form-dialog][${state}]`),
          )
          .not.toBeNull();
      const field = () =>
        document.querySelector<HTMLInputElement>("[aria-label=Name]")!;
      const create = () =>
        document.querySelector<HTMLElement>(
          "[data-slot=form-dialog] [type=submit]",
        )!;
      await trigger.click();
      await popup("data-open");
      await userEvent.keyboard("{Escape}");
      await popup("data-ending-style");
      create().click();
      field().focus();
      await userEvent.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      await popup("data-ending-style");
      trigger
        .element()
        .dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await popup("data-open");
      create().click();
      expect(onSubmit).toHaveBeenCalledOnce();
    } finally {
      slow.remove();
    }
  },
);

test.each([
  ["dialog", 1024, "dialog-close"],
  ["phone drawer", 390, "drawer-dismiss"],
])(
  "closeDisabled holds the ✕ of a %s: off to a reader, no press, the focus where it was; Escape is still the host's",
  async (_, width, slot) => {
    await page.viewport(width, 800);
    const onOpenChange = vi.fn();
    const dialog = (closeDisabled?: boolean) => (
      <ResponsiveDialog open onOpenChange={(open) => onOpenChange(open)}>
        <ResponsiveDialogContent closeDisabled={closeDisabled}>
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle>Rename page</ResponsiveDialogTitle>
          </ResponsiveDialogHeader>
          <input aria-label="Name" />
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    );
    const screen = await render(dialog(true));
    const x = screen.getByRole("button", { name: "Close" });
    await expect.element(x).toHaveAttribute("data-slot", slot);
    await expect.element(x).toHaveAttribute("aria-disabled", "true");
    const field = screen.getByRole("textbox", { name: "Name" });
    await field.click();
    await userEvent.click(x, { force: true });
    await expect.element(field).toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();

    // Held while it has the focus: it keeps it, and a key on it does nothing.
    await screen.rerender(dialog());
    await expect.element(x).not.toHaveAttribute("aria-disabled", "true");
    (x.element() as HTMLElement).focus();
    await screen.rerender(dialog(true));
    await userEvent.keyboard("{Enter} ");
    await expect.element(x).toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange.mock.calls).toEqual([[false]]);

    await screen.rerender(dialog());
    await expect.element(x).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    expect(onOpenChange.mock.calls).toEqual([[false], [false]]);
  },
);

test.each([
  ["drawer", 1024],
  ["dialog", 1024],
  ["drawer", 390],
  ["dialog", 390],
] as const)(
  "FormDialog closeDisabled: in a %s at %ipx neither the ✕ nor Cancel closes it; without it both do",
  async (layout, width) => {
    await page.viewport(width, 800);
    const onOpenChange = vi.fn();
    const form = (closeDisabled?: boolean) => (
      <FormDialog
        open
        onOpenChange={(open) => onOpenChange(open)}
        layout={layout}
        title="New company"
        onSubmit={() => {}}
        closeDisabled={closeDisabled}
      >
        <input aria-label="Name" />
      </FormDialog>
    );
    const screen = await render(form(true));
    await expect
      .element(screen.getByRole("textbox", { name: "Name" }))
      .toBeVisible();
    // On a phone the ✕ stands in for Cancel, which isn't drawn.
    const ways = () =>
      ["Close", "Cancel"].flatMap((name) =>
        screen
          .getByRole("button", { name, exact: true })
          .elements()
          .filter((way) => way.getClientRects().length > 0),
      ) as HTMLElement[];
    expect(ways().length).toBeGreaterThan(0);
    for (const way of ways()) {
      expect(way.getAttribute("aria-disabled")).toBe("true");
      way.click();
    }
    expect(onOpenChange).not.toHaveBeenCalled();
    await screen.rerender(form());
    for (const way of ways()) way.click();
    expect(onOpenChange).toHaveBeenCalledTimes(ways().length);
  },
);
