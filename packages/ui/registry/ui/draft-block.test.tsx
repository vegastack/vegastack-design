import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { DraftBlock, type SlackDraft } from "./draft-block";

const value: SlackDraft = { to: "sales", text: "Weekly summary is up." };
const noop = () => {};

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
