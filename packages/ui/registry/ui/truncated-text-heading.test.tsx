import "../../test/geometry.css";

import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { afterEach, expect, test } from "vitest";
import { TruncatedText } from "./truncated-text";

// These tests hover and click: the pointer goes back to a far corner, so the next file starts
// with nothing under it.
afterEach(async () => {
  const corner = document.createElement("div");
  corner.style.cssText =
    "position:fixed;right:0;bottom:0;width:8px;height:8px;";
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
});

// Negative tracking is taken off the last letter's width too, so a clip box as wide as its text
// cuts that letter. The box has to reach past the text by at least the tracking, and never past
// its parent, which would then scroll sideways.
test.each([
  ["one line", 1, "text-page-title"],
  ["a clamp", 2, "text-page-title"],
  ["the tightest size", 1, "text-5xl"],
])(
  "a heading's last letter is inside the clip box: %s",
  async (_, lines, size) => {
    const screen = await render(
      <>
        <div className="flex">
          <h1 className={size}>
            <TruncatedText lines={lines}>Snags</TruncatedText>
          </h1>
        </div>
        <div data-testid="narrow" className="w-48 overflow-auto">
          <h2 className={size}>
            <TruncatedText lines={lines}>
              Snags of every floor in the tower
            </TruncatedText>
          </h2>
        </div>
      </>,
    );
    const heading = screen.getByRole("heading", { level: 1 }).element();
    const box = heading.querySelector('[data-slot="truncated-text"]')!;
    const range = document.createRange();
    range.selectNodeContents(box.firstChild!);
    const text = range.getBoundingClientRect();
    const tracking = -parseFloat(getComputedStyle(box).letterSpacing);

    expect(tracking).toBeGreaterThan(0);
    expect(box.getBoundingClientRect().right - text.right).toBeGreaterThan(
      tracking,
    );
    expect(text.left).toBeCloseTo(heading.getBoundingClientRect().left, 1);
    const narrow = screen.getByTestId("narrow").element();
    expect(narrow.scrollWidth).toBe(narrow.clientWidth);
  },
);

// A title renamed in place: rich content keeps its wrapper (it stays mounted), and the heading's
// end room holds with it. Cut and back, nothing scrolls sideways; closed, its last letter shows.
test("a heading with an editor inside keeps it across the cut, never scrolls sideways, and its last letter shows after", async () => {
  const name = "Snags of every floor in the tower";
  function Title() {
    const [open, setOpen] = React.useState(true);
    return open ? (
      <input
        aria-label="Name"
        defaultValue="Snags"
        className="w-full min-w-0"
        onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
      />
    ) : (
      <span>{name}</span>
    );
  }
  function Host({ width }: { width: string }) {
    return (
      <div data-testid="frame" className="overflow-auto" style={{ width }}>
        <h1 className="text-page-title">
          <TruncatedText lines={2} focusable>
            <Title />
          </TruncatedText>
        </h1>
      </div>
    );
  }
  const screen = await render(<Host width="640px" />);
  const input = screen.getByRole("textbox", { name: "Name" });
  await userEvent.click(input);
  await userEvent.type(input, " of every floor");
  const node = input.element() as HTMLInputElement;
  const frame = () => screen.getByTestId("frame").element();
  for (const width of ["120px", "640px", "120px"]) {
    await screen.rerender(<Host width={width} />);
    expect(screen.getByRole("textbox", { name: "Name" }).element()).toBe(node);
    expect(node.value).toBe("Snags of every floor");
    expect(document.activeElement).toBe(node);
    expect(frame().scrollWidth).toBe(frame().clientWidth);
  }
  await screen.rerender(<Host width="640px" />);
  await userEvent.keyboard("{Enter}");
  const heading = screen.getByRole("heading", { level: 1 }).element();
  const box = heading.querySelector('[data-slot="truncated-text"]')!;
  const span = box.querySelector("span")!;
  await expect.poll(() => span.textContent).toBe(name);
  const range = document.createRange();
  range.selectNodeContents(span.firstChild!);
  const tracking = -parseFloat(getComputedStyle(box).letterSpacing);
  expect(
    box.getBoundingClientRect().right - range.getBoundingClientRect().right,
  ).toBeGreaterThan(tracking);
  expect(frame().scrollWidth).toBe(frame().clientWidth);
});
