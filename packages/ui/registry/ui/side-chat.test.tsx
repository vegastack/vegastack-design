import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { AgentPromptLine, SideChat, SideChatLine } from "./side-chat";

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
