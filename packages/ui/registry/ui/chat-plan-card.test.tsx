import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ChatPlanCard, type PlanData } from "./chat-plan-card";

const PLAN: PlanData = {
  id: "p1",
  version: 2,
  state: "waiting",
  title: "Compare makers",
  goal: "A comparison Simran can edit.",
  steps: Array.from({ length: 10 }, (_, i) => ({
    n: i + 1,
    text: `Step text ${i + 1}`,
    ...(i === 1 ? { detail: "Read-only research.", subagents: 4 } : {}),
  })),
  willChange: ["a new Google Doc", "1 email"],
  wont: ["create tasks"],
  needsOk: [{ step: 4, words: "sharing outside the chat" }],
  changedFrom: {
    version: 1,
    added: [3],
    removed: ["Post in #sales"],
    edited: [2],
  },
};
const props = () => ({
  onApprove: vi.fn(),
  onKeepPlanning: vi.fn(),
  onReject: vi.fn(),
});

test("one decision per version: Approve holds every action until the plan's state changes", async () => {
  const p = props();
  const screen = await render(<ChatPlanCard data={PLAN} {...p} />);
  await userEvent.click(
    screen.getByRole("button", { name: "Approve, ask before changes" }),
  );
  expect(p.onApprove).toHaveBeenCalledWith("ask_before_changes");
  await expect
    .element(screen.getByRole("button", { name: "Approve and run" }))
    .toBeDisabled();
  expect(p.onApprove).toHaveBeenCalledOnce();
  screen.rerender(<ChatPlanCard data={{ ...PLAN, version: 3 }} {...p} />);
  await expect
    .element(screen.getByRole("button", { name: "Approve and run" }))
    .toBeEnabled();
});

test("with nothing that needs an OK there is one Approve, which accepts without allowing", async () => {
  const p = props();
  const screen = await render(
    <ChatPlanCard data={{ ...PLAN, needsOk: [] }} {...p} />,
  );
  expect(screen.getByText("Approve and run").query()).toBeNull();
  expect(screen.getByText("Approve, ask before changes").query()).toBeNull();
  await userEvent.click(
    screen.getByRole("button", { name: "Approve", exact: true }),
  );
  expect(p.onApprove).toHaveBeenCalledWith("ask_before_changes");
});

test("without handlers a waiting plan is read-only for a reader who can't decide", async () => {
  const screen = await render(<ChatPlanCard data={PLAN} />);
  await expect
    .element(screen.getByText(/Waiting for approval/))
    .toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Approve|Keep planning/ }).query(),
  ).toBeNull();
});

test("Reject carries a note, from inside Keep planning", async () => {
  const p = props();
  const screen = await render(<ChatPlanCard data={PLAN} {...p} />);
  await userEvent.click(screen.getByRole("button", { name: "Keep planning" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Reject/ }));
  await userEvent.fill(screen.getByRole("textbox"), "Too broad");
  await userEvent.click(screen.getByRole("button", { name: "Reject plan" }));
  await vi.waitFor(() => expect(p.onReject).toHaveBeenCalledWith("Too broad"));
});
