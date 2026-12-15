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
