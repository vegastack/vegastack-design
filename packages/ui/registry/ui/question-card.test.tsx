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

test("one press answers each question and sends once; arrows move and never answer", async () => {
  const onSubmit = vi.fn(() => new Promise<void>(() => {}));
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
  expect(rows(screen.container).map((o) => o.tabIndex)).toEqual([0, -1]);
  rows(screen.container)[0]!.focus();
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("sm+t1"),
  );
  expect(screen.container.querySelector('[aria-checked="true"]')).toBeNull();
  await userEvent.keyboard("2");
  // A second press while the first answer stands changes nothing.
  await userEvent.keyboard("1");
  await expect.element(screen.getByText("How formal?")).toBeInTheDocument();
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("Warm"),
  );
  const formal = screen.getByRole("radio", { name: "Formal" });
  await userEvent.dblClick(formal);
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({ address: "t1", tone: "formal" }),
  );
  await userEvent.click(formal, { force: true });
  expect(onSubmit).toHaveBeenCalledOnce();
});

test("while the pressed answer stands, a locked card sends nothing and a second way to send adds nothing", async () => {
  const held = vi.fn();
  const card = (pending: boolean) => (
    <QuestionCard
      mode="thread"
      data={ONE}
      pending={pending}
      onSubmit={held}
      onSkip={() => {}}
    />
  );
  const screen = await render(card(false));
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await screen.rerender(card(true));
  await new Promise((done) => setTimeout(done, 600));
  await screen.rerender(card(false));
  expect(held).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await vi.waitFor(() => expect(held).toHaveBeenCalledOnce());

  const refused = vi.fn(() => Promise.reject(new Error("Couldn't send.")));
  const other = await render(
    <QuestionCard
      mode="thread"
      data={{ ...ONE, interactionId: "q-refused" }}
      onSubmit={refused}
      onSkip={() => {}}
    />,
  );
  const own = other.container;
  rows(own)[0]!.click();
  await vi.waitFor(() =>
    expect(rows(own)[0]!.getAttribute("aria-checked")).toBe("true"),
  );
  own.querySelector("textarea")!.focus();
  await userEvent.keyboard("{Enter}");
  await new Promise((done) => setTimeout(done, 700));
  expect(refused).toHaveBeenCalledOnce();
  // A failed send can be skipped too.
  await expect
    .element(other.getByRole("button", { name: "Skip this question" }).last())
    .toBeEnabled();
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

test("Skip leaves one question out and goes on; what was answered is sent", async () => {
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
  await expect.element(screen.getByText("How formal?")).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Skip this question" }),
  );
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({ address: "sm" }),
  );
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(onSkip).not.toHaveBeenCalled();
});

test("going back keeps the answer, and another press changes it", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={DATA}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
  await userEvent.click(
    screen.getByRole("radio", { name: /Google directory/ }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Back to question 1" }),
  );
  await expect
    .element(screen.getByRole("radio", { name: /Google directory/ }))
    .toHaveAttribute("aria-checked", "true");
  await userEvent.click(screen.getByRole("radio", { name: /Test seat/ }));
  await userEvent.click(screen.getByRole("radio", { name: "Warm" }));
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({ address: "t1", tone: "warm" }),
  );
});

test("Skip with nothing answered skips rather than sending", async () => {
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
  screen.getByRole("button", { name: "Skip this question" }).element().focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onSkip).toHaveBeenCalledOnce());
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

test("Something else: typed words are the answer", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <QuestionCard
      mode="thread"
      data={{ ...DATA, questions: [DATA.questions[1]!] }}
      onSubmit={onSubmit}
      onSkip={() => {}}
    />,
  );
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

test("a send that throws lets the person try again; Skip is held like a send", async () => {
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
  await expect.element(screen.getByRole("alert")).toHaveTextContent("offline");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));

  const other = await render(
    <QuestionCard
      mode="thread"
      data={{ ...ONE, interactionId: "held" }}
      onSubmit={() => {}}
      onSkip={onSkip}
    />,
  );
  const held = other.container.querySelector<HTMLElement>(
    '[data-slot="question-card-skip"]',
  )!;
  held.click();
  held.click();
  await vi.waitFor(() => expect(onSkip).toHaveBeenCalledOnce());
  expect(
    rows(other.container).every((row) => row.hasAttribute("data-disabled")),
  ).toBe(true);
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
  await userEvent.click(screen.getByRole("checkbox", { name: "Assignee" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Channel" }));
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Something else" }),
    "the client",
  );
  await userEvent.click(screen.getByRole("button", { name: "Add a note" }));
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Add a note" }),
    "Only this week",
  );
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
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
  await expect.element(first.getByText("2 of 2")).toBeInTheDocument();
  await first
    .getByRole("textbox", { name: "Something else" })
    .fill("Like a friend");
  await first.unmount();

  const again = await render(card);
  await expect.element(again.getByText("2 of 2")).toBeInTheDocument();
  await again.getByRole("button", { name: "Send" }).click();
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith({
      address: "sm",
      tone: "Like a friend",
    }),
  );
  await vi.waitFor(() =>
    expect(sessionStorage.getItem("vs_question:kept")).toBeNull(),
  );
});
