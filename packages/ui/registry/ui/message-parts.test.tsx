import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Button } from "./button";
import { Message, MessageContent } from "./message";
import { Toggle } from "./toggle";
import {
  MessageActivity,
  MessageActivityNote,
  MessageNotice,
  MessageStatus,
  MessageVersionSwitch,
  MessageParts,
  ReplyRow,
  type ChatMessageLike,
} from "./message-parts";
import { ThreadMessage } from "./thread-message";
import type { ChatToolPart } from "./work-log";
import "../../test/geometry.css";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("status and notice lines stay silent unless marked live", async () => {
  const screen = await render(
    <>
      <MessageStatus>Reading…</MessageStatus>
      <MessageStatus status="error">It stopped.</MessageStatus>
      <MessageNotice action={<Button size="xs">Reply privately</Button>}>
        1 more source is private to you.
      </MessageNotice>
    </>,
  );
  const [progress, error] = screen.container.querySelectorAll<HTMLElement>(
    "[data-slot=message-status]",
  );
  const notice = slot(screen.container, "message-notice")!;
  expect(progress!.dataset.status).toBe("progress");
  expect(error!.dataset.status).toBe("error");
  expect(notice.dataset.status).toBe("info");
  // Inside a role="log" a live part would be read twice, and a past failure would interrupt.
  expect(
    screen.container.querySelector("[role=status],[role=alert]"),
  ).toBeNull();
  expect(notice.textContent).toContain("Reply privately");
  await screen.rerender(
    <MessageStatus status="error" live>
      It stopped.
    </MessageStatus>,
  );
  expect(screen.container.querySelector("[role=alert]")).not.toBeNull();
});

test("an older reply's row is reached by Tab, whole and inside an item that clips, and moves nothing", async () => {
  const screen = await render(
    <div>
      <button type="button">Before</button>
      <div
        data-testid="item"
        className="-mx-1.25 -mb-7.5 overflow-clip px-1.25"
      >
        <Message>
          <MessageContent>
            <p>An older answer.</p>
            <ReplyRow
              reveal="hover"
              text="An older answer."
              onRetry={() => {}}
              time="09:12"
            />
          </MessageContent>
        </Message>
      </div>
      <p data-testid="next" className="mt-10">
        The next turn.
      </p>
    </div>,
  );
  const row = slot(screen.container, "reply-row")!;
  const next = page.getByTestId("next").element();
  const at = next.getBoundingClientRect().top;
  expect(getComputedStyle(row).opacity).toBe("0");
  (
    page.getByRole("button", { name: "Before" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Copy");
  await vi.waitFor(() => expect(getComputedStyle(row).opacity).toBe("1"));
  const item = page.getByTestId("item").element().getBoundingClientRect();
  const box = row.getBoundingClientRect();
  expect(box.left).toBeGreaterThanOrEqual(item.left);
  expect(box.bottom).toBeLessThanOrEqual(item.bottom);
  expect(next.getBoundingClientRect().top).toBe(at);
});

test("a message sent while an answer ran shows its actions for itself alone, not for the answer", async () => {
  const screen = await render(
    <Message>
      <MessageContent>
        <p data-testid="answer">Checking the price list.</p>
        <div className="group/thread-reply">
          <ThreadMessage side="own" text="Use the new one" />
          <button type="button">1 source</button>
        </div>
      </MessageContent>
    </Message>,
  );
  const row = slot(screen.container, "reply-row")!;
  const shown = () => getComputedStyle(row).opacity;
  const still = () => new Promise((resolve) => setTimeout(resolve, 250));
  await userEvent.hover(page.getByTestId("answer"));
  await still();
  expect(shown()).toBe("0");
  await userEvent.click(page.getByRole("button", { name: "1 source" }));
  await still();
  expect(shown()).toBe("0");
  await userEvent.hover(page.getByText("Use the new one"));
  await vi.waitFor(() => expect(shown()).toBe("1"));
  await userEvent.hover(page.getByTestId("answer"));
  await vi.waitFor(() => expect(shown()).toBe("0"));
  // By keyboard: its own Copy shows it.
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(row.contains(document.activeElement)).toBe(true);
  await vi.waitFor(() => expect(shown()).toBe("1"));
});

test("the version switch needs two versions and stops at each end", async () => {
  const onPrevious = vi.fn();
  const onNext = vi.fn();
  const props = { onPrevious, onNext };
  const screen = await render(
    <MessageVersionSwitch current={1} total={1} {...props} />,
  );
  expect(slot(screen.container, "message-version-switch")).toBeNull();
  await screen.rerender(
    <MessageVersionSwitch current={2} total={2} {...props} />,
  );
  const position = slot(screen.container, "message-version-switch-position")!;
  expect(position.textContent).toBe("2 of 2");
  const previous = page.getByRole("button", { name: "Previous version" });
  const next = page.getByRole("button", { name: "Next version" });
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  await previous.click();
  expect(onPrevious).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <MessageVersionSwitch current={1} total={2} {...props} />,
  );
  await expect.element(previous).toHaveAttribute("aria-disabled", "true");
  await next.click();
  expect(onNext).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <MessageVersionSwitch current={5} total={2} {...props} />,
  );
  expect(position.textContent).toBe("2 of 2");
});

test("activity opens while running, closes once a second after, and stays as the reader leaves it", async () => {
  function Turn() {
    const [running, setRunning] = React.useState(true);
    return (
      <>
        <button type="button" onClick={() => setRunning((value) => !value)}>
          Toggle run
        </button>
        <MessageActivity running={running} summary="Working">
          <MessageActivityNote>Planning.</MessageActivityNote>
        </MessageActivity>
      </>
    );
  }
  await render(<Turn />);
  const trigger = page.getByRole("button", { name: /Working/ });
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Toggle run" }).click();
  await vi.waitFor(
    () => expect(trigger.element().getAttribute("aria-expanded")).toBe("false"),
    { timeout: 3000 },
  );
  // The reader opens it; a new run and its end never close it again.
  await trigger.click();
  await page.getByRole("button", { name: "Toggle run" }).click();
  await page.getByRole("button", { name: "Toggle run" }).click();
  await new Promise((resolve) => setTimeout(resolve, 1300));
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
});

const tool = (
  callId: string,
  state: ChatToolPart["state"],
  extra: Partial<ChatToolPart> = {},
): ChatToolPart => ({
  type: "dynamic-tool",
  toolName: "web_search",
  toolCallId: callId,
  state,
  input: { query: "LED downlights India" },
  callProviderMetadata: {
    vegastack: { verb: "Searched the web", subject: "LED downlights India" },
  },
  ...extra,
});

const message = (
  parts: ChatMessageLike["parts"],
  turn: Record<string, unknown> = {},
): ChatMessageLike => ({
  id: "m1",
  role: "assistant",
  parts,
  metadata: { turn: { startedAt: new Date().toISOString(), ...turn } },
});

test("the work is closed until it is pressed, whatever the reader setting, and a new step or the answer leaves it as it was", async () => {
  const work = [tool("c1", "output-available"), tool("c2", "input-available")];
  for (const detail of ["summary", "normal", "verbose"] as const) {
    const screen = await render(
      <MessageParts message={message(work)} detail={detail} live />,
    );
    const line = () =>
      screen.container.querySelector<HTMLElement>(
        '[data-slot="work-log-header"]',
      )!;
    expect(line().getAttribute("aria-expanded"), detail).toBe("false");
    line().click();
    await expect.poll(() => line().getAttribute("aria-expanded")).toBe("true");
    await screen.rerender(
      <MessageParts
        message={message([
          ...work,
          { type: "text", text: "The answer", state: "streaming" },
        ])}
        detail={detail}
        live
      />,
    );
    expect(line().getAttribute("aria-expanded"), detail).toBe("true");
    await screen.unmount();
  }
});

test("helpers stand in the open while one still runs, then fold into the finished work", async () => {
  const helper = (id: string, status: string) => ({
    type: "dynamic-tool",
    toolName: "vegastack__start_subagent",
    toolCallId: id,
    state: "output-available",
    input: { title: `Job ${id}` },
    output: { title: `Job ${id}`, status, outcome: "done" },
    preliminary: status === "running",
  });
  const rows = () =>
    screen.container.querySelectorAll('[data-slot="helper-row"]').length;
  const screen = await render(
    <MessageParts
      message={message([helper("h1", "running"), helper("h2", "done")])}
      live
    />,
  );
  expect(rows()).toBe(2);
  await screen.rerender(
    <MessageParts
      message={message(
        [
          helper("h1", "done"),
          helper("h2", "done"),
          { type: "text", text: "The answer", state: "done" },
        ],
        { summary: "2 helpers finished", state: "done" },
      )}
    />,
  );
  await expect.poll(rows).toBe(0);
  await screen.getByRole("button", { name: "2 helpers finished" }).click();
  await expect.poll(rows).toBe(2);
});

test("settled: one muted sentence from the server; the answer is never folded; data parts go to the app", async () => {
  const long = Array.from(
    { length: 40 },
    (_, i) => `Line ${i} of the answer.`,
  ).join("\n\n");
  const renderPlan = vi.fn(() => <p>the plan card</p>);
  const screen = await render(
    <MessageParts
      message={message(
        [
          tool("c1", "output-available"),
          { type: "data-plan", id: "p1", data: { id: "p1" } },
          { type: "text", text: long, state: "done" },
        ],
        { summary: "Worked for 41s · searched 3 times", state: "done" },
      )}
      renderData={{ "data-plan": renderPlan }}
    />,
  );
  await expect
    .element(
      screen.getByRole("button", { name: "Worked for 41s · searched 3 times" }),
    )
    .toBeInTheDocument();
  expect(renderPlan).toHaveBeenCalledOnce();
  expect(screen.container.textContent).toContain("Line 39 of the answer.");
  expect(screen.container.textContent).not.toMatch(/Show more/);
});

test("the live line comes back when the model thinks again after some of its reply, and is gone while text streams, a call is still open and once the turn ends", async () => {
  // The live line is the work log's header while it works; its words are in its status.
  const line = () =>
    screen.container.querySelector(
      '[data-slot="work-log"][data-state="working"] [role="status"]',
    );
  const done = tool("c1", "output-available");
  const first = { type: "text", text: "First part", state: "done" };
  const settle = () => new Promise((resolve) => setTimeout(resolve, 450));
  const screen = await render(<MessageParts message={message([])} live />);
  expect(line()).not.toBeNull();
  const show = (parts: ChatMessageLike["parts"], live = true) =>
    screen.rerender(<MessageParts message={message(parts)} live={live} />);

  await show([done, { ...first, state: "streaming" }]);
  await settle();
  expect(line()).toBeNull();

  await show([done, first]);
  // Not at once: the reply's last text is also done for a moment before the turn ends.
  expect(line()).toBeNull();
  await vi.waitFor(() => expect(line()?.textContent).toContain("Thinking"));

  await show([done, first, tool("c2", "input-available")]);
  expect(line()?.textContent).toContain("LED downlights India");

  await show([tool("c2", "input-available"), first]);
  await settle();
  expect(line()).toBeNull();
  await show([done, first, { ...first, text: "Second", state: "streaming" }]);
  await settle();
  expect(line()).toBeNull();

  await show([done, first]);
  await vi.waitFor(() => expect(line()).not.toBeNull());
  await show([done, first], false);
  expect(line()).toBeNull();
});

test("the live line never comes back over a turn that is over or waits on someone, and starts its wait afresh each time", async () => {
  const line = () =>
    screen.container.querySelector(
      '[data-slot="work-log"][data-state="working"] [role="status"]',
    );
  const done = tool("c1", "output-available");
  const text = (state: string) => ({ type: "text", text: "Reply", state });
  const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  const told: boolean[] = [];
  const screen = await render(<MessageParts message={message([])} live />);
  const show = (
    parts: ChatMessageLike["parts"],
    turn: Record<string, unknown> = {},
  ) =>
    screen.rerender(
      <MessageParts
        message={message(parts, turn)}
        live
        renderData={{
          "data-compaction": (_, { liveLine }) => {
            told.push(liveLine);
            return null;
          },
        }}
      />,
    );

  // The host's stream stays open a while after the turn's own end, and through a pause.
  await show([done, text("done")], { state: "done" });
  await wait(450);
  expect(line()).toBeNull();
  await show([done, text("done")], { state: "paused", waitingOn: "person" });
  await wait(450);
  expect(line()).toBeNull();
  await show([tool("c1", "approval-requested"), text("done")]);
  await wait(450);
  expect(line()).toBeNull();

  // Shown, gone with the next words, and those done within half a second: a wait of its own again.
  await show([done, text("done")], { state: "running", waitingOn: null });
  await vi.waitFor(() => expect(line()?.textContent).toContain("Thinking"));
  await show([done, text("done"), text("streaming")]);
  expect(line()).toBeNull();
  await show([done, text("done"), text("done")]);
  expect(line()).toBeNull();
  await wait(100);
  expect(line()).toBeNull();
  await vi.waitFor(() => expect(line()).not.toBeNull());

  // A card that reports the same progress is told which of the two says it.
  const compaction = { type: "data-compaction", id: "k", data: {} };
  told.length = 0;
  await show([done, compaction, text("streaming")]);
  expect(told.at(-1)).toBe(false);
  await show([done, compaction, text("done")]);
  expect(told.at(-1)).toBe(true);
});
