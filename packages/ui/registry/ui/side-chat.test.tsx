import { render } from "vitest-browser-react";
import * as React from "react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import geometryCss from "../../test/geometry.css?inline";
import { AgentPromptLine, SideChat, SideChatLine } from "./side-chat";
import { ThreadBlock } from "./thread-block";

test("empty, it says what it is for", async () => {
  const screen = await render(
    <div className="relative h-150">
      <SideChat
        open
        onOpenChange={() => {}}
        messages={[]}
        onSend={() => {}}
        onAddToThread={() => {}}
      />
    </div>,
  );
  await expect
    .element(screen.getByRole("dialog", { name: "Side chat" }))
    .toBeInTheDocument();
  await expect
    .element(
      screen.getByText("Ask anything about this thread. The work carries on."),
    )
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("Add to thread adds an agent reply; an added one reads Added", async () => {
  const onAddToThread = vi.fn();
  const onOpenChange = vi.fn();
  const screen = await render(
    <div className="relative h-150">
      <SideChat
        open
        onOpenChange={onOpenChange}
        messages={[
          { id: "m1", role: "user", text: "Which site?" },
          { id: "m2", role: "agent", text: "Pune." },
          { id: "m3", role: "agent", text: "Mumbai.", added: true },
        ]}
        onSend={() => {}}
        onAddToThread={onAddToThread}
      />
    </div>,
  );
  await screen.getByRole("button", { name: "Add to thread" }).click();
  expect(onAddToThread).toHaveBeenCalledWith("m2");
  await expect
    .element(screen.getByRole("button", { name: "Added to thread" }))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Close side chat" }).click();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("the closed line counts its messages", async () => {
  const screen = await render(
    <div>
      <SideChatLine count={1} />
      <SideChatLine count={3} />
    </div>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Side chat · 1 message" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Side chat · 3 messages" }))
    .toBeInTheDocument();
});

test("the prompt line starts a side chat, and settles to what it went with", async () => {
  const onStart = vi.fn();
  const screen = await render(
    <AgentPromptLine text="I read this as the Pune site." onStart={onStart} />,
  );
  await screen.getByRole("button", { name: "Start side chat" }).click();
  expect(onStart).toHaveBeenCalledOnce();
  await screen.rerender(
    <AgentPromptLine
      text="I read this as the Pune site."
      onStart={onStart}
      wentWith="the Pune site"
    />,
  );
  await expect
    .element(screen.getByText("Went with: the Pune site"))
    .toBeInTheDocument();
});

test("loading, sending and an error each show", async () => {
  const props = {
    open: true,
    onOpenChange: () => {},
    messages: [{ id: "m1", role: "user" as const, text: "Which site?" }],
    onSend: () => {},
    onAddToThread: () => {},
  };
  const screen = await render(
    <div className="relative h-150">
      <SideChat {...props} loading />
    </div>,
  );
  expect(
    screen.container.querySelector('[data-slot="side-chat-messages"]'),
  ).toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <div className="relative h-150">
      <SideChat {...props} pending error="Couldn't send. Try again." />
    </div>,
  );
  await expect
    .element(screen.getByText("Couldn't send. Try again."))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="chat-composer"]'),
  ).toHaveAttribute("data-state", "sending");
});

function Opener() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="relative h-150">
      <button type="button" onClick={() => setOpen(true)}>
        Open side chat
      </button>
      <SideChat
        open={open}
        onOpenChange={setOpen}
        messages={[]}
        onSend={() => {}}
        onAddToThread={() => {}}
      />
    </div>
  );
}

test("Escape closes it and focus goes back to what opened it", async () => {
  const screen = await render(<Opener />);
  const opener = screen.getByRole("button", { name: "Open side chat" });
  await opener.click();
  await expect
    .element(screen.getByRole("dialog", { name: "Side chat" }))
    .toBeInTheDocument();
  // Focus inside the panel (the composer's editor loads lazily here), then Escape.
  screen.container
    .querySelector<HTMLElement>('[aria-label="Close side chat"]')!
    .focus();
  await userEvent.keyboard("{Escape}");
  expect(screen.container.querySelector('[data-slot="side-chat"]')).toBeNull();
  await expect.element(opener).toHaveFocus();
});

test("without onStart the prompt line is the sentence alone", async () => {
  const screen = await render(
    <AgentPromptLine text="I read this as the Pune site." />,
  );
  await expect
    .element(screen.getByText("I read this as the Pune site."))
    .toBeInTheDocument();
  expect(screen.getByRole("button").query()).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a message's content draws under its text; a wide card stays inside a 320px panel", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    // 352px box: the panel is its width less 2rem, 320px.
    <div className="relative h-150" style={{ width: 352 }}>
      <SideChat
        open
        onOpenChange={() => {}}
        messages={[
          {
            id: "u1",
            role: "user",
            text: "Draft the reply",
            content: <span data-testid="user-file">quote.pdf</span>,
          },
          {
            id: "a1",
            role: "agent",
            text: "",
            content: (
              <ThreadBlock title="Email draft" kindLabel="Email draft">
                <div style={{ width: 640 }} data-testid="wide">
                  A card wider than the panel
                </div>
              </ThreadBlock>
            ),
          },
        ]}
        onSend={() => {}}
        onAddToThread={() => {}}
      />
    </div>,
  );
  const panel = document.querySelector<HTMLElement>('[data-slot="side-chat"]')!;
  const messages = panel.querySelector<HTMLElement>(
    '[data-slot="side-chat-messages"]',
  )!;
  expect(Math.round(panel.getBoundingClientRect().width)).toBe(320);
  // The panel and its message column never scroll sideways: the card scrolls inside its slot.
  expect(messages.scrollWidth).toBeLessThanOrEqual(messages.clientWidth);
  const contents = panel.querySelectorAll<HTMLElement>(
    '[data-slot="side-chat-content"]',
  );
  expect(contents).toHaveLength(2);
  // The overflowing card's slot is a named stop a keyboard can scroll; the one that fits is not.
  await expect.poll(() => contents[1]!.getAttribute("tabindex")).toBe("0");
  expect(contents[1]!.getAttribute("aria-label")).toBe("Message content");
  expect(contents[0]!.hasAttribute("tabindex")).toBe(false);
  contents[1]!.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(() => contents[1]!.scrollLeft).toBeGreaterThan(0);
  for (const content of contents)
    expect(content.getBoundingClientRect().right).toBeLessThanOrEqual(
      panel.getBoundingClientRect().right,
    );
  // An agent reply with no text draws no empty Markdown, only its card: no words, no Add to thread.
  const reply = panel.querySelector('[data-slot="side-chat-reply"]')!;
  expect(reply.querySelector('[data-slot="markdown-view"]')).toBeNull();
  expect(reply.querySelector('button[aria-label="Add to thread"]')).toBeNull();
  expect(reply.querySelector('[data-slot="side-chat-reply-menu"]')).toBeNull();
  await expect.element(screen.getByText("Draft the reply")).toBeVisible();
  await expect.element(screen.getByTestId("user-file")).toBeVisible();
  await expectNoA11yViolations(screen.container);
});
