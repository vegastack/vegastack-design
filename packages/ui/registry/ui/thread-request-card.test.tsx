import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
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

test("Allow once is filled; Always allow lists its two widths", async () => {
  const onAnswer = vi.fn();
  const screen = await card({ onAnswer });
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toHaveAttribute("data-variant", "default");
  await screen.getByRole("button", { name: "Always allow" }).click();
  const items = page.getByRole("menuitem").all();
  expect(items.map((i) => i.element().textContent)).toEqual([
    "Always allow in #salesOnly this: post in #sales",
    "Always allow all Slack postsEverything of this kind by Scout",
  ]);
  await items[1]!.click();
  expect(onAnswer).toHaveBeenCalledWith("always:kind", undefined);
  await expectNoA11yViolations(screen.container);
});

test("Decline ▾ offers Decline with a note, then Block in two widths", async () => {
  const screen = await card();
  await screen.getByRole("button", { name: "More ways to decline" }).click();
  const items = page.getByRole("menuitem").all();
  expect(
    items.map(
      (i) => i.element().firstElementChild?.firstElementChild?.textContent,
    ),
  ).toEqual([
    "Decline with a note",
    "Block in #sales",
    "Block all Slack posts",
  ]);
});

test("with alwaysFirst, Always allow is filled and Allow once is outline", async () => {
  const screen = await card({
    answers: [ANSWERS[1]!, ANSWERS[2]!, ANSWERS[0]!, ANSWERS[3]!],
    alwaysFirst: true,
    allowedThriceLine: "You've allowed this 3 times",
  });
  await expect
    .element(screen.getByRole("button", { name: "Always allow" }))
    .toHaveAttribute("data-variant", "default");
  await expect
    .element(screen.getByRole("button", { name: "Allow once" }))
    .toHaveAttribute("data-variant", "outline");
  await expect
    .element(screen.getByText("You've allowed this 3 times"))
    .toBeInTheDocument();
});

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

test("settled, it is the server's line, the saved line and the result", async () => {
  const onRetry = vi.fn();
  const screen = await card({
    state: "settled",
    settledWords: "Always allowed by you",
    savedWords: "Saved for your runs of Scout.",
    savedHref: "/settings/agent-permissions",
    result: "failed",
    retryable: true,
    onRetry,
  });
  await expect
    .element(screen.getByText("Always allowed by you"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Agent permissions" }))
    .toHaveAttribute("href", "/settings/agent-permissions");
  await screen.getByRole("button", { name: "Retry" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});
