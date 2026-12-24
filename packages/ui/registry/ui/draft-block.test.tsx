import { useState, type ComponentProps } from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
  DraftBlock,
  type DraftPlaceholder,
  type EmailDraft,
  type SlackDraft,
  type EmailDraftItem,
} from "./draft-block";
import { InlineChipProvider } from "./inline-chip";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

const value: SlackDraft = { to: "sales", text: "Weekly summary is up." };
const noop = () => {};

test("while it sends the block is busy and its buttons hold; a failure says why", async () => {
  const screen = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      state="sending"
      error="Slack didn't answer."
      onSend={noop}
      onDiscard={noop}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="draft-block"]'),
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
  // Its name is what it is doing: the word that holds its width is not read out as well.
  await expect.element(send).toHaveAccessibleName("Sending");
});

test("a scheduled draft's button says Schedule, open or kept, and its own words on the way", async () => {
  const draft = (state: "editing" | "kept" | "sending") => (
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      state={state}
      onSend={noop}
      onDiscard={noop}
      sendLabel="Schedule"
      sendingLabel="Scheduling"
    />
  );
  const screen = await render(draft("editing"));
  const button = () =>
    expect.element(
      screen.container.querySelector<HTMLElement>('[data-action="send"]')!,
    );
  await button().toHaveAccessibleName("Schedule");
  await screen.rerender(draft("kept"));
  await button().toHaveAccessibleName("Schedule");
  await screen.rerender(draft("sending"));
  await button().toHaveAccessibleName("Scheduling");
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
        onDiscard={noop}
      />
    </>,
  );
  const links = screen.container.querySelectorAll("a");
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveAttribute("href", "https://mail.google.com/#sent");
  expect(screen.container.textContent).not.toContain("Bad");
});

test("Send is disabled while any placeholder is empty, wherever its anchor sits", async () => {
  const email: EmailDraft = {
    to: ["{{ph:who}}"],
    cc: [],
    bcc: [],
    from: null,
    subject: "Quote",
    body: "Hi",
  };
  const cases: {
    draft:
      | { kind: "slack"; value: SlackDraft }
      | { kind: "email"; value: EmailDraft };
    placeholders: DraftPlaceholder[];
    drawn?: string;
  }[] = [
    // Null, with no anchor in the field it names.
    {
      draft: { kind: "slack", value },
      placeholders: [
        { id: "a", field: "body", label: "how long", value: null },
      ],
    },
    // An empty string is empty, as it is drawn.
    {
      draft: { kind: "slack", value: { to: "sales", text: "Holds {{ph:a}}." } },
      placeholders: [{ id: "a", field: "body", label: "how long", value: "" }],
      drawn: "how long, to fill",
    },
    // Anchored in the channel: drawn as a placeholder, never the raw anchor.
    {
      draft: { kind: "slack", value: { to: "{{ph:d}}", text: "Hi" } },
      placeholders: [
        { id: "d", field: "channel", label: "where", value: null },
      ],
      drawn: "where, to fill",
    },
    // Anchored in a recipient.
    {
      draft: { kind: "email", value: email },
      placeholders: [{ id: "who", field: "to", label: "who", value: null }],
      drawn: "who, to fill",
    },
  ];
  for (const [index, { draft, placeholders, drawn }] of cases.entries()) {
    const onSend = vi.fn();
    const props = {
      ...draft,
      ...(draft.kind === "slack"
        ? { destinations: [{ value: "sales", label: "#sales" }] }
        : {}),
      onChange: noop,
      placeholders,
      onFill: noop,
      onSend,
      onDiscard: noop,
    } as ComponentProps<typeof DraftBlock>;
    const screen = await render(<DraftBlock {...props} />);
    const send = screen.container.querySelector<HTMLButtonElement>(
      '[data-action="send"]',
    )!;
    expect(send, `case ${index}`).not.toBeNull();
    expect(send.disabled || send.getAttribute("aria-disabled") === "true").toBe(
      true,
    );
    send.click();
    expect(onSend).not.toHaveBeenCalled();
    if (drawn)
      expect(
        screen.container.querySelector(`[aria-label="${drawn}"]`),
        `case ${index}`,
      ).not.toBeNull();
    expect(screen.container.textContent).not.toContain("{{ph:");
  }
});

test("file actions have independent keyboard stops and are hidden for a reader who cannot edit", async () => {
  const open = vi.fn();
  const remove = vi.fn();
  const add = vi.fn();
  const props = {
    kind: "email" as const,
    value: {
      to: [],
      cc: [],
      bcc: [],
      from: null,
      subject: "Quote",
      body: "See attached.",
    },
    onChange: noop,
    onSend: noop,
    onDiscard: noop,
    attachments: [
      {
        id: "specs",
        name: "Specifications.pdf",
        supportingText: "Uploading",
        progress: 0,
        onOpen: open,
        actions: <Button onClick={remove}>Remove file</Button>,
      },
    ],
    addFiles: <Button onClick={add}>Add files</Button>,
  };
  const screen = await render(<DraftBlock {...props} />);
  const openButton = screen
    .getByRole("button", { name: "Specifications.pdf" })
    .element() as HTMLElement;
  const group = screen.getByRole("group", {
    name: "Actions for Specifications.pdf",
  });
  const removeButton = group
    .getByRole("button", { name: "Remove file" })
    .element();
  const addButton = screen.getByRole("button", { name: "Add files" }).element();
  await expect
    .element(
      screen.getByRole("progressbar", {
        name: "Upload progress for Specifications.pdf",
      }),
    )
    .toHaveAttribute("aria-valuenow", "0");
  expect(openButton.contains(removeButton)).toBe(false);
  openButton.focus();
  await userEvent.keyboard("{Enter}");
  expect(open).toHaveBeenCalledOnce();
  await userEvent.tab();
  expect(document.activeElement).toBe(removeButton);
  await userEvent.keyboard("{Enter}");
  expect(remove).toHaveBeenCalledOnce();
  await userEvent.tab();
  expect(document.activeElement).toBe(addButton);
  await userEvent.keyboard("{Enter}");
  expect(add).toHaveBeenCalledOnce();
  await screen.rerender(<DraftBlock {...props} editable={false} />);
  await expect
    .element(screen.getByRole("button", { name: "Specifications.pdf" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Remove file" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Add files" }))
    .not.toBeInTheDocument();
  await screen.rerender(<DraftBlock {...props} state="read-only" />);
  await expect
    .element(screen.getByRole("button", { name: "Add files" }))
    .not.toBeInTheDocument();
});

test("a file mutation menu closes when a draft goes offline or starts an action, while the file remains available", async () => {
  const remove = vi.fn();
  const open = vi.fn();
  const onSend = vi.fn(() => new Promise<void>(() => {}));
  const props = {
    kind: "email" as const,
    value: {
      to: [],
      cc: [],
      bcc: [],
      from: null,
      subject: "Quote",
      body: "See attached.",
    },
    onChange: noop,
    onSend,
    onDiscard: noop,
    attachments: [
      {
        name: "Specifications.pdf",
        onOpen: open,
        actions: (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button>File actions</Button>} />
            <DropdownMenuContent>
              <DropdownMenuItem onClick={remove}>Remove file</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    addFiles: <Button>Add files</Button>,
  };
  const screen = await render(<DraftBlock {...props} />);
  for (const guard of [
    { offline: true },
    { pending: "send" as const },
    { pending: "discard" as const },
    { state: "sending" as const },
  ]) {
    await screen.rerender(<DraftBlock {...props} />);
    const trigger = screen
      .getByRole("button", { name: "File actions" })
      .element() as HTMLElement;
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect
      .element(screen.getByRole("menuitem", { name: "Remove file" }))
      .toBeInTheDocument();
    await screen.rerender(<DraftBlock {...props} {...guard} />);
    await expect
      .element(screen.getByRole("button", { name: "File actions" }))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("menuitem", { name: "Remove file" }))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("button", { name: "Add files" }))
      .not.toBeInTheDocument();
    (
      screen
        .getByRole("button", { name: "Specifications.pdf" })
        .element() as HTMLElement
    ).click();
  }
  expect(open).toHaveBeenCalledTimes(4);
  expect(remove).not.toHaveBeenCalled();
  // A press holds even before the host's pending/state props arrive.
  await screen.rerender(<DraftBlock {...props} />);
  const send = screen.container.querySelector<HTMLButtonElement>(
    '[data-action="send"]',
  )!;
  send.click();
  expect(onSend).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByRole("button", { name: "Add files" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "File actions" }))
    .not.toBeInTheDocument();
  await screen.rerender(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      onSend={noop}
      onDiscard={noop}
      offline
      attachments={props.attachments}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "File actions" }))
    .not.toBeInTheDocument();
  await screen.rerender(
    <DraftBlock
      kind="event"
      value={{
        title: "Review",
        start: null,
        end: null,
        guests: [],
        location: "",
        description: "",
      }}
      onChange={noop}
      onSend={noop}
      onDiscard={noop}
      pending="send"
      attachments={props.attachments}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "File actions" }))
    .not.toBeInTheDocument();
  await screen.rerender(
    <DraftBlock
      kind="message"
      channel="sms"
      value={{ body: "Review" }}
      onChange={noop}
      state="sending"
      attachments={props.attachments}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "File actions" }))
    .not.toBeInTheDocument();
});

const EMAIL: EmailDraft = {
  to: ["priya@example.com"],
  cc: [],
  bcc: [],
  from: "mk@example.com",
  subject: "Quote",
  body: "Hi",
};

function Email(
  props: Partial<Extract<ComponentProps<typeof DraftBlock>, { kind: "email" }>>,
) {
  const [email, setEmail] = useState(EMAIL);
  return (
    <DraftBlock
      kind="email"
      value={email}
      onChange={setEmail}
      onSend={noop}
      onDiscard={noop}
      {...props}
    />
  );
}
const people = async () => ({
  items: [
    { id: "om", name: "Om Patel", email: "om@example.com" },
    { id: "omar", name: "Omar Shah", email: "omar@example.com" },
    { id: "arjun", name: "Arjun Rao", email: "arjun@example.com.au" },
  ],
});
const chips = (root: Element, row: string) =>
  [
    ...root.querySelectorAll(
      `[role="group"][aria-label="${row}"] [data-slot="draft-block-recipient"]`,
    ),
  ].map((chip) => chip.textContent);

test("the plus adds the person picked or the address typed; one typed wrong stays, and holds Send", async () => {
  const screen = await render(<Email people={people} />);
  const root = screen.container;
  await screen.getByRole("button", { name: "Add to To" }).click();
  const field = screen.getByRole("combobox", { name: "Add to To" });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("omar");
  await screen.getByRole("option", { name: /Omar Shah/ }).click();
  expect(chips(root, "To")).toEqual(["priya@example.com", "omar@example.com"]);
  // A whole address goes in as typed, whoever the list has first.
  await userEvent.keyboard("arjun@example.com");
  await expect
    .element(screen.getByRole("option", { name: /Arjun Rao/ }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(chips(root, "To").at(-1)).toBe("arjun@example.com");
  await userEvent.keyboard("Priya@example.com{Enter}");
  expect(chips(root, "To").length).toBe(3);
  // The Enter that ends a composition (229) adds nothing yet.
  await userEvent.keyboard("nina@");
  field.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      keyCode: 229,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(chips(root, "To").length).toBe(3);
  await screen.getByRole("textbox", { name: "Subject" }).click();
  expect(chips(root, "To").at(-1)).toBe("nina@, not an email address");
  expect(
    root.querySelector('[data-slot="draft-block-address-problem"]')
      ?.textContent,
  ).toBe('"nina@" isn\'t an email address.');
  const send = screen.getByRole("button", { name: "Send", exact: true });
  await expect.element(send).toBeDisabled();
  await screen.getByRole("button", { name: "Remove nina@" }).click();
  await expect.element(send).toBeEnabled();
  await expect
    .element(screen.getByRole("button", { name: "Add to To" }))
    .toHaveFocus();
});

test("+ Cc becomes a row with its field open, and + Bcc stays after it", async () => {
  const screen = await render(<Email />);
  await screen.getByRole("button", { name: "Add Cc", exact: true }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Add to Cc" }))
    .toHaveFocus();
  await userEvent.keyboard("nina@example.com,");
  expect(chips(screen.container, "Cc")).toEqual(["nina@example.com"]);
  const bcc = screen.getByRole("button", { name: "Add Bcc" }).element();
  expect(bcc.closest('[role="group"]')?.getAttribute("aria-label")).toBe("Cc");
  expect(screen.container.querySelector('[data-action="add-cc"]')).toBeNull();
});

test("an email has More, Save as draft, then Send; the no is in More", async () => {
  const onDiscard = vi.fn();
  const onSaveDraft = vi.fn();
  const screen = await render(
    <Email onDiscard={onDiscard} onSaveDraft={onSaveDraft} />,
  );
  expect(
    [
      ...screen.container.querySelectorAll(
        '[data-slot="draft-block-actions"] button',
      ),
    ].map((button) => button.textContent),
  ).toEqual(["More", "Save as draft", "Send"]);
  await screen.getByRole("button", { name: "Save as draft" }).click();
  expect(onSaveDraft).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <Email onDiscard={onDiscard} onSaveDraft={onSaveDraft} error="No." />,
  );
  await screen.rerender(
    <Email onDiscard={onDiscard} onSaveDraft={onSaveDraft} />,
  );
  await screen.getByRole("button", { name: "More" }).click();
  await screen.getByRole("menuitem", { name: "Don't send" }).click();
  expect(onDiscard).toHaveBeenCalledTimes(1);
});

test("a sent email stays to be read, and one the reader has no words of is a line", async () => {
  const link = { href: "https://mail.example.com/1", label: "Open in Gmail" };
  const sent = {
    state: "sent" as const,
    settledLine: "Sent, 2:04 PM",
    settledLink: link,
  };
  const screen = await render(
    <Email
      {...sent}
      value={{ ...EMAIL, body: "Holds {{ph:a}}." }}
      placeholders={[
        { id: "a", field: "body", label: "how long", value: "2 weeks" },
      ]}
    />,
  );
  const root = screen.container;
  expect(chips(root, "To")).toEqual(["priya@example.com"]);
  await expect.element(screen.getByText("Holds 2 weeks.")).toBeVisible();
  expect(root.querySelector("input, textarea, [contenteditable]")).toBeNull();
  expect(root.querySelectorAll("button").length).toBe(0);
  await expect.element(screen.getByText("Sent, 2:04 PM")).toBeVisible();
  expect(root.querySelector("a")?.getAttribute("href")).toBe(link.href);
  await screen.rerender(<Email {...sent} value={{ ...EMAIL, body: "" }} />);
  expect(root.querySelector('[data-state="settled"]')).not.toBeNull();
});

test("several emails: one left out can be put back, and with none left there is nothing to send", async () => {
  function Several() {
    const [emails, setEmails] = useState<EmailDraftItem[]>(
      ["priya@example.com", "arjun@example.com"].map((to) => ({
        id: to,
        to: [to],
        cc: [],
        bcc: [],
        from: null,
        subject: `Quote for ${to}`,
        body: "Hi",
      })),
    );
    return (
      <DraftBlock
        kind="emails"
        value={emails}
        onChange={setEmails}
        onSend={noop}
        onDiscard={noop}
      />
    );
  }
  const screen = await render(<Several />);
  const leaveOut = async (to: string) => {
    await screen
      .getByRole("button", { name: new RegExp(`Quote for ${to}`) })
      .click();
    await screen.getByRole("button", { name: "Leave this one out" }).click();
  };
  await expect
    .element(screen.getByRole("heading", { name: "Send these 2 emails?" }))
    .toBeInTheDocument();
  await leaveOut("priya@example.com");
  await expect
    .element(screen.getByRole("heading", { name: "Send this email?" }))
    .toBeInTheDocument();
  await leaveOut("arjun@example.com");
  await expect
    .element(screen.getByRole("button", { name: "Send", exact: true }))
    .toBeDisabled();
  await screen
    .getByRole("button", { name: "Put back the email to arjun@example.com" })
    .click();
  await expect
    .element(screen.getByRole("button", { name: "Send", exact: true }))
    .toBeEnabled();
});

test("nothing goes while an address isn't one, or while several emails are all left out", async () => {
  const onSend = vi.fn();
  const mail = {
    to: ["priya@example.com"],
    cc: [],
    bcc: [],
    from: null,
    subject: "Quote",
    body: "Hi",
  };
  const shared = { onChange: noop, onSend, onDiscard: noop };
  const cases = [
    { kind: "email", value: { ...mail, to: ["priya@example.com", "arjun@"] } },
    { kind: "email", value: { ...mail, cc: ["arjun@"] } },
    { kind: "emails", value: [{ ...mail, id: "a", leftOut: true }] },
    { kind: "emails", value: [{ ...mail, id: "a", body: "{{ph:day}}" }] },
  ];
  for (const [index, one] of cases.entries()) {
    const screen = await render(
      <DraftBlock
        {...({ ...one, ...shared } as ComponentProps<typeof DraftBlock>)}
      />,
    );
    const send = screen.container.querySelector<HTMLButtonElement>(
      '[data-action="send"]',
    )!;
    expect(
      send.disabled || send.getAttribute("aria-disabled") === "true",
      `case ${index}`,
    ).toBe(true);
    await screen.unmount();
  }
  expect(onSend).not.toHaveBeenCalled();
});

test("several emails: a row says who else gets it, and focus follows Leave this one out and Put back", async () => {
  function Card() {
    const [value, setValue] = useState<EmailDraftItem[]>([
      {
        id: "a",
        to: ["priya@example.com"],
        cc: [],
        bcc: ["boss@example.com"],
        from: "me@example.com",
        subject: "Quote",
        body: "Hi",
      },
      {
        id: "b",
        to: ["arjun@example.com"],
        cc: [],
        bcc: [],
        from: "sales@example.com",
        subject: "Quote 2",
        body: "Hi",
      },
    ]);
    return (
      <DraftBlock
        kind="emails"
        value={value}
        onChange={setValue}
        onSend={noop}
        onDiscard={noop}
      />
    );
  }
  const screen = await render(<Card />);
  await expect.element(screen.getByText("Bcc boss@example.com")).toBeVisible();
  await expect
    .element(screen.getByText("From sales@example.com"))
    .toBeVisible();
  await screen.getByRole("button", { name: /priya@example\.com/ }).click();
  await screen.getByRole("button", { name: "Leave this one out" }).click();
  await expect
    .element(screen.getByRole("button", { name: /^Put back/ }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("button", { name: /priya@example\.com/ }))
    .toHaveFocus();
});

test("the main button is last, on a draft it sends and on one it opens elsewhere", async () => {
  const order = (root: Element) =>
    [...root.querySelectorAll("[data-action]")].map((b) =>
      b.getAttribute("data-action"),
    );
  const slack = await render(
    <DraftBlock
      kind="slack"
      value={value}
      onChange={noop}
      destinations={[{ value: "sales", label: "#sales" }]}
      onSend={noop}
      onDiscard={noop}
    />,
  );
  expect(order(slack.container)).toEqual(["discard", "send"]);
  const text = await render(
    <DraftBlock
      kind="message"
      channel="sms"
      value={{ body: "On my way." }}
      openHref="sms:+14155550123"
      onChange={noop}
    />,
  );
  expect(order(text.container)).toEqual(["copy", "edit", "open"]);
});

test.each([
  {
    kind: "slack" as const,
    value: { to: "sales", text: "The order is ready." },
  },
  {
    kind: "email" as const,
    value: {
      to: ["priya@marriott.example"],
      cc: [],
      bcc: [],
      from: "mk@vegastack.example",
      subject: "Order",
      body: "The order is ready.",
    },
  },
])(
  "$kind that did not go says so over its buttons, and offers Copy, then Try again",
  async (draft) => {
    const write = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    onTestFinished(() => write.mockRestore());
    const onSend = vi.fn();
    const screen = await render(
      <DraftBlock
        {...draft}
        onChange={noop}
        error="It didn't go out, so nothing was sent."
        onSend={onSend}
        onDiscard={noop}
      />,
    );
    const alert = screen.getByRole("alert").element();
    const buttons = [
      ...screen.container.querySelectorAll<HTMLElement>(
        '[data-slot="draft-block-actions"] [data-action]',
      ),
    ];
    expect(buttons.map((b) => b.getAttribute("data-action"))).toEqual([
      "copy",
      "send",
    ]);
    const body = screen.container.querySelector(
      '[data-slot="draft-block-body"]',
    )!;
    const after = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(body.compareDocumentPosition(alert) & after).toBeTruthy();
    expect(alert.compareDocumentPosition(buttons[0]!) & after).toBeTruthy();
    await userEvent.click(buttons[0]!);
    expect(write).toHaveBeenCalledWith("The order is ready.");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onSend).toHaveBeenCalledTimes(1);
  },
);
