import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import {
  AskCard,
  type AskBundleItem,
  type AskCardProps,
  type AskChoice,
} from "./ask-card";

const agent = {
  name: "Donna",
  avatar: <span aria-hidden>D</span>,
  onBehalfOf: "Anu's Assistant",
};

const CHOICES: AskChoice[] = [
  { id: "once", label: "Allow once", kind: "once" },
  {
    id: "always:thread",
    label: "Always in this thread",
    kind: "always",
    scopeLabel: "only in this thread",
  },
  { id: "never", label: "Never", kind: "never" },
  { id: "decline", label: "Decline", kind: "decline", needsNote: true },
];

const action: AskCardProps["action"] = {
  title: "Email sm@vegastack.com",
  toolClass: "delete_send",
  facts: [{ label: "Subject", value: "Weekly summary" }],
  preview: "Hi team, the weekly summary is attached.",
};

const item = (
  id: string,
  overrides: Partial<AskBundleItem> = {},
): AskBundleItem => ({
  id,
  title: `Create task ${id}`,
  toolClass: "write",
  state: "pending",
  choices: [
    { id: "once", label: "Allow once", kind: "once" },
    { id: "decline", label: "Decline", kind: "decline" },
  ],
  onAnswer: vi.fn(),
  ...overrides,
});

/** Every rendered button's variant: the card never draws a filled primary. */
function filled(root: ParentNode) {
  return [...root.querySelectorAll<HTMLElement>('[data-slot="button"]')].filter(
    (button) => button.dataset.variant === "default",
  );
}

test("an answer passes the choice id back unchanged; a decline with a note sends the note", async () => {
  const onAnswer = vi.fn();
  await render(
    <AskCard
      agent={agent}
      action={action}
      state="pending"
      choices={CHOICES}
      onAnswer={onAnswer}
    />,
  );
  await page.getByRole("button", { name: "Always in this thread" }).click();
  expect(onAnswer).toHaveBeenLastCalledWith("always:thread");
  await page.getByRole("button", { name: "More ways to decline" }).click();
  // Never keeps its destructive ink inside the menu.
  await expect
    .element(page.getByRole("menuitem", { name: "Never" }))
    .toHaveAttribute("data-variant", "destructive");
  await page.getByRole("menuitem", { name: "Never" }).click();
  expect(onAnswer).toHaveBeenLastCalledWith("never");
  await page.getByRole("button", { name: "Decline" }).click();
  expect(onAnswer).toHaveBeenLastCalledWith("decline");
  await page.getByRole("button", { name: "More ways to decline" }).click();
  await page.getByRole("menuitem", { name: "Decline with a note…" }).click();
  const note = page.getByRole("textbox", { name: /note to the agent/i });
  await expect.element(note).toBeVisible();
  await userEvent.type(note, "Send it Monday");
  await page.getByRole("button", { name: "Decline" }).click();
  expect(onAnswer).toHaveBeenLastCalledWith("decline", "Send it Monday");
});

test("Back and Escape leave the note with focus on Decline's arrow, answering nothing", async () => {
  const onAnswer = vi.fn();
  await render(
    <AskCard
      agent={agent}
      action={action}
      state="pending"
      choices={CHOICES}
      onAnswer={onAnswer}
    />,
  );
  const more = () => page.getByRole("button", { name: "More ways to decline" });
  const open = async () => {
    await more().click();
    await page.getByRole("menuitem", { name: "Decline with a note…" }).click();
    await expect
      .element(page.getByRole("textbox", { name: /note to the agent/i }))
      .toHaveFocus();
  };
  await open();
  await page.getByRole("button", { name: "Back" }).click();
  await expect.element(more()).toHaveFocus();
  await open();
  await userEvent.keyboard("{Escape}");
  await expect.element(more()).toHaveFocus();
  expect(onAnswer).not.toHaveBeenCalled();
});

test("a bundle answers each item on its own and offers only the server's shared choices", async () => {
  const one = item("1");
  const two = item("2");
  const onAnswerAll = vi.fn();
  const screen = await render(
    <AskCard
      agent={agent}
      action={{ title: "Create 2 tasks", toolClass: "write" }}
      state="pending"
      choices={[]}
      bundle={{
        items: [one, two],
        sharedChoices: [{ id: "once", label: "Allow all once", kind: "once" }],
        onAnswerAll,
      }}
    />,
  );
  const rows = screen.container.querySelectorAll('[data-slot="ask-card-item"]');
  expect(rows).toHaveLength(2);
  await page
    .getByRole("group", { name: "Answer: Create task 2" })
    .getByRole("button", { name: "Allow once" })
    .click();
  expect(two.onAnswer).toHaveBeenCalledWith("once");
  expect(one.onAnswer).not.toHaveBeenCalled();
  await page.getByRole("button", { name: "Allow all once" }).click();
  expect(onAnswerAll).toHaveBeenCalledWith("once");
});

test("a bundle with a send hides Answer all: those are answered one by one", async () => {
  const screen = await render(
    <AskCard
      agent={agent}
      action={{ title: "Two actions", toolClass: "delete_send" }}
      state="pending"
      choices={[]}
      bundle={{
        items: [
          item("1"),
          item("2", { toolClass: "delete_send", preview: "Hello Acme" }),
        ],
        sharedChoices: [{ id: "once", label: "Allow all once", kind: "once" }],
        onAnswerAll: vi.fn(),
      }}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="ask-card-shared"]'),
  ).toBeNull();
  expect(
    screen.container.querySelectorAll('[data-slot="ask-card-preview"]'),
  ).toHaveLength(1);
});

test("read-only, offline and busy hold the buttons", async () => {
  const screen = await render(
    <>
      <AskCard
        agent={agent}
        action={action}
        state="pending"
        choices={CHOICES}
      />
      <AskCard
        agent={agent}
        action={action}
        state="pending"
        choices={CHOICES}
        onAnswer={vi.fn()}
        offline
      />
      <AskCard
        agent={agent}
        action={action}
        state="pending"
        choices={CHOICES}
        onAnswer={vi.fn()}
        busy
        noAlways={{ words: "Always isn't offered for sends to new people." }}
      />
    </>,
  );
  const [readOnly, offline, busy] = screen.container.querySelectorAll(
    '[data-slot="ask-card"]',
  );
  expect(readOnly!.querySelector('[data-slot="ask-card-choices"]')).toBeNull();
  expect(readOnly!.textContent).toContain("Waiting for an answer");
  expect(offline!.textContent).toContain("Connect to answer");
  for (const button of offline!.querySelectorAll(
    '[data-slot="ask-card-choices"] button',
  ))
    expect(button.hasAttribute("data-disabled")).toBe(true);
  expect(busy!.getAttribute("aria-busy")).toBe("true");
  expect(busy!.textContent).toContain(
    "Always isn't offered for sends to new people.",
  );
});
