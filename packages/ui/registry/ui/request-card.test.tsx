import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { RequestCard, type RequestCardAnswer } from "./request-card";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const ANSWERS: RequestCardAnswer[] = [
  { id: "once", label: "Allow", line: "Only this change", kind: "primary" },
  {
    id: "decline",
    label: "Don't allow",
    line: "Nothing changes",
    kind: "decline",
  },
];

const BASE = {
  title: "Make Priya Shah an Admin?",
};

const card = (props: Partial<React.ComponentProps<typeof RequestCard>> = {}) =>
  render(
    <RequestCard {...BASE} answers={ANSWERS} onAnswer={() => {}} {...props} />,
  );

test("the no comes first and the yes last, whatever order the answers come in", async () => {
  const screen = await card();
  const words = [
    ...screen.container.querySelectorAll<HTMLElement>("[data-answer]"),
  ].map((button) => button.dataset.answer);
  expect(words).toEqual(["decline", "once"]);
});

test("a failed answer frees the buttons and says so", async () => {
  const screen = await card({ onAnswer: () => Promise.reject(new Error("x")) });
  await screen.getByRole("button", { name: "Allow", exact: true }).click();
  await expect
    .element(screen.getByText("Couldn't send your answer. Try again."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Allow", exact: true }))
    .toBeEnabled();
});

test("an answer on its way holds the buttons, a second press sends nothing; the server's error frees them", async () => {
  const onAnswer = vi.fn(() => new Promise<void>(() => {}));
  const screen = await card({ onAnswer });
  await screen.getByRole("button", { name: "Allow", exact: true }).click();
  await expect
    .element(screen.getByRole("button", { name: "Allow", exact: true }))
    .toBeDisabled();
  expect(onAnswer).toHaveBeenCalledTimes(1);
  expect(
    screen.container.querySelector('[data-slot="request-card"]'),
  ).toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <RequestCard
      {...BASE}
      answers={ANSWERS}
      onAnswer={onAnswer}
      error="Already answered by Arjun."
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Already answered by Arjun.");
  await expect
    .element(screen.getByRole("button", { name: "Allow", exact: true }))
    .toBeEnabled();
});

test("pending from elsewhere and disabled hold the buttons", async () => {
  const screen = await card({ pending: true });
  await expect
    .element(screen.getByRole("button", { name: "Allow", exact: true }))
    .toBeDisabled();
  await screen.rerender(
    <RequestCard {...BASE} answers={ANSWERS} onAnswer={() => {}} disabled />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Don't allow" }))
    .toBeDisabled();
});

test("a reader who can't answer sees who it waits for, and no answer", async () => {
  const screen = await card({
    answers: ANSWERS,
    waitingFor: "Waiting for Arjun",
  });
  await expect
    .element(screen.getByText("Waiting for Arjun"))
    .toBeInTheDocument();
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
});

test("settling announces the server's words and keeps focus on the card's line", async () => {
  const onAnswer = vi.fn();
  const screen = await render(
    <RequestCard {...BASE} answers={ANSWERS} onAnswer={onAnswer} />,
  );
  await screen.getByRole("button", { name: "Allow", exact: true }).click();
  expect(onAnswer).toHaveBeenCalledWith("once");
  await screen.rerender(
    <RequestCard
      {...BASE}
      answers={ANSWERS}
      onAnswer={onAnswer}
      state="settled"
      settledWords="Made Priya Shah an Admin"
    />,
  );
  const line = screen.container.querySelector<HTMLElement>(
    '[data-slot="request-card-settled"]',
  )!;
  await expect.element(line).toHaveFocus();
  await expect
    .poll(() => screen.container.querySelector("[aria-live]")?.textContent)
    .toContain("Made Priya Shah an Admin");
});
