import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  CheckInCard,
  ForYouTodayCard,
  HomeForYouCount,
  WorkCard,
  WorkList,
  type WorkCardProps,
} from "./home";
import type { RequestAnswer } from "./respond";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const answer = (id: string, label: string): RequestAnswer => ({
  id,
  label,
  line: `${label} it`,
  kind: "neutral",
  needs: "none",
});

/** A card that holds its own open state, as the app does. */
function Card(props: Partial<WorkCardProps>) {
  const [open, setOpen] = React.useState(props.open ?? false);
  return (
    <WorkList>
      <WorkCard
        id="card-1"
        kind="decide"
        label="Decide"
        title="Discount for Acme"
        meta="Due today"
        line="Above the 10% limit"
        source={{ label: "Acme quote", href: "/quotes/12" }}
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          props.onOpenChange?.(next);
        }}
      />
    </WorkList>
  );
}

test("a work card opens in place and shows its answers only when open", async () => {
  const onOpenChange = vi.fn();
  const screen = await render(
    <Card
      answers={[answer("approve", "Approve"), answer("decline", "Decline")]}
      onAnswer={() => Promise.resolve()}
      onOpenChange={onOpenChange}
    />,
  );
  const trigger = screen.getByRole("button", { name: /Discount for Acme/ });
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("button", { name: "Approve" }).query()).toBeNull();
  await expectNoA11yViolations(screen.container);

  await trigger.click();
  expect(onOpenChange).toHaveBeenCalledWith(true);
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
  await expect
    .element(screen.getByRole("button", { name: "Approve" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Decline" }))
    .toBeVisible();
  await expectNoA11yViolations(screen.container);
});

test("three answers or more go under Respond; the menu holds the thumbs-down pair", async () => {
  const onNotUseful = vi.fn();
  const screen = await render(
    <Card
      open
      answers={[
        answer("approve", "Approve"),
        answer("decline", "Decline"),
        answer("ask", "Ask"),
      ]}
      onAnswer={() => Promise.resolve()}
      onDiscuss={() => {}}
      onNotUseful={onNotUseful}
      onHideKind={() => {}}
      snooze={{
        choices: [{ key: "hour", label: "In 1 hour", until: "2099-01-01" }],
        maxUntil: "2099-02-01",
        onSnooze: () => {},
      }}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Respond" }))
    .toBeVisible();
  expect(screen.getByRole("button", { name: "Approve" }).query()).toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Snooze" }))
    .toBeVisible();

  await screen.getByRole("button", { name: "More actions" }).click();
  const items = page.getByRole("menuitem");
  await expect
    .element(items.nth(0))
    .toHaveTextContent("Discuss with your Assistant");
  await expect
    .element(page.getByRole("menuitem", { name: /show this kind/ }))
    .toBeVisible();
  await expect.element(page.getByText("Decide cards")).toBeVisible();
  await page.getByRole("menuitem", { name: "Not useful" }).click();
  expect(onNotUseful).toHaveBeenCalledOnce();
});

test("an empty Your work says it is all caught up and what is next", async () => {
  const screen = await render(<WorkList next="Mehta call at 11:00" />);
  await expect
    .element(screen.getByText("You’re all caught up"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Next: Mehta call at 11:00."))
    .toBeInTheDocument();
});

test("the For you line always shows, 0 included, and links to For you", async () => {
  const screen = await render(<HomeForYouCount count={0} href="/for-you" />);
  const link = screen.getByRole("link", { name: "0 in For you" });
  await expect.element(link).toHaveAttribute("href", "/for-you");
});

test("the Check-in card types from the field and speaks from the mic", async () => {
  const onType = vi.fn();
  const onSpeak = vi.fn();
  const screen = await render(
    <CheckInCard
      purpose="Plan your day"
      streak="5 days"
      lastCheckIn="yesterday"
      onType={onType}
      onSpeak={onSpeak}
    />,
  );
  await screen.getByRole("button", { name: "Speak or type" }).click();
  expect(onType).toHaveBeenCalledOnce();
  await screen.getByRole("button", { name: "Speak", exact: true }).click();
  expect(onSpeak).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByText("Last check-in yesterday"))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("a check-in moment asks its question and dismisses from the menu", async () => {
  const onDismiss = vi.fn();
  const screen = await render(
    <CheckInCard
      purpose="Plan your day"
      moment={{ question: "How did it go with Mr Rao?", onDismiss }}
      onType={() => {}}
      onSpeak={() => {}}
    />,
  );
  await expect
    .element(screen.getByText("How did it go with Mr Rao?"))
    .toBeInTheDocument();
  expect(screen.getByText("Plan your day").query()).toBeNull();
  await screen.getByRole("button", { name: "Check-in actions" }).click();
  await page.getByRole("menuitem", { name: "Dismiss" }).click();
  expect(onDismiss).toHaveBeenCalledOnce();
});

test("a thought names its topic and offers Less like this", async () => {
  const onLess = vi.fn();
  const screen = await render(
    <ForYouTodayCard
      kind="thought"
      topic="Focus"
      quote="Well begun is half done."
      author="Aristotle"
      work="Politics"
      onLessLikeThis={onLess}
    />,
  );
  await expect
    .element(screen.getByText("Thought for the day · Focus"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Aristotle · Politics"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Less like this" }).click();
  expect(onLess).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});
