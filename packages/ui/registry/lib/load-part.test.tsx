/**
 * A part whose code can't be fetched, on the two that stand beside a person's words: the calendar
 * in its popover, and the text editor.
 */
import * as React from "react";
import { render } from "vitest-browser-react";
import { cdp, userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import { CommentThread } from "@/components/ui/comments";
import { DatePicker } from "@/components/ui/date-picker";
import { TextEdit } from "@/components/ui/text-edit";
import { loadPart } from "@/lib/load-part";

test("a part that couldn't load leaves the page and what was typed, and loads on Try again", async () => {
  const server = cdp() as unknown as {
    send: (method: string, params?: object) => Promise<unknown>;
  };
  await server.send("Network.enable");
  const block = (urls: string[]) =>
    server.send("Network.setBlockedURLs", { urls });
  onTestFinished(() => block([]).then(() => {}));
  await block(["*/ui/calendar.tsx*", "*/ui/text-edit-editor.tsx*"]);
  const parts = await render(
    <>
      <input aria-label="Name" />
      <DatePicker aria-label="Due" />
      <TextEdit format="markdown" aria-label="Notes" defaultValue="The lamps" />
      <TextEdit format="markdown" aria-label="Message" variant="composer" />
    </>,
  );
  await userEvent.type(parts.getByLabelText("Name"), "Half a name");
  await parts.getByRole("button", { name: "Due" }).click();
  await expect
    .element(parts.getByText("Couldn’t load the calendar"))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  // A message box nobody has touched says nothing about it.
  await expect
    .element(parts.getByText("Couldn’t load the editor"))
    .not.toBeInTheDocument();
  // The read text stands in for the editor and can't show new letters: they stand under it.
  await parts.getByRole("textbox", { name: "Notes" }).click();
  await expect
    .element(parts.getByText("Couldn’t load the editor"))
    .toBeVisible();
  await userEvent.keyboard(" hang low");
  await expect.element(parts.getByText(/hang low/)).toBeVisible();
  const pasted = new DataTransfer();
  pasted.setData("text/plain", " by the door");
  document.activeElement!.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: pasted,
      bubbles: true,
      cancelable: true,
    }),
  );
  await expect.element(parts.getByText(/hang low\s+by the door/)).toBeVisible();
  await expect.element(parts.getByText("The lamps")).toBeVisible();
  await expect.element(parts.getByLabelText("Name")).toHaveValue("Half a name");
  await parts.unmount();

  // Beside a restored draft Send is there: it must not send the draft without the words that wait.
  const sent: string[] = [];
  const reply = await render(
    <CommentThread
      thread={{
        id: "t",
        root: { id: "c", author: { name: "Ada" }, body: "When?", createdAt: 0 },
        replies: [],
      }}
      composer={{ defaultValue: "I come" }}
      onReply={async (body) => void sent.push(body)}
    />,
  );
  await reply.getByRole("textbox", { name: "Reply" }).click();
  await expect
    .element(reply.getByText("Couldn’t load the editor"))
    .toBeVisible();
  await userEvent.keyboard(" at nine");
  await expect.element(reply.getByText(/at nine/)).toBeVisible();
  await reply.getByRole("button", { name: "Send reply" }).click();
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(sent).toEqual([]);
  await expect.element(reply.getByText(/at nine/)).toBeVisible();
  await reply.unmount();

  // A browser's own `import()` never fetches a failed file twice, a bundler's does: a loader here.
  let away = true;
  let attempts = 0;
  const Part = loadPart(
    async () => {
      attempts += 1;
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (away) throw new Error("Failed to load chunk");
      return ({ name }: { name: string }) => <p>Here is {name}</p>;
    },
    { failed: ({ again }) => <button onClick={again}>Try again</button> },
  );
  const screen = await render(<Part name="Ada" />);
  const again = screen.getByRole("button", { name: "Try again" });
  await again.click();
  await expect.poll(() => attempts).toBe(2);
  // One press, one attempt: a miss never asks again by itself.
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(attempts).toBe(2);
  await expect.element(again).toBeVisible();
  away = false;
  await again.click();
  await expect.element(screen.getByText("Here is Ada")).toBeVisible();
});
