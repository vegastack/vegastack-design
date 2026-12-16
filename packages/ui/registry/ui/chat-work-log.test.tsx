import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ChatClock, LiveLine } from "./chat-work-log";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

test("LiveLine: one spinner, the words and the timer in one line; the words reach a screen reader politely", async () => {
  const onToggle = vi.fn();
  const screen = await render(
    <LiveLine
      words="Searching the web"
      agentName="William"
      startedAt={ago(9_000)}
      open={false}
      onToggle={onToggle}
    />,
  );
  expect(
    screen.container.querySelectorAll('[data-slot="text-spinner"]'),
  ).toHaveLength(1);
  const trigger = screen.getByRole("button", { name: /Searching the web/ });
  await userEvent.click(trigger);
  expect(onToggle).toHaveBeenCalledOnce();
  expect(screen.getByRole("status").element().textContent).toBe(
    "William is working: Searching the web",
  );
  expect(slot(screen.container, "live-line-stuck")).toBeNull();
});

test("LiveLine: 45s with no event shows what it waits on, with Stop and Keep waiting; Keep waiting quiets it", async () => {
  const onStop = vi.fn();
  const onKeepWaiting = vi.fn();
  const screen = await render(
    <LiveLine
      words="Running 4 Subagents"
      startedAt={ago(420_000)}
      lastEventAt={ago(50_000)}
      waitingOn="4 Subagents"
      onStop={onStop}
      onKeepWaiting={onKeepWaiting}
    />,
  );
  const stuck = slot(screen.container, "live-line-stuck")!;
  expect(stuck.textContent).toMatch(
    /Waiting on 4 Subagents · last step 50s ago/,
  );
  await userEvent.click(screen.getByRole("button", { name: "Stop" }));
  expect(onStop).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Keep waiting" }));
  expect(onKeepWaiting).toHaveBeenCalledOnce();
  expect(slot(screen.container, "live-line-stuck")).toBeNull();
});

test("LiveLine: Keep waiting quiets a forced stuck line too", async () => {
  const screen = await render(
    <LiveLine words="Running 4 Subagents" stuck waitingOn="4 Subagents" />,
  );
  expect(slot(screen.container, "live-line-stuck")).not.toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Keep waiting" }));
  expect(slot(screen.container, "live-line-stuck")).toBeNull();
});

test("ChatClock counts working time on from the server's count, and holds while paused", async () => {
  const counted = new Date(Date.now() - 5_000).toISOString();
  const screen = await render(
    <>
      <ChatClock workedMs={30_000} countedAt={counted} />
      <ChatClock workedMs={30_000} countedAt={counted} running={false} />
    </>,
  );
  const clocks = screen.container.querySelectorAll('[data-slot="chat-clock"]');
  expect(clocks[0]!.textContent).toBe("0:35");
  expect(clocks[1]!.textContent).toBe("0:30");
});

test("ChatClock without a server count holds its reading while paused", async () => {
  const startedAt = new Date(Date.now() - 9_400).toISOString();
  const screen = await render(<ChatClock startedAt={startedAt} />);
  const clock = () =>
    screen.container.querySelector('[data-slot="chat-clock"]')!.textContent;
  expect(clock()).toBe("0:09");
  await screen.rerender(<ChatClock startedAt={startedAt} running={false} />);
  expect(clock()).toBe("0:09");
});
