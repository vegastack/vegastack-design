import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeAll, expect, test, vi } from "vitest";
import { preloadTextEdit } from "./text-edit";
import { UpdateStream, type UpdateStreamItem } from "./update-stream";

beforeAll(() => preloadTextEdit());

const NOW = Date.parse("2026-12-18T10:00:00Z");
const update = (id: string, replies: string[]): UpdateStreamItem => ({
  id,
  author: { name: "Priya Nair" },
  date: NOW,
  health: "on_track",
  body: `Update ${id}`,
  replies: replies.map((reply) => ({
    id: reply,
    author: { name: "Anu George" },
    date: NOW,
    body: `Reply ${reply}`,
  })),
});
const UPDATES = [
  update("u3", ["a"]),
  update("u2", ["b", "c"]),
  update("u1", ["d"]),
];

test("earlier updates fold, and a link into one opens the folds it is in", async () => {
  const screen = await render(
    <UpdateStream now={NOW} updates={UPDATES} initialCount={1} />,
  );
  await expect.element(screen.getByText("Reply a")).toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("Update u2");
  await expect
    .element(screen.getByRole("button", { name: /Earlier updates · 2/ }))
    .toBeInTheDocument();

  await screen.rerender(
    <UpdateStream
      now={NOW}
      updates={UPDATES}
      initialCount={1}
      highlightedId="c"
    />,
  );
  await expect.element(screen.getByText("Reply c")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: /Earlier updates · 1/ }))
    .toBeInTheDocument();
});

const replyBox = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="comment-thread-reply"] .ProseMirror',
  );
const writeReply = async (text: string) => {
  await vi.waitFor(() => expect(replyBox()).not.toBeNull());
  replyBox()!.focus();
  await userEvent.keyboard(text);
  await vi.waitFor(() => expect(replyBox()!.textContent).toBe(text));
  return replyBox()!;
};
const kept = (box: HTMLElement, text: string) => {
  expect(box.isConnected).toBe(true);
  expect(box.textContent).toBe(text);
  expect(document.activeElement).toBe(box);
};

test("a newer update, or two, never takes the reply being written under this one", async () => {
  const view = (updates: UpdateStreamItem[], loading = false) => (
    <UpdateStream
      now={NOW}
      updates={updates}
      loading={loading}
      onReply={() => {}}
    />
  );
  const [u3, u2, u1] = UPDATES;
  const screen = await render(view([u2!, u1!]));
  const box = await writeReply("On it");
  await screen.rerender(view([u3!, u2!, u1!]));
  kept(box, "On it");
  // Pushed past the first two: it stays on screen, not in the fold.
  await screen.rerender(view([update("u4", []), u3!, u2!, u1!]));
  kept(box, "On it");
  // Fetched again: the updates stay while they load, and through an empty moment.
  await screen.rerender(view([u3!, u2!, u1!], true));
  kept(box, "On it");
  await screen.rerender(view([], true));
  expect(box.textContent).toBe("On it");
  await screen.rerender(view([u3!, u2!, u1!]));
  expect(box.isConnected).toBe(true);
  expect(box.textContent).toBe("On it");
});

test("a reply opened under the second update survives a newer one", async () => {
  const view = (updates: UpdateStreamItem[]) => (
    <UpdateStream now={NOW} updates={updates} onReply={() => {}} />
  );
  const [u3, u2, u1] = UPDATES;
  const screen = await render(view([u2!, u1!]));
  await screen.getByRole("button", { name: "Reply" }).last().click();
  const second = await vi.waitFor(() => {
    const node = document.querySelectorAll<HTMLElement>(
      '[data-slot="comment-thread-reply"] .ProseMirror',
    )[1];
    expect(node).toHaveFocus();
    return node!;
  });
  await userEvent.keyboard("Later");
  await screen.rerender(view([u3!, u2!, u1!]));
  kept(second, "Later");
});

test("earlier updates that don't load say so", async () => {
  const screen = await render(
    <UpdateStream
      now={NOW}
      updates={UPDATES}
      earlierCount={4}
      onLoadEarlier={() => Promise.reject(new Error("offline"))}
    />,
  );
  await screen.getByRole("button", { name: /Earlier updates/ }).click();
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't load earlier updates. Try again.");
  await expect
    .element(screen.getByRole("button", { name: /Earlier updates · 4/ }))
    .toBeInTheDocument();
});
