import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import "../../test/geometry.css";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./alert-dialog";
import { ConfirmDialog } from "./confirm-dialog";

/** Both questions, in the real stylesheet: what a person can see and reach of a long one. */

const rows = (
  <ul>
    {Array.from({ length: 26 }, (_, i) => (
      <li key={i} className="h-8">
        Row {i + 1}
      </li>
    ))}
  </ul>
);
const essay = Array.from(
  { length: 60 },
  (_, i) => `Sentence ${i + 1} of what happens to the pages in it.`,
).join(" ");

const asked = {
  ConfirmDialog: ({
    description,
    children,
  }: {
    description: string;
    children?: React.ReactNode;
  }) => (
    <ConfirmDialog
      defaultOpen
      verb="Delete"
      name="Q3 plan"
      destructive
      description={description}
    >
      {children}
    </ConfirmDialog>
  ),
  AlertDialog: ({
    description,
    children,
  }: {
    description: string;
    children?: React.ReactNode;
  }) => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Q3 plan?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

const popup = () => document.querySelector<HTMLElement>("[role=alertdialog]")!;
const title = () => popup().querySelector("h2")!;
const buttons = () =>
  [...popup().querySelectorAll<HTMLElement>("button")].filter(
    (button) => button.getClientRects().length > 0,
  );
/** Whole, inside the window and with nothing drawn over its middle. */
const inView = (element: Element) => {
  const box = element.getBoundingClientRect();
  const over = document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2,
  );
  return (
    box.top >= 0 &&
    box.bottom <= window.innerHeight &&
    over !== null &&
    (element.contains(over) || over.contains(element))
  );
};
/** Polled: it slides up into its place as it opens. */
const alwaysInView = () =>
  expect
    .poll(() => [title(), ...buttons()].map(inView))
    .toEqual([true, true, true]);
const size = async (width: number, height: number) => {
  await page.viewport(width, height);
  onTestFinished(() => page.viewport(414, 896));
};

for (const [width, height] of [
  [667, 375],
  [844, 390],
  [390, 700],
  [320, 568],
  [568, 320],
  [1024, 600],
] as const)
  for (const [name, Question] of Object.entries(asked)) {
    test(`${name} at ${width}×${height}: with 26 rows the title and both buttons stay in view, and the rows scroll to the last`, async () => {
      await size(width, height);
      await render(<Question description="For good.">{rows}</Question>);
      await expect.poll(popup).not.toBeNull();
      await expect
        .poll(() => popup().contains(document.activeElement))
        .toBe(true);
      await alwaysInView();
      const last = popup().querySelector("li:last-child")!;
      expect(inView(last)).toBe(false);
      last.scrollIntoView({ block: "nearest" });
      await expect.poll(() => inView(last)).toBe(true);
      await alwaysInView();
    });

    test(`${name} at ${width}×${height}: a long text alone reads to its end by keyboard, under the title`, async () => {
      await size(width, height);
      await render(<Question description={essay} />);
      await expect.poll(popup).not.toBeNull();
      // It opens on Cancel, not on the text.
      await expect
        .poll(() => document.activeElement?.textContent)
        .toBe("Cancel");
      await alwaysInView();
      const text = popup().querySelector<HTMLElement>("p")!;
      await expect.poll(() => text.tabIndex).toBe(0);
      text.focus();
      await userEvent.keyboard("{End}");
      await expect
        .poll(() => Math.ceil(text.scrollTop + text.clientHeight + 1))
        .toBeGreaterThanOrEqual(text.scrollHeight);
      expect(text.clientHeight).toBeGreaterThan(40);
      await alwaysInView();
    });
  }

test("a window too low for that scrolls as a whole, and its text and buttons can all be reached", async () => {
  await size(320, 240);
  await render(asked.ConfirmDialog({ description: essay }));
  await expect.poll(popup).not.toBeNull();
  const text = popup().querySelector("p")!;
  expect(text.clientHeight).toBeGreaterThanOrEqual(text.scrollHeight - 1);
  for (const part of [title(), ...buttons()]) {
    part.scrollIntoView({ block: "nearest" });
    await expect.poll(() => inView(part)).toBe(true);
  }
});

test("what comes and goes between the header and the buttons never draws them anew", async () => {
  const { AlertDialog: Question } = asked;
  const screen = await render(<Question description="For good." />);
  await expect.poll(() => document.activeElement?.textContent).toBe("Cancel");
  const cancel = document.activeElement;
  await screen.rerender(
    <Question description="For good.">
      <p role="alert">Couldn’t delete it.</p>
    </Question>,
  );
  await expect.element(screen.getByRole("alert")).toBeVisible();
  expect(document.activeElement).toBe(cancel);
});

for (const [name, Question] of Object.entries(asked))
  for (const width of [390, 844]) {
    test(`${name} at ${width}: the field being typed in and both buttons stay over the phone's keyboard`, async () => {
      await size(width, 844);
      const keyboard = 336;
      const viewport = window.visualViewport!;
      onTestFinished(() => {
        delete (viewport as { height?: number }).height;
      });
      const screen = await render(
        <Question description="For good.">
          {rows}
          <input aria-label="Reason" className="h-9" />
        </Question>,
      );
      const field = screen.getByRole("textbox", { name: "Reason" });
      await expect.element(field).toBeInTheDocument();
      (field.element() as HTMLElement).focus();
      // The keyboard comes up: the visual viewport shrinks, the layout viewport doesn't.
      Object.defineProperty(viewport, "height", {
        configurable: true,
        get: () => window.innerHeight - keyboard,
      });
      viewport.dispatchEvent(new Event("resize"));
      const top = window.innerHeight - keyboard;
      await expect
        .poll(
          () =>
            [title(), field.element(), ...buttons()].every((part) => {
              const box = part.getBoundingClientRect();
              return box.top >= 0 && box.bottom <= top;
            }),
          { timeout: 5000 },
        )
        .toBe(true);
    });
  }

test("a sheet pulled down and opened again on its way out is back in its place", async () => {
  await size(390, 844);
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {});
  onTestFinished(() => void vi.restoreAllMocks());
  // A long exit, so the second opening lands inside it.
  const slow = document.createElement("style");
  slow.textContent =
    "[role=alertdialog][data-ending-style]{transition:opacity 3s!important;opacity:.5}";
  document.head.append(slow);
  onTestFinished(() => slow.remove());
  let open: (open: boolean) => void = () => {};
  function Page() {
    const [isOpen, setOpen] = React.useState(true);
    open = setOpen;
    return <ConfirmDialog open={isOpen} onOpenChange={setOpen} verb="Delete" />;
  }
  await render(<Page />);
  await expect.poll(popup).not.toBeNull();
  const sheet = popup();
  const grabber = sheet.querySelector("[data-slot=alert-dialog-grabber]")!;
  for (const [type, clientY] of [
    ["pointerdown", 100],
    ["pointermove", 400],
    ["pointerup", 400],
  ] as const)
    grabber.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 1,
        pointerType: "touch",
        clientY,
      }),
    );
  await expect.poll(() => sheet.hasAttribute("data-closed")).toBe(true);
  // Two frames: it still leaves from where the finger let go.
  await new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done)),
  );
  expect(sheet.style.translate).toBe("0px 300px");
  React.act(() => open(true));
  await expect.poll(() => sheet.hasAttribute("data-open")).toBe(true);
  expect(popup()).toBe(sheet);
  await expect.poll(() => sheet.style.translate).toBe("");
});
