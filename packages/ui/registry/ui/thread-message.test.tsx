import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import "../../test/geometry.css";
import { InlineChipProvider } from "./inline-chip";
import { DraftBlock } from "./draft-block";
import { DiffView } from "./diff-view";
import { FieldCellEditor } from "./field-cell";
import { CommentItem } from "./comments";
import { WorkLog } from "./work-log";
import { MessageActivityNote, ReplyRow } from "./message-parts";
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
        open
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
});

test("an attached file says its name, and a picture beside it opens too", async () => {
  const open = vi.fn();
  const sheet = {
    url: "/boq",
    mediaType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    providerMetadata: { vegastack: { filename: "Halo Pune lobby BOQ.xlsx" } },
    size: "1.2 MB",
  };
  const screen = await render(
    <ThreadMessage
      text="Check these"
      files={[
        sheet,
        {
          url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'/%3E",
          mediaType: "image/svg+xml",
          filename: "plan.png",
        },
      ]}
      onOpenFile={open}
    />,
  );
  const file = screen.getByRole("button", {
    name: "Open Halo Pune lobby BOQ.xlsx",
  });
  await expect
    .element(file)
    .toHaveTextContent("Halo Pune lobby BOQ.xlsxSpreadsheet, 1.2 MB");
  await userEvent.click(file);
  expect(open).toHaveBeenCalledWith(sheet);
  const picture = screen.getByRole("button", { name: "Open plan.png" });
  expect(picture.element().textContent).toBe("");
});

test("one picture shows whole in its own shape, several are tiles", async () => {
  const drawn = (width: number, height: number, tag = "") => ({
    url: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><!--${tag}--><rect width="100%" height="100%" fill="tan"/></svg>`)}`,
    mediaType: "image/svg+xml",
    filename: "lamp.svg",
  });
  const boxes = async (files: ReturnType<typeof drawn>[], room = 700) => {
    const screen = await render(
      <div style={{ width: room }}>
        <ThreadMessage text="Put this lamp in a hotel lobby" files={files} />
      </div>,
    );
    const all = () =>
      [
        ...screen.container.querySelectorAll("[data-slot=thread-message-file]"),
      ].map((node) => {
        const { width, height } = node.getBoundingClientRect();
        return [Math.round(width), Math.round(height)];
      });
    await expect
      .poll(() =>
        [...screen.container.querySelectorAll("img")].every(
          (img) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    await new Promise((done) => requestAnimationFrame(done));
    const now = all();
    await screen.unmount();
    return now;
  };
  // Tall, wide, and wide on a phone: the picture's own shape each time.
  expect(await boxes([drawn(600, 1200)])).toEqual([[128, 256]]);
  expect(await boxes([drawn(1600, 800)])).toEqual([[352, 176]]);
  expect(await boxes([drawn(1600, 800)], 300)).toEqual([[246, 123]]);
  // A small one is not enlarged past its own size, or a tile's.
  expect(await boxes([drawn(120, 90)])).toEqual([[120, 90]]);
  expect(await boxes([drawn(24, 24)])).toEqual([[56, 56]]);
  expect(await boxes([drawn(12, 60)])).toEqual([[56, 60]]);
  // A strip keeps a tile's height.
  expect(await boxes([drawn(2000, 200)], 300)).toEqual([[246, 56]]);
  expect(await boxes([drawn(600, 1200, "a"), drawn(1600, 800, "b")])).toEqual([
    [56, 56],
    [56, 56],
  ]);
});

test("a picture is lazy, and its box has the shape the thread knows before it loads", async () => {
  const screen = await render(
    <div style={{ width: 700, paddingTop: 20000 }}>
      <ThreadMessage
        text="Later"
        files={[
          {
            url: "/never-asked-for.png",
            mediaType: "image/png",
            providerMetadata: {
              vegastack: { filename: "lobby.png", width: 1600, height: 800 },
            },
          },
        ]}
      />
    </div>,
  );
  const { width, height } = screen
    .getByRole("button", { name: "Open lobby.png" })
    .element()
    .getBoundingClientRect();
  expect([Math.round(width), Math.round(height)]).toEqual([352, 176]);
  expect(screen.container.querySelector("img")!.loading).toBe("lazy");
});

test("a picture that can't load says its name, alone or beside another", async () => {
  const broken = (name: string) => ({
    url: `data:image/heic;base64,${btoa(name)}`,
    mediaType: "image/heic",
    filename: name,
    size: "4.2 MB",
  });
  const screen = await render(
    <>
      <ThreadMessage text="One" files={[broken("site.heic")]} />
      <ThreadMessage
        text="Two"
        files={[broken("hall.heic"), broken("door.heic")]}
      />
    </>,
  );
  for (const name of ["site.heic", "hall.heic", "door.heic"])
    await expect
      .poll(
        () =>
          screen.getByRole("button", { name: `Open ${name}` }).element()
            .textContent,
      )
      .toMatch(new RegExp(`${name}.*4\\.2\\sMB`));
});
