import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/stacking.css";
import {
  AgentPanel,
  mostUrgentAgentState,
  type AgentPanelProps,
} from "./agent-panel";

const NOW = Date.parse("2026-10-14T12:00:00Z");
const MINUTE = 60_000;

const agent = {
  name: "Claude Code",
  for: "Priya",
  access: "Read & write",
  provider: "claude.ai",
};

const base: AgentPanelProps = { agent, state: "working", now: NOW };

const slot = (c: Element, name: string) =>
  c.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("needs you, a question: the question, one-tap choices and Reply… focuses the reply box", async () => {
  const onAnswer = vi.fn();
  const screen = await render(
    <AgentPanel
      {...base}
      state="needs-you"
      question="Which price list — v2 or the client's?"
      choices={[{ value: "v2" }, { value: "client", label: "Client's" }]}
      onAnswer={onAnswer}
      onReply={() => {}}
    />,
  );
  const root = slot(screen.container, "agent-panel")!;
  expect(root.hasAttribute("data-attention")).toBe(true);
  expect(slot(root, "agent-panel-state")!.textContent).toContain("Needs you");
  expect(slot(root, "agent-panel-question")!.textContent).toBe(
    "Which price list — v2 or the client's?",
  );
  await screen.getByRole("button", { name: "Client's" }).click();
  expect(onAnswer).toHaveBeenCalledWith("client");
  await screen.getByRole("button", { name: "Reply…" }).click();
  expect(document.activeElement).toBe(
    screen.getByRole("textbox", { name: "Reply to Claude Code…" }).element(),
  );
});

test("mostUrgentAgentState: needs you, then working, then queued, then done", () => {
  expect(mostUrgentAgentState([])).toBeNull();
  expect(mostUrgentAgentState(["done", "queued"])).toBe("queued");
  expect(mostUrgentAgentState(["queued", "working", "done"])).toBe("working");
  expect(mostUrgentAgentState(["working", "needs-you", "queued"])).toBe(
    "needs-you",
  );
});

test("a live state change is announced; the mount state is not", async () => {
  const screen = await render(<AgentPanel {...base} />);
  const region = () =>
    screen.container.querySelector("[role=status][aria-live=polite]");
  expect(region()?.textContent ?? "").toBe("");
  await screen.rerender(<AgentPanel {...base} state="needs-you" />);
  await expect.poll(() => region()?.textContent).toBe("Claude Code: Needs you");
});

test("instructions: ✎ edits in place; Save sends the text, Escape cancels", async () => {
  const onInstructionsChange = vi.fn();
  const screen = await render(
    <AgentPanel
      {...base}
      instructions="Draft the proposal."
      onInstructionsChange={onInstructionsChange}
    />,
  );
  await screen.getByRole("button", { name: "Edit instructions" }).click();
  const box = screen.getByRole("textbox", { name: "Instructions" });
  await box.fill("Draft it from M-15's notes.");
  await screen.getByRole("button", { name: "Save" }).click();
  expect(onInstructionsChange).toHaveBeenCalledWith(
    "Draft it from M-15's notes.",
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Instructions" }))
    .not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Edit instructions" }).click();
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("textbox", { name: "Instructions" }))
    .not.toBeInTheDocument();
  expect(onInstructionsChange).toHaveBeenCalledTimes(1);
});

test("latest: up to three messages and changes, Show all, and the reply box sends on Cmd/Ctrl+Enter", async () => {
  const onShowAll = vi.fn();
  const onReply = vi.fn();
  const screen = await render(
    <AgentPanel
      {...base}
      latest={[
        {
          id: "1",
          kind: "message",
          text: "Two prices conflict; using v2",
          at: NOW - 2 * MINUTE,
        },
        {
          id: "2",
          kind: "change",
          text: "Status → In progress",
          at: NOW - 3 * MINUTE,
        },
        { id: "3", kind: "message", text: "Starting.", at: NOW - 4 * MINUTE },
        { id: "4", kind: "message", text: "Hidden", at: NOW - 5 * MINUTE },
      ]}
      latestTotal={5}
      onShowAll={onShowAll}
      onReply={onReply}
    />,
  );
  const events = screen.container.querySelectorAll(
    "[data-slot=agent-panel-event]",
  );
  expect(events).toHaveLength(3);
  expect(events[0]!.textContent).toContain("Message: Two prices conflict");
  expect(events[1]!.getAttribute("data-kind")).toBe("change");
  expect(events[0]!.querySelector("time")!.textContent).toBe("2m ago");
  await screen.getByRole("button", { name: "Show all 5" }).click();
  expect(onShowAll).toHaveBeenCalledTimes(1);

  const send = screen.getByRole("button", { name: "Send reply" });
  await expect.element(send).toBeDisabled();
  const box = screen.getByRole("textbox", { name: "Reply to Claude Code…" });
  await box.fill("Use v1 please.");
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  expect(onReply).toHaveBeenCalledWith("Use v1 please.");
  await expect.element(box).toHaveValue("");
});

test("reply: a draft typed while a reply sends is kept", async () => {
  let resolve!: () => void;
  const onReply = vi.fn(
    () =>
      new Promise<void>((r) => {
        resolve = r;
      }),
  );
  const screen = await render(<AgentPanel {...base} onReply={onReply} />);
  const box = screen.getByRole("textbox", { name: "Reply to Claude Code…" });
  await box.fill("First");
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await box.fill("Second");
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  expect(onReply).toHaveBeenCalledTimes(1);
  resolve();
  await expect.element(box).toHaveValue("Second");
});

test("instructions: Escape hands focus back to ✎", async () => {
  const screen = await render(
    <AgentPanel
      {...base}
      instructions="Draft the proposal."
      onInstructionsChange={() => {}}
    />,
  );
  const edit = screen.getByRole("button", { name: "Edit instructions" });
  await edit.click();
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => document.activeElement)
    .toBe(screen.getByRole("button", { name: "Edit instructions" }).element());
});

test("section: collapsing keeps a reply draft", async () => {
  const screen = await render(
    <AgentPanel {...base} variant="section" onReply={() => {}} />,
  );
  await screen
    .getByRole("textbox", { name: "Reply to Claude Code…" })
    .fill("Half a thought");
  const trigger = screen.getByRole("button", { name: /^Agent/ });
  await trigger.click();
  await trigger.click();
  await expect
    .element(screen.getByRole("textbox", { name: "Reply to Claude Code…" }))
    .toHaveValue("Half a thought");
});

test("instructionsMaxLength and replyMaxLength: nothing is cut; past the limit the host's message shows and Send waits", async () => {
  const onReply = vi.fn();
  const screen = await render(
    <AgentPanel
      {...base}
      instructions="Draft."
      onInstructionsChange={() => {}}
      instructionsMaxLength={8}
      onReply={onReply}
      replyMaxLength={4}
      replyMaxLengthMessage={(n) =>
        `Reply can be up to 4 characters. Remove ${n} to send.`
      }
    />,
  );
  const reply = screen.getByRole("textbox", { name: /Reply to/ });
  await expect.element(reply).not.toHaveAttribute("maxlength");
  await userEvent.type(reply, "hello");
  await expect.element(reply).toHaveValue("hello");
  expect(
    slot(screen.container, "agent-panel-reply-counter")?.textContent,
  ).toContain("5/4");
  expect(slot(screen.container, "agent-panel-reply-error")?.textContent).toBe(
    "Reply can be up to 4 characters. Remove 1 to send.",
  );
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  expect(onReply).not.toHaveBeenCalled();

  await screen.getByRole("button", { name: "Edit instructions" }).click();
  const box = screen.getByRole("textbox", { name: "Instructions" });
  await expect.element(box).not.toHaveAttribute("maxlength");
});

test("instructionsMaxLength: instructions already past the limit can't be saved until shorter", async () => {
  const onInstructionsChange = vi.fn();
  const screen = await render(
    <AgentPanel
      {...base}
      instructions="Far too long."
      onInstructionsChange={onInstructionsChange}
      instructionsMaxLength={5}
    />,
  );
  await screen.getByRole("button", { name: "Edit instructions" }).click();
  const box = screen.getByRole("textbox", { name: "Instructions" });
  await expect.element(box).toHaveAttribute("aria-invalid", "true");
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
  expect(onInstructionsChange).not.toHaveBeenCalled();
  await box.fill("Short");
  await screen.getByRole("button", { name: "Save" }).click();
  expect(onInstructionsChange).toHaveBeenCalledWith("Short");
});
