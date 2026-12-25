/**
 * QuestionCard — the invariants of the two parts it replaced (the thread's own card,
 * `agent-question-form` for the form): one decision per card, keys, a new interaction starting
 * clean, own words as the answer, one answer per question, and `disabled` locking a reader out.
 */
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  QuestionCard,
  type QuestionData,
  type QuestionFormAnswer,
  type QuestionFormQuestion,
} from "./question-card";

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
const ONE = { ...DATA, questions: [DATA.questions[0]!] };

const rows = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="question-option-row"]'),
];

test("thread keys: 1–9 pick and take focus, arrows rove, Enter picks and moves on, then sends once", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={DATA}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  await expect.element(screen.getByText("1 of 2")).toBeInTheDocument();
  // One tab stop in a single-answer group.
  expect(rows(screen.container).map((o) => o.tabIndex)).toEqual([0, -1, -1]);
  rows(screen.container)[0]!.focus();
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
    .element(screen.getByRole("button", { name: "Send all" }))
    .toBeDisabled();
});

test("number keys belong to the card that holds focus", async () => {
  const first = vi.fn();
  const screen = await render(
    <div>
      <QuestionCard
        mode="thread"
        data={ONE}
        onSubmit={first}
        onSkip={() => {}}
      />
      <QuestionCard
        mode="thread"
        data={{ ...ONE, interactionId: "q-other" }}
        onSubmit={() => {}}
        onSkip={() => {}}
      />
    </div>,
  );
  rows(screen.container)[0]!.focus();
  await userEvent.keyboard("2");
  const picked = screen.container.querySelectorAll(
    '[data-slot="question-option-row"][aria-checked="true"]',
  );
  expect(picked).toHaveLength(1);
});

test("Skip ends the questions: what was answered before it is sent, the rest is left out", async () => {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={DATA}
      onSubmit={onSubmit}
      onSkip={onSkip}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  await expect.element(screen.getByText("How formal?")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("radio", { name: "Warm" }));
  await userEvent.click(
    screen.getByRole("button", { name: "Skip the questions" }),
  );
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(Object.keys(onSubmit.mock.calls[0]![0])).toHaveLength(1);
  expect(onSubmit.mock.calls[0]![0]).not.toHaveProperty("tone");
  expect(onSkip).not.toHaveBeenCalled();
});

test("Skip sends what Next settled, whichever question is on screen, and never a pick left behind", async () => {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={DATA}
      onSubmit={onSubmit}
      onSkip={onSkip}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  await userEvent.click(screen.getByRole("radio", { name: "Warm" }));
  await userEvent.click(
    screen.getByRole("button", { name: /Back to question 1/ }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Skip the questions" }),
  );
  expect(onSkip).not.toHaveBeenCalled();
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(Object.keys(onSubmit.mock.calls[0]![0])).toHaveLength(1);
  expect(onSubmit.mock.calls[0]![0]).not.toHaveProperty("tone");
});

test("Skip on a lone question skips rather than sending", async () => {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={ONE}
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
    <QuestionCard
      mode="thread"
      data={DATA}
      onSubmit={() => {}}
      onSkip={() => {}}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  screen.rerender(
    <QuestionCard
      mode="thread"
      data={{ ...DATA, interactionId: "q2" }}
      onSubmit={() => {}}
      onSkip={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("radio", { name: /Google directory/ }))
    .toHaveAttribute("aria-checked", "false");
});

test("Something else opens a field whose words are the answer", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={{ ...DATA, questions: [DATA.questions[1]!] }}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  await userEvent.click(screen.getByRole("radio", { name: "Something else" }));
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Something else" }),
    "Friendly but short",
  );
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ tone: "Friendly but short" });
});

test("a question with no options is its text field: typed words are the answer, and Next lands in the next field", async () => {
  const onSubmit = vi.fn();
  const open = (id: string, prompt: string) => ({
    ...DATA.questions[1]!,
    id,
    prompt,
    options: [],
  });
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={{
        ...DATA,
        questions: [
          open("from", "From which city?"),
          open("when", "Which day?"),
        ],
      }}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  expect(screen.container.querySelector('[role="radio"]')).toBeNull();
  await userEvent.fill(
    screen.getByRole("textbox", { name: "From which city?" }),
    "Delhi",
  );
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("textbox", { name: "Which day?" }))
    .toHaveFocus();
  await userEvent.keyboard("Monday 1{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ from: "Delhi", when: "Monday 1" });
});

test("several answers: number keys toggle, Enter sends what is picked", async () => {
  const onSubmit = vi.fn();
  const multi: QuestionData = {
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
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={multi}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  rows(screen.container)[0]!.focus();
  await userEvent.keyboard("1");
  await userEvent.keyboard("2");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("When it's done"),
  );
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith({ buzz: "send, done" });
});

test("Send and Skip are one decision; a send that throws lets the person try again", async () => {
  const onSkip = vi.fn(() => new Promise<void>(() => {}));
  const onSubmit = vi.fn(() => {
    throw new Error("offline");
  });
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={ONE}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(onSubmit).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByRole("button", { name: "Send" }))
    .toBeEnabled();
  screen.rerender(
    <QuestionCard
      mode="thread"
      data={ONE}
      onSubmit={onSubmit}
      onSkip={onSkip}
    />,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Skip this question" }),
  );
  await expect
    .element(screen.getByRole("button", { name: "Send" }))
    .toBeDisabled();
  await expect
    .element(screen.getByRole("button", { name: "Skip this question" }))
    .toBeDisabled();
  expect(onSkip).toHaveBeenCalledOnce();
});

// A host may answer a send with `error` instead of a rejection. Each new failure must hand the
// card back with the person's words still in it, or what they wrote is stranded behind a lock.
test("a host-reported error hands the card back each time, with the answer kept", async () => {
  const onSubmit = vi.fn();
  const tone = { ...DATA, questions: [DATA.questions[1]!] };
  const card = (error?: string) => (
    <QuestionCard
      mode="thread"
      data={tone}
      onSubmit={onSubmit}
      onSkip={() => {}}
      error={error}
    />
  );
  const screen = await render(card());
  const send = () => screen.getByRole("button", { name: "Send" });
  const words = () => screen.getByRole("textbox", { name: "Something else" });
  await userEvent.click(screen.getByRole("radio", { name: "Something else" }));
  await userEvent.fill(words(), "Friendly but short");
  await userEvent.click(send());
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  await expect.element(send()).toBeDisabled();

  screen.rerender(card("Offline"));
  await expect.element(send()).toBeEnabled();
  await expect.element(screen.getByRole("alert")).toHaveTextContent("Offline");
  await expect.element(words()).toHaveValue("Friendly but short");

  // Retry while "Offline" still stands: held, and the same error again is not a new failure.
  await userEvent.click(send());
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  await expect.element(send()).toBeDisabled();
  screen.rerender(card("Offline"));
  await expect.element(send()).toBeDisabled();

  // The host clears it, then reports the retry's own failure.
  screen.rerender(card());
  await expect.element(send()).toBeDisabled();
  screen.rerender(card("Retry failed"));
  await expect.element(send()).toBeEnabled();
  await expect
    .element(screen.getByRole("button", { name: "Skip this question" }))
    .toBeEnabled();
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Retry failed");
  await expect.element(words()).toHaveValue("Friendly but short");
  await userEvent.click(send());
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(3));
  expect(onSubmit).toHaveBeenLastCalledWith({ tone: "Friendly but short" });
});

const BATCH: QuestionFormQuestion[] = [
  {
    header: "Layout",
    question: "How should the page be laid out?",
    options: [
      { label: "Sidebar", description: "Navigation on the left." },
      { label: "Tabs", description: "Navigation as tabs." },
    ],
  },
  {
    header: "Notify",
    question: "Who should hear about it?",
    multiSelect: true,
    options: [
      { label: "Assignee" },
      { label: "Followers" },
      { label: "Channel" },
    ],
  },
];

test("form: one answer per question, with own words and a note", async () => {
  const onSubmit = vi.fn<
    (answers: QuestionFormAnswer[]) => Promise<string | null>
  >(async () => null);
  const screen = await render(
    <QuestionCard mode="form" questions={BATCH} onSubmit={onSubmit} />,
  );
  await userEvent.click(screen.getByRole("radio", { name: /Tabs/ }));
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Assignee" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Channel" }));
  await userEvent.click(
    screen.getByRole("checkbox", { name: "Something else" }),
  );
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Something else" }),
    "the client",
  );
  await userEvent.click(screen.getByRole("button", { name: "Add a note" }));
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Add a note" }),
    "Only this week",
  );
  await userEvent.click(screen.getByRole("button", { name: "Send all" }));
  expect(onSubmit).toHaveBeenCalledWith([
    { selected: ["Tabs"] },
    {
      selected: ["Assignee", "Channel"],
      other: "the client",
      notes: "Only this week",
    },
  ]);
  await expect
    .poll(
      () =>
        screen.container.querySelector<HTMLElement>(
          '[data-slot="question-card"]',
        )!.dataset.state,
    )
    .toBe("sent");
});

test("form: an error keeps it editable; disabled locks every answer", async () => {
  const screen = await render(
    <QuestionCard
      mode="form"
      questions={[BATCH[0]!]}
      onSubmit={async () => "The agent stopped."}
    />,
  );
  await userEvent.click(screen.getByRole("radio", { name: /Sidebar/ }));
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("The agent stopped.");
  await expect
    .element(screen.getByRole("radio", { name: /Tabs/ }))
    .toBeEnabled();

  const locked = await render(
    <QuestionCard
      mode="form"
      questions={BATCH}
      onSubmit={async () => null}
      disabled
    />,
  );
  expect(
    rows(locked.container).every((row) => row.hasAttribute("data-disabled")),
  ).toBe(true);
});

test("a reload brings back the answers not sent yet and the question on screen; once sent they are gone", async () => {
  const onSubmit = vi.fn();
  const card = (
    <QuestionCard
      mode="thread"
      keepAs="kept"
      data={DATA}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />
  );
  const first = await render(card);
  await first.getByText("sm@vegastack.com").click();
  await first.getByRole("button", { name: "Next" }).click();
  await first.getByText("Formal", { exact: true }).click();
  await first.unmount();

  const again = await render(card);
  await expect.element(again.getByText("2 of 2")).toBeInTheDocument();
  await again.getByRole("button", { name: "Send all" }).click();
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({ address: "sm", tone: "formal" }),
  );
  await vi.waitFor(() =>
    expect(sessionStorage.getItem("vs_question:kept")).toBeNull(),
  );
});
