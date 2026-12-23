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
    title,
    description,
    children,
  }: {
    title?: string;
    description: string;
    children?: React.ReactNode;
  }) => (
    <ConfirmDialog
      defaultOpen
      verb="Delete"
      name="Q3 plan"
      title={title}
      destructive
      description={description}
    >
      {children}
    </ConfirmDialog>
  ),
  AlertDialog: ({
    title = "Delete Q3 plan?",
    description,
    children,
  }: {
    title?: string;
    description: string;
    children?: React.ReactNode;
  }) => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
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

/** Scrolls what holds `rect` until it stands in the middle, as a person would. */
function scrollTo(from: Element, rect: () => DOMRect) {
  for (
    let at: Element | null = from;
    at && at !== document.body;
    at = at.parentElement
  ) {
    if (at.scrollHeight <= at.clientHeight) continue;
    if (!/auto|scroll/.test(getComputedStyle(at).overflowY)) continue;
    const box = at.getBoundingClientRect();
    at.scrollTop += rect().top - (box.top + at.clientHeight / 2);
  }
}
/** The words of an element nobody can bring into view. */
function unreadable(element: Element) {
  const text = element.firstChild as Text;
  return text.data.split(" ").reduce<{ at: number; lost: string[] }>(
    ({ at, lost }, word) => {
      const range = document.createRange();
      range.setStart(text, at);
      range.setEnd(text, at + word.length);
      const rect = () => range.getBoundingClientRect();
      scrollTo(element, rect);
      const box = rect();
      const over = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      const seen =
        box.top >= 0 && box.bottom <= window.innerHeight && over === element;
      return { at: at + word.length + 1, lost: seen ? lost : [...lost, word] };
    },
    { at: 0, lost: [] },
  ).lost;
}
const retire =
  "Pages that use it keep what they show today and stop updating. People who follow it get no more news, and its history stays for 90 days.";
const shortTitle = "Retire Weekly numbers?";
const longTitle = `Retire ${"the numbers every area lead reads on Monday, ".repeat(7)}now?`;

for (const [label, width, height, root, name] of [
  ["200% text on a phone", 390, 844, 32, shortTitle],
  ["480×270", 480, 270, 16, shortTitle],
  ["195×422", 195, 422, 16, shortTitle],
  ["360×300", 360, 300, 16, shortTitle],
  ["a 330-character title at 375×553", 375, 553, 16, longTitle],
] as const)
  for (const [part, Question] of Object.entries(asked))
    test(`${part}, ${label}: every word of the title, the text and the option can be read, and both buttons reached`, async () => {
      await size(width, height);
      document.documentElement.style.fontSize = `${root}px`;
      onTestFinished(() => {
        document.documentElement.style.removeProperty("font-size");
      });
      await render(
        <Question
          title={name}
          description="The dashboard goes, and the numbers behind it are kept."
        >
          <p data-testid="option">{retire}</p>
        </Question>,
      );
      await expect.poll(popup).not.toBeNull();
      await expect
        .poll(() => popup().contains(document.activeElement))
        .toBe(true);
      // Settled in its place, it opens at its title.
      await expect
        .poll(() => {
          const box = popup().getBoundingClientRect();
          return (
            parseFloat(getComputedStyle(document.documentElement).fontSize) ===
              root &&
            popup().getAnimations().length === 0 &&
            popup().scrollTop === 0 &&
            title().getBoundingClientRect().top >= box.top &&
            box.top >= 0 &&
            box.bottom <= window.innerHeight
          );
        })
        .toBe(true);

      const option = popup().querySelector("[data-testid=option]")!;
      // As much of the option at once as is worth reading, never a slit.
      await expect
        .poll(() => {
          scrollTo(option, () => option.getBoundingClientRect());
          const all = popup().getBoundingClientRect();
          const box = option
            .closest('[data-slot$="-dialog-body"]')!
            .getBoundingClientRect();
          return Math.min(box.bottom, all.bottom) - Math.max(box.top, all.top);
        })
        .toBeGreaterThan(56);
      await expect
        .poll(() =>
          [
            title(),
            popup().querySelector('[data-slot$="-dialog-description"]')!,
            option,
          ].flatMap(unreadable),
        )
        .toEqual([]);
      for (const button of buttons()) {
        scrollTo(button, () => button.getBoundingClientRect());
        await expect.poll(() => inView(button)).toBe(true);
      }
    });

test("a one-line body gets no empty space, however low the window", async () => {
  await size(480, 900);
  const { AlertDialog: Question } = asked;
  await render(
    <Question description="The dashboard goes, and the numbers behind it are kept.">
      <p>Nobody follows it.</p>
    </Question>,
  );
  await expect.poll(popup).not.toBeNull();
  await expect.poll(() => popup().clientHeight).toBeGreaterThan(100);
  expect(popup().hasAttribute("data-cramped")).toBe(false);
  const whole = popup().scrollHeight;
  expect(popup().clientHeight).toBe(whole);
  // Only the room under it is short: it stays as it was, its buttons in view.
  await page.viewport(480, whole + 10);
  await expect.poll(() => popup().clientHeight).toBe(whole - 8);
  expect(popup().scrollHeight).toBe(whole - 8);
  expect(popup().hasAttribute("data-cramped")).toBe(false);
  await page.viewport(480, 240);
  await expect.poll(() => popup().clientHeight).toBeLessThan(whole);
  await expect.poll(() => popup().scrollHeight).toBe(whole);
  // With room again, it is as it was.
  await page.viewport(480, 900);
  await expect.poll(() => popup().clientHeight).toBe(whole);
  await expect.poll(() => popup().hasAttribute("data-cramped")).toBe(false);
});

test("a header, a body and a footer in a Fragment are laid out as those straight inside", async () => {
  await size(390, 700);
  const parts = (count: number) => (
    <AlertDialog open>
      <AlertDialogContent>
        <>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Q3 plan?</AlertDialogTitle>
          </AlertDialogHeader>
          <>
            {count > 1 ? <p>First of all.</p> : null}
            {rows}
          </>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </>
      </AlertDialogContent>
    </AlertDialog>
  );
  const screen = await render(parts(1));
  await expect.poll(popup).not.toBeNull();
  await alwaysInView();
  const last = popup().querySelector("li:last-child")!;
  last.scrollIntoView({ block: "nearest" });
  await expect.poll(() => inView(last)).toBe(true);
  await alwaysInView();
  const cancel = buttons()[0];
  await screen.rerender(parts(2));
  await expect.element(screen.getByText("First of all.")).toBeInTheDocument();
  expect(buttons()[0]).toBe(cancel);
});

test("a window too low for that scrolls as a whole, and its text and buttons can all be reached", async () => {
  await size(320, 240);
  await render(asked.ConfirmDialog({ description: essay }));
  await expect.poll(popup).not.toBeNull();
  const text = popup().querySelector("p")!;
  await expect
    .poll(() => text.scrollHeight - text.clientHeight)
    .toBeLessThanOrEqual(1);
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

test("large text over a phone's keyboard: the whole question scrolls, and the field being typed in stays in view", async () => {
  await size(390, 844);
  document.documentElement.style.fontSize = "32px";
  const viewport = window.visualViewport!;
  onTestFinished(() => {
    document.documentElement.style.removeProperty("font-size");
    delete (viewport as { height?: number }).height;
  });
  const { ConfirmDialog: Question } = asked;
  const screen = await render(
    <Question description="For good.">
      <p>{retire}</p>
      <input aria-label="Reason" className="h-9" />
    </Question>,
  );
  const field = screen.getByRole("textbox", { name: "Reason" });
  await expect.element(field).toBeInTheDocument();
  // Opened, its own focus included, before the person taps the field.
  await expect
    .poll(
      () =>
        popup().contains(document.activeElement) &&
        popup().getAnimations().length === 0,
    )
    .toBe(true);
  (field.element() as HTMLElement).focus();
  Object.defineProperty(viewport, "height", {
    configurable: true,
    get: () => window.innerHeight - 336,
  });
  viewport.dispatchEvent(new Event("resize"));
  await expect
    .poll(
      () => {
        const box = field.element().getBoundingClientRect();
        return box.top >= 0 && box.bottom <= window.innerHeight - 336;
      },
      { timeout: 5000 },
    )
    .toBe(true);
  // And when the text over it grows, as with an error or a late answer.
  popup().querySelector("p")!.append(` ${essay}`);
  await expect
    .poll(
      () => {
        const box = field.element().getBoundingClientRect();
        return (
          popup().scrollHeight > 1000 &&
          box.top >= 0 &&
          box.bottom <= window.innerHeight - 336
        );
      },
      { timeout: 5000 },
    )
    .toBe(true);
});

for (const [name, Question] of Object.entries(asked))
  test(`${name}: opens on Cancel, never on a name in it that shows its card on focus; a field it asks to fill in comes first`, async () => {
    await size(1024, 768);
    const card = vi.fn();
    // An input that is a button is no field to fill in.
    const names = (
      <>
        <button type="button" onFocus={card}>
          Priya Shah
        </button>
        <input type="submit" value="Delete all" onFocus={card} />
      </>
    );
    const screen = await render(
      <Question description="They keep their access.">{names}</Question>,
    );
    await expect.poll(() => document.activeElement?.textContent).toBe("Cancel");
    await screen.unmount();
    const asks = await render(
      <Question description="They keep their access.">
        {names}
        <input aria-label="Reason" />
      </Question>,
    );
    await expect
      .element(asks.getByRole("textbox", { name: "Reason" }))
      .toHaveFocus();
    expect(card).not.toHaveBeenCalled();
  });
