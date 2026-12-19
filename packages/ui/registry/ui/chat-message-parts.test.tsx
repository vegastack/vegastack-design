import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { MessageParts, type ChatMessageLike } from "./chat-message-parts";
import type { ChatToolPart } from "./chat-work-log";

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

test("reader setting: Summary keeps the log closed; Normal opens it while the turn runs and folds when the answer starts", async () => {
  const work = [tool("c1", "output-available"), tool("c2", "input-available")];
  const summary = await render(
    <MessageParts message={message(work)} detail="summary" live />,
  );
  expect(
    summary.container
      .querySelector('[data-slot="live-line-trigger"]')!
      .getAttribute("aria-expanded"),
  ).toBe("false");
  await summary.unmount();

  const normal = await render(
    <MessageParts message={message(work)} detail="normal" live />,
  );
  const trigger = () =>
    normal.container.querySelector(
      '[data-slot="live-line-trigger"], [data-slot="work-summary"]',
    )!;
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
  await normal.rerender(
    <MessageParts
      message={message([
        ...work,
        { type: "text", text: "The answer", state: "streaming" },
      ])}
      detail="normal"
      live
    />,
  );
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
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

test("live line: thinking before the text, gone while it streams, back when the model thinks again, the tool's words while one runs, gone once the turn ends", async () => {
  const liveLine = () =>
    screen.container.querySelector('[data-slot="live-line"]');
  const done = tool("c1", "output-available");
  const screen = await render(<MessageParts message={message([])} live />);
  expect(liveLine()?.textContent).toContain("Thinking");

  await screen.rerender(
    <MessageParts
      message={message([
        done,
        { type: "text", text: "First part", state: "streaming" },
      ])}
      live
    />,
  );
  expect(liveLine()).toBeNull();

  const firstPart = { type: "text", text: "First part", state: "done" };
  await screen.rerender(
    <MessageParts message={message([done, firstPart])} live />,
  );
  expect(liveLine()?.textContent).toContain("Thinking");
  expect(screen.container.textContent).toContain("First part");

  await screen.rerender(
    <MessageParts
      message={message([done, firstPart, tool("c2", "input-available")])}
      live
    />,
  );
  expect(liveLine()?.textContent).toContain("LED downlights India");
  expect(liveLine()?.textContent).not.toContain("Thinking");

  // The guard itself: a call still running before the finished text keeps the line away, and so
  // does a newer text part that streams after a finished one.
  await screen.rerender(
    <MessageParts
      message={message([tool("c2", "input-available"), firstPart])}
      live
    />,
  );
  expect(liveLine()).toBeNull();
  await screen.rerender(
    <MessageParts
      message={message([
        done,
        firstPart,
        { type: "text", text: "Second part", state: "streaming" },
      ])}
      live
    />,
  );
  expect(liveLine()).toBeNull();

  await screen.rerender(
    <MessageParts message={message([done, firstPart], { workedMs: 4000 })} />,
  );
  expect(liveLine()).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="work-summary"]'),
  ).not.toBeNull();
});
