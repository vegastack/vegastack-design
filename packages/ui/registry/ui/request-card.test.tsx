import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { RequestCard, type RequestCardAnswer } from "./request-card";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const ANSWERS: RequestCardAnswer[] = [
  { id: "once", label: "Allow once", line: "Only this post", kind: "primary" },
  {
    id: "always:place",
    label: "Always allow in #sales",
    line: "Only this: post in #sales",
    kind: "neutral",
  },
  { id: "decline", label: "Deny", line: "Scout hears no", kind: "decline" },
  {
    id: "block:place",
    label: "Block in #sales",
    line: "Never post in #sales",
    kind: "decline",
  },
];
// An every-time ask: each group is one answer, a plain pill that answers at once.
const EVERY_TIME: RequestCardAnswer[] = [
  { id: "once", label: "Allow once", line: "Only this post", kind: "primary" },
  { id: "decline", label: "Deny", line: "Scout hears no", kind: "decline" },
];

const BASE = {
  label: "Scout wants to post in Slack",
  title: "Post the weekly summary in #sales",
};

const card = (props: Partial<React.ComponentProps<typeof RequestCard>> = {}) =>
  render(
    <RequestCard
      {...BASE}
      answers={EVERY_TIME}
      onAnswer={() => {}}
      {...props}
    />,
  );

test("a failed answer frees the pills and says so", async () => {
  const screen = await card({ onAnswer: () => Promise.reject(new Error("x")) });
  await screen.getByRole("button", { name: "Allow once" }).click();
  await expect
    .element(screen.getByText("Couldn't send your answer. Try again."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeEnabled();
});

test("an answer on its way holds the pills, a second press sends nothing; the server's error frees them", async () => {
  const onAnswer = vi.fn(() => new Promise<void>(() => {}));
  const screen = await card({ onAnswer });
  await screen.getByRole("button", { name: "Allow once" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeDisabled();
  expect(onAnswer).toHaveBeenCalledTimes(1);
  expect(
    screen.container.querySelector('[data-slot="request-card"]'),
  ).toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <RequestCard
      {...BASE}
      answers={EVERY_TIME}
      onAnswer={onAnswer}
      error="Already answered by Priya."
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Already answered by Priya.");
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeEnabled();
});

test("pending from elsewhere and disabled hold the pills", async () => {
  const screen = await card({ pending: true });
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeDisabled();
  await screen.rerender(
    <RequestCard {...BASE} answers={EVERY_TIME} onAnswer={() => {}} disabled />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Deny" }))
    .toBeDisabled();
});

test("a reader who can't answer sees who it waits for, and no answer", async () => {
  const screen = await card({
    answers: ANSWERS,
    waitingFor: "Waiting for Priya",
  });
  await expect
    .element(screen.getByText("Waiting for Priya"))
    .toBeInTheDocument();
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
});

test("Escape leaves the deny note and puts focus back on the Deny pill", async () => {
  const screen = await card({ answers: ANSWERS });
  await screen.getByRole("button", { name: "Deny" }).click();
  await page.getByRole("menuitem", { name: /Deny with a note/ }).click();
  await expect.element(screen.getByRole("textbox")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("button", { name: "Deny" }))
    .toHaveFocus();
});

test("settling announces the server's words and keeps focus on the card's line", async () => {
  const onAnswer = vi.fn();
  const screen = await render(
    <RequestCard {...BASE} answers={EVERY_TIME} onAnswer={onAnswer} />,
  );
  await screen.getByRole("button", { name: "Allow once" }).click();
  expect(onAnswer).toHaveBeenCalledWith("once", undefined);
  await screen.rerender(
    <RequestCard
      {...BASE}
      answers={EVERY_TIME}
      onAnswer={onAnswer}
      state="settled"
      settledWords="Allowed once by you"
    />,
  );
  const line = screen.container.querySelector<HTMLElement>(
    '[data-slot="request-card-settled"]',
  )!;
  await expect.element(line).toHaveFocus();
  await expect
    .poll(() => screen.container.querySelector("[aria-live]")?.textContent)
    .toContain("Allowed once by you");
});
