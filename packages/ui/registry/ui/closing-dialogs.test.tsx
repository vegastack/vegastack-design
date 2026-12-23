import * as React from "react";
import { render } from "vitest-browser-react";
import {
  afterEach,
  beforeEach,
  expect,
  onTestFinished,
  test,
  vi,
} from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogTitle,
} from "./alert-dialog";
import { ConfirmDialog } from "./confirm-dialog";
import { DeckPresenter } from "./deck-preview";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog";
import { Drawer, DrawerContent, DrawerTitle } from "./drawer";
import { FormDialog } from "./responsive-dialog";
// The real CSS: without it the popup covers nothing, and a pointer press lands anywhere.
import "../../test/geometry.css";

// The exit is held open, and a drawer in its place, so every press below lands on the closing popup.
let slow: HTMLStyleElement;
beforeEach(() => {
  slow = document.createElement("style");
  slow.textContent = `@keyframes closing-test { to { opacity: 0.5 } }
    [role$="dialog"][data-closed] { animation: closing-test 30s !important; transform: none !important }`;
  document.head.append(slow);
});
afterEach(() => slow.remove());

const popup = () =>
  document.querySelector<HTMLElement>('[role$="dialog"][data-closed]');
const closing = () => expect.poll(popup).not.toBeNull();
/** Every way to start the action: a native click (assistive tech), the pointer, Enter and Space. */
async function pressAll(button: HTMLElement) {
  button.click();
  await userEvent.click(button, { force: true });
  button.focus();
  await userEvent.keyboard("{Enter}");
  button.focus();
  await userEvent.keyboard(" ");
}

type Hosted = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  run: () => void;
};
const act = (run: () => void) => (
  <button data-testid="act" onClick={run}>
    Set password
  </button>
);
const parts: Record<string, (props: Hosted) => React.ReactNode> = {
  Dialog: ({ run, ...root }) => (
    <Dialog {...root}>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        {act(run)}
      </DialogContent>
    </Dialog>
  ),
  "Dialog, not modal": ({ run, ...root }) => (
    <Dialog {...root} modal={false}>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        {act(run)}
      </DialogContent>
    </Dialog>
  ),
  AlertDialog: ({ run, ...root }) => (
    <AlertDialog {...root}>
      <AlertDialogContent>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogAction data-testid="act" onClick={run}>
          Go
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  ),
  Drawer: ({ run, ...root }) => (
    <Drawer {...root}>
      <DrawerContent>
        <DrawerTitle>Title</DrawerTitle>
        {act(run)}
      </DrawerContent>
    </Drawer>
  ),
  "Drawer, not modal": ({ run, ...root }) => (
    <Drawer {...root} modal={false}>
      <DrawerContent>
        <DrawerTitle>Title</DrawerTitle>
        {act(run)}
      </DrawerContent>
    </Drawer>
  ),
};

for (const [name, Part] of Object.entries(parts)) {
  test(`${name}: nothing in it can be pressed while it closes, and it works again when reopened`, async () => {
    const run = vi.fn();
    let setOpen: (open: boolean) => void = () => {};
    function Host() {
      const [open, set] = React.useState(true);
      setOpen = set;
      return <Part open={open} onOpenChange={set} run={run} />;
    }
    await render(<Host />);
    const button = page.getByTestId("act").element() as HTMLElement;
    await userEvent.keyboard("{Escape}");
    await closing();
    await pressAll(button);
    expect(run).not.toHaveBeenCalled();

    // Opened again before the exit ended: the same popup is live.
    setOpen(true);
    await expect.poll(popup).toBeNull();
    (page.getByTestId("act").element() as HTMLElement).click();
    expect(run).toHaveBeenCalledOnce();
  });
}

test("DeckPresenter: no key or press turns a slide while it closes", async () => {
  // Windowed: a real full screen belongs to the whole browser, not to this test.
  const ask = vi
    .spyOn(Element.prototype, "requestFullscreen")
    .mockResolvedValue();
  onTestFinished(() => ask.mockRestore());
  const turned = vi.fn();
  function Host() {
    const [open, setOpen] = React.useState(true);
    return (
      <DeckPresenter
        slides={[{ title: "One" }, { title: "Two" }, { title: "Three" }]}
        name="deck.pptx"
        open={open}
        onOpenChange={setOpen}
        onSlideChange={turned}
      />
    );
  }
  await render(<Host />);
  const next = page.getByRole("button", { name: "Next slide" }).element();
  // The keys are the presentation's once it has the focus.
  await expect
    .poll(() =>
      next.closest('[role="dialog"]')?.contains(document.activeElement),
    )
    .toBe(true);
  await userEvent.keyboard("{ArrowRight}");
  expect(turned).toHaveBeenCalledOnce();
  await userEvent.keyboard("{Escape}");
  await closing();
  await pressAll(next as HTMLElement);
  await userEvent.keyboard("{ArrowRight}");
  popup()!
    .querySelector<HTMLElement>('[data-slot="deck-presenter-stage"]')!
    .click();
  expect(turned).toHaveBeenCalledOnce();
});

test("a chord passes while it closes, and Ctrl+Enter still submits nothing", async () => {
  const keys: string[] = [];
  await render(
    <Dialog defaultOpen>
      <DialogContent onKeyDown={(event) => keys.push(event.key)}>
        <DialogTitle>Title</DialogTitle>
        <input aria-label="Name" />
      </DialogContent>
    </Dialog>,
  );
  const field = page.getByLabelText("Name").element() as HTMLElement;
  await userEvent.keyboard("{Escape}");
  await closing();
  keys.length = 0;
  const press = (key: string, chord: KeyboardEventInit) =>
    field.dispatchEvent(
      new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
        ...chord,
      }),
    );
  expect(press("c", { ctrlKey: true })).toBe(true);
  expect(press("k", { metaKey: true })).toBe(true);
  expect(press("Enter", { ctrlKey: true })).toBe(false);
  expect(press("Enter", { metaKey: true })).toBe(false);
  expect(press("c", {})).toBe(false);
  expect(keys).toEqual(["c", "k"]);
});

test("FormDialog: Create and Enter in a field do nothing while it closes", async () => {
  const onSubmit = vi.fn();
  await render(
    <FormDialog defaultOpen title="New page" onSubmit={onSubmit}>
      <input aria-label="Name" />
    </FormDialog>,
  );
  const field = page.getByLabelText("Name").element() as HTMLElement;
  const create = page
    .getByRole("button", { name: "Create" })
    .element() as HTMLElement;
  field.focus();
  await userEvent.keyboard("{Escape}");
  await closing();
  field.focus();
  await userEvent.keyboard("{Enter}");
  await pressAll(create);
  expect(onSubmit).not.toHaveBeenCalled();
});

test("ConfirmDialog: cancelled, its button does nothing; confirmed, it runs once", async () => {
  const onConfirm = vi.fn(async () => {});
  const dialog = (key: string) => (
    <ConfirmDialog
      key={key}
      defaultOpen
      verb="Delete"
      name="Q3 plan"
      description="It moves to Trash for 30 days."
      onConfirm={onConfirm}
    />
  );
  const button = () =>
    document.querySelector<HTMLElement>("[data-slot=confirm-dialog-confirm]")!;
  const screen = await render(dialog("cancelled"));
  await userEvent.keyboard("{Escape}");
  await closing();
  await pressAll(button());
  expect(onConfirm).not.toHaveBeenCalled();

  await screen.rerender(dialog("confirmed"));
  await expect.poll(popup).toBeNull();
  button().click();
  expect(onConfirm).toHaveBeenCalledOnce();
  // The first moment after the success, before the browser could paint the closing dialog.
  for (let i = 0; i < 20; i++) {
    await Promise.resolve();
    button().click();
  }
  await closing();
  await pressAll(button());
  expect(onConfirm).toHaveBeenCalledOnce();
});

test("a nested dialog that closes leaves the one under it working, and focus goes back", async () => {
  const outer = vi.fn();
  const inner = vi.fn();
  await render(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Outer</DialogTitle>
        <button data-testid="outer" onClick={outer}>
          Outer action
        </button>
        <Dialog>
          <DialogTrigger data-testid="open-inner">Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Inner</DialogTitle>
            <button data-testid="inner" onClick={inner}>
              Inner action
            </button>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>,
  );
  const opener = page.getByTestId("open-inner").element() as HTMLElement;
  opener.focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByTestId("inner")).toBeInTheDocument();
  const innerButton = page.getByTestId("inner").element() as HTMLElement;
  await userEvent.keyboard("{Escape}");
  await closing();
  innerButton.click();
  expect(inner).not.toHaveBeenCalled();
  (page.getByTestId("outer").element() as HTMLElement).click();
  expect(outer).toHaveBeenCalledOnce();
  // The exit ends, and focus returns to what opened it.
  slow.remove();
  await expect.poll(() => document.activeElement).toBe(opener);
});
