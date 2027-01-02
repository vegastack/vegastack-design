import * as React from "react";
import { render } from "vitest-browser-react";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  CommentComposer,
  CommentItem,
  CommentList,
  CommentMedia,
  CommentStream,
  CommentThread,
  CommentWorkingRow,
  type CommentData,
  type CommentStreamEntry,
  type CommentStreamProps,
} from "./comments";
import geometryCss from "../../test/geometry.css?inline";
import { agentFaceFor } from "./agent-face";
import { Button } from "./button";
import { preloadTextEdit } from "./text-edit";

// TextEdit renders a light read view and loads its editor on intent; these tests exercise the
// editor itself, so load it up front — every TextEdit then swaps it in right after mounting.
beforeAll(() => preloadTextEdit());

test("editing: the header's ✓ Save is disabled until the text changes, ✕ Cancel leaves", async () => {
  const onEdit = vi.fn();
  const screen = await render(
    <ul>
      <CommentItem
        editing
        onEditingChange={() => {}}
        onEdit={onEdit}
        comment={{
          id: "a",
          author: { name: "Asha Rao" },
          body: "Hello",
          createdAt: Date.now(),
          canEdit: true,
        }}
      />
    </ul>,
  );
  const save = screen.getByRole("button", { name: "Save" });
  await expect.element(save).toBeDisabled();
  await expect
    .element(screen.getByRole("button", { name: "Cancel" }))
    .toBeEnabled();
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(
    navigator.platform.startsWith("Mac")
      ? "{Meta>}{ArrowDown}{/Meta} there"
      : "{Control>}{End}{/Control} there",
  );
  await expect.element(save).toBeEnabled();
  await save.click();
  await vi.waitFor(() =>
    expect(onEdit).toHaveBeenCalledWith("a", "Hello there"),
  );
});

// ---- CommentThread ------------------------------------------------------------------------------

const asha = { name: "Asha Rao" };
const rootComment: CommentData = {
  id: "c1",
  author: asha,
  body: "Is 25 A enough here?",
  createdAt: 0,
};
const reply = (id: string, body: string): CommentData => ({
  id,
  author: { name: "Bo Lindqvist" },
  body,
  createdAt: 0,
});

test("an agent's resolved thread folds again when it is resolved again", async () => {
  const owner = { name: "Scout", face: agentFaceFor({ name: "Scout" }) };
  const thread = (resolved: boolean) => ({
    id: "t1",
    root: rootComment,
    replies: [],
    resolved: resolved ? { by: asha, at: "2026-09-29T10:00:00Z" } : null,
  });
  const view = (resolved: boolean) => (
    <CommentThread
      thread={thread(resolved)}
      owner={owner}
      foldResolved
      onReply={vi.fn()}
      onResolve={vi.fn()}
    />
  );
  const screen = await render(view(true));
  const fold = () =>
    screen.container.querySelector("[data-slot=comment-thread-fold]");
  expect(fold()?.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(fold()!);
  expect(fold()?.getAttribute("aria-expanded")).toBe("true");
  await screen.rerender(view(false));
  expect(fold()).toBeNull();
  await screen.rerender(view(true));
  expect(fold()?.getAttribute("aria-expanded")).toBe("false");
});

test("the reply box sends on Cmd/Ctrl+Enter and clears once the reply posts", async () => {
  const onReply = vi.fn().mockResolvedValue(undefined);
  const screen = await render(
    <CommentThread
      thread={{ id: "t1", root: rootComment, replies: [] }}
      onReply={onReply}
    />,
  );
  const box = screen.getByRole("textbox", { name: "Reply" });
  await box.click();
  await userEvent.keyboard("Agreed");
  // Focused, the box opens its send button.
  await expect
    .element(screen.getByRole("button", { name: "Send reply" }))
    .toBeEnabled();
  await userEvent.keyboard(
    navigator.platform.startsWith("Mac")
      ? "{Meta>}{Enter}{/Meta}"
      : "{Control>}{Enter}{/Control}",
  );
  await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("Agreed"));
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[data-slot="comment-thread-reply"]')
        ?.textContent,
    ).not.toContain("Agreed"),
  );
});

// ---- Drafts -------------------------------------------------------------------------------------

const submitKeys = () =>
  navigator.platform.startsWith("Mac")
    ? "{Meta>}{Enter}{/Meta}"
    : "{Control>}{Enter}{/Control}";
const endKeys = () =>
  navigator.platform.startsWith("Mac")
    ? "{Meta>}{ArrowDown}{/Meta}"
    : "{Control>}{End}{/Control}";

test("CommentComposer onAttachFiles takes the attach button's files and draws the draft's files, which post with no text", async () => {
  const onAttachFiles = vi.fn();
  const onSubmit = vi.fn();
  const screen = await render(
    <CommentComposer
      onSubmit={onSubmit}
      onAttachFiles={onAttachFiles}
      files={[{ id: "f", name: "spec.pdf", mediaType: "application/pdf" }]}
    />,
  );
  await expect.element(screen.getByText("spec.pdf")).toBeVisible();
  await screen.getByRole("button", { name: "Send comment" }).click();
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith(""));
  const input = screen.container.querySelector<HTMLInputElement>(
    '[data-slot="comment-composer"] input[type="file"]',
  )!;
  expect(input.accept).toBe("");
  const file = new File(["x"], "spec.pdf", { type: "application/pdf" });
  await userEvent.upload(input, file);
  expect(onAttachFiles).toHaveBeenCalledWith([file]);
});

test("CommentComposer restores a draft from defaultValue, sends it, and starts empty after", async () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const onValueChange = vi.fn();
  const screen = await render(
    <CommentComposer
      defaultValue="Half-written thought"
      onSubmit={onSubmit}
      onValueChange={onValueChange}
    />,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Comment" }))
    .toHaveTextContent("Half-written thought");
  const send = screen.getByRole("button", { name: "Send comment" });
  await expect.element(send).toBeEnabled();
  await send.click();
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith("Half-written thought"),
  );
  await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(""));
  await expect
    .element(screen.getByRole("textbox", { name: "Comment" }))
    .not.toHaveTextContent("Half-written thought");
  await expect.element(send).toBeDisabled();
});

test("CommentComposer rests at one line, and Cancel clears the draft and goes back to it", async () => {
  const onCancel = vi.fn();
  const onValueChange = vi.fn();
  const screen = await render(
    <CommentComposer
      onSubmit={() => {}}
      onCancel={onCancel}
      onValueChange={onValueChange}
    />,
  );
  const card = screen.container.querySelector("[data-slot=composer-box]")!;
  expect(card.hasAttribute("data-rest")).toBe(true);
  const box = screen.getByRole("textbox", { name: "Comment" });
  await box.click();
  await vi.waitFor(() => expect(card.hasAttribute("data-rest")).toBe(false));
  await userEvent.keyboard("Looks right{Enter}to me");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Looks right\n\nto me"),
  );
  await screen.getByRole("button", { name: "Cancel" }).click();
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenLastCalledWith("");
  await vi.waitFor(() => expect(card.hasAttribute("data-rest")).toBe(true));
});

test('a thread\'s reply box restores a draft unfolded, reports changes, and reports "" after the reply posts', async () => {
  const onReply = vi.fn().mockResolvedValue(undefined);
  const onValueChange = vi.fn();
  const screen = await render(
    <CommentThread
      thread={{ id: "t1", root: rootComment, replies: [] }}
      onReply={onReply}
      composer={{ defaultValue: "Agreed", onValueChange }}
    />,
  );
  const box = screen.getByRole("textbox", { name: "Reply" });
  await expect.element(box).toHaveTextContent("Agreed");
  expect(
    screen.container.querySelector('[data-slot="comment-box"][data-folded]'),
  ).toBeNull();
  const send = screen.getByRole("button", { name: "Send reply" });
  await expect.element(send).toBeEnabled();
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(`${endKeys()}, ship it`);
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Agreed, ship it"),
  );
  await userEvent.keyboard(submitKeys());
  await vi.waitFor(() =>
    expect(onReply).toHaveBeenCalledWith("Agreed, ship it"),
  );
  await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(""));
  await expect
    .element(screen.getByRole("textbox", { name: "Reply" }))
    .not.toHaveTextContent("Agreed");
});

test("composer.posting holds the reply box busy: Send and Cmd/Ctrl+Enter do nothing", async () => {
  const onReply = vi.fn();
  const thread = { id: "t1", root: rootComment, replies: [] };
  const screen = await render(
    <CommentThread
      thread={thread}
      onReply={onReply}
      composer={{ defaultValue: "Uploading a photo", posting: true }}
    />,
  );
  // Busy, the box's Send says Sending: the comment box's own busy state.
  const send = screen.getByRole("button", { name: /^(Send reply|Sending)$/ });
  await expect.element(send).toHaveAttribute("data-face", "sending");
  await expect.element(send).toBeDisabled();
  (send.element() as HTMLButtonElement).click();
  const box = screen.getByRole("textbox", { name: "Reply" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(submitKeys());
  await new Promise((r) => setTimeout(r, 50));
  expect(onReply).not.toHaveBeenCalled();
  // The upload finishes: the host clears `posting` and the reply sends.
  await screen.rerender(
    <CommentThread
      thread={thread}
      onReply={onReply}
      composer={{ defaultValue: "Uploading a photo", posting: false }}
    />,
  );
  await expect.element(send).toBeEnabled();
  await send.click();
  await vi.waitFor(() =>
    expect(onReply).toHaveBeenCalledWith("Uploading a photo"),
  );
});

function deferred<T = void>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const surfaceOf = (screen: { container: HTMLElement }) =>
  screen.container.querySelector<HTMLElement>(
    ':is([data-slot="comment-box"],[data-slot="comment-composer"]) .ProseMirror',
  )!;

test("text typed while a comment posts is never dropped, and a failed post gives its words back", async () => {
  const post = deferred();
  const onSubmit = vi.fn(() => post.promise);
  const onValueChange = vi.fn();
  const screen = await render(
    <CommentComposer onSubmit={onSubmit} onValueChange={onValueChange} />,
  );
  const box = screen.getByRole("textbox", { name: "Comment" });
  await userEvent.click(box);
  await userEvent.keyboard("First");
  await userEvent.keyboard(submitKeys());
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith("First"));
  await userEvent.keyboard("Second");
  post.reject(new Error("offline"));
  await expect.element(screen.getByRole("alert")).toHaveTextContent("offline");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("First\n\nSecond"),
  );
});

test("text typed into a reply while it posts is never dropped, and a failed reply gives its words back", async () => {
  // The reply box is the comment box (CMT-7 v3): the same invariant as above, in a thread and in a
  // compact card (whose box folds away after a reply), and the host's draft keeps the words too.
  for (const density of ["default", "compact"] as const) {
    let post = deferred();
    const onReply = vi.fn(() => post.promise);
    const onValueChange = vi.fn();
    const screen = await render(
      <CommentThread
        density={density}
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={onReply}
        composer={{ defaultValue: "Agreed", onValueChange }}
      />,
    );
    await screen.getByRole("button", { name: "Send reply" }).click();
    await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("Agreed"));
    // While it posts, the host's draft is not told the box emptied.
    expect(onValueChange).not.toHaveBeenCalledWith("");
    await userEvent.click(surfaceOf(screen));
    await userEvent.keyboard("And Friday");
    post.resolve();
    await new Promise((r) => setTimeout(r, 50));
    expect(onValueChange).toHaveBeenLastCalledWith("And Friday");
    await expect.element(surfaceOf(screen)).toHaveTextContent("And Friday");
    post = deferred();
    await userEvent.keyboard(submitKeys());
    await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("And Friday"));
    post.reject(new Error("offline"));
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("offline");
    await expect.element(surfaceOf(screen)).toHaveTextContent("And Friday");
    await screen.unmount();
  }
});

test("Send and Cmd/Ctrl+Enter wait for an upload into the text, for a comment and a reply", async () => {
  for (const kind of ["comment", "reply"] as const) {
    const upload = deferred<{ src: string }>();
    const onSend = vi.fn().mockResolvedValue(undefined);
    const onImageUpload = () => upload.promise;
    const screen = await render(
      kind === "comment" ? (
        <CommentComposer onSubmit={onSend} onImageUpload={onImageUpload} />
      ) : (
        <CommentThread
          thread={{ id: "t1", root: rootComment, replies: [] }}
          onReply={onSend}
          composer={{ onImageUpload }}
        />
      ),
    );
    const name = kind === "comment" ? "Comment" : "Reply";
    await userEvent.click(screen.getByRole("textbox", { name }));
    await userEvent.keyboard("See this");
    const input =
      screen.container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(
      input,
      new File(["x"], "shot.png", { type: "image/png" }),
    );
    const send = screen.getByRole("button", {
      name: kind === "comment" ? "Send comment" : "Send reply",
    });
    await expect.element(send).toBeDisabled();
    (send.element() as HTMLButtonElement).click();
    await userEvent.click(surfaceOf(screen));
    await userEvent.keyboard(submitKeys());
    await new Promise((r) => setTimeout(r, 50));
    expect(onSend).not.toHaveBeenCalled();
    // The upload lands: the image is in the text and it sends whole.
    upload.resolve({ src: "https://example.com/shot.png" });
    await expect.element(send).toBeEnabled();
    await send.click();
    await vi.waitFor(() =>
      expect(onSend).toHaveBeenCalledWith(
        expect.stringContaining("https://example.com/shot.png"),
      ),
    );
    expect(onSend.mock.calls[0]![0]).toContain("See this");
    await screen.unmount();
  }
});

test("an upload left behind by a collapsed thread never holds the reopened reply's Send", async () => {
  const onReply = vi.fn().mockResolvedValue(undefined);
  // An upload that ignores its abort signal: it never settles.
  const composer = { onImageUpload: () => new Promise<never>(() => {}) };
  const thread = { id: "t1", root: rootComment, replies: [] };
  const screen = await render(
    <CommentThread thread={thread} onReply={onReply} composer={composer} />,
  );
  await userEvent.click(screen.getByRole("textbox", { name: "Reply" }));
  await userEvent.upload(
    screen.container.querySelector<HTMLInputElement>(
      '[data-slot="comment-thread-reply"] input[type="file"]',
    )!,
    new File(["x"], "shot.png", { type: "image/png" }),
  );
  const send = screen.getByRole("button", { name: "Send reply" });
  await expect.element(send).toBeDisabled();
  await screen.rerender(
    <CommentThread
      thread={thread}
      onReply={onReply}
      composer={composer}
      collapsed
    />,
  );
  await screen.rerender(
    <CommentThread thread={thread} onReply={onReply} composer={composer} />,
  );
  await userEvent.click(screen.getByRole("textbox", { name: "Reply" }));
  await userEvent.keyboard("Fresh start");
  await expect
    .element(screen.getByRole("button", { name: "Send reply" }))
    .toBeEnabled();
  await userEvent.keyboard(submitKeys());
  await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("Fresh start"));
});

test("Escape keeps an unsent comment or reply, and an edit's changed words; only Cancel throws them away", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <>
      <CommentComposer onSubmit={() => {}} onValueChange={onValueChange} />
      <CommentThread
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={() => {}}
      />
    </>,
  );
  const comment = screen.getByRole("textbox", { name: "Comment" });
  await userEvent.click(comment);
  await userEvent.keyboard("Unsent thought");
  await userEvent.keyboard("{Escape}");
  await expect.element(comment).toHaveTextContent("Unsent thought");
  expect(onValueChange).toHaveBeenLastCalledWith("Unsent thought");
  const reply = screen.getByRole("textbox", { name: "Reply" });
  await userEvent.click(reply);
  await userEvent.keyboard("Unsent reply");
  await userEvent.keyboard("{Escape}");
  await expect.element(reply).toHaveTextContent("Unsent reply");
  await screen.unmount();

  const onEditValueChange = vi.fn();
  const list = await render(
    <ul>
      <CommentItem
        editing
        onEdit={vi.fn()}
        onEditValueChange={onEditValueChange}
        comment={{ ...rootComment, canEdit: true }}
      />
    </ul>,
  );
  const edit = list.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(edit.element().querySelector("p")!);
  await userEvent.keyboard(`${endKeys()} and more`);
  await userEvent.keyboard("{Escape}");
  await expect.element(edit).toHaveTextContent(`${rootComment.body} and more`);
  expect(onEditValueChange).not.toHaveBeenCalledWith(rootComment.id, null);
  await list.getByRole("button", { name: "Cancel" }).click();
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith(rootComment.id, null),
  );
});

const editable: CommentData = {
  id: "e1",
  author: asha,
  body: "Hello",
  createdAt: 0,
  canEdit: true,
};

test("an edit survives a remount: editingId and editDefaultValue restore the box, and Save is enabled", async () => {
  const onEditingIdChange = vi.fn();
  function Host() {
    const [editingId, setEditingId] = React.useState<string | null>("e1");
    return (
      <CommentList
        comments={[editable]}
        onEdit={vi.fn()}
        editingId={editingId}
        onEditingIdChange={(id) => {
          onEditingIdChange(id);
          setEditingId(id);
        }}
        editDefaultValue={(id) => (id === "e1" ? "Hello, restored" : undefined)}
      />
    );
  }
  const screen = await render(<Host />);
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await expect.element(box).toHaveTextContent("Hello, restored");
  await expect
    .element(screen.getByRole("button", { name: "Save" }))
    .toBeEnabled();
  await screen.getByRole("button", { name: "Cancel" }).click();
  await vi.waitFor(() =>
    expect(onEditingIdChange).toHaveBeenLastCalledWith(null),
  );
  await expect.element(screen.getByText("Hello")).toBeVisible();
});

test("reopening Edit from the menu starts from the retained draft (editDefaultValue), not the body", async () => {
  const screen = await render(
    <ul>
      <CommentItem
        comment={editable}
        onEdit={vi.fn()}
        editDefaultValue="Hello, kept draft"
      />
    </ul>,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await screen.getByRole("menuitem", { name: "Edit" }).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Edit comment" }))
    .toHaveTextContent("Hello, kept draft");
  await expect
    .element(screen.getByRole("button", { name: "Save" }))
    .toBeEnabled();
});

test("onEditValueChange reports the edit box's text, then null on Cancel", async () => {
  const onEditValueChange = vi.fn();
  const screen = await render(
    <ul>
      <CommentItem
        editing
        onEdit={vi.fn()}
        onEditValueChange={onEditValueChange}
        comment={editable}
      />
    </ul>,
  );
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(`${endKeys()} there`);
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", "Hello there"),
  );
  await screen.getByRole("button", { name: "Cancel" }).click();
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", null),
  );
});

test("onEditValueChange reports null on Escape with nothing changed and after a successful save, through CommentList and CommentThread", async () => {
  const onEditValueChange = vi.fn();
  const onEdit = vi.fn().mockResolvedValue(undefined);
  const list = await render(
    <CommentList
      comments={[editable]}
      onEdit={onEdit}
      onEditValueChange={onEditValueChange}
    />,
  );
  await userEvent.click(
    list.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await list.getByRole("menuitem", { name: "Edit" }).click();
  const box = list.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(`${endKeys()}!`);
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", "Hello!"),
  );
  await userEvent.keyboard(submitKeys());
  await vi.waitFor(() => expect(onEdit).toHaveBeenCalledWith("e1", "Hello!"));
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", null),
  );
  await list.unmount();

  onEditValueChange.mockClear();
  const thread = await render(
    <CommentThread
      thread={{ id: "t1", root: editable, replies: [] }}
      onReply={vi.fn()}
      onEdit={onEdit}
      onEditValueChange={onEditValueChange}
    />,
  );
  await userEvent.click(
    thread.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await thread.getByRole("menuitem", { name: "Edit" }).click();
  const edit = thread.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(edit.element().querySelector("p")!);
  await userEvent.keyboard(`${endKeys()} again`);
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", "Hello again"),
  );
  await userEvent.keyboard("{Backspace>6/}");
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", "Hello"),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(onEditValueChange).toHaveBeenLastCalledWith("e1", null),
  );
});

test("read-only threads retain replies and close an editor when permission disappears", async () => {
  const thread = {
    id: "readonly",
    root: { ...rootComment, canEdit: true },
    replies: [{ ...rootComment, id: "reply", body: "Existing reply" }],
  };
  const screen = await render(
    <CommentThread thread={thread} onReply={vi.fn()} onEdit={vi.fn()} />,
  );
  await expect.element(screen.getByText("Existing reply")).toBeVisible();
  await userEvent.click(
    screen.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await screen.getByRole("menuitem", { name: "Edit" }).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Edit comment" }))
    .toBeVisible();
  await screen.rerender(<CommentThread thread={thread} />);
  expect(
    screen.container.querySelector('[data-slot="comment-thread-reply"]'),
  ).toBeNull();
  expect(screen.container.querySelector('[contenteditable="true"]')).toBeNull();
  await expect
    .poll(() => screen.container.textContent)
    .toContain("Existing reply");
});

test("Copy text in the ⋯ menu hands the host the comment's Markdown", async () => {
  const onCopyText = vi.fn();
  const screen = await render(
    <ul>
      <CommentItem
        onCopyText={onCopyText}
        comment={{
          id: "a",
          author: { name: "Asha Rao" },
          body: "**Bold** words",
          createdAt: 0,
        }}
        now={0}
      />
    </ul>,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Actions for comment by Asha Rao" }),
  );
  await screen.getByRole("menuitem", { name: "Copy text" }).click();
  expect(onCopyText).toHaveBeenCalledWith("a", "**Bold** words");
});

test("the composer keeps its text when the order toggles (one instance moves)", async () => {
  function Toggle() {
    const [order, setOrder] = React.useState<"oldest" | "newest">("oldest");
    return (
      <CommentList
        order={order}
        onOrderChange={setOrder}
        comments={[{ id: "a", author: asha, body: "Hi", createdAt: 0 }]}
        composer={<CommentComposer onSubmit={() => {}} />}
      />
    );
  }
  const screen = await render(<Toggle />);
  const box = screen.getByRole("textbox", { name: "Comment" });
  await box.click();
  await userEvent.keyboard("Kept text");
  await screen.getByRole("button", { name: "Oldest first" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Newest first" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("textbox", { name: "Comment" }))
    .toHaveTextContent("Kept text");
});

test("a deleted first comment keeps the reply row; a collapsed thread with one reply keeps its row", async () => {
  const screen = await render(
    <CommentThread
      thread={{
        id: "t1",
        root: { ...rootComment, body: "", deleted: true },
        replies: [reply("c2", "Still here")],
      }}
      onReply={vi.fn()}
    />,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Reply" }))
    .toBeVisible();
  const collapsed = await render(
    <CommentThread
      collapsed
      onExpand={vi.fn()}
      thread={{ id: "t2", root: rootComment, replies: [reply("c3", "Only")] }}
    />,
  );
  await expect
    .element(collapsed.getByRole("button", { name: "1 reply" }))
    .toBeVisible();
});

test("a question says Needs your reply, and choices that answer it", async () => {
  let resolve!: () => void;
  const onChoose = vi.fn(() => new Promise<void>((done) => (resolve = done)));
  const question = {
    id: "q",
    author: {
      name: "Claude Code",
      kind: "agent" as const,
      forPerson: { name: "Manoj" },
    },
    body: "Which rate should I use?",
    createdAt: Date.now(),
    tone: "question" as const,
    choices: [
      { id: "month", label: "Month-end rate" },
      { id: "invoice", label: "Invoice-date rate" },
    ],
  };
  const screen = await render(
    <ul>
      <CommentItem comment={question} onChoose={onChoose} />
    </ul>,
  );
  const item = screen.container.querySelector<HTMLElement>(
    "[data-slot=comment-item]",
  )!;
  expect(item.dataset.tone).toBe("question");
  await expect.element(screen.getByText("Needs your reply")).toBeVisible();
  await screen.getByRole("button", { name: "Invoice-date rate" }).click();
  expect(onChoose).toHaveBeenCalledWith("q", question.choices[1]);
  await expect
    .element(screen.getByRole("button", { name: "Invoice-date rate" }))
    .toHaveAttribute("aria-busy", "true");
  await expect
    .element(screen.getByRole("button", { name: "Month-end rate" }))
    .toBeDisabled();
  resolve();
  await expect
    .element(screen.getByRole("button", { name: "Month-end rate" }))
    .toBeEnabled();

  // Without onChoose (a viewer who may not answer), the choices are hidden.
  const viewer = await render(
    <ul>
      <CommentItem comment={{ ...question, id: "q2" }} />
    </ul>,
  );
  expect(
    viewer.container.querySelector("[data-slot=comment-choices]"),
  ).toBeNull();
});

// ---- Compact threads and the dangling "@" ---------------------------------------------------------

test("a compact thread has no reply row at rest: Reply opens it with the caret, Escape folds it back", async () => {
  const onReply = vi.fn().mockResolvedValue(undefined);
  const screen = await render(
    <CommentThread
      density="compact"
      thread={{
        id: "t1",
        root: rootComment,
        replies: [reply("c2", "Yes, per the spec.")],
      }}
      onReply={onReply}
      now={0}
    />,
  );
  const row = () =>
    screen.container.querySelector('[data-slot="comment-thread-reply"]');
  expect(row()).toBeNull();
  // Reply is a hover action on the first comment only.
  expect(
    screen.container.querySelectorAll('[data-slot="comment-reply"]'),
  ).toHaveLength(1);

  const replyButton = screen.getByRole("button", { name: "Reply" });
  await replyButton.click();
  await vi.waitFor(() =>
    expect(
      screen
        .getByRole("textbox", { name: "Reply" })
        .element()
        .contains(document.activeElement),
    ).toBe(true),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(row()).toBeNull());
  await vi.waitFor(() =>
    expect(document.activeElement).toBe(replyButton.element()),
  );

  await replyButton.click();
  await vi.waitFor(() =>
    expect(
      screen
        .getByRole("textbox", { name: "Reply" })
        .element()
        .contains(document.activeElement),
    ).toBe(true),
  );
  await userEvent.keyboard("Agreed");
  // A reply with text survives Escape.
  await userEvent.keyboard("{Escape}");
  expect(row()).not.toBeNull();
  await screen.getByRole("textbox", { name: "Reply" }).click();
  await userEvent.keyboard(submitKeys());
  await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("Agreed"));
  await vi.waitFor(() => expect(row()).toBeNull());
});

test("a compact thread with a restored draft starts open; the default density keeps its row and no Reply action", async () => {
  const screen = await render(
    <>
      <CommentThread
        density="compact"
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={() => {}}
        composer={{ defaultValue: "Half a reply" }}
      />
      <CommentThread
        thread={{ id: "t2", root: { ...rootComment, id: "c9" }, replies: [] }}
        onReply={() => {}}
      />
    </>,
  );
  const [compact, standard] = Array.from(
    screen.container.querySelectorAll('[data-slot="comment-thread"]'),
  );
  expect(compact).toHaveAttribute("data-density", "compact");
  expect(
    compact!.querySelector('[data-slot="comment-thread-reply"]'),
  ).not.toBeNull();
  expect(
    standard!.querySelector('[data-slot="comment-thread-reply"]'),
  ).not.toBeNull();
  expect(standard!.querySelector('[data-slot="comment-reply"]')).toBeNull();
});

test('a trailing lone "@" is dropped as the comment, reply or edit posts', async () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const onReply = vi.fn().mockResolvedValue(undefined);
  const onEdit = vi.fn().mockResolvedValue(undefined);
  const screen = await render(
    <>
      <CommentComposer defaultValue="Thanks @" onSubmit={onSubmit} />
      <CommentThread
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={onReply}
        composer={{ defaultValue: "Agreed @" }}
      />
      <ul>
        <CommentItem
          editing
          onEditingChange={() => {}}
          onEdit={onEdit}
          editDefaultValue="Hello again @"
          comment={{
            id: "e1",
            author: asha,
            body: "Hello",
            createdAt: 0,
            canEdit: true,
          }}
        />
      </ul>
    </>,
  );
  await screen.getByRole("button", { name: "Send comment" }).click();
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith("Thanks"));
  await screen.getByRole("button", { name: "Send reply" }).click();
  await vi.waitFor(() => expect(onReply).toHaveBeenCalledWith("Agreed"));
  await screen.getByRole("button", { name: "Save" }).click();
  await vi.waitFor(() =>
    expect(onEdit).toHaveBeenCalledWith("e1", "Hello again"),
  );
});

test('a box holding only "@" has nothing to send', async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <CommentComposer defaultValue="@" onSubmit={onSubmit} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Send comment" }))
    .toBeDisabled();
  await screen.unmount();
  // An email address or a mid-sentence "@" is not a dangling mention.
  const kept = await render(
    <CommentComposer defaultValue="Mail me at a@b.co" onSubmit={onSubmit} />,
  );
  await kept.getByRole("button", { name: "Send comment" }).click();
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith("Mail me at a@b.co"),
  );
});

test("a compact thread whose first comment was deleted still offers Reply", async () => {
  const screen = await render(
    <CommentThread
      density="compact"
      thread={{
        id: "t1",
        root: { ...rootComment, deleted: true },
        replies: [reply("c2", "Still here.")],
      }}
      onReply={() => {}}
      now={0}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Reply" }))
    .toBeInTheDocument();
});

test("a compact thread folds its empty reply row on a press outside", async () => {
  const screen = await render(
    <div>
      <p>Outside</p>
      <CommentThread
        density="compact"
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={() => {}}
        now={0}
      />
    </div>,
  );
  await screen.getByRole("button", { name: "Reply" }).click();
  const row = () =>
    screen.container.querySelector('[data-slot="comment-thread-reply"]');
  await vi.waitFor(() => expect(row()).not.toBeNull());
  await userEvent.click(screen.getByText("Outside"));
  await vi.waitFor(() => expect(row()).toBeNull());
});

test("maxLength: the composer counts near the limit, and past it shows the host's message and refuses to send", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <CommentComposer
      defaultValue="12345678"
      maxLength={10}
      maxLengthMessage={(n) =>
        `Comment can be up to 10 characters. Remove ${n} to send.`
      }
      onSubmit={onSubmit}
    />,
  );
  const counter = screen.container.querySelector('[data-slot="field-counter"]');
  expect(counter?.textContent).toContain("8/10");
  const send = screen.getByRole("button", { name: "Send comment" });
  await expect.element(send).toBeEnabled();
  const box = screen.getByRole("textbox", { name: "Comment" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(
    navigator.platform.startsWith("Mac")
      ? "{Meta>}{ArrowDown}{/Meta}abc"
      : "{Control>}{End}{/Control}abc",
  );
  await expect
    .element(
      screen.getByText("Comment can be up to 10 characters. Remove 1 to send."),
    )
    .toBeVisible();
  await expect.element(send).toBeDisabled();
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Backspace}{Backspace}{Backspace}");
  await expect.element(send).toBeEnabled();
  expect(screen.container.querySelector('[role="alert"]')).toBeNull();
});

test("maxLength: an edit over the limit keeps Save disabled and shows the message", async () => {
  const onEdit = vi.fn();
  const screen = await render(
    <ul>
      <CommentItem
        comment={{
          id: "a",
          author: { name: "Asha Rao" },
          body: "Hello",
          createdAt: Date.now(),
          canEdit: true,
        }}
        editing
        onEditingChange={() => {}}
        onEdit={onEdit}
        maxLength={8}
        maxLengthMessage={(n) =>
          `Comment can be up to 8 characters. Remove ${n} to save.`
        }
      />
    </ul>,
  );
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(
    navigator.platform.startsWith("Mac")
      ? "{Meta>}{ArrowDown}{/Meta} there"
      : "{Control>}{End}{/Control} there",
  );
  await expect
    .element(
      screen.getByText("Comment can be up to 8 characters. Remove 3 to save."),
    )
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Save" }))
    .toBeDisabled();
  expect(onEdit).not.toHaveBeenCalled();
});

test("maxLength: a thread's reply box over the limit refuses to send", async () => {
  const onReply = vi.fn();
  const screen = await render(
    <CommentThread
      thread={{
        id: "t",
        root: {
          id: "a",
          author: { name: "Asha Rao" },
          body: "Hello",
          createdAt: Date.now(),
        },
        replies: [],
      }}
      onReply={onReply}
      composer={{ maxLength: 3, maxLengthMessage: () => "Reply too long." }}
    />,
  );
  const box = screen.getByRole("textbox", { name: "Reply" });
  await box.click();
  await vi.waitFor(() =>
    expect(box.element().contains(document.activeElement)).toBe(true),
  );
  await userEvent.keyboard("abcd");
  await expect.element(screen.getByText("Reply too long.")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Send reply" }))
    .toBeDisabled();
  expect(onReply).not.toHaveBeenCalled();
});

test("maxLength: an empty host message still refuses an over-limit comment, with the default words, and describes the box", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <CommentComposer
      defaultValue="abcdef"
      maxLength={3}
      maxLengthMessage={() => ""}
      onSubmit={onSubmit}
    />,
  );
  await expect.element(screen.getByText("Remove 3 characters")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Send comment" }))
    .toBeDisabled();
  const alert = screen.container.querySelector('[role="alert"]')!;
  const box = screen.getByRole("textbox", { name: "Comment" });
  await expect.element(box).toHaveAttribute("aria-describedby", alert.id);
  expect(onSubmit).not.toHaveBeenCalled();
});

const workingThread = {
  id: "t",
  root: {
    id: "a",
    author: { name: "Asha" },
    body: "Match the lines",
    createdAt: 1,
  },
  replies: [
    { id: "b", author: { name: "Ravi" }, body: "Line 21 too", createdAt: 2 },
  ],
};

const workingRow = (onStop?: () => void) => (
  <CommentWorkingRow
    action={
      <Button size="xs" variant="outline" onClick={onStop}>
        Stop
      </Button>
    }
  >
    BOQ processor · Matching line 21…
  </CommentWorkingRow>
);

test("when the row goes with focus on it, the reply box takes the focus", async () => {
  const thread = (working?: React.ReactNode) => (
    <CommentThread
      thread={workingThread}
      onReply={() => {}}
      working={working}
    />
  );
  const screen = await render(thread(workingRow()));
  await expect
    .element(screen.getByRole("textbox", { name: "Reply" }))
    .toBeInTheDocument();
  const stop = screen
    .getByRole("button", { name: "Stop" })
    .element() as HTMLElement;
  stop.focus();
  await screen.rerender(thread());
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("contenteditable")).toBe(
      "true",
    ),
  );
});

// A picture that loads, so a shown image stays shown.
const proxied = (src: string) =>
  `data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==#${encodeURIComponent(src)}`;

const bodyBy = (author: CommentData["author"], body: string): CommentData => ({
  id: author.name,
  author,
  body,
  createdAt: 1,
});
const AGENT = { name: "BOQ processor", kind: "agent" as const };

test("an agent's comment says where links go and offers images; a person's doesn't", async () => {
  const body =
    "[Datasheet](https://evil.example/a) ![](https://evil.example/p.png)";
  const agent = await render(
    <ul>
      <CommentItem
        comment={bodyBy(AGENT, body)}
        agentMarkdown={{ imageProxy: proxied }}
      />
    </ul>,
  );
  expect(
    agent.container.querySelector('[data-slot="markdown-link-domain"]')
      ?.textContent,
  ).toBe(" (evil.example)");
  expect(agent.container.querySelector("img")).toBeNull();
  await expect
    .element(agent.getByRole("button", { name: /^Show/ }))
    .toBeVisible();
  await agent.unmount();
  const person = await render(
    <ul>
      <CommentItem
        comment={bodyBy({ name: "Asha" }, body)}
        agentMarkdown={{ imageProxy: proxied }}
      />
    </ul>,
  );
  expect(
    person.container.querySelector('[data-slot="markdown-link-domain"]'),
  ).toBeNull();
  expect(
    person.container.querySelector(
      '[data-slot="markdown-image-blocked"] button',
    ),
  ).toBeNull();
});

test("a body an agent wrote stays untrusted while its author shows as a person", async () => {
  const body = "[Open](https://evil.example/x) ![](https://evil.example/p.png)";
  const screen = await render(
    <ul>
      <CommentItem
        comment={{ ...bodyBy({ name: "Asha" }, body), agentWritten: true }}
        agentMarkdown={{ imageProxy: proxied }}
      />
    </ul>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-link-domain"]')
      ?.textContent,
  ).toBe(" (evil.example)");
  expect(screen.container.querySelector("img")).toBeNull();
  await expect
    .element(screen.getByRole("button", { name: /^Show/ }))
    .toBeVisible();
  expect(screen.container.querySelector("[data-agent]")).toBeNull();
});

test("with no proxy an agent's relative image still can't call this site", async () => {
  const screen = await render(
    <ul>
      <CommentItem
        comment={bodyBy(
          AGENT,
          "![](/api/v1/link-preview?url=https://evil.example/?d=SECRET)",
        )}
      />
    </ul>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
  await screen.rerender(
    <ul>
      <CommentItem
        comment={bodyBy(AGENT, "![](/files/plan.png)")}
        agentMarkdown={{ allowedImagePaths: ["/files/"] }}
      />
    </ul>,
  );
  expect(screen.container.querySelector("img")).not.toBeNull();
});

test("a thread and a list pass it to their agents' comments", async () => {
  const comment = bodyBy(AGENT, "![](https://evil.example/p.png)");
  const thread = await render(
    <CommentThread
      thread={{ id: "t", root: comment, replies: [] }}
      agentMarkdown={{ imageProxy: proxied }}
    />,
  );
  await expect
    .element(thread.getByRole("button", { name: /^Show/ }))
    .toBeVisible();
  await thread.unmount();
  const list = await render(
    <CommentList
      comments={[comment]}
      agentMarkdown={{ imageProxy: proxied }}
    />,
  );
  await expect
    .element(list.getByRole("button", { name: /^Show/ }))
    .toBeVisible();
});

test("guest mode: a visitor's words stay plain text — no links, no Markdown — and nothing is editable", async () => {
  const screen = await render(
    <CommentList
      guest
      onEdit={() => {}}
      comments={[
        {
          id: "g",
          author: { name: "Visitor" },
          body: "[click](https://evil.example) **bold**",
          createdAt: Date.now(),
          canEdit: true,
          guest: true,
        },
      ]}
    />,
  );
  const body = screen.container.querySelector(
    '[data-slot="comment-guest-body"]',
  )!;
  expect(body.textContent).toBe("[click](https://evil.example) **bold**");
  expect(screen.container.querySelector("a[href]")).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="comment-actions"]'),
  ).toBeNull();
});

// Invariant: a guest's comment posts once, however often Send is pressed while the host asks for
// a name; without one nothing posts and the words come back.
test("guest mode: Send while the host asks for a name posts exactly once", async () => {
  let answer: (ok: boolean) => void = () => {};
  const onRequestName = vi.fn(
    () => new Promise<boolean>((resolve) => (answer = resolve)),
  );
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const screen = await render(
    <CommentComposer
      defaultValue="Looks good"
      onSubmit={onSubmit}
      guest={{ name: null, onRequestName }}
    />,
  );
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[contenteditable="true"]'),
    ).not.toBeNull(),
  );
  // Two presses in the same tick, before the first can re-render the button as busy.
  const send = screen
    .getByRole("button", { name: "Send comment" })
    .element() as HTMLButtonElement;
  send.click();
  send.click();
  await vi.waitFor(() => expect(onRequestName).toHaveBeenCalledOnce());
  answer(false);
  await expect
    .element(screen.getByRole("textbox", { name: "Comment" }))
    .toHaveTextContent("Looks good");
  await screen.getByRole("button", { name: "Send comment" }).click();
  await vi.waitFor(() => expect(onRequestName).toHaveBeenCalledTimes(2));
  expect(onSubmit).not.toHaveBeenCalled();
  answer(true);
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
  expect(onSubmit).toHaveBeenCalledWith("Looks good");
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onSubmit).toHaveBeenCalledOnce();
});

// ---- CommentStream: what is being written outlives a filter and a refetch ------------------------

const ENTRIES: CommentStreamEntry[] = [
  { type: "comment", thread: { id: "t1", root: rootComment, replies: [] } },
  { type: "change", id: "e1", date: 0, body: "Asha moved the due date" },
];

test("a stream keeps a reply and a new comment through the Changes filter and a refetch", async () => {
  const view = (rest: Partial<CommentStreamProps>) => (
    <CommentStream
      entries={ENTRIES}
      onReply={() => {}}
      composer={<CommentComposer onSubmit={() => {}} />}
      now={0}
      {...rest}
    />
  );
  const screen = await render(view({}));
  const composer = await vi.waitFor(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-slot="comment-composer"] .ProseMirror',
    );
    expect(node).not.toBeNull();
    return node!;
  });
  composer.focus();
  await userEvent.keyboard("New point");
  await screen.getByRole("button", { name: "Reply" }).click();
  const reply = await vi.waitFor(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-slot="comment-thread-reply"] .ProseMirror',
    );
    expect(node).toHaveFocus();
    return node!;
  });
  await userEvent.keyboard("Yes");
  for (const rest of [
    { filter: "changes" as const },
    { loading: true },
    { loading: true, entries: [] },
  ]) {
    await screen.rerender(view(rest));
    await screen.rerender(view({}));
    for (const [node, text] of [
      [reply, "Yes"],
      [composer, "New point"],
    ] as const) {
      expect(node.isConnected, JSON.stringify(rest)).toBe(true);
      expect(node.textContent).toBe(text);
    }
  }
  // Changes shows changes only: the threads it keeps are out of sight and out of reach.
  await screen.rerender(view({ filter: "changes" }));
  expect(reply.closest("[hidden]")).not.toBeNull();
  expect(
    document.querySelector('[data-slot="activity-event"]')!.closest("[hidden]"),
  ).toBeNull();
});

test("a comment that couldn't be sent keeps its words, says Not sent, and Try again hands it back", async () => {
  const onRetrySend = vi.fn();
  const screen = await render(
    <CommentThread
      variant="plain"
      density="compact"
      foldReplies
      onRetrySend={onRetrySend}
      onReply={() => {}}
      onEdit={() => {}}
      onReactionToggle={() => {}}
      onResolve={() => {}}
      thread={{
        id: "t1",
        root: { ...rootComment, sendState: "failed", canEdit: true },
        replies: [],
      }}
      now={0}
    />,
  );
  await expect.element(screen.getByText("Not sent")).toBeVisible();
  await expect.element(screen.getByText(rootComment.body)).toBeVisible();
  const failed = document.querySelector('[data-slot="comment-send-failed"]')!;
  expect(failed.getAttribute("role")).toBe("alert");
  expect(failed.textContent).toContain("Couldn't send the comment");
  // Nothing acts on a comment the server doesn't have.
  expect(
    document.querySelector('[data-slot="comment-row-actions"]'),
  ).toBeNull();
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onRetrySend).toHaveBeenCalledWith(rootComment.id);
});

test("a list keeps the composer's text through a refetch", async () => {
  const view = (loading: boolean, comments = [rootComment]) => (
    <CommentList
      comments={comments}
      loading={loading}
      composer={<CommentComposer onSubmit={() => {}} />}
    />
  );
  const screen = await render(view(false));
  const box = await vi.waitFor(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-slot="comment-composer"] .ProseMirror',
    );
    expect(node).not.toBeNull();
    return node!;
  });
  box.focus();
  await userEvent.keyboard("Half a thought");
  await screen.rerender(view(true));
  await screen.rerender(view(true, []));
  await screen.rerender(view(false));
  expect(box.isConnected).toBe(true);
  expect(box.textContent).toBe("Half a thought");
});

test("an agent at work, or one that couldn't finish, shows while the replies are folded", async () => {
  const screen = await render(
    <CommentThread
      foldReplies
      thread={{
        id: "t1",
        root: rootComment,
        replies: [reply("c2", "Asking Scout")],
      }}
      working={<p>Scout couldn't finish</p>}
      now={0}
    />,
  );
  expect(
    document.querySelector('[data-slot="comment-replies-fold"]'),
  ).not.toBeNull();
  await expect
    .element(screen.getByText("Scout couldn't finish"))
    .toBeInTheDocument();
});

test("focusReply opens the reply with the caret in it once, and never takes it from a field in use", async () => {
  const thread = { id: "t1", root: rootComment, replies: [] };
  const view = (focusReply: boolean) => (
    <>
      <input aria-label="Search" />
      <CommentThread
        thread={thread}
        onReply={async () => {}}
        density="compact"
        focusReply={focusReply}
      />
    </>
  );
  const screen = await render(view(false));
  await userEvent.click(screen.getByRole("textbox", { name: "Search" }));
  await screen.rerender(view(true));
  await new Promise((r) => setTimeout(r, 100));
  expect(screen.getByRole("textbox", { name: "Reply" }).query()).toBeNull();

  await screen.rerender(view(false));
  (document.activeElement as HTMLElement).blur();
  await screen.rerender(view(true));
  await vi.waitFor(() =>
    expect(surfaceOf(screen).contains(document.activeElement)).toBe(true),
  );
  // Left empty, it folds and stays folded.
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(screen.getByRole("textbox", { name: "Reply" }).query()).toBeNull(),
  );
  await screen.rerender(view(true));
  expect(screen.getByRole("textbox", { name: "Reply" }).query()).toBeNull();
});

/** The components' real styles, for one test. */
function withStyles() {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
}

/** A touch screen: `(pointer: coarse)` matches. */
function coarsePointer() {
  const real = window.matchMedia.bind(window);
  const spy = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query: string) => {
      const list = real(query);
      if (query === "(pointer: coarse)")
        Object.defineProperty(list, "matches", { value: true });
      return list;
    });
  onTestFinished(() => spy.mockRestore());
}

test("on touch a plain comment keeps Reply on its name line, the rest in the ⋯ a long press opens, and Add reaction keeps the focus it takes", async () => {
  coarsePointer();
  const onReactionToggle = vi.fn();
  const onResolve = vi.fn();
  const screen = await render(
    <CommentThread
      variant="plain"
      density="compact"
      thread={{ id: "t1", root: rootComment, replies: [] }}
      onReply={async () => {}}
      onResolve={onResolve}
      onReactionToggle={onReactionToggle}
      now={0}
    />,
  );
  const names = () =>
    [...document.querySelectorAll('[role="menuitem"]')].map(
      (item) => item.textContent,
    );
  const hold = async () => {
    // The text itself stays the browser's while the ⋯ has no Copy text.
    const body = document.querySelector('[data-slot="comment-header"]')!;
    const init = {
      bubbles: true,
      pointerType: "touch",
      isPrimary: true,
      clientX: 10,
      clientY: 10,
    };
    body.dispatchEvent(new PointerEvent("pointerdown", init));
    await expect.poll(names).toEqual(["Add reaction", "Resolve"]);
    body.dispatchEvent(new PointerEvent("pointerup", init));
    body.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
    );
  };
  // The same Reply as under a mouse: a quiet button at the end of the name line.
  expect(
    document.querySelector(
      '[data-slot="comment-header"] [data-slot="comment-reply"]',
    )?.textContent,
  ).toBe("Reply");
  await hold();
  (
    screen
      .getByRole("menuitem", { name: "Add reaction" })
      .element() as HTMLElement
  ).click();
  await expect.poll(names).toEqual([]);
  await new Promise((r) => setTimeout(r, 200));
  expect(
    document.querySelector('[data-slot="emoji-picker"][data-open]') ??
      document.querySelector('[data-slot^="emoji-picker"]'),
  ).not.toBeNull();
});

test("a later day's reply under a day label reads its day; without one it says how long ago", async () => {
  const at = (day: number) => new Date(2026, 11, day, 9, 12).getTime();
  const thread = {
    id: "t1",
    root: { ...rootComment, createdAt: at(14) },
    replies: [{ ...reply("c2", "Yes"), createdAt: at(15) }],
  };
  const fold = () =>
    document.querySelector('[data-slot="comment-replies-fold"]')!.textContent;
  const screen = await render(
    <CommentThread foldReplies time="clock" thread={thread} now={at(18)} />,
  );
  expect(fold()).toMatch(/Last reply Tue/);
  // Written today: a bare clock would read as the label's day.
  await screen.rerender(
    <CommentThread
      foldReplies
      time="clock"
      thread={thread}
      now={at(15) + 8 * 36e5}
    />,
  );
  expect(fold()).toMatch(/Last reply Today, 9:12/);
  await screen.rerender(
    <CommentThread foldReplies thread={thread} now={at(18)} />,
  );
  expect(fold()).toMatch(/Last reply 3d ago/);
});

test("under a day label a folded run says when its last reply came, as that reply does", async () => {
  const at = (hour: number, minute: number) =>
    new Date(2026, 11, 14, hour, minute).getTime();
  await render(
    <CommentThread
      foldReplies
      time="clock"
      thread={{
        id: "t1",
        root: { ...rootComment, createdAt: at(9, 12) },
        replies: [{ ...reply("c2", "Yes"), createdAt: at(9, 34) }],
      }}
      now={at(20, 0)}
    />,
  );
  expect(
    document.querySelector('[data-slot="comment-replies-fold"]')!.textContent,
  ).toMatch(/Last reply 0?9:34/);
  // The fold is one button: nothing in it takes focus of its own.
  expect(
    document.querySelector(
      '[data-slot="comment-replies-fold"] :is(a, button, [tabindex])',
    ),
  ).toBeNull();
});

for (const variant of ["card", "plain"] as const)
  for (const density of ["default", "compact"] as const)
    test(`on touch, Reply in the ⋯ of a ${density} ${variant} thread leaves the caret in the reply box`, async () => {
      coarsePointer();
      // With the real styles the menu fades out, and hands focus on only then.
      withStyles();
      const screen = await render(
        <CommentThread
          variant={variant}
          density={density}
          thread={{ id: "t1", root: rootComment, replies: [] }}
          onReply={async () => {}}
          onCopyText={() => {}}
          now={0}
        />,
      );
      (
        document.querySelector('[data-slot="comment-actions"]') as HTMLElement
      ).click();
      // A card's compact thread keeps Reply beside the name, outside the menu.
      const inMenu = screen.getByRole("menuitem", { name: "Reply" });
      await expect
        .element(screen.getByRole("menuitem", { name: "Copy text" }))
        .toBeVisible();
      if (inMenu.query()) (inMenu.element() as HTMLElement).click();
      else {
        await userEvent.keyboard("{Escape}");
        (
          document.querySelector('[data-slot="comment-reply"]') as HTMLElement
        ).click();
      }
      await expect
        .poll(() => document.querySelector('[role="menuitem"]'))
        .toBeNull();
      await new Promise((r) => setTimeout(r, 200));
      expect(surfaceOf(screen).contains(document.activeElement)).toBe(true);
    });

test("a plain comment on a touch device: a mouse over it shows the ⋯, and a press the browser answers opens nothing", async () => {
  coarsePointer();
  withStyles();
  const thread = (onCopyText?: () => void) => (
    <CommentThread
      variant="plain"
      thread={{
        id: "t1",
        root: { ...rootComment, body: "See [the sheet](https://example.com)" },
        replies: [],
      }}
      onReply={async () => {}}
      onCopyText={onCopyText}
      onCopyLink={() => {}}
      now={0}
    />
  );
  // Where the test before left the pointer, a name may come to stand, and its card would open over the
  // comment: into the empty corner first.
  await userEvent.hover(document.documentElement, { position: { x: 1, y: 1 } });
  const screen = await render(thread(() => {}));
  const card = document.querySelector('[data-slot="comment-card"]')!;
  const body = () => document.querySelector('[data-slot="comment-body"]')!;
  const action = () =>
    getComputedStyle(
      document.querySelector('[data-slot="item-trailing-action"]')!,
    );
  await userEvent.hover(body());
  await expect.poll(() => action().opacity).toBe("1");
  await userEvent.unhover(card);
  const menuAfterHold = async (target: Element) => {
    const init = { bubbles: true, pointerType: "touch", isPrimary: true };
    target.dispatchEvent(new PointerEvent("pointerdown", init));
    await new Promise((r) => setTimeout(r, 650));
    target.dispatchEvent(new PointerEvent("pointerup", init));
    return !!document.querySelector('[role="menuitem"]');
  };
  // A link keeps the browser's own menu, whatever the ⋯ holds.
  await expect.poll(() => body().querySelector("a")).not.toBeNull();
  expect(await menuAfterHold(body().querySelector("a")!)).toBe(false);
  // Without Copy text the text stays selectable; the line above it, beside the name, opens the ⋯.
  await screen.rerender(thread());
  expect(getComputedStyle(body()).userSelect).toBe("text");
  expect(await menuAfterHold(body())).toBe(false);
  expect(
    await menuAfterHold(
      document.querySelector('[data-slot="comment-header"]')!,
    ),
  ).toBe(true);
});

test("on touch a comment that is only a photo, or deleted, opens its ⋯ from its body", async () => {
  coarsePointer();
  withStyles();
  const thread = (comment: object) => (
    <CommentThread
      variant="plain"
      thread={{ id: "t1", root: { ...rootComment, ...comment }, replies: [] }}
      onReply={async () => {}}
      onResolve={async () => {}}
      onCopyText={() => {}}
      renderAttachments={() => <span>site.jpg</span>}
      now={0}
    />
  );
  const screen = await render(thread({ body: "" }));
  const holdBody = async () => {
    const body = document.querySelector('[data-slot="comment-body"]')!;
    const init = { bubbles: true, pointerType: "touch", isPrimary: true };
    body.dispatchEvent(new PointerEvent("pointerdown", init));
    await new Promise((r) => setTimeout(r, 650));
    body.dispatchEvent(new PointerEvent("pointerup", init));
    const opened = !!document.querySelector('[role="menuitem"]');
    await userEvent.keyboard("{Escape}");
    await expect
      .poll(() => document.querySelector('[role="menuitem"]'))
      .toBeNull();
    return opened;
  };
  expect(await holdBody()).toBe(true);
  await screen.rerender(thread({ deleted: true }));
  expect(await holdBody()).toBe(true);
});

/** The line a folding thread's replies hide behind, and what opens or folds them. */
const foldLine = () =>
  document.querySelector<HTMLElement>('[data-slot="comment-replies-fold"]');
const repliesShown = () =>
  document.querySelectorAll('[data-slot="comment-item"][data-variant="reply"]')
    .length;
const twoReplies = {
  id: "t1",
  root: rootComment,
  replies: [
    { ...reply("c2", "First answer"), canEdit: true },
    reply("c3", "Second answer"),
  ],
};

// An Activity thread's line stands beside the reactions and opens its replies under the comment;
// it reads Hide replies in the same place, as a card's does.
for (const variant of ["card", "plain"] as const)
  test(`the line of a folded ${variant} thread opens its replies and hides them again, by mouse and by keys, and keeps the focus`, async () => {
    const onRepliesOpenChange = vi.fn();
    await render(
      <CommentThread
        variant={variant}
        density={variant === "plain" ? "compact" : "default"}
        onReply={variant === "plain" ? () => {} : undefined}
        foldReplies
        onRepliesOpenChange={onRepliesOpenChange}
        thread={twoReplies}
        now={0}
      />,
    );
    const line = foldLine()!;
    expect(line.getAttribute("aria-expanded")).toBe("false");
    expect(repliesShown()).toBe(0);

    await userEvent.click(line);
    expect(repliesShown()).toBe(2);
    expect(foldLine()).toBe(line);
    expect(line.textContent).toBe("Hide replies");
    expect(line.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(line);

    await userEvent.keyboard("{Enter}");
    expect(repliesShown()).toBe(0);
    expect(line.textContent).toMatch(/^.*2 replies/);
    expect(document.activeElement).toBe(line);

    await userEvent.keyboard(" ");
    expect(repliesShown()).toBe(2);
    expect(document.activeElement).toBe(line);
    expect(onRepliesOpenChange.mock.calls).toEqual([[true], [false], [true]]);
  });

test("the comment stays where it was as its replies open and fold, also cut by the top of its scroller", async () => {
  withStyles();
  await render(
    <div data-testid="scroller" style={{ height: 300, overflow: "auto" }}>
      <div style={{ height: 400 }} />
      <CommentThread
        variant="plain"
        density="compact"
        foldReplies
        thread={twoReplies}
        now={0}
      />
      <p>What comes next</p>
      <div style={{ height: 900 }} />
    </div>,
  );
  const scroller = document.querySelector<HTMLElement>(
    '[data-testid="scroller"]',
  )!;
  const frames = () =>
    new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(done)),
    );
  const top = () =>
    document
      .querySelector('[data-slot="comment-thread"]')!
      .getBoundingClientRect().top;
  const press = () => foldLine()!.click();
  // Well inside, and with its upper half out of sight.
  for (const at of [100, -14]) {
    scroller.scrollTop += top() - scroller.getBoundingClientRect().top - at;
    await frames();
    const before = top();
    for (const shown of [2, 0]) {
      press();
      await expect.poll(repliesShown).toBe(shown);
      await frames();
      expect(Math.abs(top() - before)).toBeLessThan(1);
    }
  }
});

test("under a finger the line takes 44px, folded and open, in a card and on the page", async () => {
  await page.viewport(390, 844);
  const style = document.createElement("style");
  style.textContent = geometryCss.replace(/\(pointer:\s*coarse\)/g, "all");
  document.head.append(style);
  onTestFinished(() => style.remove());
  for (const variant of ["card", "plain"] as const) {
    const screen = await render(
      <CommentThread
        variant={variant}
        foldReplies
        thread={twoReplies}
        now={0}
      />,
    );
    for (const open of ["false", "true"]) {
      const line = foldLine()!;
      expect(line.getAttribute("aria-expanded")).toBe(open);
      const box = line.getBoundingClientRect();
      const middle = box.top + box.height / 2;
      for (const y of [middle - 21.5, middle + 21.5])
        expect(document.elementFromPoint(box.left + 20, y)).toBe(line);
      line.click();
      await expect
        .poll(() => line.getAttribute("aria-expanded"))
        .not.toBe(open);
    }
    await screen.unmount();
  }
});

test("replies stay open, with no line to hide them, while one is edited or has the focus", async () => {
  const onRepliesOpenChange = vi.fn();
  const view = (repliesOpen: boolean) => (
    <>
      <CommentThread
        foldReplies
        repliesOpen={repliesOpen}
        onRepliesOpenChange={onRepliesOpenChange}
        thread={twoReplies}
        onEdit={async () => {}}
        onReactionToggle={() => {}}
        now={0}
      />
      <button type="button">Elsewhere</button>
    </>
  );
  const screen = await render(view(true));
  expect(foldLine()).not.toBeNull();
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });

  // The focus on a reply's own control.
  const actions = document.querySelector<HTMLElement>(
    '[data-variant="reply"] [data-slot="comment-actions"]',
  )!;
  actions.focus();
  await expect.poll(foldLine).toBeNull();
  await screen.rerender(view(false));
  expect(repliesShown()).toBe(2);
  await screen.rerender(view(true));

  // An edit, also with the focus somewhere else.
  await userEvent.keyboard("{Enter}");
  await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await expect.element(box).toBeInTheDocument();
  (elsewhere.element() as HTMLElement).focus();
  await new Promise((r) => setTimeout(r, 50));
  expect(foldLine()).toBeNull();
  await screen.rerender(view(false));
  expect(repliesShown()).toBe(2);
  await screen.rerender(view(true));

  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  (elsewhere.element() as HTMLElement).focus();
  await expect.poll(foldLine).not.toBeNull();
  await userEvent.click(foldLine()!);
  expect(onRepliesOpenChange.mock.calls).toEqual([[false]]);
});

test("a reply that is deleted with the focus in it gives the line back", async () => {
  const view = (replies: CommentData[]) => (
    <CommentThread
      foldReplies
      thread={{ ...twoReplies, replies }}
      onReactionToggle={() => {}}
      onEdit={async () => {}}
      now={0}
    />
  );
  const screen = await render(view(twoReplies.replies));
  await userEvent.click(foldLine()!);
  document
    .querySelector<HTMLElement>(
      '[data-variant="reply"] [data-slot="comment-actions"]',
    )!
    .focus();
  await expect.poll(foldLine).toBeNull();
  await screen.rerender(view(twoReplies.replies.slice(1)));
  await expect.poll(foldLine).not.toBeNull();
});

test("a host that stops the fold while a reply is in use gets the line back afterwards", async () => {
  const view = (foldReplies: boolean) => (
    <>
      <CommentThread
        foldReplies={foldReplies}
        thread={twoReplies}
        onEdit={async () => {}}
        now={0}
      />
      <button type="button">Elsewhere</button>
    </>
  );
  const screen = await render(view(true));
  await userEvent.click(foldLine()!);
  document
    .querySelector<HTMLElement>(
      '[data-variant="reply"] [data-slot="comment-actions"]',
    )!
    .focus();
  await expect.poll(foldLine).toBeNull();
  await screen.rerender(view(false));
  await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
  await screen.rerender(view(true));
  expect(foldLine()?.textContent).toBe("Hide replies");
});

for (const density of ["default", "compact"] as const)
  test(`a ${density} thread can't hide its replies while a reply is being written`, async () => {
    const screen = await render(
      <>
        <CommentThread
          foldReplies
          density={density}
          thread={twoReplies}
          onReply={async () => {}}
          now={0}
        />
        <button type="button">Elsewhere</button>
      </>,
    );
    await userEvent.click(foldLine()!);
    if (density === "compact")
      await userEvent.click(
        screen.getByRole("button", { name: "Reply" }).first(),
      );
    else await userEvent.click(surfaceOf(screen));
    await vi.waitFor(() =>
      expect(surfaceOf(screen).contains(document.activeElement)).toBe(true),
    );
    await expect.poll(foldLine).toBeNull();
    await userEvent.keyboard("Half a thought");
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await new Promise((r) => setTimeout(r, 50));
    expect(foldLine()).toBeNull();
    expect(surfaceOf(screen).textContent).toBe("Half a thought");

    // Sent: the line is back.
    await userEvent.click(screen.getByRole("button", { name: "Send reply" }));
    (
      screen.getByRole("button", { name: "Elsewhere" }).element() as HTMLElement
    ).focus();
    await expect.poll(foldLine).not.toBeNull();
  });

test("with repliesOpen the host decides, and hears each press", async () => {
  const onRepliesOpenChange = vi.fn();
  const view = (repliesOpen: boolean) => (
    <CommentThread
      foldReplies
      repliesOpen={repliesOpen}
      onRepliesOpenChange={onRepliesOpenChange}
      thread={twoReplies}
      now={0}
    />
  );
  const screen = await render(view(false));
  await userEvent.click(foldLine()!);
  expect(onRepliesOpenChange.mock.calls).toEqual([[true]]);
  expect(repliesShown()).toBe(0);
  await screen.rerender(view(true));
  expect(repliesShown()).toBe(2);
  await userEvent.click(foldLine()!);
  expect(onRepliesOpenChange.mock.calls).toEqual([[true], [false]]);
  expect(repliesShown()).toBe(2);
  await screen.rerender(view(false));
  expect(repliesShown()).toBe(0);
});

test("a thread a link opened folds, and stays folded until another link", async () => {
  const onRepliesOpenChange = vi.fn();
  const view = (highlightedId?: string, replies = twoReplies.replies) => (
    <CommentThread
      foldReplies
      highlightedId={highlightedId}
      onRepliesOpenChange={onRepliesOpenChange}
      thread={{ ...twoReplies, replies }}
      now={0}
    />
  );
  const screen = await render(view("c2"));
  expect(repliesShown()).toBe(2);
  await userEvent.click(foldLine()!);
  expect(repliesShown()).toBe(0);
  // The replies come again, as after a refresh.
  await screen.rerender(view("c2", []));
  await screen.rerender(view("c2"));
  expect(repliesShown()).toBe(0);
  await screen.rerender(view("c3"));
  expect(repliesShown()).toBe(2);
  await userEvent.click(foldLine()!);
  await screen.rerender(view(undefined));
  await screen.rerender(view("c3"));
  expect(repliesShown()).toBe(2);
  expect(onRepliesOpenChange.mock.calls).toEqual([
    [false],
    [true],
    [false],
    [true],
  ]);
});

const settle = () => new Promise((r) => setTimeout(r, 100));
const inWindow = (id: string) => {
  const box = document.getElementById(`comment-${id}`)?.getBoundingClientRect();
  return !!box && box.top >= 0 && box.bottom <= window.innerHeight;
};
const manyThreads = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i}`,
  root: { ...rootComment, id: `root${i}` },
  replies: [reply(`r${i}a`, "First answer"), reply(`r${i}b`, "Second answer")],
}));

/** A host that lays out its own list and scrolls to the linked comment itself. */
function OwnList({
  link,
  controlled,
}: {
  link?: string;
  controlled?: boolean;
}) {
  React.useEffect(() => {
    if (link)
      document
        .getElementById(`comment-${link}`)
        ?.scrollIntoView({ block: "center" });
  }, [link]);
  return manyThreads.map((thread) => (
    <CommentThread
      key={thread.id}
      variant="plain"
      density="compact"
      foldReplies
      repliesOpen={
        controlled ? thread.replies.some((r) => r.id === link) : undefined
      }
      highlightedId={link}
      thread={thread}
      now={0}
    />
  ));
}

for (const [where, view] of [
  [
    "a stream",
    (link?: string) => (
      <CommentStream
        entries={manyThreads.map((thread) => ({ type: "comment", thread }))}
        highlightedId={link}
        now={0}
      />
    ),
  ],
  ["a host's own list", (link?: string) => <OwnList link={link} />],
  [
    "a host that keeps the replies",
    (link?: string) => <OwnList link={link} controlled />,
  ],
] as const)
  test(`a link to a folded reply is scrolled to, in ${where}`, async () => {
    withStyles();
    await page.viewport(800, 600);
    onTestFinished(() => window.scrollTo(0, 0));
    const screen = await render(view());
    window.scrollTo(0, 0);
    expect(document.getElementById("comment-r9b")).toBeNull();
    await screen.rerender(view("r9b"));
    await expect.poll(() => inWindow("r9b")).toBe(true);
    expect(window.scrollY).toBeGreaterThan(0);
  });

test("a host that keeps the replies opens them again for the same link, in the render it says so", async () => {
  withStyles();
  await page.viewport(800, 600);
  onTestFinished(() => window.scrollTo(0, 0));
  function Host() {
    const [open, setOpen] = React.useState(false);
    const [jump, setJump] = React.useState(0);
    React.useEffect(() => {
      if (jump)
        document
          .getElementById("comment-c3")
          ?.scrollIntoView({ block: "center" });
    }, [jump]);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setJump((n) => n + 1);
          }}
        >
          Follow the link
        </button>
        <div style={{ height: 1500 }} />
        <CommentThread
          foldReplies
          repliesOpen={open}
          onRepliesOpenChange={setOpen}
          highlightedId={jump ? "c3" : undefined}
          thread={twoReplies}
          now={0}
        />
        <div style={{ height: 1500 }} />
      </>
    );
  }
  const screen = await render(<Host />);
  const follow = () =>
    (
      screen
        .getByRole("button", { name: "Follow the link" })
        .element() as HTMLElement
    ).click();
  follow();
  await expect.poll(() => inWindow("c3")).toBe(true);
  foldLine()!.click();
  await expect.poll(repliesShown).toBe(0);
  window.scrollTo(0, 0);
  follow();
  await expect.poll(() => inWindow("c3")).toBe(true);
});

test("after a sent reply the box has the caret; hidden and opened again, the line keeps the focus", async () => {
  const screen = await render(
    <CommentThread
      foldReplies
      thread={twoReplies}
      onReply={async () => {}}
      now={0}
    />,
  );
  await userEvent.click(foldLine()!);
  for (const words of ["One", "Two"]) {
    await userEvent.click(surfaceOf(screen));
    await userEvent.keyboard(words);
    await userEvent.click(screen.getByRole("button", { name: "Send reply" }));
    await expect.poll(() => surfaceOf(screen)?.textContent).toBe("");
    await expect
      .poll(() => surfaceOf(screen).contains(document.activeElement))
      .toBe(true);
  }
  (document.activeElement as HTMLElement).blur();
  await expect.poll(foldLine).not.toBeNull();
  const line = foldLine()!;
  await userEvent.click(line);
  await userEvent.click(line);
  await settle();
  expect(repliesShown()).toBe(2);
  expect(document.activeElement).toBe(line);
  expect(line.textContent).toBe("Hide replies");
});

test("replies stay open while one waits for an answer or a delete, and while it says what failed", async () => {
  // The line's place keeps its height only with the real styles: the press lands where it was aimed.
  withStyles();
  for (const act of ["answer", "delete"] as const) {
    const call = deferred();
    const screen = await render(
      <>
        <CommentThread
          foldReplies
          thread={{
            ...twoReplies,
            replies: [
              {
                ...reply("c2", "Order both finishes?"),
                tone: "question",
                choices: [{ id: "yes", label: "Order both" }],
                canDelete: true,
              },
            ],
          }}
          onChoose={() => call.promise}
          onDelete={() => call.promise}
          now={0}
        />
        <button type="button">Elsewhere</button>
      </>,
    );
    await userEvent.click(foldLine()!);
    if (act === "answer")
      await userEvent.click(screen.getByRole("button", { name: "Order both" }));
    else {
      await userEvent.click(
        document.querySelector<HTMLElement>(
          '[data-variant="reply"] [data-slot="comment-actions"]',
        )!,
      );
      await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    }
    const leave = () =>
      userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await leave();
    await settle();
    expect(foldLine()).toBeNull();
    call.reject(new Error("No connection"));
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("No connection");
    await leave();
    await settle();
    expect(foldLine()).toBeNull();
    expect(repliesShown()).toBe(1);
    await screen.unmount();
  }
});

test("a host that takes the line away under the focus leaves it on the first reply", async () => {
  const view = (foldReplies: boolean) => (
    <CommentThread foldReplies={foldReplies} thread={twoReplies} now={0} />
  );
  const screen = await render(view(true));
  await userEvent.click(foldLine()!);
  await screen.rerender(view(false));
  expect(document.activeElement).toBe(document.getElementById("comment-c2"));
});

test("Shift+Tab from the first reply is the line", async () => {
  await render(
    <CommentThread foldReplies thread={twoReplies} onEdit={async () => {}} />,
  );
  await userEvent.click(foldLine()!);
  await userEvent.keyboard("{Tab}");
  await expect.poll(foldLine).toBeNull();
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(foldLine()).not.toBeNull();
  expect(document.activeElement).toBe(foldLine());
});

test("a file still uploading holds Send in the comment box and in a reply; one that failed doesn't", async () => {
  const onSubmit = vi.fn();
  const onReply = vi.fn();
  const files = (more: { progress?: number; error?: string }) => [
    { id: "a", name: "a.pdf", mediaType: "application/pdf", ...more },
  ];
  const boxes = (more: { progress?: number; error?: string }) => (
    <>
      <CommentComposer
        defaultValue="See the file"
        files={files(more)}
        onSubmit={onSubmit}
      />
      <CommentThread
        thread={{ id: "t1", root: rootComment, replies: [] }}
        onReply={onReply}
        composer={{ defaultValue: "Agreed", files: files(more) }}
      />
    </>
  );
  const screen = await render(boxes({ progress: 0.4 }));
  const send = screen.getByRole("button", { name: "Send comment" });
  const reply = screen.getByRole("button", { name: "Send reply" });
  await expect.element(send).toBeDisabled();
  await expect.element(reply).toBeDisabled();
  await userEvent.click(screen.getByRole("textbox", { name: "Comment" }));
  await userEvent.keyboard("{Meta>}{Enter}{/Meta}{Control>}{Enter}{/Control}");
  expect(onSubmit).not.toHaveBeenCalled();
  await screen.rerender(boxes({ error: "Too big" }));
  await expect.element(send).toBeEnabled();
  await expect.element(reply).toBeEnabled();
});

test("Cancel from the keyboard leaves the caret in the resting line; the next key opens it", async () => {
  const screen = await render(
    <CommentComposer onSubmit={() => {}} onCancel={() => {}} />,
  );
  const card = screen.container.querySelector("[data-slot=composer-box]")!;
  const box = screen.getByRole("textbox", { name: "Comment" });
  await box.click();
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  await userEvent.keyboard("Looks right");
  (
    screen.getByRole("button", { name: "Cancel" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(card.hasAttribute("data-rest")).toBe(true));
  expect(document.activeElement).toBe(box.element());
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(card.hasAttribute("data-rest")).toBe(false));
});

test("a panel thread with a height limit scrolls its comments alone: the reply box stays, and a posted reply is in sight", async () => {
  withStyles();
  function Panel() {
    const [replies, setReplies] = React.useState(
      Array.from({ length: 12 }, (_, i) => ({
        ...rootComment,
        id: `r${i}`,
        body: `Reply ${i}`,
      })),
    );
    return (
      <CommentThread
        variant="panel"
        className="max-h-80"
        thread={{ id: "t1", root: rootComment, replies }}
        now={0}
        onReply={async (body) => {
          // Somebody else's comes first.
          setReplies((was) => [...was, { ...rootComment, id: "theirs" }]);
          await new Promise((resolve) => setTimeout(resolve, 100));
          // A press that moves nothing doesn't end the wait for one's own.
          document
            .querySelector('[data-slot="comment-thread-scroll"]')!
            .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
          setReplies((was) => [...was, { ...rootComment, id: "new", body }]);
        }}
      />
    );
  }
  const screen = await render(<Panel />);
  const inSight = (element: Element, within = "article") => {
    const card = screen.container.querySelector(within)!;
    const [box, edge] = [element, card].map((e) => e.getBoundingClientRect());
    return box!.top >= edge!.top && box!.bottom <= edge!.bottom + 1;
  };
  const card = screen.container.querySelector("article")!;
  await vi.waitFor(() =>
    expect(card.getBoundingClientRect().height).toBeLessThanOrEqual(321),
  );
  const box = card.querySelector('[data-slot="comment-thread-reply"]')!;
  expect(inSight(box)).toBe(true);
  await userEvent.click(screen.getByRole("textbox", { name: "Reply" }));
  await vi.waitFor(() =>
    expect(surfaceOf(screen).contains(document.activeElement)).toBe(true),
  );
  await userEvent.keyboard("On my way");
  await userEvent.click(screen.getByRole("button", { name: "Send reply" }));
  await vi.waitFor(() => {
    const own = screen.container.querySelector("#comment-new");
    expect(own && inSight(own, '[data-slot="comment-thread-scroll"]')).toBe(
      true,
    );
  });
  expect(inSight(box)).toBe(true);
});

// An entry that leads its replies takes no reactions while its replies keep theirs.
test("a comment with reactable false is handed no reaction toggle, and its thread's replies still are", async () => {
  const onReactionToggle = vi.fn();
  const thumbs = { emoji: "👍", count: 1, reacted: false, users: [] };
  const screen = await render(
    <CommentThread
      thread={{
        id: "t1",
        root: { ...rootComment, reactable: false, reactions: [thumbs] },
        replies: [
          { ...reply("c2", "Yes, 25 A is fine."), reactions: [thumbs] },
        ],
      }}
      onReactionToggle={onReactionToggle}
      now={0}
    />,
  );
  const pills = screen.container.querySelectorAll<HTMLButtonElement>(
    '[data-slot="reaction-pill"]',
  );
  expect(pills).toHaveLength(2);
  pills[0]!.click();
  pills[1]!.click();
  await expect.poll(() => onReactionToggle.mock.calls).toEqual([["c2", "👍"]]);
});

test("a photo stored without its size holds the drawn box before it loads, so the row never grows", async () => {
  withStyles();
  await page.viewport(1200, 800);
  onTestFinished(() => page.viewport(414, 896));
  // An image that never loads: its box is all the row has to go on.
  const photo = (key: string) => ({
    key,
    src: "data:image/png;base64,",
    name: `${key}.jpg`,
  });
  const box = (root: Element, index = 0) => {
    const item = root.querySelectorAll('[data-slot="comment-media-item"]')[
      index
    ]!;
    const { width, height } = item.getBoundingClientRect();
    return [Math.round(width), Math.round(height)];
  };
  const one = await render(<CommentMedia items={[photo("a")]} />);
  expect(box(one.container)).toEqual([320, 198]);
  // With its stored size it keeps its shape, as tall as the box allows, also before it loads.
  const sized = await render(
    <CommentMedia items={[{ ...photo("s"), width: 1600, height: 1000 }]} />,
  );
  expect(box(sized.container)).toEqual([316, 198]);
  const several = await render(
    <CommentMedia items={[photo("b"), photo("c")]} />,
  );
  expect(box(several.container, 1)).toEqual([128, 128]);
  // A phone: 280 × 174 and 108 squares.
  await page.viewport(390, 844);
  await expect.poll(() => box(one.container)).toEqual([280, 174]);
  expect(box(several.container, 1)).toEqual([108, 108]);
});

// A comment with no `lead` keeps its body as it was; an entry's lead stands over its words, outside
// their fold, and the words under it still fold.
test("lead: none leaves a comment's body as it was; a lead stands over the words, outside their fold", async () => {
  withStyles();
  const long =
    "We walked the lobby and both stairs, measured every ceiling and agreed the brass finish. " +
    "They want delivery in two lots, lobby first, and the warranty letter before the order. " +
    "The electrician confirmed a 25 A radial for the cooker, on its own 6 mm² cable.";
  const screen = await render(
    <div style={{ width: 280 }}>
      <CommentThread
        variant="plain"
        density="compact"
        thread={{
          id: "t1",
          root: { ...rootComment, body: long, lead: <span>Site visit</span> },
          replies: [reply("c2", "I'll send the warranty letter today.")],
        }}
        onReply={async () => {}}
        now={0}
      />
    </div>,
  );
  const bodyOf = (id: string) =>
    screen.container.querySelector<HTMLElement>(
      `#comment-${id} [data-slot="comment-body"]`,
    )!;
  // No lead: the words are the body's first block, with no lead wrapper around them.
  const plain = bodyOf("c2");
  expect(plain.firstElementChild?.getAttribute("data-slot")).toBe(
    "comment-words",
  );
  expect(plain.querySelector('[data-slot^="comment-lead"]')).toBeNull();
  // A lead: over the words, never inside their fold, and the long words still fold under it.
  const entry = bodyOf("c1");
  const group = entry.firstElementChild!;
  expect(group.getAttribute("data-slot")).toBe("comment-lead-group");
  expect(
    [...group.children].map((child) => child.getAttribute("data-slot")),
  ).toEqual(["comment-lead", "comment-words"]);
  expect(group.querySelector('[data-slot="comment-lead"]')!.textContent).toBe(
    "Site visit",
  );
  expect(
    group.querySelector(
      '[data-slot="comment-words"] [data-slot="comment-lead"]',
    ),
  ).toBeNull();
  await expect
    .poll(
      () => entry.querySelector('[data-slot="comment-show-more"]')?.textContent,
    )
    .toBe("Show more");
});
