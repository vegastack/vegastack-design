import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { startViewTransition, useViewTransition } from "./use-view-transition";

test("runs the update directly under reduced motion", async () => {
  const spy = vi
    .spyOn(window, "matchMedia")
    .mockReturnValue({ matches: true } as MediaQueryList);
  const update = vi.fn();
  await startViewTransition(update);
  expect(update).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});

test("calls onFinished once the update ran without a transition", async () => {
  const spy = vi
    .spyOn(window, "matchMedia")
    .mockReturnValue({ matches: true } as MediaQueryList);
  const order: string[] = [];
  await startViewTransition(() => void order.push("update"), {
    onFinished: () => order.push("finished"),
  });
  expect(order).toEqual(["update", "finished"]);
  spy.mockRestore();
});

test("the hook forwards onFinished", async () => {
  const spy = vi
    .spyOn(window, "matchMedia")
    .mockReturnValue({ matches: true } as MediaQueryList);
  const onFinished = vi.fn();
  let start: ((u: () => void) => Promise<void>) | undefined;
  function Probe() {
    start = useViewTransition({ onFinished }).start;
    return null;
  }
  await render(<Probe />);
  await start!(() => {});
  expect(onFinished).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});
