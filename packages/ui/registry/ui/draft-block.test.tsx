import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { DraftBlock, type SlackDraft } from "./draft-block";

const value: SlackDraft = { to: "sales", text: "Weekly summary is up." };
const noop = () => {};

test("Send, Save as draft, Discard, in that order; offline holds them and says why", async () => {
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      onSend={noop}
      onSaveDraft={noop}
      onDiscard={noop}
      offline
    />,
  );
  const actions = [
    ...screen.container.querySelectorAll("[data-action]"),
  ] as HTMLButtonElement[];
  expect(actions.map((b) => b.textContent)).toEqual([
    "Send",
    "Save as draft",
    "Discard",
  ]);
  expect(
    actions.every(
      (b) => b.disabled || b.getAttribute("aria-disabled") === "true",
    ),
  ).toBe(true);
  await expect
    .element(screen.getByText("Needs a connection"))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("a draft kept here settles into its line with Edit and Send", async () => {
  const onReopen = vi.fn();
  const onSend = vi.fn();
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      state="kept"
      settledLine="Kept as a draft here"
      onSend={onSend}
      onSaveDraft={noop}
      onDiscard={noop}
      onReopen={onReopen}
    />,
  );
  await expect
    .element(screen.getByText("Kept as a draft here"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Edit" }).click();
  await screen.getByRole("button", { name: "Send" }).click();
  expect(onReopen).toHaveBeenCalledOnce();
  expect(onSend).toHaveBeenCalledOnce();
});

test("a reader who can't send sees the fields as text and no buttons", async () => {
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      state="read-only"
      onSend={noop}
      onSaveDraft={noop}
      onDiscard={noop}
    />,
  );
  await expect.element(screen.getByText("#sales")).toBeInTheDocument();
  expect(screen.container.querySelector("[data-action]")).toBeNull();
});

test("while it sends the block is busy and its buttons hold; a failure says why under the fields", async () => {
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      state="sending"
      error="Slack didn't answer."
      onSend={noop}
      onSaveDraft={noop}
      onDiscard={noop}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="thread-block"]'),
  ).toHaveAttribute("aria-busy", "true");
  const send = screen.container.querySelector<HTMLButtonElement>(
    '[data-action="send"]',
  )!;
  expect(send.disabled || send.getAttribute("aria-disabled") === "true").toBe(
    true,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Slack didn't answer.");
});

test("a draft kept here can't be sent while offline or while another action is on its way", async () => {
  const onSend = vi.fn();
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      state="kept"
      offline
      onSend={onSend}
      onSaveDraft={noop}
      onDiscard={noop}
      onReopen={noop}
    />,
  );
  const send = screen.container.querySelector<HTMLButtonElement>(
    '[data-action="send"]',
  )!;
  expect(send.disabled || send.getAttribute("aria-disabled") === "true").toBe(
    true,
  );
  send.click();
  expect(onSend).not.toHaveBeenCalled();
  await expect
    .element(screen.getByText("Needs a connection"))
    .toBeInTheDocument();
});

test("a read-only event keeps its start and end", async () => {
  const screen = await render(
    <DraftBlock
      kind="event"
      value={{
        title: "Site walk",
        start: "2026-12-14T09:00:00Z",
        end: "2026-12-14T10:00:00Z",
        guests: [],
        location: "",
        description: "",
      }}
      onChange={noop}
      state="read-only"
      onSend={noop}
      onSaveDraft={noop}
      onDiscard={noop}
    />,
  );
  await expect.element(screen.getByText("When")).toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="draft-block-fields"]')!
      .textContent,
  ).toMatch(/When.*\d/);
});

test.each([
  ["sent", "Sent in #sales · 2:04 PM"],
  ["saved", "Saved as a draft in Slack"],
  ["discarded", "Discarded"],
] as const)("%s settles into the server's line", async (state, line) => {
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      state={state}
      settledLine={line}
      onSend={noop}
      onSaveDraft={noop}
      onDiscard={noop}
    />,
  );
  await expect.element(screen.getByText(line)).toBeInTheDocument();
  expect(screen.container.querySelector("[data-action]")).toBeNull();
});
