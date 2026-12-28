import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import {
  BoardCard,
  BoardCardSkeleton,
  type BoardCardLines,
} from "./board-card";

test("a due date rendered on the server hydrates cleanly after midnight, then reads the live clock", async () => {
  const noon = Date.parse("2026-09-26T12:00:00Z");
  const element = <BoardCard title="Quote" due={noon} />;
  vi.useFakeTimers({ toFake: ["Date"] });
  const container = document.createElement("div");
  document.body.append(container);
  const errors: unknown[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    vi.setSystemTime(noon);
    container.innerHTML = renderToString(element);
    vi.setSystemTime(noon + 48 * 3_600_000);
    await React.act(async () => {
      root = hydrateRoot(container, element, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(errors).toEqual([]);
    expect(
      container.querySelector("[data-slot=board-card-due]")!.textContent,
    ).toBe("Overdue 2d");
  } finally {
    await React.act(async () => root?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("the round tick toggles done and strikes the title", async () => {
  function Toggle() {
    const [done, setDone] = React.useState(false);
    return <BoardCard title="Ship it" done={done} onDoneChange={setDone} />;
  }
  const screen = await render(<Toggle />);
  const tick = screen.getByRole("checkbox", { name: "Mark done" });
  await expect.element(tick).toHaveAttribute("data-shape", "circle");
  (tick.element() as HTMLElement).click();
  await expect.element(tick).toBeChecked();
  const root = screen.container.querySelector(
    '[data-slot="board-card-content"]',
  )!;
  expect(root.hasAttribute("data-done")).toBe(true);
});

test("a grey card is as tall as the real card with the same lines, so a lane doesn't jump as it fills", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const face = <span className="inline-flex size-5 rounded-full bg-muted" />;
  const cases: [BoardCardLines | undefined, React.ReactElement][] = [
    // Today's default: a task's or a deal's card.
    [
      undefined,
      <BoardCard
        key="d"
        title="Hotel lobby"
        context="Acme"
        figure="₹42.6 L"
        face={face}
      />,
    ],
    // A table's card: a title, a muted line, a figure; no place, no person.
    [
      { place: false, quiet: true, face: false },
      <BoardCard key="t" title="Lamp" quiet="Second floor" figure="Qty 4" />,
    ],
    [{ place: false, foot: false }, <BoardCard key="n" title="Lamp" />],
    [
      { place: false, quiet: "chips", face: false },
      <BoardCard
        key="c"
        title="Lamp"
        quiet={<span className="inline-flex h-5.5 items-center">Open</span>}
        figure="Qty 4"
      />,
    ],
    [
      { place: false, title: 2, quiet: true, face: true },
      <BoardCard
        key="w"
        title="A name long enough to need a second line on a narrow card"
        quiet="Second floor"
        figure="Qty 4"
        face={face}
      />,
    ],
  ];
  for (const [lines, card] of cases) {
    const screen = await render(
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div data-real="" style={{ width: 240 }}>
          {card}
        </div>
        <div style={{ width: 240 }}>
          <BoardCardSkeleton lines={lines} />
        </div>
      </div>,
    );
    const real = document.querySelector<HTMLElement>(
      "[data-real] [data-slot=board-card-content]",
    )!;
    const grey = document.querySelector<HTMLElement>(
      "[data-slot=board-card-skeleton]",
    )!;
    expect({ lines, height: grey.getBoundingClientRect().height }).toEqual({
      lines,
      height: real.getBoundingClientRect().height,
    });
    await screen.unmount();
  }
});
