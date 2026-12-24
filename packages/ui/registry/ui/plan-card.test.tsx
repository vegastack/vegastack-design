import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "../../test/stacking.css";
import {
  PlanCard,
  type PlanCardState,
  type PlanData,
  type PlanSpec,
} from "./plan-card";

const plan: PlanSpec = {
  agent: { id: "a1", name: "Ops assistant" },
  version: 2,
  title: "Clean up overdue tasks in Ops",
  goal: "Every task due before today is in Backlog with a note.",
  steps: [
    {
      id: "s1",
      text: "Find tasks in Ops due before today",
      effect: "read",
      touches: "12 tasks",
    },
    {
      id: "s2",
      text: "Move them to Backlog",
      effect: "change",
      touches: "12 tasks",
      detail: "One status change per task.",
    },
    {
      id: "s3",
      text: "Add a note “Moved by Ops assistant”",
      effect: "change",
      change: "changed",
    },
    { id: "s4", text: "Email the owners", effect: "send", change: "removed" },
    {
      id: "s5",
      text: "Post a summary in #ops",
      effect: "send",
      touches: "#ops",
      change: "new",
    },
  ],
  assumptions: ["Overdue means due date before today."],
  outOfScope: ["Touch other spaces", "Email anyone"],
  willAsk: "1 post to #ops",
  risk: "medium",
  riskReason: "changes 12 items, posts to a channel",
  revisionNote: "Dropped the email step as you asked.",
};

const handlers = () => ({
  onAccept: vi.fn(),
  onAcceptAndAllow: vi.fn(),
  onRequestChanges: vi.fn(),
  onReject: vi.fn(),
});

test("busy: the pressed answer spins and the rest are disabled", async () => {
  const h = handlers();
  function Host() {
    const [busy, setBusy] = React.useState(false);
    return (
      <PlanCard
        plan={plan}
        busy={busy}
        {...h}
        onAcceptAndAllow={() => setBusy(true)}
      />
    );
  }
  const screen = await render(<Host />);
  await screen
    .getByRole("button", {
      name: "Accept and allow these in this conversation",
    })
    .click();
  const allow = screen.container.querySelector<HTMLElement>(
    '[data-answer="accept-allow"]',
  )!;
  expect(allow.getAttribute("aria-busy")).toBe("true");
  const accept = screen.container.querySelector<HTMLButtonElement>(
    '[data-answer="accept"]',
  )!;
  expect(
    accept.disabled || accept.getAttribute("aria-disabled") === "true",
  ).toBe(true);
});

test("request changes: an overall note and a step note go back together; cancel returns focus", async () => {
  const h = handlers();
  const screen = await render(<PlanCard plan={plan} {...h} />);
  await screen.getByRole("button", { name: "Comment on step 5" }).click();
  const stepNote = screen.getByRole("textbox", { name: "A note on step 5" });
  await expect.element(stepNote).toHaveFocus();
  await userEvent.keyboard("Post in #general instead");
  await screen
    .getByRole("textbox", { name: "What should change?" })
    .fill("Only the Ops space.");
  await screen.getByRole("button", { name: "Send changes" }).click();
  expect(h.onRequestChanges).toHaveBeenCalledWith({
    note: "Only the Ops space.",
    steps: [{ index: 4, id: "s5", note: "Post in #general instead" }],
  });
});

test("request changes waits for a note, and cancel returns focus to it", async () => {
  const again = await render(<PlanCard plan={plan} {...handlers()} />);
  await again.getByRole("button", { name: "Request changes…" }).click();
  await expect
    .element(again.getByRole("button", { name: "Send changes" }))
    .toBeDisabled();
  await again.getByRole("button", { name: "Cancel" }).click();
  await expect
    .element(again.getByRole("button", { name: "Request changes…" }))
    .toHaveFocus();
});

test("a settled answer is announced when it changes on screen, never on first paint", async () => {
  function Host() {
    const [state, setState] = React.useState<PlanCardState>("pending");
    return (
      <PlanCard
        plan={plan}
        state={state}
        answeredBy="you"
        onAccept={() => setState("accepted")}
      />
    );
  }
  const screen = await render(<Host />);
  const region = () => screen.container.querySelector('[role="status"]');
  expect(region()?.textContent ?? "").toBe("");
  await screen.getByRole("button", { name: "Accept" }).click();
  await expect
    .poll(() => region()?.textContent)
    .toBe("Plan accepted by you · 4 steps");
});

test("answering by keyboard hands focus to Show plan once the answers are gone", async () => {
  function Host() {
    const [state, setState] = React.useState<PlanCardState>("pending");
    return (
      <PlanCard
        plan={plan}
        state={state}
        onAccept={() => setState("accepted")}
      />
    );
  }
  const screen = await render(<Host />);
  screen.container
    .querySelector<HTMLButtonElement>('[data-answer="accept"]')!
    .focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("button", { name: "Show plan" }))
    .toHaveFocus();
});

test("a new version clears the notes written against the old one", async () => {
  const onRequestChanges = vi.fn();
  function Host() {
    const [current, setCurrent] = React.useState(plan);
    return (
      <>
        <PlanCard plan={current} onRequestChanges={onRequestChanges} />
        <button
          type="button"
          onClick={() =>
            setCurrent({ ...plan, version: 3, steps: plan.steps.slice(1) })
          }
        >
          Revise
        </button>
      </>
    );
  }
  const screen = await render(<Host />);
  await screen.getByRole("button", { name: "Comment on step 1" }).click();
  await userEvent.keyboard("Wrong step later");
  await screen.getByRole("button", { name: "Revise" }).click();
  expect(
    screen.container.querySelector('[data-slot="plan-card-step-note"]'),
  ).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="plan-card-changes"]'),
  ).toBeNull();
  await screen.getByRole("button", { name: "Comment on step 1" }).click();
  await expect
    .element(screen.getByRole("textbox", { name: "A note on step 1" }))
    .toHaveValue("");
  await expect
    .element(screen.getByRole("textbox", { name: "What should change?" }))
    .toHaveValue("");
});

test("an answer from elsewhere never moves focus", async () => {
  let settle: () => void = () => {};
  function Host() {
    const [state, setState] = React.useState<PlanCardState>("pending");
    settle = () => setState("expired");
    return <PlanCard plan={plan} state={state} onAccept={vi.fn()} />;
  }
  const screen = await render(<Host />);
  (document.activeElement as HTMLElement | null)?.blur();
  React.act(() => settle());
  await expect
    .element(screen.getByRole("button", { name: "Show plan" }))
    .toBeVisible();
  expect(document.activeElement).toBe(document.body);
});

/* ---------------------------------------------------------------- mode="thread" (was ChatPlanCard) */

const THREAD_PLAN: PlanData = {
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
const threadHandlers = () => ({
  onApprove: vi.fn(),
  onKeepPlanning: vi.fn(),
  onReject: vi.fn(),
});

test("thread: one decision per version — Approve holds every action until the plan's state changes", async () => {
  const p = threadHandlers();
  const screen = await render(
    <PlanCard mode="thread" data={THREAD_PLAN} {...p} />,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Approve, ask before changes" }),
  );
  expect(p.onApprove).toHaveBeenCalledWith("ask_before_changes");
  await expect
    .element(screen.getByRole("button", { name: "Approve and run" }))
    .toBeDisabled();
  expect(p.onApprove).toHaveBeenCalledOnce();
  screen.rerender(
    <PlanCard mode="thread" data={{ ...THREAD_PLAN, version: 3 }} {...p} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Approve and run" }))
    .toBeEnabled();
});

test("thread: with nothing that needs an OK there is one Approve, which accepts without allowing", async () => {
  const p = threadHandlers();
  const screen = await render(
    <PlanCard mode="thread" data={{ ...THREAD_PLAN, needsOk: [] }} {...p} />,
  );
  expect(screen.getByText("Approve and run").query()).toBeNull();
  expect(screen.getByText("Approve, ask before changes").query()).toBeNull();
  await userEvent.click(
    screen.getByRole("button", { name: "Approve", exact: true }),
  );
  expect(p.onApprove).toHaveBeenCalledWith("ask_before_changes");
});

test("thread: without handlers a waiting plan is read-only for a reader who can't decide", async () => {
  const screen = await render(<PlanCard mode="thread" data={THREAD_PLAN} />);
  await expect
    .element(screen.getByText(/Waiting for approval/))
    .toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Approve|Keep planning/ }).query(),
  ).toBeNull();
});

test("thread: Reject carries a note, from inside Keep planning", async () => {
  const p = threadHandlers();
  const screen = await render(
    <PlanCard mode="thread" data={THREAD_PLAN} {...p} />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Keep planning" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Reject/ }));
  await userEvent.fill(screen.getByRole("textbox"), "Too broad");
  await userEvent.click(screen.getByRole("button", { name: "Reject plan" }));
  await vi.waitFor(() => expect(p.onReject).toHaveBeenCalledWith("Too broad"));
});

test("thread: a cancelled note never goes with a different decision", async () => {
  const p = threadHandlers();
  const screen = await render(
    <PlanCard mode="thread" data={THREAD_PLAN} {...p} />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Keep planning" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Reject/ }));
  await userEvent.fill(screen.getByRole("textbox"), "Too broad");
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  await userEvent.click(screen.getByRole("button", { name: "Keep planning" }));
  await userEvent.click(
    screen.getByRole("menuitem", { name: /Keep planning/ }),
  );
  await expect.element(screen.getByRole("textbox")).toHaveValue("");
  await userEvent.click(screen.getByRole("button", { name: "Keep planning" }));
  await vi.waitFor(() =>
    expect(p.onKeepPlanning).toHaveBeenCalledWith(undefined),
  );
  expect(p.onReject).not.toHaveBeenCalled();
});

test("the main button is last, in both modes", async () => {
  const order = (root: Element) =>
    [...root.querySelectorAll("button")].map((b) => b.textContent);
  const permission = await render(
    <PlanCard mode="permission" plan={plan} state="pending" {...handlers()} />,
  );
  expect(order(permission.container).at(-1)).toBe("Accept");
  const thread = await render(
    <PlanCard mode="thread" data={THREAD_PLAN} {...threadHandlers()} />,
  );
  expect(order(thread.container).at(-1)).toBe("Approve and run");
});
