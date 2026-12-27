import "../../test/geometry.css";

import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { TruncatedText } from "./truncated-text";

// Negative tracking is taken off the last letter's width too, so a clip box as wide as its text
// cuts that letter. The box has to reach past the text by at least the tracking, and the heading
// must not grow by it.
test.each([
  ["one line", 1, "text-page-title"],
  ["a clamp", 2, "text-page-title"],
  ["the tightest size", 1, "text-5xl"],
])(
  "a heading's last letter is inside the clip box: %s",
  async (_, lines, size) => {
    const screen = await render(
      <div className="flex">
        <h1 className={size}>
          <TruncatedText lines={lines}>Snags</TruncatedText>
        </h1>
      </div>,
    );
    const heading = screen.getByRole("heading").element();
    const box = heading.querySelector('[data-slot="truncated-text"]')!;
    const range = document.createRange();
    range.selectNodeContents(box);
    const text = range.getBoundingClientRect();
    const tracking = -parseFloat(getComputedStyle(box).letterSpacing);

    expect(tracking).toBeGreaterThan(0);
    expect(box.getBoundingClientRect().right - text.right).toBeGreaterThan(
      tracking,
    );
    expect(text.left).toBeCloseTo(heading.getBoundingClientRect().left, 1);
    expect(heading.getBoundingClientRect().width).toBeCloseTo(text.width, 1);
  },
);
