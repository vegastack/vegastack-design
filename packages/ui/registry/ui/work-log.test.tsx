import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  WorkLog,
  WorkTimer,
  formatElapsed,
  type ChatToolPart,
} from "./work-log";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

const step = (
  id: string,
  state: ChatToolPart["state"],
  extra: Partial<ChatToolPart> = {},
): ChatToolPart => ({
  type: "dynamic-tool",
  toolName: "update_quote",
  toolCallId: id,
  state,
  callProviderMetadata: {
    vegastack: {
      kind: "update",
      live: "Updating",
      verb: "Updated",
      subject: "Q-212",
    },
  },
  ...extra,
});

test("formatElapsed: nothing under 5 s, then 12s and 1m 04s", () => {
  expect(formatElapsed(4_900)).toBeNull();
  expect(formatElapsed(12_000)).toBe("12s");
  expect(formatElapsed(64_000)).toBe("1m 04s");
});

test("WorkTimer counts working time on from the server's count, and holds while paused", async () => {
  const counted = new Date(Date.now() - 5_000).toISOString();
  const screen = await render(
    <>
      <WorkTimer workedMs={30_000} countedAt={counted} />
      <WorkTimer workedMs={30_000} countedAt={counted} running={false} />
    </>,
  );
  const clocks = screen.container.querySelectorAll('[data-slot="work-timer"]');
  expect(clocks[0]!.textContent).toBe("35s");
  expect(clocks[1]!.textContent).toBe("30s");
});

test("WorkLog: the live step's words reach a screen reader politely; the log is closed until its line is pressed", async () => {
  const onOpenChange = vi.fn();
  const screen = await render(
    <WorkLog
      parts={[step("a1", "output-available"), step("a2", "input-available")]}
      agentName="Quote check"
      onOpenChange={onOpenChange}
    />,
  );
  expect(screen.getByRole("status").element().textContent).toBe(
    "Quote check is working: Updating Q-212",
  );
  const header = slot(screen.container, "work-log-header")!;
  expect(header.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(header);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(header.getAttribute("aria-expanded")).toBe("true");
});

test("WorkLog: a failed step says why under it; Try again only when the host offers it", async () => {
  const failed = step("a4", "output-error", { errorText: "Q-212 is locked." });
  const without = await render(<WorkLog parts={[failed]} open />);
  expect(slot(without.container, "step-error")!.textContent).toContain(
    "Q-212 is locked.",
  );
  expect(without.container.textContent).not.toContain("Try again");
  await without.unmount();

  const onRetryStep = vi.fn();
  const offered = await render(
    <WorkLog parts={[failed]} open onRetryStep={onRetryStep} />,
  );
  await userEvent.click(offered.getByRole("button", { name: "Try again" }));
  expect(onRetryStep).toHaveBeenCalledWith(failed);
});

test("a live turn says Thinking once a thought arrives, Starting before", async () => {
  const screen = await render(<WorkLog live parts={[]} />);
  await expect.element(screen.getByText("Starting").first()).toBeVisible();
  const bolt = () =>
    slot(screen.container, "status-glyph")!.getAttribute("data-state");
  expect(bolt()).toBe("thinking");
  await screen.rerender(
    <WorkLog live parts={[{ type: "reasoning", text: "19% is under." }]} />,
  );
  await expect.element(screen.getByText("Thinking").first()).toBeVisible();
  // Work its host knows of, such as helpers it draws itself.
  await screen.rerender(<WorkLog live thinking={false} parts={[]} />);
  expect(bolt()).toBe("working");
});

test("the live line's bolt is 14px in its button, whatever the button does to icons", async () => {
  const screen = await render(
    <WorkLog
      parts={[step("a", "input-available")]}
      startedAt={Date.now()}
      live
    />,
  );
  const header = slot(screen.container, "work-log-header")!;
  expect(header.tagName).toBe("BUTTON");
  const bolt = getComputedStyle(slot(header, "status-glyph")!);
  expect([bolt.width, bolt.height]).toEqual(["14px", "14px"]);
});

test("a finished step shows a check, and the live one the bolt, as the live line does", async () => {
  const screen = await render(
    <WorkLog
      parts={[step("a", "output-available"), step("b", "input-available")]}
      live
      open
    />,
  );
  const row = (status: string) =>
    screen.container.querySelector(
      `[data-slot="step-row"][data-status="${status}"]`,
    )!;
  const marks = (from: Element) =>
    [...from.querySelectorAll('[data-slot="status-glyph"]')].map(
      (mark) =>
        mark.getAttribute("data-state") ?? mark.getAttribute("data-status"),
    );
  expect(marks(row("done"))).toEqual(["done"]);
  expect(marks(row("working"))).toEqual(["working"]);
  expect(marks(screen.container).filter((mark) => mark !== "done")).toEqual([
    "working",
    "working",
  ]);
});

test("the bolt is only for work under way: a step waiting for approval has the ring, one left behind stands still", async () => {
  const marks = (root: Element) =>
    [...root.querySelectorAll('[data-slot="status-glyph"]')].map(
      (mark) =>
        mark.getAttribute("data-state") ?? mark.getAttribute("data-status"),
    );
  const asking = await render(
    <WorkLog
      parts={[step("a", "output-available"), step("b", "approval-requested")]}
      live
      open
    />,
  );
  expect(marks(asking.container)).toEqual(["needs", "done", "needs"]);
  await asking.unmount();
  const stopped = await render(
    <WorkLog
      parts={[step("a", "output-available"), step("b", "input-available")]}
      live={false}
      open
    />,
  );
  expect(marks(stopped.container)).toEqual(["done"]);
});
