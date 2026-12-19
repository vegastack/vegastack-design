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

test("cache writes the provider didn't report read Not reported, never 0", async () => {
  const calls: RunUsageCall[] = [
    {
      id: "a",
      model: "M",
      purpose: "Step",
      tokens: { new: 10, cacheWriteUnreported: true },
    },
    {
      id: "b",
      model: "N",
      purpose: "Step",
      tokens: { new: 10, cacheWrite12h: 40 },
    },
  ];
  const screen = await render(
    <div style={{ width: 1100 }}>
      <RunUsageTable calls={calls} />
      <RunUsagePanel
        summary={{ steps: 2 }}
        models={[
          { model: "M", steps: 1, tokens: calls[0]!.tokens },
          { model: "N", steps: 1, tokens: calls[1]!.tokens },
        ]}
      />
    </div>,
  );
  const rows = screen.container.querySelectorAll("tbody tr");
  expect(rows[0]!.textContent).toContain("Not reported");
  expect(rows[1]!.textContent).toContain("40");
  // Only some calls report their writes: the total stays blank rather than reading as exact.
  const writeTotal = () =>
    screen.container.querySelectorAll("tfoot td")[2]!.textContent;
  expect(writeTotal()).toBe("");
  const [m, n] = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="run-usage-model"]',
  );
  expect(m!.textContent).toContain("Not reported");
  expect(m!.textContent).not.toContain("Cache write (12 h)");
  expect(n!.textContent).toContain("Cache write (12 h)");
  expect(n!.textContent).not.toContain("Not reported");
  // The flag wins over a stray count: never a partial number.
  await screen.rerender(
    <RunUsageTable
      calls={[
        {
          ...calls[0]!,
          tokens: { new: 10, cacheWrite: 5, cacheWriteUnreported: true },
        },
      ]}
    />,
  );
  expect(screen.container.querySelector("tbody tr")!.textContent).not.toContain(
    "5",
  );
  expect(writeTotal()).toBe("Not reported");
});
