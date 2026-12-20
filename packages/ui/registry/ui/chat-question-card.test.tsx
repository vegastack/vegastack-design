import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { QuestionCard, type QuestionData } from "./chat-question-card";

const DATA: QuestionData = {
  interactionId: "q1",
  state: "open",
  questions: [
    {
      id: "address",
      prompt: "Which address is Simran's?",
      allowOther: true,
      options: [
        {
          id: "sm",
          label: "sm@vegastack.com",
          description: "Google directory",
        },
        { id: "t1", label: "sm+t1@vegastack.com", description: "Test seat" },
      ],
    },
    {
      id: "tone",
      prompt: "How formal?",
      allowOther: true,
      options: [
        { id: "warm", label: "Warm" },
        { id: "formal", label: "Formal" },
      ],
    },
  ],
};

test("keyboard: 1–9 pick and take focus, arrows rove, Enter picks and moves on, then submits", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard data={DATA} onSubmit={onSubmit} onSkip={() => {}} />,
  );
  await expect.element(screen.getByText("1 of 2")).toBeInTheDocument();
  // One tab stop in a single-answer group.
  const options = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="question-option"]',
  );
  expect([...options].map((o) => o.tabIndex)).toEqual([0, -1, -1]);
  options[0]!.focus();
  await userEvent.keyboard("2");
  await expect
    .element(screen.getByRole("radio", { name: /sm\+t1/ }))
    .toHaveAttribute("aria-checked", "true");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("sm+t1"),
  );
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByText("How formal?")).toBeInTheDocument();
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("Warm"),
  );
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("radio", { name: "Formal" }))
    .toHaveAttribute("aria-checked", "true");
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ address: "t1", tone: "formal" });
  expect(onSubmit).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByRole("button", { name: "Submit" }))
    .toBeDisabled();
});

test("Enter on the close skips rather than submitting", async () => {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  const screen = await render(
    <QuestionCard
      data={{ ...DATA, questions: [DATA.questions[0]!] }}
      onSubmit={onSubmit}
      onSkip={onSkip}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  screen.getByRole("button", { name: "Skip this question" }).element().focus();
  await userEvent.keyboard("{Enter}");
  expect(onSkip).toHaveBeenCalledOnce();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("a new interaction starts clean", async () => {
  const screen = await render(
    <QuestionCard data={DATA} onSubmit={() => {}} onSkip={() => {}} />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  screen.rerender(
    <QuestionCard
      data={{ ...DATA, interactionId: "q2" }}
      onSubmit={() => {}}
      onSkip={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("radio", { name: /Google directory/ }))
    .toHaveAttribute("aria-checked", "false");
});

test("Other opens a text field whose words are the answer", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard
      data={{ ...DATA, questions: [DATA.questions[1]!] }}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  await userEvent.click(screen.getByRole("radio", { name: "Something else" }));
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Your answer" }),
    "Friendly but short",
  );
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ tone: "Friendly but short" });
});

const MULTI: QuestionData = {
  interactionId: "q-multi",
  state: "open",
  questions: [
    {
      id: "buzz",
      prompt: "When should the phone buzz?",
      allowOther: false,
      multi: true,
      options: [
        { id: "send", label: "When you send" },
        { id: "done", label: "When it's done" },
      ],
    },
  ],
};

test("several answers: number keys toggle, Enter submits what is picked", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard data={MULTI} onSubmit={onSubmit} onSkip={() => {}} />,
  );
  screen.container
    .querySelector<HTMLElement>('[data-slot="question-option"]')!
    .focus();
  await userEvent.keyboard("1");
  await userEvent.keyboard("2");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("When it's done"),
  );
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ buzz: "send, done" });
});

test("arrows reach Other and select it, keeping focus on the row", async () => {
  const screen = await render(
    <QuestionCard
      data={{ ...DATA, questions: [DATA.questions[1]!] }}
      onSubmit={() => {}}
      onSkip={() => {}}
    />,
  );
  screen.getByRole("radio", { name: "Warm" }).element().focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect
    .element(screen.getByRole("radio", { name: "Something else" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("radio", { name: "Warm" }))
    .toHaveAttribute("aria-checked", "false");
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("role")).toBe("radio"),
  );
});

test("Skip and Submit are one decision; a send that throws lets the person try again", async () => {
  const onSkip = vi.fn(() => new Promise<void>(() => {}));
  const onSubmit = vi.fn(() => {
    throw new Error("offline");
  });
  const one = { ...DATA, questions: [DATA.questions[0]!] };
  const screen = await render(
    <QuestionCard data={one} onSubmit={onSubmit} onSkip={() => {}} />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(onSubmit).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByRole("button", { name: "Submit" }))
    .toBeEnabled();
  screen.rerender(
    <QuestionCard data={one} onSubmit={onSubmit} onSkip={onSkip} />,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Skip this question" }),
  );
  await expect
    .element(screen.getByRole("button", { name: "Submit" }))
    .toBeDisabled();
  await expect
    .element(screen.getByRole("button", { name: "Skip this question" }))
    .toBeDisabled();
  expect(onSkip).toHaveBeenCalledOnce();
});
