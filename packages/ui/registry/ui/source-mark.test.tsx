import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { SourceMark, SourcePopover } from "./source-mark";

const SOURCES = [
  {
    kind: "web" as const,
    label: "abc.in",
    href: "https://abc.in/contact",
    date: "2026-12-03T10:00:00Z",
    quote: "Head office: Baner, Pune",
  },
  {
    kind: "email" as const,
    label: "Email of 3 Dec",
    date: "2026-12-03T10:00:00Z",
  },
];

test("who filled it and how sure, then each source with its date and quote", async () => {
  const screen = await render(
    <SourcePopover by="Sales agent" confidence="medium" sources={SOURCES} />,
  );
  await expect
    .element(screen.getByText("Medium confidence"))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="source-popover-head"]')!
      .textContent,
  ).toBe("Sales agent · Medium confidence");
  const boxes = screen.container.querySelectorAll(
    '[data-slot="source-popover-source"]',
  );
  expect(boxes).toHaveLength(2);
  expect(boxes[0]!.querySelector('[data-slot="site-icon"]')).not.toBeNull();
  expect(
    boxes[0]!.querySelector('[data-slot="source-popover-quote"]')!.className,
  ).toContain("italic");
  // The host left the second source's quote out: no quote line.
  expect(
    boxes[1]!.querySelector('[data-slot="source-popover-quote"]'),
  ).toBeNull();
  expect(screen.container.textContent).not.toContain("Provenance");
  await expectNoA11yViolations(screen.container);
});

test("loading shows two lines; an error one line; no sources only the first line", async () => {
  const screen = await render(<SourcePopover by="Sales agent" loading />);
  expect(
    screen.container.querySelectorAll('[data-slot="skeleton"]'),
  ).toHaveLength(2);
  await screen.rerender(<SourcePopover by="Sales agent" error />);
  await expect
    .element(screen.getByText("Couldn't load the source."))
    .toBeInTheDocument();
  await screen.rerender(<SourcePopover by="Priya Shah" confidence="high" />);
  expect(screen.container.textContent).toBe("Priya Shah · High confidence");
});

test("the mark is a button named Source that opens the card on focus", async () => {
  const screen = await render(
    <p>
      Pune <SourceMark by="Sales agent" confidence="low" sources={SOURCES} />
    </p>,
  );
  await expectNoA11yViolations(screen.container);
  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Source" }))
    .toHaveFocus();
  await expect.element(screen.getByText("Low confidence")).toBeVisible();
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** A touch screen: `(pointer: coarse)` matches. */
function coarsePointer() {
  const real = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) =>
    query === "(pointer: coarse)"
      ? ({
          matches: true,
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        } as MediaQueryList)
      : real(query),
  );
}

test("on touch a tap opens the card as a popover; a second tap and Escape close it", async () => {
  coarsePointer();
  const screen = await render(
    <p>
      Pune <SourceMark by="Sales agent" confidence="low" sources={SOURCES} />
    </p>,
  );
  const mark = screen.getByRole("button", { name: "Source" });
  await expect.element(mark).toHaveAttribute("aria-expanded", "false");
  await mark.click();
  await expect.element(mark).toHaveAttribute("aria-expanded", "true");
  const controls = mark.element().getAttribute("aria-controls");
  expect(controls).toBeTruthy();
  expect(document.getElementById(controls!)?.textContent).toContain(
    "Low confidence",
  );
  await expectNoA11yViolations(document.body);
  await mark.click();
  await expect.element(mark).toHaveAttribute("aria-expanded", "false");
  // By keyboard: Enter opens, Escape closes.
  (mark.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(mark).toHaveAttribute("aria-expanded", "true");
  await userEvent.keyboard("{Escape}");
  await expect.element(mark).toHaveAttribute("aria-expanded", "false");
});
