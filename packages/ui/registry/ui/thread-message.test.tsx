import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { InlineChipProvider } from "./inline-chip";
import { DraftBlock } from "./draft-block";
import { DiffView } from "./diff-view";
import { FieldCellEditor } from "./field-cell";
import { CommentItem } from "./comments";
import { WorkLog } from "./work-log";
import { MessageActivityNote, ReplyRow } from "./message-parts";
import { MiniThread } from "./mini-thread";
import { RecordBrief } from "./record-brief";
import { ReviewSplit } from "../blocks/review-split-01/components/review-split";
import { QuotedReplyChip, ThreadMessage } from "./thread-message";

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
      <ThreadMessage author={{ name: "Asha" }} side="own" text={text} />
      <ReplyRow text={text} />
      <QuotedReplyChip
        author={{ name: "Asha" }}
        text={text}
        onRemove={() => {}}
      />
    </InlineChipProvider>,
  );
  const copies = screen.container.querySelectorAll<HTMLElement>(
    'button[aria-label^="Copy"]',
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
      <RecordBrief state="ready" text={text} />
      <RecordBrief state="generating" text={`${text} [@Board pl`} />
      <RecordBrief
        state="generating"
        // A link still arriving whose label holds an escaped `\[@`: nothing of it shows yet.
        text={"Then [@Secret plan \\[@pl"}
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
  const input = screen.container.querySelector('[data-slot="step-row-input"]')!;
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

test("an attached file says its name and a picture stays a tile", async () => {
  const open = vi.fn();
  const sheet = {
    url: "/boq",
    mediaType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    providerMetadata: { vegastack: { filename: "Halo Pune lobby BOQ.xlsx" } },
  };
  const screen = await render(
    <ThreadMessage
      text="Check these"
      files={[
        sheet,
        { url: "/plan.png", mediaType: "image/png", filename: "plan.png" },
      ]}
      onOpenFile={open}
    />,
  );
  const file = screen.getByRole("button", {
    name: "Open Halo Pune lobby BOQ.xlsx",
  });
  await expect.element(file).toHaveTextContent("Halo Pune lobby BOQ.xlsx");
  await userEvent.click(file);
  expect(open).toHaveBeenCalledWith(sheet);
  const picture = screen.getByRole("button", { name: "Open plan.png" });
  expect(picture.element().textContent).toBe("");
});
