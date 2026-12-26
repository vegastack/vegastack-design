import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { MicButton, MicWave } from "@/components/ui/mic-button";
import "../../test/geometry.css";

test("a mic that comes in already listening or working says so, in the host's words", async () => {
  const screen = await render(<MicButton state="listening" />);
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Listening");
  await screen.unmount();
  const own = await render(
    <MicButton state="listening" labels={{ started: "Ich höre zu" }} />,
  );
  await expect
    .element(own.getByRole("status"))
    .toHaveTextContent("Ich höre zu");
  await own.rerender(
    <MicButton state="working" labels={{ working: "Moment" }} />,
  );
  await expect.element(own.getByRole("status")).toHaveTextContent("Moment");
});

test("a mic that comes in blocked says nothing, and one that becomes blocked does", async () => {
  const screen = await render(<MicButton state="refused" />);
  const said = () => screen.getByRole("status").element().textContent;
  await new Promise((done) => setTimeout(done, 300));
  expect(said()).toBe("");
  await screen.rerender(<MicButton state="idle" />);
  await screen.rerender(<MicButton state="refused" />);
  await expect.poll(said).toContain("blocked");
});

test("a wave fills the width it has, the newest at the end, and follows it", async () => {
  // Twenty seconds of levels, each its own, the newest the loudest.
  const levels = Array.from({ length: 400 }, (_, at) => at / 399);
  const wave = (
    width: number,
    props: { bars?: number; heard?: number } = {},
  ) => (
    <div style={{ width, display: "flex" }}>
      <MicWave
        className="flex-1"
        levels={levels.slice(400 - (props.heard ?? 400))}
        bars={props.bars}
      />
    </div>
  );
  const screen = await render(wave(320));
  const row = screen.container.querySelector("[data-slot=mic-wave]")!;
  const heights = () =>
    [...row.children].map((bar) => bar.getBoundingClientRect().height);
  const settled = (count: number) =>
    expect.poll(() => row.childElementCount).toBe(count);
  await settled(64);
  expect(row.lastElementChild!.getBoundingClientRect().right).toBeCloseTo(
    row.getBoundingClientRect().right,
    0,
  );
  const newest = row.lastElementChild;
  await screen.rerender(wave(900));
  await settled(180);
  expect(row.lastElementChild).toBe(newest);
  expect(row.firstElementChild!.getBoundingClientRect().left).toBeLessThan(
    row.getBoundingClientRect().left + 5,
  );
  expect(heights().at(-1)).toBe(Math.max(...heights()));
  await screen.rerender(wave(1600, { heard: 10 }));
  await settled(320);
  // What isn't there yet is a dot.
  expect(new Set(heights().slice(0, 310))).toEqual(new Set([3]));
  await screen.rerender(wave(30));
  await settled(0);
  await screen.rerender(wave(1600, { bars: 12 }));
  await settled(12);
});
