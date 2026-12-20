import { useState } from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Button } from "./button";
import { ContextRing, ContextUsage } from "./context-usage";
import "../../test/geometry.css";

const PARTS = [
  { id: "instructions", label: "Instructions and tools", tokens: 16_000 },
  { id: "memory", label: "Memory", tokens: 2_000 },
  { id: "conversation", label: "Conversation", tokens: 7_000 },
  { id: "tools", label: "Tool results", tokens: 1_000 },
];

const rows = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-slot=context-usage-parts] dt")].map(
    (dt) => {
      const tokens = dt.nextElementSibling!.textContent!;
      const share = dt.nextElementSibling!.nextElementSibling!.textContent!;
      return [dt.textContent, tokens, share];
    },
  );

test("the share, the window, and a legend that adds up to it", async () => {
  const screen = await render(
    <ContextUsage used={26_000} window={200_000} parts={PARTS} />,
  );
  const used = screen.container.querySelector(
    "[data-slot=context-usage-used]",
  )!;
  expect(used.textContent).toBe("13% used26k / 200k");
  const legend = rows(screen.container);
  expect(legend).toEqual([
    ["Instructions and tools", "16k", "8.0%"],
    ["Memory", "2k", "1.0%"],
    ["Conversation", "7k", "3.5%"],
    ["Tool results", "1k", "0.5%"],
    ["Left", "174k", "87.0%"],
  ]);
  const sum = PARTS.reduce((s, p) => s + p.tokens, 0) + 174_000;
  expect(sum).toBe(200_000);
});

test("measured tokens the parts don't name are Other", async () => {
  const screen = await render(
    <ContextUsage used={30_000} window={200_000} parts={PARTS} />,
  );
  const legend = rows(screen.container);
  expect(legend[4]).toEqual(["Other", "4k", "2.0%"]);
  expect(legend[5]).toEqual(["Left", "170k", "85.0%"]);
});

test("Continue in a new thread ends the panel, busy while its promise runs; held before the first answer", async () => {
  let done: () => void = () => {};
  const summarize = vi.fn(() => new Promise<void>((r) => (done = r)));
  const screen = await render(
    <ContextUsage
      used={26_000}
      window={200_000}
      parts={PARTS}
      onSummarize={summarize}
    />,
  );
  const button = page.getByRole("button", { name: "Continue in a new thread" });
  const panel = screen.container.querySelector("[data-slot=context-usage]")!;
  expect(panel.lastElementChild).toBe(button.element());
  await button.click();
  const busy = page.getByRole("button", { name: "Starting" });
  await expect.element(busy).toHaveAttribute("aria-busy", "true");
  // The bolt loader, never an icon spinner: its bolt is the only SVG in the button.
  expect(
    busy.element().querySelector("[data-slot=text-spinner]"),
  ).not.toBeNull();
  expect(
    busy.element().querySelector("svg:not([data-slot=text-spinner-bolt])"),
  ).toBeNull();
  done();
  await expect.element(button).not.toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <ContextUsage used={null} window={200_000} onSummarize={summarize} />,
  );
  await expect.element(button).toHaveAttribute("aria-disabled", "true");
  await expect
    .element(page.getByText("Measured after the first answer."))
    .toBeVisible();
});

test("parts that say more than the measure, or than the window, never break the sum", async () => {
  const screen = await render(
    <ContextUsage
      used={20_000}
      window={100_000}
      parts={[
        { id: "a", label: "Instructions and tools", tokens: 70_000 },
        { id: "b", label: "Conversation", tokens: 50_000 },
      ]}
    />,
  );
  expect(
    screen.container.querySelector("[data-slot=context-usage-used]")!
      .textContent,
  ).toBe("100% used100k / 100k");
  expect(rows(screen.container)).toEqual([
    ["Instructions and tools", "70k", "70.0%"],
    ["Conversation", "30k", "30.0%"],
    ["Left", "0", "0.0%"],
  ]);
});

const RING_PARTS = [
  { id: "instructions", label: "Instructions and tools", tokens: 16_000 },
  { id: "conversation", label: "Conversation", tokens: 40_000 },
];
const panel = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="context-ring-panel"]:not([data-ending-style])',
  );

test("hover opens the panel after 150ms, not before", async () => {
  await render(
    <ContextRing used={56_000} window={200_000} parts={RING_PARTS} />,
  );
  await userEvent.hover(page.getByRole("button", { name: "Context 28% used" }));
  await new Promise((done) => setTimeout(done, 60));
  expect(panel()).toBeNull();
  await vi.waitFor(() => expect(panel()).toBeTruthy(), { timeout: 1000 });
  expect(panel()!.textContent).toContain("28% used");
  expect(panel()!.textContent).toContain("56k / 200k");
});

test("keyboard focus opens the panel without moving focus; Enter moves in; Escape closes", async () => {
  await render(
    <ContextRing
      used={56_000}
      window={200_000}
      parts={RING_PARTS}
      onSummarize={() => {}}
    />,
  );
  const trigger = page
    .getByRole("button", { name: "Context 28% used" })
    .element();
  await userEvent.tab();
  expect(document.activeElement).toBe(trigger);
  await vi.waitFor(() => expect(panel()).toBeTruthy());
  expect(document.activeElement).toBe(trigger);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(panel()).toBeNull());
});

test("a click toggles the panel; its numbers add up to the window", async () => {
  await render(
    <ContextRing
      used={56_000}
      window={200_000}
      parts={RING_PARTS}
      onSummarize={() => {}}
    />,
  );
  const button = page.getByRole("button", { name: "Context 28% used" });
  await button.click();
  await vi.waitFor(() => expect(panel()).toBeTruthy());
  const tokens = [
    ...panel()!.querySelectorAll("[data-slot=context-usage-parts] dt"),
  ].map((dt) => dt.nextElementSibling!.textContent);
  expect(tokens).toEqual(["16k", "40k", "144k"]);
  await button.click();
  await vi.waitFor(() => expect(panel()).toBeNull());
});

test("onOpen hands the press to the host and opens no panel", async () => {
  const onOpen = vi.fn();
  await render(<ContextRing used={30_000} window={100_000} onOpen={onOpen} />);
  await page.getByRole("button", { name: "Context 30% used" }).click();
  expect(onOpen).toHaveBeenCalledOnce();
  expect(panel()).toBeNull();
});

test("the drop after a summary is said once; growth is not", async () => {
  function Host() {
    const [used, setUsed] = useState(92_000);
    return (
      <>
        <ContextRing used={used} window={100_000} onOpen={() => {}} />
        <Button onClick={() => setUsed(95_000)}>Grow</Button>
        <Button onClick={() => setUsed(20_000)}>Summarize</Button>
      </>
    );
  }
  const screen = await render(<Host />);
  const region = () =>
    screen.container.querySelector<HTMLElement>('[role="status"]')!;
  expect(region().textContent).toBe("");
  await page.getByRole("button", { name: "Grow" }).click();
  expect(region().textContent).toBe("");
  await page.getByRole("button", { name: "Summarize" }).click();
  await vi.waitFor(() => expect(region().textContent).toBe("Context 20% used"));
});

test("the ring and its panel show one total, even when the parts say more than the measure", async () => {
  await render(
    <ContextRing
      used={20_000}
      window={100_000}
      parts={[
        { id: "a", label: "Instructions and tools", tokens: 70_000 },
        { id: "b", label: "Conversation", tokens: 50_000 },
      ]}
    />,
  );
  const button = page.getByRole("button", { name: "Context 100% used" });
  await button.click();
  await vi.waitFor(() => expect(panel()).toBeTruthy());
  expect(
    panel()!.querySelector("[data-slot=context-usage-used]")!.textContent,
  ).toBe("100% used100k / 100k");
});

test("a drop the parts make is said too", async () => {
  function Host() {
    const [big, setBig] = useState(true);
    return (
      <>
        <ContextRing
          used={20_000}
          window={100_000}
          onOpen={() => {}}
          parts={[
            { id: "a", label: "Conversation", tokens: big ? 90_000 : 20_000 },
          ]}
        />
        <Button onClick={() => setBig(false)}>Shrink</Button>
      </>
    );
  }
  const screen = await render(<Host />);
  await page.getByRole("button", { name: "Shrink" }).click();
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector<HTMLElement>('[role="status"]')!
        .textContent,
    ).toBe("Context 20% used"),
  );
});
