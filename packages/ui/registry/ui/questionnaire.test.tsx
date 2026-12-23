/**
 * Questionnaire — upstream's `@shadcn/react` engine plus
 * `packages/ui/upstream/patches/questionnaire.patch`.
 *
 * COMPILED CSS IS LOAD-BEARING HERE. `../../test/geometry.css` compiles the real token theme, so
 * every exception this patch implements is proven by MEASUREMENT rather than by reading a class
 * string back: the choice card really takes the focus tint (and keeps its border colour) when the
 * invisible input inside it takes focus, the answer field really computes `outline-style: none`
 * (and darkens its border, with no tint), a disabled choice really
 * still accepts pointer events, and every target really clears the 24px floor. axe's
 * `color-contrast` rule is live for the same reason.
 */
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "./questionnaire";

// ── helpers ───────────────────────────────────────────────────────────────────────────────────

const slot = (root: Element, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const slots = (root: Element, name: string) => [
  ...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`),
];
/** One of {@link slots}, by index — non-null so an off-by-one fails loudly rather than silently. */
const nth = (root: Element, name: string, index: number) => {
  const found = slots(root, name)[index];
  if (!found) throw new Error(`no [data-slot="${name}"] at index ${index}`);
  return found;
};

/** The ACTIVE item's subtree. Inactive items are `hidden` + `inert`, so every query is scoped. */
const activeItem = (root: Element) =>
  root.querySelector<HTMLElement>(
    '[data-slot="questionnaire-item"]:not([hidden])',
  )!;

/** Longer than the moment after a move in which the form takes no other: a second, separate press. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 550));

const TWO_ITEMS = [
  { name: "task", required: true },
  { name: "review", required: true },
] as const;

function TwoStep({
  invalid = false,
  disabledChoice = false,
  onSubmit,
}: {
  invalid?: boolean;
  disabledChoice?: boolean;
  onSubmit?: (data: FormData) => void;
}) {
  return (
    <Questionnaire
      items={TWO_ITEMS}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(new FormData(event.currentTarget));
      }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem invalid={invalid} name="task" required>
        <QuestionnaireTitle>What kind of change is this?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Choose the category that best describes the work.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="feature">
            <span>New feature</span>
            <QuestionnaireChoiceDescription>
              Something the product could not do before.
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="fix" disabled={disabledChoice}>
            Bug fix
          </QuestionnaireChoice>
          <QuestionnaireInput
            aria-label="Another kind of change"
            placeholder="Describe it…"
          />
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="review" required>
        <QuestionnaireTitle>How should it be reviewed?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
          <QuestionnaireChoice value="diff">Diff review</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
}

test("only the active item is rendered; the rest are hidden and inert", async () => {
  const screen = await render(<TwoStep />);
  expect(slots(screen.container, "questionnaire-item").length).toBe(2);
  expect(
    nth(screen.container, "questionnaire-item", 0).hasAttribute("hidden"),
  ).toBe(false);
  expect(
    nth(screen.container, "questionnaire-item", 1).hasAttribute("hidden"),
  ).toBe(true);
  expect(
    nth(screen.container, "questionnaire-item", 1).hasAttribute("inert"),
  ).toBe(true);
});

test("Composition / Navigation State: a required item blocks Next until it is answered", async () => {
  const screen = await render(<TwoStep />);
  const next = slot(screen.container, "questionnaire-next");
  const title = () =>
    slot(activeItem(screen.container), "questionnaire-title").textContent;

  // Previous is hidden on the first step, and Skip is hidden on a REQUIRED item: the engine
  // renders the navigation that applies and hides the rest, rather than disabling it.
  expect(
    slot(screen.container, "questionnaire-previous").hasAttribute("hidden"),
  ).toBe(true);
  expect(
    slot(screen.container, "questionnaire-skip").hasAttribute("hidden"),
  ).toBe(true);
  expect(next.getAttribute("data-status")).toBe("unanswered");

  // Unanswered: Next runs the item's own validity check and the flow stays put.
  await userEvent.click(next);
  expect(title()).toBe("What kind of change is this?");

  await screen.getByRole("radio", { name: /New feature/ }).click();
  await expect.poll(() => next.getAttribute("data-status")).toBe("answered");

  await userEvent.click(next);
  await expect
    .poll(
      () =>
        slot(activeItem(screen.container), "questionnaire-title").textContent,
    )
    .toBe("How should it be reviewed?");
  expect(
    slot(screen.container, "questionnaire-progress").getAttribute(
      "aria-valuenow",
    ),
  ).toBe("2");
});

test("Multiple Selection: `multiple` makes the choices checkboxes and the answer an array", async () => {
  let submitted: string[] = [];
  const screen = await render(
    <Questionnaire
      items={[{ name: "context", required: true }]}
      onSubmit={(event) => {
        event.preventDefault();
        submitted = new FormData(event.currentTarget).getAll(
          "context",
        ) as string[];
      }}
    >
      <QuestionnaireItem name="context" multiple required>
        <QuestionnaireTitle>What should it inspect?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="source">Source</QuestionnaireChoice>
          <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit>Share</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>,
  );
  const boxes = screen.container.querySelectorAll<HTMLInputElement>(
    '[data-slot="questionnaire-choice-input"]',
  );
  expect([...boxes].map((box) => box.type)).toEqual(["checkbox", "checkbox"]);

  await screen.getByRole("checkbox", { name: "Source" }).click();
  await screen.getByRole("checkbox", { name: "Tests" }).click();
  await screen.getByRole("button", { name: "Share" }).click();
  await expect.poll(() => submitted).toEqual(["source", "tests"]);
});

test("Freeform Answer: typing into the input clears the fixed choice, and submits as the answer", async () => {
  let answer: FormDataEntryValue | null = null;
  const screen = await render(
    <TwoStep onSubmit={(data) => (answer = data.get("task"))} />,
  );
  const feature = screen.getByRole("radio", { name: /New feature/ });
  await feature.click();
  await expect.element(feature).toBeChecked();

  const input = screen.getByRole("textbox", { name: "Another kind of change" });
  await userEvent.fill(input, "Documentation only");
  await expect
    .poll(() => (feature.element() as HTMLInputElement).checked)
    .toBe(false);

  await userEvent.click(slot(screen.container, "questionnaire-next"));
  await screen.getByRole("radio", { name: "Tests" }).click();
  await settle();
  await userEvent.click(slot(screen.container, "questionnaire-submit"));
  await expect.poll(() => answer).toBe("Documentation only");
});

test("Explicit Skip: Skip reports the skipped status and moves on without an answer", async () => {
  const statuses: string[] = [];
  const screen = await render(
    <Questionnaire
      items={[{ name: "notes" }, { name: "review", required: true }]}
      defaultItem="notes"
    >
      <QuestionnaireItem name="notes" onStatusChange={(s) => statuses.push(s)}>
        <QuestionnaireTitle>Anything to add?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="yes">Yes</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="review" required>
        <QuestionnaireTitle>How should it be reviewed?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>,
  );
  await userEvent.click(slot(screen.container, "questionnaire-skip"));
  await expect
    .poll(
      () =>
        slot(activeItem(screen.container), "questionnaire-title").textContent,
    )
    .toBe("How should it be reviewed?");
  expect(statuses).toContain("skipped");
});

test("Shortcuts: `shortcuts` puts a key on each choice and announces it", async () => {
  const screen = await render(
    <Questionnaire
      items={[
        {
          choices: [{ value: "a" }, { value: "b" }],
          name: "pick",
          required: true,
        },
      ]}
      shortcuts="letters"
    >
      <QuestionnaireItem name="pick" required>
        <QuestionnaireTitle>Pick one</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="a">Alpha</QuestionnaireChoice>
          <QuestionnaireChoice value="b">Beta</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit>Go</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>,
  );
  const choices = slots(screen.container, "questionnaire-choice");
  expect(choices.map((choice) => choice.getAttribute("data-shortcut"))).toEqual(
    ["A", "B"],
  );
  expect(
    slots(screen.container, "questionnaire-choice-shortcut").map(
      (element) => element.textContent,
    ),
  ).toEqual(["A", "B"]);
  expect(
    screen.container
      .querySelector('[data-slot="questionnaire-choice-input"]')
      ?.getAttribute("aria-keyshortcuts"),
  ).toBe("A");
});

test("Custom Validation / Controlled: `invalid` marks the item and surfaces the error", async () => {
  const screen = await render(
    <Questionnaire items={[{ name: "detail", required: true }]} item="detail">
      <QuestionnaireItem invalid name="detail" required>
        <QuestionnaireTitle>How much detail?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="summary">Summary</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>
          Public answers need more context.
        </QuestionnaireError>
      </QuestionnaireItem>
    </Questionnaire>,
  );
  const item = activeItem(screen.container);
  expect(item.getAttribute("aria-invalid")).toBe("true");
  expect(item.getAttribute("data-invalid")).toBe("");
  const error = slot(screen.container, "questionnaire-error");
  expect(error.textContent).toBe("Public answers need more context.");
  expect(item.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
  // A11Y-13: error copy reads through the family's `-text` ink, never the fill used as ink.
  const ink = error.className.split(/\s+/);
  expect(ink).toContain("text-destructive-text");
  expect(ink).not.toContain("text-destructive");
});

test("Resume: defaultChecked and defaultValue restore a saved answer", async () => {
  const screen = await render(
    <Questionnaire
      items={[{ name: "change", required: true }, { name: "notes" }]}
      defaultItem="notes"
    >
      <QuestionnaireItem name="change" required>
        <QuestionnaireTitle>Which migration?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="incremental" defaultChecked>
            Incremental
          </QuestionnaireChoice>
          <QuestionnaireChoice value="cutover">Cutover</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="notes">
        <QuestionnaireTitle>Saved note</QuestionnaireTitle>
        <QuestionnaireInput
          aria-label="Saved note"
          defaultValue="Keep the public API stable."
        />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>,
  );
  // `defaultItem` resumed at the second question…
  expect(
    slot(activeItem(screen.container), "questionnaire-title").textContent,
  ).toBe("Saved note");
  expect(
    slot(screen.container, "questionnaire-input").getAttribute("value") ??
      (slot(screen.container, "questionnaire-input") as HTMLInputElement).value,
  ).toBe("Keep the public API stable.");
  // …and the first question's saved answer is still there behind it.
  const restored = screen.container.querySelector<HTMLInputElement>(
    '[data-slot="questionnaire-choice-input"][value="incremental"]',
  )!;
  expect(restored.checked).toBe(true);
});

test("Conditional Items: a disabled item is stepped over and stops counting toward progress", async () => {
  const screen = await render(
    <Questionnaire
      items={[
        { name: "runtime", required: true },
        { disabled: true, name: "environment", required: true },
        { name: "approval", required: true },
      ]}
      defaultItem="runtime"
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="runtime" required>
        <QuestionnaireTitle>Where should it run?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="local">Local</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem disabled name="environment" required>
        <QuestionnaireTitle>Which environment?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="preview">Preview</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="approval" required>
        <QuestionnaireTitle>When to ask for approval?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="writes">
            Before writes
          </QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>,
  );
  // Three items declared, one disabled — progress counts the two that apply.
  expect(
    slot(screen.container, "questionnaire-progress").getAttribute(
      "aria-valuemax",
    ),
  ).toBe("2");

  await screen.getByRole("radio", { name: "Local" }).click();
  await userEvent.click(slot(screen.container, "questionnaire-next"));
  await expect
    .poll(
      () =>
        slot(activeItem(screen.container), "questionnaire-title").textContent,
    )
    .toBe("When to ask for approval?");
});

const STEPS = ["one", "two", "three"];

/** Three answered questions of one height, so Submit lies exactly where Next was. */
function Stepped({
  onSend,
  chosen = "1",
  ...props
}: Partial<React.ComponentProps<typeof Questionnaire>> & {
  onSend: (answers: FormDataEntryValue[]) => void;
  /** The answer each question starts with. */
  chosen?: string | null;
}) {
  return (
    <Questionnaire
      items={STEPS.map((name) => ({
        name,
        choices: [{ value: "1" }, { value: "2" }],
      }))}
      shortcuts="numbers"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onSend(STEPS.map((name) => data.get(name)!));
      }}
      {...props}
    >
      {STEPS.map((name) => (
        <QuestionnaireItem key={name} name={name} style={{ height: 160 }}>
          <QuestionnaireTitle>{name}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {["1", "2"].map((value) => (
              <QuestionnaireChoice
                key={value}
                value={value}
                defaultChecked={value === chosen}
              >
                {value}
              </QuestionnaireChoice>
            ))}
          </QuestionnaireChoices>
        </QuestionnaireItem>
      ))}
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
}

test("One press is one move: a second one never lands on Submit, and Submit twice submits once", async () => {
  const onSubmit = vi.fn();
  const { container } = await render(<Stepped onSend={onSubmit} />);
  const at = () =>
    slot(activeItem(container), "questionnaire-title").textContent;

  await userEvent.dblClick(slot(container, "questionnaire-next"));
  expect(at()).toBe("two");
  await settle();
  await userEvent.dblClick(slot(container, "questionnaire-next"));
  expect(at()).toBe("three");
  expect(onSubmit).not.toHaveBeenCalled();
  await settle();
  await userEvent.dblClick(slot(container, "questionnaire-previous"));
  expect(at()).toBe("two");
  await settle();
  // The keyboard's own way forward works from anywhere in the form, so a second press would submit.
  await userEvent.keyboard("{Control>}{Enter}{Enter}{/Control}");
  expect(at()).toBe("three");
  expect(onSubmit).not.toHaveBeenCalled();

  await settle();
  await userEvent.dblClick(slot(container, "questionnaire-submit"));
  expect(onSubmit).toHaveBeenCalledTimes(1);
  // The host's save failed: the person can press again.
  await settle();
  await userEvent.click(slot(container, "questionnaire-submit"));
  expect(onSubmit).toHaveBeenCalledTimes(2);
});

test("a next question that is slow to appear doesn't let the second press submit", async () => {
  const onSubmit = vi.fn();
  function SlowQuestion() {
    const [item, setItem] = React.useState("two");
    React.useEffect(() => {
      const from = performance.now();
      while (item === "three" && performance.now() - from < 700);
    }, [item]);
    return <Stepped item={item} onItemChange={setItem} onSend={onSubmit} />;
  }
  const { container } = await render(<SlowQuestion />);
  await userEvent.dblClick(slot(container, "questionnaire-next"));
  expect(slot(activeItem(container), "questionnaire-title").textContent).toBe(
    "three",
  );
  expect(onSubmit).not.toHaveBeenCalled();
});

test("Previous straight after Next goes back", async () => {
  const { container } = await render(<Stepped onSend={() => {}} />);
  await userEvent.click(slot(container, "questionnaire-next"));
  await userEvent.click(slot(container, "questionnaire-previous"));
  expect(slot(activeItem(container), "questionnaire-title").textContent).toBe(
    "one",
  );
});

test.each([
  ["unanswered questions", null],
  // Its own key changes nothing on an option already chosen; it is still an answer.
  ["questions answered before", "2"],
])(
  "answers typed at speed land on their own question: %s",
  async (_name, chosen) => {
    const onSubmit = vi.fn();
    const onChangeCapture = vi.fn();
    const { container } = await render(
      <Stepped
        onSend={onSubmit}
        chosen={chosen}
        onChangeCapture={onChangeCapture}
      />,
    );
    activeItem(container).querySelector("input")!.focus();
    for (const key of ["1", "{Enter}", "2", "{Enter}", "1", "{Enter}"]) {
      await userEvent.keyboard(key);
      await new Promise((resolve) => setTimeout(resolve, 160));
    }
    expect(onSubmit.mock.calls).toEqual([[["1", "2", "1"]]]);
    expect(onChangeCapture).toHaveBeenCalled();
  },
);
