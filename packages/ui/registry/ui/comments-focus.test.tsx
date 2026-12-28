import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { CommentThread } from "./comments";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

// Its own file: nothing here has loaded the editor, as on a page's first comment.
test("in a popover, Edit in a comment's ⋯ keeps the caret in the edit box while its editor loads", async () => {
  const focused: string[] = [];
  const note = (event: FocusEvent) =>
    focused.push(
      (event.target as HTMLElement).getAttribute("aria-label") ?? "",
    );
  const Thread = () => {
    const [asking, setAsking] = React.useState(false);
    return (
      <Popover>
        <PopoverTrigger aria-label="Comments" />
        <PopoverContent aria-label="Thread">
          <CommentThread
            thread={{
              id: "t1",
              root: {
                id: "a",
                author: { name: "Asha Rao" },
                body: "Hello",
                createdAt: 0,
                canEdit: true,
                canDelete: true,
              },
              replies: [],
            }}
            onEdit={async () => {}}
            onDelete={() => setAsking(true)}
            onCopyLink={() => {}}
            now={0}
          />
          <Dialog open={asking} onOpenChange={setAsking}>
            <DialogContent>
              <DialogTitle>Delete this comment?</DialogTitle>
              <button type="button">Keep it</button>
            </DialogContent>
          </Dialog>
        </PopoverContent>
      </Popover>
    );
  };
  const screen = await render(<Thread />);
  const actions = screen.getByRole("button", { name: /^Actions for comment/ });
  const choose = async (name: string) => {
    await userEvent.click(actions);
    await userEvent.click(screen.getByRole("menuitem", { name }));
    await expect
      .poll(() => document.querySelector('[role="menuitem"]'))
      .toBeNull();
  };
  await userEvent.click(screen.getByRole("button", { name: "Comments" }));

  // An item that opens nothing gives the focus back to the ⋯, and so does Escape.
  await choose("Copy link");
  await expect.poll(() => document.activeElement).toBe(actions.element());
  await userEvent.click(actions);
  await expect
    .element(screen.getByRole("menuitem", { name: "Edit" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(actions.element());
  // A dialog the host opens from an item keeps it.
  await choose("Delete");
  await new Promise((resolve) => setTimeout(resolve, 200));
  const dialog = screen.getByRole("dialog", { name: "Delete this comment?" });
  expect(dialog.element().contains(document.activeElement)).toBe(true);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => dialog.query()).toBeNull();

  document.addEventListener("focusin", note);
  await choose("Edit");
  await userEvent.keyboard("Zed");
  await expect
    .poll(() => document.activeElement?.className)
    .toContain("ProseMirror");
  await userEvent.keyboard("Q");
  document.removeEventListener("focusin", note);
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await expect.element(box).toHaveTextContent("HelloZedQ");
  expect(focused).not.toContain("Comments");
});
