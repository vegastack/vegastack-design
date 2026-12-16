import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { UserBubble } from "./chat-user-bubble";
import { InlineChipProvider } from "./inline-chip";
import { DraftBlock } from "./draft-block";
import { DiffView } from "./diff-view";
import {
  QuotedReplyChip,
  ThreadMessage,
  ThreadReplyActions,
} from "./thread-message";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("Copy keeps the source; Edit and attached files call back", async () => {
  const onEdit = vi.fn();
  const onOpenFile = vi.fn();
  const screen = await render(
    <UserBubble
      text="**hi**"
      time="14:02"
      onEdit={onEdit}
      onOpenFile={onOpenFile}
      files={[
        {
          url: "data:image/png;base64,iVBORw0KGgo=",
          mediaType: "image/png",
          filename: "shot.png",
        },
        {
          url: "/api/files/2",
          mediaType: "application/pdf",
          providerMetadata: { vegastack: { filename: "brief.pdf" } },
        },
      ]}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
  expect(onEdit).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Open shot.png" }));
  await userEvent.click(screen.getByRole("button", { name: "brief.pdf" }));
  expect(onOpenFile).toHaveBeenCalledTimes(2);
  await expect
    .element(screen.getByRole("button", { name: "Copy message" }))
    .toBeInTheDocument();
  expect(slot(screen.container, "user-bubble-actions")!.textContent).toContain(
    "14:02",
  );
});

test("a link below the fold opens the message when it takes focus", async () => {
  const text = [
    ...Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`),
    "[the brief](https://example.com/brief)",
  ].join("\n\n");
  const screen = await render(<UserBubble text={text} />);
  await expect
    .element(screen.getByRole("button", { name: "Show more" }))
    .toBeInTheDocument();
  screen
    .getByRole("link", { name: /the brief/ })
    .element()
    .focus();
  await expect
    .element(screen.getByRole("button", { name: "Show less" }))
    .toBeInTheDocument();
});

test("a restricted mention leaves a message's Copy and a quote's text only as its kind and opaque token", async () => {
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => write.mockRestore());
  const text =
    "Ask [@Secret plan](mention://task/restricted:t8) and [@Board plan](mention://task/t9)";
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <UserBubble text={text} />
      <ThreadMessage author={{ name: "Asha" }} side="own" text={text} />
      <ThreadReplyActions text={text} />
      <QuotedReplyChip
        author={{ name: "Asha" }}
        text={text}
        onRemove={() => {}}
      />
    </InlineChipProvider>,
  );
  const copies = screen.container.querySelectorAll<HTMLElement>(
    '[aria-label="Copy message"], [aria-label="Copy reply"]',
  );
  expect(copies.length).toBeGreaterThanOrEqual(2);
  for (const copy of copies) await userEvent.click(copy);
  const copied = write.mock.calls.map(([value]) => value).join("\n");
  expect.soft(copied).toContain("restricted:t8");
  const quote = screen.container.querySelector(
    '[data-slot="quoted-reply-text"]',
  )!;
  expect.soft(quote.textContent).toContain("Restricted item");
  for (const value of [copied, quote.outerHTML])
    expect.soft(value).not.toMatch(/Secret plan|Board plan|\bt9\b/);
});

test("a read-only draft and a version diff show a restricted mention only as its kind", async () => {
  const text =
    "Ask [@Secret plan](mention://task/restricted:t8) about [@Board plan](mention://task/t9)";
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <DraftBlock
        kind="slack"
        value={{ to: "sales", text }}
        onChange={() => {}}
        onSend={() => {}}
        onSaveDraft={() => {}}
        onDiscard={() => {}}
        state="read-only"
      />
      <DiffView before={text} after={`${text}\nThen send it.`} />
    </InlineChipProvider>,
  );
  await expect.element(screen.getByText("Then send it.")).toBeInTheDocument();
  const fields = screen.container.querySelector(
    '[data-slot="draft-block-fields"]',
  )!;
  expect.soft(fields.textContent).toContain("Restricted item");
  expect
    .soft(screen.container.innerHTML)
    .not.toMatch(/Secret plan|Board plan|\bt9\b/);
});
