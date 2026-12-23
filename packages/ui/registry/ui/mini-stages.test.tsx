import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import "../../test/geometry.css";
import { MiniStages } from "./mini-stages";

const STAGES = [
  "New lead",
  "Qualified",
  "Site visit done",
  "Quoted",
  "Negotiation",
  "Purchase order",
  "Dispatched",
  "Won",
];

test("`names` shows every name whole, or the current and the last whole: never a cut one", async () => {
  await page.viewport(1280, 800);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <>
      {[1100, 560].map((width) => (
        <div key={width} style={{ width }}>
          <MiniStages variant="names" stages={STAGES} current={4} />
        </div>
      ))}
    </>,
  );
  /** The names a reader sees, each with whether it is cut. */
  const seen = (tracks: Element) => {
    const box = tracks.getBoundingClientRect();
    return [...tracks.querySelectorAll<HTMLElement>("span")]
      .filter((node) => node.textContent)
      .filter((node) => {
        const at = node.getBoundingClientRect();
        return at.width > 1 && at.top < box.bottom - 1;
      })
      .map((node) =>
        node.scrollWidth > node.clientWidth
          ? `${node.textContent} (cut)`
          : node.textContent,
      );
  };
  const [wide, narrow] = screen.container.querySelectorAll(
    '[data-slot="mini-stages"]',
  );
  expect(seen(wide!)).toEqual(STAGES);
  expect(seen(narrow!)).toEqual(["Negotiation", "Won"]);
});
