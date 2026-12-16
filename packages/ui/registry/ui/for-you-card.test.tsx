import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { DropdownMenuItem } from "./dropdown-menu";
import { Inbox, InboxGroup, InboxRow } from "./inbox";
import {
  ForYouCard,
  type ForYouCardProps,
  type ForYouOption,
} from "./for-you-card";

const OPTIONS: ForYouOption[] = [
  { id: "approve", label: "Approve", kind: "primary" },
  { id: "decline", label: "Decline", kind: "decline" },
  { id: "open", label: "Open claim", kind: "navigate", href: "/claims/9" },
  { id: "why", label: "Inspect", kind: "inspect" },
];

const base: ForYouCardProps = {
  verb: "approve",
  from: { name: "Expense checker", avatar: <span aria-hidden>E</span> },
  title: "Ravi's taxi claim, ₹4,200",
  summary: "Airport run on 12 Nov; over the policy cap.",
  facts: [
    { label: "Amount", value: "₹4,200" },
    { label: "Over policy by", value: "₹1,200", tone: "warning" },
  ],
  deadline: { label: "Due today", urgent: true },
  ifNobodyAnswers: "It goes to Finance on Friday.",
  state: "open",
  options: OPTIONS,
};

const filled = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>("[data-variant]")].filter(
    (el) => el.dataset.variant === "default",
  );

test("sending holds every other option, Skip and Snooze; the option in flight keeps its label", async () => {
  const screen = await render(
    <ForYouCard
      {...base}
      state="sending"
      sendingOptionId="approve"
      onOption={vi.fn()}
      onSnooze={vi.fn()}
      onSkip={vi.fn()}
    />,
  );
  const root = screen.container.querySelector('[data-slot="for-you-card"]')!;
  expect(root.getAttribute("aria-busy")).toBe("true");
  const approve = root.querySelector('[data-option-id="approve"]')!;
  expect(approve.textContent).toContain("Approve");
  expect(approve.getAttribute("aria-busy")).toBe("true");
  expect(
    root
      .querySelector('[data-option-id="decline"]')!
      .hasAttribute("data-disabled"),
  ).toBe(true);
  expect(
    root
      .querySelector('[data-slot="for-you-card-skip"]')!
      .hasAttribute("data-disabled"),
  ).toBe(true);
});

test("withdrawn because access was lost shows nothing of the source and no action", async () => {
  const screen = await render(
    <ForYouCard
      {...base}
      state="withdrawn"
      withdrawnReason="access_lost"
      evidence={<p>secret evidence</p>}
      onSnooze={vi.fn()}
      onSkip={vi.fn()}
    >
      <p>secret body</p>
    </ForYouCard>,
  );
  const root = screen.container.querySelector('[data-slot="for-you-card"]')!;
  expect(root.textContent).toBe("No longer available to you");
  expect(root.querySelector("button, a")).toBeNull();
});

test("a body-only card keeps Skip; its question form draws no filled primary; a custom body holds while sending", async () => {
  const screen = await render(
    <>
      <ForYouCard
        {...base}
        verb="answer"
        options={undefined}
        onSkip={vi.fn()}
        sourceBody={{
          kind: "question_form",
          questions: [
            {
              header: "Colour",
              question: "Which colour temperature?",
              options: [{ label: "3000 K" }, { label: "4000 K" }],
            },
          ],
        }}
        onSubmitBody={vi.fn(async () => null)}
      />
      <ForYouCard
        {...base}
        state="sending"
        sendingOptionId="body"
        options={undefined}
        sourceBody={{ kind: "checkin", v: 1, checkinId: "c1" }}
        renderBody={() => <button type="button">Send check-in</button>}
      />
    </>,
  );
  const [bodyOnly, sending] = screen.container.querySelectorAll(
    '[data-slot="for-you-card"]',
  );
  expect(
    bodyOnly!.querySelector('[data-slot="for-you-card-skip"]'),
  ).not.toBeNull();
  expect(filled(bodyOnly!)).toEqual([]);
  await expect
    .element(page.getByRole("button", { name: "Send check-in" }))
    .toBeDisabled();
  expect(sending).toBeDefined();
});

test("in an Inbox the card is its row: J / K reach it, the active row selects it, unread is read out, its menu stays when settled", async () => {
  const onActiveChange = vi.fn();
  const onArchive = vi.fn();
  const archive = (
    <DropdownMenuItem onClick={onArchive}>Archive</DropdownMenuItem>
  );
  const screen = await render(
    <Inbox onActiveChange={onActiveChange}>
      <InboxGroup label="For you">
        <InboxRow
          value="n1"
          label="fyi"
          kindLine="FYI · Asha"
          title="First"
          unread={false}
          onOpen={() => {}}
        />
        <ForYouCard {...base} value="c1" unread menu={archive} />
        <ForYouCard
          {...base}
          value="c2"
          title="Done claim"
          state="done"
          menu={archive}
        />
      </InboxGroup>
    </Inbox>,
  );
  const first = screen.getByRole("button", { name: "FYI · Asha, First" });
  (first.element() as HTMLElement).focus();
  await userEvent.keyboard("jj");
  expect(onActiveChange).toHaveBeenLastCalledWith("c1");
  const row = screen.container.querySelector<HTMLElement>('[data-value="c1"]')!;
  expect(row.tagName).toBe("LI");
  expect(row.dataset.slot).toBe("inbox-item");
  expect(document.activeElement).toBe(row);
  expect(row).toHaveAttribute("aria-current", "true");
  expect(row).toHaveAttribute("data-unread");
  const card = row.querySelector('[data-slot="for-you-card"]')!;
  expect(card).toHaveAttribute("data-selected");
  await expect
    .element(screen.getByRole("article", { name: /^Unread: Ravi's taxi/ }))
    .toBeInTheDocument();

  await userEvent.keyboard("j");
  expect(onActiveChange).toHaveBeenLastCalledWith("c2");
  expect(card).not.toHaveAttribute("data-selected");
  // A settled card keeps the row's menu (Archive, Mark read) though its own items are gone.
  await screen.getByRole("button", { name: "More for Done claim" }).click();
  await screen.getByRole("menuitem", { name: "Archive" }).click();
  expect(onArchive).toHaveBeenCalledOnce();
});

test("in an Inbox that opens rows, the card's title is the row's button and a click on the card opens it, not on its options", async () => {
  const onOpen = vi.fn();
  const onOption = vi.fn();
  const screen = await render(
    <Inbox onOpen={onOpen}>
      <InboxGroup label="For you">
        <ForYouCard {...base} value="c1" onOption={onOption} />
      </InboxGroup>
    </Inbox>,
  );
  await screen.getByRole("button", { name: "Approve" }).click();
  expect(onOption).toHaveBeenCalledWith("approve");
  expect(onOpen).not.toHaveBeenCalled();
  const title = screen.container.querySelector<HTMLElement>(
    '[data-slot="inbox-item-link"]',
  )!;
  expect(title.textContent).toBe("Ravi's taxi claim, ₹4,200");
  title.click();
  expect(onOpen).toHaveBeenCalledWith("c1");
});

test("in an Inbox that opens rows, a card withdrawn for lost access is still reached and opened by the keyboard", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <Inbox onOpen={onOpen}>
      <InboxGroup label="For you">
        <InboxRow
          value="n1"
          label="fyi"
          kindLine="FYI · Asha"
          title="First"
          unread={false}
          onOpen={() => {}}
        />
        <ForYouCard
          {...base}
          value="c1"
          state="withdrawn"
          withdrawnReason="access_lost"
        />
      </InboxGroup>
    </Inbox>,
  );
  (
    screen
      .getByRole("button", { name: "FYI · Asha, First" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("jj");
  const title = screen.container.querySelector<HTMLElement>(
    '[data-value="c1"] [data-slot="inbox-item-link"]',
  )!;
  expect(document.activeElement).toBe(title);
  expect(title).toHaveAttribute("aria-current", "true");
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledWith("c1");
});

test("compact: a quiet row with no buttons; the row opens its menu, whose keys answer", async () => {
  const onOption = vi.fn();
  const onDone = vi.fn();
  const screen = await render(
    <ForYouCard
      {...base}
      compact
      kindLabel="Approval"
      why="Over the policy cap, so it needs your approval."
      time="2h"
      onOption={onOption}
      onSnooze={vi.fn()}
      menuActions={[
        { id: "done", label: "Mark done", shortcut: "E", onSelect: onDone },
      ]}
    />,
  );
  const root = screen.container.querySelector<HTMLElement>(
    '[data-slot="for-you-card"]',
  )!;
  expect(root.dataset.compact).toBe("");
  expect(
    root.querySelector('[data-slot="for-you-card-why"]')!.textContent,
  ).toBe("Over the policy cap, so it needs your approval.");
  expect(
    root.querySelector('[data-slot="for-you-card-verb"]')!.textContent,
  ).toBe("Approval");
  // Nothing on the row but its trigger.
  expect(root.querySelectorAll("button")).toHaveLength(1);
  expect(root.querySelectorAll("[data-option]")).toHaveLength(0);
  await page.getByRole("button", { name: "Ravi's taxi claim, ₹4,200" }).click();
  const menu = page.getByRole("menu");
  await expect.element(menu).toBeVisible();
  await expect
    .element(page.getByRole("menuitem", { name: "Snooze H" }))
    .toBeVisible();
  await userEvent.keyboard("1");
  expect(onOption).toHaveBeenCalledWith("approve");
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
  await page.getByRole("button", { name: "Ravi's taxi claim, ₹4,200" }).click();
  await expect.element(page.getByRole("menu")).toBeVisible();
  // The keys go to the open menu once it holds focus.
  await expect
    .poll(() => document.activeElement?.closest('[role="menu"]') != null)
    .toBe(true);
  await userEvent.keyboard("e");
  expect(onDone).toHaveBeenCalledTimes(1);
});

test("compact: a card with a form opens it in place from the menu, and Less folds it", async () => {
  const screen = await render(
    <ForYouCard
      {...base}
      compact
      options={[]}
      sourceBody={{
        kind: "question_form",
        questions: [
          {
            header: "Colour",
            question: "Which colour temperature?",
            options: [{ label: "3000 K" }, { label: "4000 K" }],
          },
        ],
      }}
    />,
  );
  await page.getByRole("button", { name: "Ravi's taxi claim, ₹4,200" }).click();
  await page.getByRole("menuitem", { name: "Answer here… A" }).click();
  const root = screen.container.querySelector<HTMLElement>(
    '[data-slot="for-you-card"]',
  )!;
  expect(root.dataset.expanded).toBe("");
  await page.getByRole("button", { name: "Less" }).click();
  expect(root.dataset.expanded).toBeUndefined();
  // Focus returns to the row.
  await expect
    .element(page.getByRole("button", { name: "Ravi's taxi claim, ₹4,200" }))
    .toHaveFocus();
});

test("compact, settled: one line with the outcome and the title, and Undo", async () => {
  const onUndo = vi.fn();
  const screen = await render(
    <ForYouCard
      {...base}
      compact
      state="done"
      outcome={{ label: "Approved", actorName: null, via: null, at: "14:02" }}
      onUndo={onUndo}
    />,
  );
  const line = screen.container.querySelector(
    '[data-slot="for-you-card-outcome"]',
  )!;
  expect(line.textContent).toBe("Approved · 14:02: Ravi's taxi claim, ₹4,200");
  expect(screen.container.querySelectorAll("[data-option]")).toHaveLength(0);
  await page
    .getByRole("button", { name: "Undo: Ravi's taxi claim, ₹4,200" })
    .click();
  expect(onUndo).toHaveBeenCalledTimes(1);
});
