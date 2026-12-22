import { render } from "vitest-browser-react";
import * as React from "react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { SideChat } from "./side-chat";

test("Add to main thread adds an agent reply; an added one reads Added", async () => {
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
  await screen.getByRole("button", { name: "Add to main thread" }).click();
  expect(onAddToThread).toHaveBeenCalledWith("m2");
  await expect
    .element(screen.getByRole("button", { name: "Added to the main thread" }))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Close side thread" }).click();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

function Opener() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="relative h-150">
      <button type="button" onClick={() => setOpen(true)}>
        Open side thread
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
  const opener = screen.getByRole("button", { name: "Open side thread" });
  await opener.click();
  await expect
    .element(screen.getByRole("dialog", { name: "Side thread" }))
    .toBeInTheDocument();
  // The composer takes focus as it opens (its read view, then the editor once that has loaded). In the
  // text Escape only leaves the text, so move to ✕ and press it there. The editor coming in after that
  // leaves focus on ✕ (`text-edit.test.tsx`), so there is nothing more to wait for.
  await expect.element(screen.getByRole("textbox")).toHaveFocus();
  screen.container
    .querySelector<HTMLElement>('[aria-label="Close side thread"]')!
    .focus();
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => screen.container.querySelector('[data-slot="side-chat"]'))
    .toBeNull();
  await expect.element(opener).toHaveFocus();
});

test("Escape in the composer leaves the text, not the side thread's keyboard: the next one closes it", async () => {
  const screen = await render(<Opener />);
  const opener = screen.getByRole("button", { name: "Open side thread" });
  await opener.click();
  const panel = () =>
    screen.container.querySelector<HTMLElement>('[data-slot="side-chat"]');
  const editor = () =>
    screen.container.querySelector<HTMLElement>(".ProseMirror");
  await vi.waitFor(() => expect(editor()).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(editor()).not.toHaveFocus());
  await vi.waitFor(() =>
    expect(panel()!.contains(document.activeElement)).toBe(true),
  );
  await userEvent.keyboard("{Escape}");
  await expect.poll(panel).toBeNull();
  await expect.element(opener).toHaveFocus();
});
