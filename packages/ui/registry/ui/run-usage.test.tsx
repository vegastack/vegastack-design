import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { RunUsagePanel, RunUsageTable, type RunUsageCall } from "./run-usage";
import "../../test/geometry.css";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("an error after loading is announced; one present at first paint is not", async () => {
  const screen = await render(<RunUsagePanel state="loading" />);
  const region = () =>
    screen.container.querySelector<HTMLElement>('[aria-live="polite"]');
  expect(region()!.textContent).toBe("");
  await screen.rerender(<RunUsagePanel state="error" />);
  await expect
    .poll(() => region()!.textContent)
    .toBe("Usage couldn't be loaded.");

  const table = await render(<RunUsageTable calls={[]} state="error" />);
  expect(
    table.container.querySelector('[aria-live="polite"]')!.textContent,
  ).toBe("");
});

test("totals stay blank when a call has no number, and cache counts every step", async () => {
  const calls: RunUsageCall[] = [
    {
      id: "a",
      model: "M",
      purpose: "Step",
      tokens: { new: 10 },
      cache: "hit",
      cost: 0.2,
    },
    {
      id: "b",
      model: "M",
      purpose: "Step",
      tokens: { new: 10 },
      cache: "none",
      cost: null,
    },
    {
      id: "c",
      model: "M",
      purpose: "Step",
      tokens: { new: 10 },
      cache: "none",
    },
  ];
  const screen = await render(
    <div style={{ width: 1100 }}>
      <RunUsageTable calls={calls} showCost />
      <RunUsagePanel summary={{ steps: 3 }} calls={calls} />
    </div>,
  );
  const foot = screen.container.querySelector("tfoot")!;
  expect(foot.textContent).not.toContain("$");
  expect(foot.textContent).not.toContain("0.0s");
  expect(slot(screen.container, "run-usage-cache")!.textContent).toContain(
    "1 of 3 steps read from the cache",
  );
});
