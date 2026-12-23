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
      .filter((node) => node.textContent && !node.children.length)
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

test("where the names don't all fit, the current one stands under its own segment, or ends with the track", async () => {
  const screen = await render(
    <>
      {[
        [358, 0],
        [358, 2],
        [358, 3],
        [220, 6],
        [358, 7],
      ].map(([width, current]) => (
        <div key={current} style={{ width }}>
          <MiniStages variant="names" stages={STAGES} current={current!} />
        </div>
      ))}
    </>,
  );
  const seen = [
    ...screen.container.querySelectorAll('[data-slot="mini-stages"]'),
  ].map((stages) => {
    const track = stages.getBoundingClientRect();
    const part = (slot: string) =>
      stages.querySelector<HTMLElement>(`[data-slot="mini-stages-${slot}"]`);
    const name = part("current")!.getBoundingClientRect();
    const segment = stages
      .querySelector('[data-slot="mini-stages-segment"][data-current]')!
      .getBoundingClientRect();
    const last = part("last")?.getBoundingClientRect();
    return {
      at:
        Math.abs(name.left - segment.left) < 1
          ? "segment"
          : Math.abs(name.right - track.right) < 1
            ? "end"
            : name.left - segment.left,
      cut: part("current")!.scrollWidth > part("current")!.clientWidth,
      last: !!last && last.top < track.bottom - 1,
    };
  });
  expect(seen).toEqual([
    { at: "segment", cut: false, last: true },
    { at: "segment", cut: false, last: true },
    { at: "segment", cut: false, last: true },
    { at: "end", cut: false, last: false },
    { at: "segment", cut: false, last: false },
  ]);
});

test("in a box sized by its content `names` keeps a width of its own", async () => {
  const screen = await render(
    <div style={{ width: "fit-content" }}>
      <MiniStages variant="names" stages={STAGES} current={2} />
    </div>,
  );
  expect(
    screen.container
      .querySelector('[data-slot="mini-stages"]')!
      .getBoundingClientRect().width,
  ).toBeGreaterThanOrEqual(280);
});
