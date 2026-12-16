import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import { DraftBlock, type SlackDraft } from "./draft-block";
import { InlineChipProvider } from "./inline-chip";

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

test("a double press on Send sends once; the next answer frees it", async () => {
  const onSend = vi.fn();
  const props = {
    kind: "slack" as const,
    value,
    onChange: noop,
    onSend,
    onSaveDraft: noop,
    onDiscard: noop,
  };
  const screen = await render(<DraftBlock {...props} />);
  const send = () =>
    screen.container.querySelector<HTMLButtonElement>('[data-action="send"]')!;
  send().click();
  send().click();
  expect(onSend).toHaveBeenCalledTimes(1);
  // The host answers (a failure keeps it editing with a reason): Send can go again.
  await screen.rerender(<DraftBlock {...props} error="Slack didn't answer." />);
  await screen.rerender(<DraftBlock {...props} />);
  send().click();
  expect(onSend).toHaveBeenCalledTimes(2);
});

test("a send that returned a promise holds until that promise settles, whatever the host re-renders", async () => {
  let settle = () => {};
  const onSend = vi.fn(
    () => new Promise<void>((resolve) => (settle = () => resolve())),
  );
  const props = {
    kind: "slack" as const,
    value,
    onChange: noop,
    onSend,
    onSaveDraft: noop,
    onDiscard: noop,
  };
  const screen = await render(
    <DraftBlock {...props} error={<span>Slack didn't answer.</span>} />,
  );
  const send = () =>
    screen.container.querySelector<HTMLButtonElement>('[data-action="send"]')!;
  send().click();
  // An unrelated re-render (a new, equal error node; a new answer) frees nothing while it's on its way.
  await screen.rerender(
    <DraftBlock {...props} error={<span>Slack didn't answer.</span>} />,
  );
  await screen.rerender(<DraftBlock {...props} />);
  send().click();
  expect(onSend).toHaveBeenCalledTimes(1);
  settle();
  await expect
    .poll(() => screen.container.querySelector('[aria-busy="true"]'))
    .toBeNull();
  send().click();
  expect(onSend).toHaveBeenCalledTimes(2);
});

test("a reader the host doesn't let edit gets the words as text, with no editor and no Edit", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <>
      <DraftBlock
        kind="email"
        editable={false}
        value={{
          to: ["priya@example.com"],
          cc: [],
          bcc: [],
          from: null,
          subject: "Quote",
          body: "Hi Priya",
        }}
        onChange={onChange}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="message"
        channel="whatsapp"
        editable={false}
        value={{ body: "On my way" }}
        onChange={onChange}
        to={{ name: "Priya", number: "+91 98200 00000" }}
        openHref="https://wa.me/919820000000"
      />
    </>,
  );
  const root = screen.container;
  expect(
    root.querySelector(
      'input, textarea, [contenteditable="true"], [data-slot="text-edit"]',
    ),
  ).toBeNull();
  expect(root.querySelector('[data-action="edit"]')).toBeNull();
  expect(root.querySelector('[data-action="open"]')).toBeNull();
  expect(root.textContent).not.toContain("+91");
  // Approving as written is still Send.
  expect(root.querySelector('[data-action="send"]')).not.toBeNull();
  expect(onChange).not.toHaveBeenCalled();
});

test("Copy, the message bubble, its count and file names show a restricted mention only as its kind", async () => {
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => writeText.mockRestore());
  const text =
    "Ask [@Secret plan](mention://task/restricted:t8) about [@Board plan](mention://task/t9)";
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <DraftBlock
        kind="message"
        channel="sms"
        value={{ body: text }}
        onChange={noop}
        attachments={[
          { name: "[@Board plan](mention://task/t9).pdf", size: 1200 },
        ]}
      />
    </InlineChipProvider>,
  );
  const copy = screen.container.querySelector<HTMLButtonElement>(
    '[data-action="copy"]',
  )!;
  copy.click();
  await expect.poll(() => writeText.mock.calls.length).toBe(1);
  const copied = writeText.mock.calls[0]![0];
  expect.soft(copied).not.toMatch(/Secret plan|Board plan|\bt9\b/);
  expect
    .soft(screen.container.innerHTML)
    .not.toMatch(/Secret plan|Board plan|\bt9\b/);
  expect.soft(screen.container.textContent).toContain("Restricted");
});

test("the settled line follows only an http(s) link", async () => {
  const screen = await render(
    <>
      <DraftBlock
        kind="slack"
        value={value}
        onChange={noop}
        state="sent"
        settledLink={{ href: "javascript:alert(1)", label: "Bad" }}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="slack"
        value={value}
        onChange={noop}
        state="sent"
        settledLink={{
          href: "https://mail.google.com/#sent",
          label: "View in Gmail",
        }}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
    </>,
  );
  const links = screen.container.querySelectorAll("a");
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveAttribute("href", "https://mail.google.com/#sent");
  expect(screen.container.textContent).not.toContain("Bad");
});
