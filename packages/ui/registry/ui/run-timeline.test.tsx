import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { RunTimeline, type RunTimelineStep } from "./run-timeline";

const at = "2026-11-19T09:00:00.000Z";
const tool = (id: string, overrides: Partial<RunTimelineStep> = {}) =>
  ({
    id,
    kind: "tool",
    title: `Read file ${id}`,
    status: "done",
    startedAt: at,
    durationMs: 1200,
    ...overrides,
  }) satisfies RunTimelineStep;

test("long runs of tool steps fold and open in place; 1,000 steps stay small until opened", async () => {
  const onExpand = vi.fn();
  const steps = Array.from({ length: 1000 }, (_, index) => tool(String(index)));
  steps[2] = tool("2", { detail: <p>The file's first lines</p> });
  const screen = await render(
    <RunTimeline steps={steps} onExpand={onExpand} />,
  );
  const root = screen.container.querySelector('[data-slot="run-timeline"]')!;
  expect(root.querySelectorAll('[data-slot="run-timeline-step"]')).toHaveLength(
    5,
  );
  expect(root.querySelectorAll("*").length).toBeLessThan(200);
  await page.getByRole("button", { name: "Details" }).click();
  expect(onExpand).toHaveBeenCalledWith("2");
  await expect.element(page.getByText("The file's first lines")).toBeVisible();
  await page.getByRole("button", { name: "995 more steps" }).click();
  expect(root.querySelectorAll('[data-slot="run-timeline-step"]')).toHaveLength(
    1000,
  );
});

test("a mixed run of 1,000 steps also stays small until opened; delivery unknown says it in words", async () => {
  const steps: RunTimelineStep[] = Array.from({ length: 1000 }, (_, index) =>
    index % 2
      ? tool(String(index))
      : {
          id: String(index),
          kind: "turn",
          title: `Thought ${index}`,
          status: "done",
          startedAt: at,
        },
  );
  const screen = await render(
    <>
      <RunTimeline steps={steps} />
      <RunTimeline steps={[tool("d", { status: "delivery_unknown" })]} />
    </>,
  );
  const [root, delivery] = screen.container.querySelectorAll(
    '[data-slot="run-timeline"]',
  );
  expect(root!.querySelectorAll("*").length).toBeLessThan(200);
  expect(delivery!.querySelector('[data-slot="status-glyph"]')).toBeNull();
  await page.getByRole("button", { name: "975 more steps" }).click();
  expect(
    root!.querySelectorAll('[data-slot="run-timeline-step"]'),
  ).toHaveLength(1000);
});

test("an opened fold stays open when a step in it turns live; a branch opens when it turns live", async () => {
  // 19 turns put the tool run's fold at the row budget's edge: when it splits, part of it lands
  // past the budget and must stay open there too.
  const run = (live: boolean): RunTimelineStep[] => [
    ...Array.from({ length: 19 }, (_, index) => ({
      id: `t${index}`,
      kind: "turn" as const,
      title: `Thought ${index}`,
      status: "done" as const,
      startedAt: at,
    })),
    ...Array.from({ length: 12 }, (_, index) =>
      tool(`fold:${index}`, {
        status: live && index === 8 ? "running" : "done",
        detail: index === 10 ? <p>Step ten's output</p> : undefined,
      }),
    ),
  ];
  const branch = (live: boolean): RunTimelineStep[] => [
    {
      id: "s",
      kind: "subagent",
      title: "Supplier research",
      status: "done",
      startedAt: at,
      children: [tool("a"), tool("b", { status: live ? "failed" : "done" })],
    },
  ];
  const screen = await render(
    <>
      <RunTimeline steps={run(false)} />
      <RunTimeline steps={branch(false)} />
    </>,
  );
  await page.getByRole("button", { name: "7 more steps" }).click();
  await page.getByRole("button", { name: "Details" }).click();
  await expect.element(page.getByText("Step ten's output")).toBeVisible();
  await screen.rerender(
    <>
      <RunTimeline steps={run(true)} />
      <RunTimeline steps={branch(true)} />
    </>,
  );
  await expect.element(page.getByText("Step ten's output")).toBeVisible();
  expect(
    screen.container.querySelectorAll('[data-slot="run-timeline-fold"]'),
  ).toHaveLength(0);
  await expect
    .element(page.getByRole("list", { name: "Steps of Supplier research" }))
    .toBeVisible();
});

test("a step's own `verb` takes the place of its kind's, and stays quiet when the step failed", async () => {
  const screen = await render(
    <RunTimeline
      steps={[
        tool("1", { verb: "Created", title: "a page" }),
        tool("2", { verb: "Sent", title: "an email", status: "failed" }),
        tool("3"),
      ]}
    />,
  );
  const verbs = [
    ...screen.container.querySelectorAll('[data-slot="run-timeline-verb"]'),
  ];
  expect(verbs.map((verb) => verb.textContent)).toEqual([
    "Created",
    "Sent",
    "Used",
  ]);
  expect(new Set(verbs.map((verb) => getComputedStyle(verb).color)).size).toBe(
    1,
  );
});

test("a step that didn't finish says so in words, and the hand is only for a step that waits for a person", async () => {
  const screen = await render(
    <RunTimeline
      steps={[
        tool("1", { status: "failed" }),
        tool("2", { kind: "approval", status: "waiting" }),
        tool("3", { kind: "ask", status: "waiting" }),
        tool("4", { status: "waiting" }),
      ]}
    />,
  );
  const steps = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="run-timeline-step"]',
    ),
  ];
  expect(steps.map((step) => /Didn't finish/.test(step.innerText))).toEqual([
    true,
    false,
    false,
    false,
  ]);
  expect(
    steps.map((step) => !!step.querySelector('[data-status="needs-you"]')),
  ).toEqual([false, true, true, false]);
  // The reader may not be that person: nothing says "Needs you".
  expect(screen.container.querySelector('[aria-label="Needs you"]')).toBeNull();
});
