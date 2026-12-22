import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  MediaDockTimeline,
  type MediaDockTimelineProps,
  type MediaDockTimelineRange,
} from "./media-dock-timeline";

beforeEach(async () => {
  await page.viewport(1200, 800);
  // A dispatched event has no live pointer to capture.
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {});
});

/** 60 seconds across 600px: 10px a second. The host keeps the range, as an editor does. */
async function renderTimeline(props: Partial<MediaDockTimelineProps> = {}) {
  const onSeek = vi.fn();
  const onRangeChange = vi.fn();
  const ranges: (MediaDockTimelineRange | null)[] = [];
  function Host() {
    const [range, setRange] = React.useState(props.range ?? null);
    return (
      <div style={{ width: 600 }}>
        <MediaDockTimeline
          time={20}
          duration={60}
          frame={0.1}
          onSeek={onSeek}
          onRangeChange={(next) => {
            onRangeChange(next);
            ranges.push(next);
            setRange(next);
          }}
          {...props}
          range={range}
        />
      </div>
    );
  }
  const screen = await render(<Host />);
  const track = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-dock-track"]',
  )!;
  await vi.waitFor(() =>
    expect(track.getBoundingClientRect().width).toBeCloseTo(600, 0),
  );
  return { screen, track, onSeek, onRangeChange, ranges };
}

function pointer(element: Element, type: string, seconds: number, extra = {}) {
  const track = element.closest('[data-slot="media-dock-timeline-view"]')!;
  const box = track.getBoundingClientRect();
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      clientX: box.left + seconds * 10,
      clientY: box.top + box.height / 2,
      ...extra,
    }),
  );
}

test("a drag selects across a split point, and one that crosses its start turns round", async () => {
  const { track, onSeek, ranges } = await renderTimeline({ splits: [30] });
  pointer(track, "pointerdown", 20);
  pointer(track, "pointermove", 40);
  await vi.waitFor(() => expect(ranges.at(-1)?.[1]).toBeCloseTo(40, 1));
  expect(ranges.at(-1)![0]).toBeCloseTo(20, 1);
  pointer(track, "pointermove", 10);
  await vi.waitFor(() => expect(ranges.at(-1)?.[0]).toBeCloseTo(10, 1));
  expect(ranges.at(-1)![1]).toBeCloseTo(20, 1);
  pointer(track, "pointerup", 10);
  expect(onSeek).not.toHaveBeenCalled();
});

test("a click seeks and picks the part between two splits; inside the range it only seeks", async () => {
  const { track, onSeek, ranges, onRangeChange } = await renderTimeline({
    splits: [15, 30],
    trim: [5, 50],
  });
  const click = (at: number) => {
    pointer(track, "pointerdown", at);
    pointer(track, "pointerup", at);
  };
  click(20);
  await vi.waitFor(() => expect(ranges).toEqual([[15, 30]]));
  expect(onSeek.mock.lastCall![0]).toBeCloseTo(20, 1);
  await new Promise((resolve) => setTimeout(resolve, 0));
  click(25);
  expect(onSeek.mock.lastCall![0]).toBeCloseTo(25, 1);
  expect(onRangeChange).toHaveBeenCalledOnce();
  // The last part ends at the trim, and past the trim there is none.
  click(40);
  await vi.waitFor(() => expect(ranges.at(-1)).toEqual([30, 50]));
  click(55);
  await vi.waitFor(() => expect(ranges.at(-1)).toBeNull());
});

test("I and O mark the same range a drag would; a start past the end is refused", async () => {
  const { screen, ranges } = await renderTimeline({ range: [25, 40] });
  screen.getByRole("slider", { name: "Playhead" }).element().focus();
  await userEvent.keyboard("i");
  expect(ranges.at(-1)).toEqual([20, 40]);
  await userEvent.keyboard("{Escape}");
  expect(ranges.at(-1)).toBeNull();
  await userEvent.keyboard("o");
  expect(ranges.at(-1)).toEqual([0, 20]);
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
  const count = ranges.length;
  await userEvent.keyboard("i");
  // 20 to the end of the recording: the old end sits at the playhead.
  expect(ranges.at(-1)).toEqual([20, 60]);
  expect(ranges.length).toBe(count + 1);
});

test("the playhead moves a frame, a second with Shift, and stays within the length", async () => {
  const { screen, onSeek } = await renderTimeline();
  screen.getByRole("slider", { name: "Playhead" }).element().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onSeek.mock.lastCall![0]).toBeCloseTo(20.1, 5);
  await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
  expect(onSeek.mock.lastCall![0]).toBeCloseTo(19, 5);
  await userEvent.keyboard("{End}");
  expect(onSeek).toHaveBeenLastCalledWith(60);
});

test("an edge steps past a host that snaps it back to a word", async () => {
  const asked: (MediaDockTimelineRange | null)[] = [];
  const screen = await render(
    <div style={{ width: 600 }}>
      <MediaDockTimeline
        time={0}
        duration={60}
        frame={0.1}
        // A host that always answers with the words' edges.
        range={[10, 20]}
        onRangeChange={(next) => asked.push(next)}
      />
    </div>,
  );
  const end = screen.getByRole("slider", { name: "Selection end" });
  await expect.element(end).toHaveAttribute("aria-valuetext", "0:20.00");
  end.element().focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
  expect(asked.at(-1)![1]).toBeCloseTo(20.3, 5);
  // An edge never crosses the other one by key.
  await userEvent.keyboard("{Home}");
  expect(asked.at(-1)![1]).toBeCloseTo(10.1, 5);
});

test("trim stays within the length and the shortest clip, by key and by drag", async () => {
  const onTrimChange = vi.fn();
  const { screen } = await renderTimeline({
    trim: [2, 50],
    minLength: 1,
    onTrimChange,
  });
  const start = screen.getByRole("slider", { name: "Trim start" });
  const end = screen.getByRole("slider", { name: "Trim end" });
  start.element().focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(onTrimChange.mock.lastCall![0][0]).toBeCloseTo(1.9, 5);
  expect(onTrimChange.mock.lastCall![1]).toEqual({ dragged: false });
  await userEvent.keyboard("{End}");
  expect(onTrimChange.mock.lastCall![0]).toEqual([49, 50]);
  end.element().focus();
  await userEvent.keyboard("{Home}");
  expect(onTrimChange.mock.lastCall![0]).toEqual([2, 3]);

  // A drag far past the other handle stops at the shortest clip and reports once, on release.
  onTrimChange.mockClear();
  pointer(start.element(), "pointerdown", 2);
  pointer(start.element(), "pointermove", 30);
  pointer(start.element(), "pointermove", 58);
  expect(onTrimChange).not.toHaveBeenCalled();
  pointer(start.element(), "pointerup", 58);
  expect(onTrimChange).toHaveBeenCalledOnce();
  expect(onTrimChange).toHaveBeenCalledWith([49, 50], { dragged: true });
});

test("a cancelled trim drag reports nothing and goes back", async () => {
  const onTrimChange = vi.fn();
  const { screen } = await renderTimeline({ trim: [2, 50], onTrimChange });
  const end = screen.getByRole("slider", { name: "Trim end" });
  pointer(end.element(), "pointerdown", 50);
  pointer(end.element(), "pointermove", 30);
  await expect.element(end).toHaveAttribute("aria-valuenow", "30");
  pointer(end.element(), "pointercancel", 30);
  await expect.element(end).toHaveAttribute("aria-valuenow", "50");
  expect(onTrimChange).not.toHaveBeenCalled();
});

test("cut and restore act only on what the range holds, once per press", async () => {
  const cut = vi.fn();
  const restore = vi.fn();
  const split = vi.fn();
  const host = vi.fn();
  const { screen } = await renderTimeline({
    range: [10, 20],
    cuts: [[12, 14]],
    actions: { cut, restore, split },
  });
  window.addEventListener("keydown", host);
  screen.getByRole("slider", { name: "Playhead" }).element().focus();
  await userEvent.keyboard("{Backspace}");
  expect(cut).toHaveBeenCalledExactlyOnceWith([10, 20]);
  await userEvent.keyboard("{Shift>}{Backspace}{/Shift}");
  expect(restore).toHaveBeenCalledExactlyOnceWith([10, 20]);
  await userEvent.keyboard("s");
  expect(split).toHaveBeenCalledExactlyOnceWith(20);
  // The page's own window keys never act a second time (Shift alone still passes).
  expect(host.mock.calls.every(([event]) => event.key === "Shift")).toBe(true);
  window.removeEventListener("keydown", host);
});

test("the menu opens from the keyboard at the playhead and acts on the part there", async () => {
  const keepOnly = vi.fn();
  const split = vi.fn();
  const { screen, ranges } = await renderTimeline({
    splits: [15, 30],
    actions: { split, keepOnly },
  });
  screen.getByRole("slider", { name: "Playhead" }).element().focus();
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await userEvent.click(
    screen.getByRole("menuitem", { name: "Keep only this" }),
  );
  expect(ranges.at(-1)).toEqual([15, 30]);
  expect(keepOnly).toHaveBeenCalledExactlyOnceWith([15, 30]);
});

test("the time says where the playhead is in what will play: past the cuts and the trim, at its speed", async () => {
  const { screen } = await renderTimeline({
    tools: true,
    cuts: [[10, 15]],
    trim: [5, 50],
    speeds: [{ from: 30, to: 50, rate: 2 }],
  });
  // 5–10 and 15–20 have played; 5 + 15 + 20 / 2 is all of it.
  await expect
    .element(screen.getByText("0:20 / 1:00 · plays 0:10 / 0:30"))
    .toBeInTheDocument();
});

test("read-only seeks and changes nothing", async () => {
  const cut = vi.fn();
  const onTrimChange = vi.fn();
  const { screen, track, onSeek, onRangeChange } = await renderTimeline({
    readOnly: true,
    trim: [2, 50],
    onTrimChange,
    actions: { cut },
  });
  pointer(track, "pointerdown", 10);
  pointer(track, "pointermove", 40);
  pointer(track, "pointerup", 40);
  expect(onSeek).toHaveBeenCalled();
  screen.getByRole("slider", { name: "Playhead" }).element().focus();
  await userEvent.keyboard("i{Backspace}");
  expect(onRangeChange).not.toHaveBeenCalled();
  expect(cut).not.toHaveBeenCalled();
  await expect
    .element(screen.getByRole("slider", { name: "Trim start" }))
    .toHaveAttribute("aria-disabled", "true");
});

const view = (track: Element) =>
  track.closest<HTMLElement>('[data-slot="media-dock-timeline-view"]')!;
const wheel = (track: Element, clientX: number, deltaY: number) =>
  track.dispatchEvent(
    new WheelEvent("wheel", {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
      clientX,
      deltaY,
    }),
  );
const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const next = (left: number) =>
      left ? requestAnimationFrame(() => next(left - 1)) : resolve();
    next(count);
  });

test("a zoom keeps the time under the pointer still, however far the playhead is", async () => {
  const { track } = await renderTimeline({ time: 0, duration: 10_800 });
  const box = view(track).getBoundingClientRect();
  // 1:30:00, the middle of three hours.
  for (const _ of [1, 2, 3]) {
    const before = track.getBoundingClientRect().width;
    wheel(track, box.left + 300, -300);
    await vi.waitFor(() =>
      expect(track.getBoundingClientRect().width).toBeGreaterThan(before),
    );
    await frames(2);
    const now = track.getBoundingClientRect();
    expect((box.left + 300 - now.left) / now.width).toBeCloseTo(0.5, 2);
  }
});

test("a dragged edge stays within the recording, and the two never cross", async () => {
  // Zoomed out, the handle's own width is minutes of a long recording.
  const { screen, ranges } = await renderTimeline({
    duration: 10_800,
    range: [3600, 7200],
  });
  const start = screen.getByRole("slider", { name: "Selection start" });
  // 3600 s stands at 200px; taken 3px to its right.
  pointer(start.element(), "pointerdown", 20.3);
  pointer(start.element(), "pointermove", -5);
  expect(ranges.at(-1)).toEqual([0, 7200]);
  pointer(start.element(), "pointermove", 90);
  await vi.waitFor(() => expect(ranges.at(-1)).toEqual([7200, 10_800]));
  pointer(start.element(), "pointerup", 90);
  for (const range of ranges) {
    expect(range![0]).toBeGreaterThanOrEqual(0);
    expect(range![1]).toBeLessThanOrEqual(10_800);
    expect(range![0]).toBeLessThan(range![1]);
  }
});

test.each(["track", "handle"])(
  "Escape ends a drag that is scrolling (%s): nothing comes back selected",
  async (from) => {
    const { screen, track, ranges } = await renderTimeline({
      range: from === "handle" ? [5, 10] : null,
    });
    screen.getByRole("slider", { name: "Playhead" }).element().focus();
    await userEvent.keyboard("++++");
    await vi.waitFor(() =>
      expect(track.getBoundingClientRect().width).toBeGreaterThan(1200),
    );
    view(track).scrollLeft = 0;
    const held =
      from === "track"
        ? track
        : screen.getByRole("slider", { name: "Selection end" }).element();
    const box = held.getBoundingClientRect();
    const left = view(track).getBoundingClientRect().left;
    if (from === "handle") (held as HTMLElement).focus();
    pointer(
      held,
      "pointerdown",
      from === "track" ? 20 : (box.left - left) / 10,
    );
    pointer(held, "pointermove", 59);
    // It scrolls on its own while the pointer rests at the edge.
    await vi.waitFor(() => expect(view(track).scrollLeft).toBeGreaterThan(100));
    await userEvent.keyboard("{Escape}");
    const at = view(track).scrollLeft;
    const count = ranges.length;
    expect(ranges.at(-1)).toBeNull();
    // A cleared range takes its handle away; the track is still under the pointer.
    if (held.isConnected) pointer(held, "pointermove", 58);
    await frames(6);
    expect(ranges.length).toBe(count);
    expect(view(track).scrollLeft).toBe(at);
  },
);

test("a key steps the range that shows, not one the host has since replaced", async () => {
  const asked: (MediaDockTimelineRange | null)[] = [];
  let setRange!: (next: MediaDockTimelineRange | null) => void;
  function Host() {
    const [range, set] = React.useState<MediaDockTimelineRange | null>([5, 8]);
    setRange = set;
    return (
      <div style={{ width: 600 }}>
        <MediaDockTimeline
          time={0}
          duration={200}
          frame={0.1}
          range={range}
          onRangeChange={(next) => {
            asked.push(next);
            set(next);
          }}
        />
      </div>
    );
  }
  const screen = await render(<Host />);
  const start = screen.getByRole("slider", { name: "Selection start" });
  start.element().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(asked.at(-1)![0]).toBeCloseTo(5.1, 5);
  setRange([100, 110]);
  await expect.element(start).toHaveAttribute("aria-valuenow", "100");
  await userEvent.keyboard("{ArrowRight}");
  expect(asked.at(-1)![0]).toBeCloseTo(100.1, 5);
  expect(asked.at(-1)![1]).toBe(110);
  // The same after a drag, with the focus still on the edge.
  const track = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-dock-track"]',
  )!;
  pointer(track, "pointerdown", 3);
  pointer(track, "pointermove", 6);
  pointer(track, "pointerup", 6);
  await expect.element(start).toHaveAttribute("aria-valuenow", "10");
  setRange([100, 110]);
  await expect.element(start).toHaveAttribute("aria-valuenow", "100");
  start.element().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(asked.at(-1)![0]).toBeCloseTo(100.1, 5);
});
