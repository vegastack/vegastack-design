/**
 * AgentQuestionForm — ours: a compact pick-and-send form for one single-choice question, and a
 * stepped `Questionnaire` for the rest. `../../test/geometry.css` compiles the real token theme so
 * axe's colour-contrast rule is live and the narrow-container measurement is real.
 */
import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  AgentQuestionForm,
  type AgentQuestionFormAnswer,
  type AgentQuestionFormQuestion,
} from "./agent-question-form";

const slot = (root: Element, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const slots = (root: Element, name: string) => [
  ...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`),
];
/** The active step's fieldset; inactive steps are `hidden` + `inert`. */
const activeItem = (root: Element) =>
  root.querySelector<HTMLElement>(
    '[data-slot="questionnaire-item"]:not([hidden])',
  )!;
const inputs = (root: Element) => [
  ...activeItem(root).querySelectorAll<HTMLInputElement>(
    '[data-slot="questionnaire-choice-input"]',
  ),
];
const next = (root: Element) =>
  root.querySelector<HTMLButtonElement>('[data-slot="questionnaire-next"]')!;

/** Longer than the moment after a move or a send in which the form takes no other. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 550));

const one: AgentQuestionFormQuestion[] = [
  {
    header: "Colour",
    question: "Which colour temperature?",
    options: [
      { label: "4000 K", description: "Neutral white, the current default." },
      { label: "3000 K", description: "Warmer; needs new samples." },
    ],
  },
];

const batch: AgentQuestionFormQuestion[] = [
  {
    header: "Layout",
    question: "How should the page be laid out?",
    options: [
      {
        label: "Sidebar",
        description: "Navigation on the left.",
        preview:
          "┌────┬────────────────────────────────────────────────────────────────────────────────────────────┐",
      },
      {
        label: "Tabs",
        description: "Navigation as tabs.",
        preview: "[ Inbox | Projects ]",
      },
    ],
  },
  {
    header: "Notify",
    question: "Who should hear about it?",
    multiSelect: true,
    options: [
      { label: "Assignee", description: "The person it is for." },
      { label: "Followers", description: "Everyone following." },
      { label: "Channel", description: "The project's channel." },
    ],
  },
];

test("compact Other reveals a box and sends the person's own words", async () => {
  const onSubmit = vi.fn(async () => null);
  const screen = await render(
    <AgentQuestionForm questions={one} onSubmit={onSubmit} />,
  );
  const other = slot(screen.container, "agent-question-form-other")!;
  expect(other.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(other);
  expect(other.getAttribute("aria-expanded")).toBe("true");
  const send = slot(screen.container, "agent-question-form-send")!;
  expect(send.hasAttribute("data-disabled")).toBe(true);
  await userEvent.fill(
    screen.container.querySelector("textarea")!,
    "  5000 K, it is a warehouse  ",
  );
  await userEvent.click(send);
  expect(onSubmit).toHaveBeenCalledWith([
    { selected: [], other: "5000 K, it is a warehouse" },
  ]);
});

test("an error from onSubmit shows as an alert and the form stays editable", async () => {
  const onSubmit = vi.fn(async () => "Couldn't send. Try again.");
  const screen = await render(
    <AgentQuestionForm questions={one} onSubmit={onSubmit} />,
  );
  await userEvent.click(
    slots(screen.container, "agent-question-form-option")[0]!,
  );
  await expect
    .poll(() => slot(screen.container, "agent-question-form-error"))
    .not.toBeNull();
  const alert = slot(screen.container, "agent-question-form-error")!;
  expect(alert.getAttribute("role")).toBe("alert");
  expect(alert.textContent).toBe("Couldn't send. Try again.");
  const root = slot(screen.container, "agent-question-form")!;
  expect(root.dataset.state).toBe("idle");
  expect(
    slots(screen.container, "agent-question-form-option")[1]!.hasAttribute(
      "data-disabled",
    ),
  ).toBe(false);
});

test("a batch is the full form: steps, Next only once answered, focus follows the step", async () => {
  const screen = await render(
    <AgentQuestionForm questions={batch} onSubmit={async () => null} />,
  );
  const root = slot(screen.container, "agent-question-form")!;
  expect(root.dataset.mode).toBe("full");
  expect(root.tagName).toBe("FORM");
  const chips = slots(screen.container, "agent-question-form-step-chip");
  expect(chips.map((chip) => chip.textContent)).toEqual([
    "Layout",
    "Notify",
    "Review",
  ]);
  expect(chips[0]!.getAttribute("aria-current")).toBe("step");
  // Every option shows its description; the first is recommended.
  expect(activeItem(screen.container).textContent).toContain(
    "Navigation on the left.",
  );
  expect(
    slots(activeItem(screen.container), "agent-question-form-recommended"),
  ).toHaveLength(1);
  expect(next(screen.container).disabled).toBe(true);

  await userEvent.click(inputs(screen.container)[1]!);
  expect(next(screen.container).disabled).toBe(false);
  expect(chips[0]!.hasAttribute("data-answered")).toBe(true);
  await userEvent.click(next(screen.container));
  await expect
    .poll(() => activeItem(screen.container).textContent)
    .toContain("Who should hear about it?");
  expect(document.activeElement).toBe(activeItem(screen.container));
  expect(chips[1]!.getAttribute("aria-current")).toBe("step");
});

test("single-select: Other and the options exclude each other", async () => {
  const screen = await render(
    <AgentQuestionForm questions={batch} onSubmit={async () => null} />,
  );
  const [sidebar, , other] = inputs(screen.container);
  expect(inputs(screen.container)[0]!.type).toBe("radio");
  await userEvent.click(sidebar!);
  expect(sidebar!.checked).toBe(true);

  await userEvent.click(other!);
  expect(other!.checked).toBe(true);
  expect(sidebar!.checked).toBe(false);
  const box = activeItem(screen.container).querySelector("textarea")!;
  // Other with nothing typed is not an answer yet.
  expect(next(screen.container).disabled).toBe(true);
  await userEvent.fill(box, "A split view");
  expect(next(screen.container).disabled).toBe(false);

  await userEvent.click(sidebar!);
  expect(sidebar!.checked).toBe(true);
  expect(other!.checked).toBe(false);
  expect(activeItem(screen.container).querySelector("textarea")).toBeNull();
});

test("multi-select, notes and the review: the payload has one answer per question", async () => {
  const onSubmit = vi.fn<
    (answers: AgentQuestionFormAnswer[]) => Promise<string | null>
  >(async () => null);
  const screen = await render(
    <AgentQuestionForm questions={batch} onSubmit={onSubmit} />,
  );
  // Question 1: a number key picks the second option.
  inputs(screen.container)[0]!.focus();
  await userEvent.keyboard("2");
  expect(inputs(screen.container)[1]!.checked).toBe(true);
  await userEvent.click(next(screen.container));
  await expect
    .poll(() => activeItem(screen.container).textContent)
    .toContain("Choose any");

  // Question 2: checkboxes; Other combines with options; a note.
  const boxes = inputs(screen.container);
  expect(boxes[0]!.type).toBe("checkbox");
  await userEvent.click(boxes[0]!);
  await userEvent.click(boxes[2]!);
  await userEvent.click(boxes[3]!);
  expect(boxes[0]!.checked && boxes[2]!.checked && boxes[3]!.checked).toBe(
    true,
  );
  await userEvent.fill(
    activeItem(screen.container).querySelector("textarea")!,
    "the client",
  );
  const noteToggle = slot(
    activeItem(screen.container),
    "agent-question-form-notes",
  )!.querySelector("button")!;
  await userEvent.click(noteToggle);
  expect(noteToggle.getAttribute("aria-expanded")).toBe("true");
  const textareas = activeItem(screen.container).querySelectorAll("textarea");
  await userEvent.fill(textareas[1]!, "Only this week");
  expect(next(screen.container).textContent).toBe("Review");
  await settle();
  await userEvent.click(next(screen.container));

  // Review lists every answer, then Send all sends them.
  await expect
    .poll(() => activeItem(screen.container).textContent)
    .toContain("Review your answers");
  const review = slot(activeItem(screen.container), "agent-question-answers")!;
  expect(review.textContent).toContain("Tabs");
  expect(review.textContent).toContain("Assignee, Channel");
  expect(review.textContent).toContain("Only this week");
  const submit = slot(screen.container, "agent-question-form-submit")!;
  expect(submit.textContent).toBe("Send all");
  await settle();
  await userEvent.click(submit);
  expect(onSubmit).toHaveBeenCalledWith([
    { selected: ["Tabs"] },
    {
      selected: ["Assignee", "Channel"],
      other: "the client",
      notes: "Only this week",
    },
  ]);
  await expect
    .poll(() => slot(screen.container, "agent-question-form")!.dataset.state)
    .toBe("sent");
});

test("full form: an error keeps it editable; disabled locks everything", async () => {
  const screen = await render(
    <AgentQuestionForm
      questions={[batch[1]!]}
      onSubmit={async () => "The agent stopped."}
    />,
  );
  await userEvent.click(inputs(screen.container)[0]!);
  await userEvent.click(next(screen.container));
  await settle();
  await userEvent.click(slot(screen.container, "agent-question-form-submit")!);
  await expect
    .poll(
      () => slot(screen.container, "agent-question-form-error")?.textContent,
    )
    .toBe("The agent stopped.");
  expect(
    slot(screen.container, "agent-question-form-error")!.getAttribute("role"),
  ).toBe("alert");
  expect(
    slot(screen.container, "agent-question-form-submit")!.hasAttribute(
      "data-disabled",
    ),
  ).toBe(false);

  const locked = await render(
    <AgentQuestionForm
      questions={batch}
      onSubmit={async () => null}
      disabled
    />,
  );
  expect(inputs(locked.container).every((input) => input.disabled)).toBe(true);
});

test("one press is one move: a double click on Review never sends, and Send all twice sends once", async () => {
  // It fails at once, so nothing but the press itself holds the second one back.
  const onSubmit = vi.fn(async () => "The agent stopped.");
  const { container } = await render(
    <>
      {/* Steps of one height: Send all lies exactly where Review was. */}
      <style>{`[data-slot="questionnaire-item"]:not([hidden]) { height: 320px }`}</style>
      <AgentQuestionForm questions={[batch[1]!]} onSubmit={onSubmit} />
    </>,
  );
  await userEvent.click(inputs(container)[0]!);
  await userEvent.dblClick(next(container));
  expect(activeItem(container).textContent).toContain("Review your answers");
  expect(onSubmit).not.toHaveBeenCalled();

  await settle();
  const send = slot(container, "agent-question-form-submit")!;
  await userEvent.dblClick(send);
  await expect
    .poll(() => slot(container, "agent-question-form-error")?.textContent)
    .toBe("The agent stopped.");
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await settle();
  await userEvent.click(send);
  await expect.poll(() => onSubmit.mock.calls.length).toBe(2);
});

test("compact: a double click on an option sends once, even when the send fails at once", async () => {
  const onSubmit = vi.fn(async () => "The agent stopped.");
  const { container } = await render(
    <AgentQuestionForm questions={one} onSubmit={onSubmit} />,
  );
  const option = [...container.querySelectorAll("button")].find((button) =>
    button.textContent?.includes("4000 K"),
  )!;
  await userEvent.dblClick(option);
  await expect
    .poll(() => slot(container, "agent-question-form-error")?.textContent)
    .toBe("The agent stopped.");
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await settle();
  await userEvent.click(option);
  await expect.poll(() => onSubmit.mock.calls.length).toBe(2);
});

test("answers typed at speed land on their own question", async () => {
  const onSubmit = vi.fn(async () => null);
  const { container } = await render(
    <AgentQuestionForm
      questions={[one[0]!, one[0]!, one[0]!]}
      onSubmit={onSubmit}
    />,
  );
  inputs(container)[0]!.focus();
  for (const key of ["1", "{Enter}", "2", "{Enter}", "1", "{Enter}"]) {
    await userEvent.keyboard(key);
    await new Promise((resolve) => setTimeout(resolve, 160));
  }
  await settle();
  await userEvent.click(slot(container, "agent-question-form-submit")!);
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith([
    { selected: ["4000 K"] },
    { selected: ["3000 K"] },
    { selected: ["4000 K"] },
  ]);
});
