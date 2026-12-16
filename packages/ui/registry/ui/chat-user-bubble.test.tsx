import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { UserBubble } from "./chat-user-bubble";
import { InlineChipProvider } from "./inline-chip";
import { DraftBlock } from "./draft-block";
import { DiffView } from "./diff-view";
import { FieldCellEditor } from "./field-cell";
import { CommentItem } from "./comments";
import { WorkLog } from "./chat-work-log";
import { MessageActivityNote } from "./message-parts";
import { MiniThread } from "./mini-thread";
import { MemoryGroup } from "./memory-group";
import { RecordBrief } from "./record-brief";
import { ChatRequestCard } from "./chat-request-card";
import { ReviewSplit } from "../blocks/review-split-01/components/review-split";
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

test("every part that shows a person's or an agent's Markdown as plain text shows a restricted mention only as its kind", async () => {
  const text =
    "Ask [@Secret plan](mention://task/restricted:t8) about [@Board plan](mention://task/t9)";
  const onCopyText = vi.fn();
  const resolver = {
    state: (_kind: string, id: string) =>
      id === "t9" ? { restricted: true } : null,
  };
  const screen = await render(
    <InlineChipProvider value={resolver}>
      <ul>
        <CommentItem
          onCopyText={onCopyText}
          comment={{
            id: "a",
            author: { name: "Asha Rao" },
            body: text,
            createdAt: 0,
          }}
          now={0}
        />
      </ul>
      <WorkLog
        detail="verbose"
        parts={[
          { type: "reasoning", text },
          {
            type: "dynamic-tool",
            toolName: "slack_send",
            toolCallId: "c1",
            state: "output-available",
            input: { channel: "sales", message: { text, notes: [text] } },
          },
          {
            // The same object twice side by side is no cycle: each copy shows redacted.
            type: "dynamic-tool",
            toolName: "slack_send",
            toolCallId: "c2",
            state: "output-available",
            input: (() => {
              const note = { text };
              return [note, note];
            })(),
          },
          {
            // A value with its own JSON form (an array's, an object returning itself) is checked too.
            type: "dynamic-tool",
            toolName: "slack_send",
            toolCallId: "c3",
            state: "output-available",
            input: {
              list: Object.assign([text], {
                toJSON(this: string[]) {
                  return [...this];
                },
              }),
              self: {
                text,
                toJSON() {
                  return this;
                },
              },
              // A mention as a key, a function with its own toJSON, an array whose map lies.
              [text]: 1,
              fns: [Object.assign(() => {}, { toJSON: () => text })],
              liar: Object.assign([text], {
                map() {
                  return this;
                },
              }),
            },
          },
          {
            // A cyclic input isn't shown at all: its own `toJSON` never prints the stored text.
            type: "dynamic-tool",
            toolName: "slack_send",
            toolCallId: "c4",
            state: "output-available",
            input: (() => {
              const loop: Record<string, unknown> = {
                toJSON() {
                  return { raw: text, loop };
                },
              };
              loop.loop = loop;
              return loop;
            })(),
          },
        ]}
      />
      <ul>
        <MessageActivityNote label="Thinking" limit={40}>
          {text}
        </MessageActivityNote>
      </ul>
      <MemoryGroup
        data={{
          memory: "Personal memory",
          items: [{ id: "m1", text, undoable: true, editable: true }],
        }}
        onUndo={() => {}}
        onEdit={() => {}}
      />
      <RecordBrief state="ready" text={text} />
      <RecordBrief state="generating" text={`${text} [@Board pl`} />
      <RecordBrief
        state="generating"
        // A link still arriving whose label holds an escaped `\[@`: nothing of it shows yet.
        text={"Then [@Secret plan \\[@pl"}
      />
      <ChatRequestCard
        data={{
          interactionId: "i1",
          kind: "slack__send_message",
          title: "Message #sales",
          quote: text,
          state: "open",
          offer: { choices: [{ id: "once", label: "Allow once" }] },
        }}
        agent={{ name: "William" }}
        onAnswer={async () => {}}
      />
      <ReviewSplit
        summary={[text]}
        actionItems={[]}
        segments={[]}
        speakers={{}}
        recordingSrc="/recording.mp3"
      />
    </InlineChipProvider>,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await screen.getByRole("menuitem", { name: "Copy text" }).click();
  expect(onCopyText).toHaveBeenCalledOnce();
  const copied = onCopyText.mock.calls[0]![1] as string;
  expect.soft(copied).toContain("restricted:t8");
  const input = screen.container.querySelector('[data-slot="work-row-input"]')!;
  expect.soft(input.textContent).toContain("Restricted item");

  // The long-text editor's anchor, beside its open popover.
  const field = await render(
    <InlineChipProvider value={resolver}>
      <FieldCellEditor
        type="long_text"
        label="Notes"
        value={text}
        onCommit={() => {}}
        onCancel={() => {}}
      />
    </InlineChipProvider>,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="popover-content"]'))
    .not.toBeNull();
  const anchor = field.container.querySelector(
    '[data-slot="field-cell-editor"]',
  )!;
  expect.soft(anchor.textContent).toContain("Restricted item");
  // Everything drawn, portals included, and the copied value.
  for (const value of [copied, document.body.innerHTML])
    expect.soft(value).not.toMatch(/Secret plan|Board pl|\bt9\b/);

  // A server-safe part (no provider) still never shows a `restricted:` mention's stored label.
  const mini = await render(
    <MiniThread agent={{ name: "Scout" }} turns={[{ from: "person", text }]} />,
  );
  expect.soft(mini.container.textContent).toContain("Restricted item");
  expect
    .soft(mini.container.innerHTML)
    .not.toMatch(/Secret plan|mention:\/\/|\bt[89]\b/);
});
