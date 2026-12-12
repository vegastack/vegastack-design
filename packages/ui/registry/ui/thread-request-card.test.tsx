import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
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
  await expect.element(page.getByRole("menuitem").first()).toBeVisible();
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
  await expect.element(page.getByRole("menuitem").first()).toBeVisible();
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

test("with no Allow once, Always allow is filled; with no Always allow, there is no menu for it", async () => {
  const screen = await card({
    answers: [ANSWERS[1]!, ANSWERS[2]!, ANSWERS[3]!],
  });
  await expect
    .element(screen.getByRole("button", { name: "Always allow" }))
    .toHaveAttribute("data-variant", "default");
  await screen.rerender(
    <ThreadRequestCard
      label="Scout wants to send an email"
      title="Email the quote"
      answers={[
        ANSWERS[0]!,
        {
          id: "save_draft",
          label: "Save as a draft",
          line: "Keep it",
          kind: "neutral",
        },
        ANSWERS[3]!,
      ]}
      footnote="Asks every time."
      onAnswer={() => {}}
    />,
  );
  expect(screen.container.querySelector('[data-answer="always"]')).toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Save as a draft" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Asks every time."))
    .toBeInTheDocument();
});

test("a settled request's result reads Running, then Done with what happened", async () => {
  const props = {
    label: "Scout wants to post in Slack",
    title: "Post",
    answers: ANSWERS,
    onAnswer: () => {},
    state: "settled" as const,
    settledWords: "Allowed once by you",
  };
  const screen = await render(
    <ThreadRequestCard {...props} result="running" />,
  );
  await expect.element(screen.getByText("Running")).toBeInTheDocument();
  await screen.rerender(
    <ThreadRequestCard
      {...props}
      result="done"
      resultWords="Posted in #sales"
    />,
  );
  await expect
    .element(screen.getByText(/Done · Posted in #sales/))
    .toBeInTheDocument();
});
