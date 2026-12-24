import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
  ThreadRequestCard,
  type ThreadRequestAnswer,
} from "./thread-request-card";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const ANSWERS: ThreadRequestAnswer[] = [
  { id: "once", label: "Allow once", line: "Only this post", kind: "primary" },
  {
    id: "always:place",
    label: "Always allow in #sales",
    line: "Only this: post in #sales",
    kind: "neutral",
  },
  {
    id: "always:kind",
    label: "Always allow all Slack posts",
    line: "Everything of this kind by Scout",
    kind: "neutral",
  },
  { id: "decline", label: "Decline", line: "Scout hears no", kind: "decline" },
  {
    id: "block:place",
    label: "Block in #sales",
    line: "Never post in #sales",
    kind: "decline",
  },
  {
    id: "block:kind",
    label: "Block all Slack posts",
    line: "Never post in Slack",
    kind: "decline",
  },
];

const card = (
  props: Partial<React.ComponentProps<typeof ThreadRequestCard>> = {},
) =>
  render(
    <ThreadRequestCard
      label="Scout wants to post in Slack"
      title="Post the weekly summary in #sales"
      answers={ANSWERS}
      onAnswer={() => {}}
      {...props}
    />,
  );

test("a failed answer frees the buttons and says so", async () => {
  const screen = await card({ onAnswer: () => Promise.reject(new Error("x")) });
  await screen.getByRole("button", { name: "Allow once" }).click();
  await expect
    .element(screen.getByText("Couldn't send your answer. Try again."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeEnabled();
});

test("an answer on its way from elsewhere holds the buttons; the server's error frees them", async () => {
  const screen = await card({ pending: true });
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeDisabled();
  expect(
    screen.container.querySelector('[data-slot="thread-request-card"]'),
  ).toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <ThreadRequestCard
      label="Scout wants to post in Slack"
      title="Post the weekly summary in #sales"
      answers={ANSWERS}
      onAnswer={() => {}}
      error="Slack is down. Try again."
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Slack is down. Try again.");
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toBeEnabled();
});

test("Escape leaves the decline note and puts focus back on Decline's arrow", async () => {
  const screen = await card();
  await screen.getByRole("button", { name: "More ways to decline" }).click();
  await page.getByRole("menuitem", { name: "Decline with a note" }).click();
  await expect.element(screen.getByRole("textbox")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("button", { name: "More ways to decline" }))
    .toHaveFocus();
});

test("settling announces the server's words and keeps focus on the card's line", async () => {
  const onAnswer = vi.fn();
  const props = {
    label: "Scout wants to post in Slack",
    title: "Post the weekly summary in #sales",
    answers: ANSWERS,
    onAnswer,
  };
  const screen = await render(<ThreadRequestCard {...props} />);
  await screen.getByRole("button", { name: "Allow once" }).click();
  expect(onAnswer).toHaveBeenCalledWith("once", undefined);
  await screen.rerender(
    <ThreadRequestCard
      {...props}
      state="settled"
      settledWords="Allowed once by you"
    />,
  );
  const line = screen.container.querySelector<HTMLElement>(
    '[data-slot="request-line"]',
  )!;
  await expect.element(line).toHaveFocus();
  await expect
    .poll(() => screen.container.querySelector("[aria-live]")?.textContent)
    .toContain("Allowed once by you");
});

test("Decline is first and the filled answer last, whatever order the server sends", async () => {
  const screen = await card();
  const words = [...screen.container.querySelectorAll("button")]
    .map((b) => b.textContent)
    .filter(Boolean);
  expect(words[0]).toBe("Decline");
  expect(words.at(-1)).toBe("Allow once");
});
