import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { MessageHold, ThreadMessage } from "./thread-message";

/** A finger put on an element; `up` lifts it. */
const touch = (el: Element, type: string, x = 20, y = 20) => {
  const box = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerType: "touch",
      isPrimary: true,
      clientX: box.left + x,
      clientY: box.top + y,
    }),
  );
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const heldMenu = () =>
  document.querySelector<HTMLElement>('[data-slot="message-hold-menu"]');

test("holding your own message opens its menu at the bubble, their right edges in line, and lifting leaves it open", async () => {
  const onEdit = vi.fn();
  const screen = await render(
    <div style={{ width: 360, padding: "0 16px" }}>
      <ThreadMessage
        text="Good. Draft the order and keep the March price."
        hold={{ onEdit, onRetry: vi.fn(), time: "Today, 7:30 PM" }}
      />
    </div>,
  );
  const bubble = screen.container.querySelector(
    '[data-slot="thread-message-content"]',
  )!;
  // A mouse press and a scroll are not a hold.
  bubble.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse" }),
  );
  await wait(550);
  expect(heldMenu()).toBeNull();
  touch(bubble, "pointerdown");
  touch(bubble, "pointermove", 20, 60);
  await wait(550);
  expect(heldMenu()).toBeNull();

  touch(bubble, "pointerdown");
  await vi.waitFor(() => expect(heldMenu()).not.toBeNull());
  touch(bubble, "pointerup");
  // The mouse press a touch screen sends after the finger lifts isn't a press outside.
  await wait(50);
  bubble.dispatchEvent(
    new MouseEvent("mousedown", { bubbles: true, cancelable: true }),
  );
  await wait(400);
  const menu = heldMenu()!;
  expect(
    [...menu.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent),
  ).toEqual(["Edit", "Copy", "Try again"]);
  expect(menu.textContent).toContain("Today, 7:30 PM");
  const at = menu.getBoundingClientRect();
  const from = bubble.getBoundingClientRect();
  expect(Math.abs(at.right - from.right)).toBeLessThan(1);
  expect(at.top).toBeGreaterThanOrEqual(from.bottom);
  await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
  expect(onEdit).toHaveBeenCalledTimes(1);
});

test("a menu its host takes away doesn't come back open by itself", async () => {
  const answer = (offered: boolean) => (
    <div style={{ width: 360, padding: "0 16px" }}>
      <MessageHold text="Done." actions={offered ? {} : undefined}>
        <p>Done.</p>
      </MessageHold>
    </div>
  );
  const screen = await render(answer(true));
  const words = () =>
    screen.container.querySelector('[data-slot="message-hold"]')!;
  touch(words(), "pointerdown", 20, 5);
  await vi.waitFor(() => expect(heldMenu()).not.toBeNull());
  await screen.rerender(answer(false));
  await vi.waitFor(() => expect(heldMenu()).toBeNull());
  await screen.rerender(answer(true));
  await wait(200);
  expect(heldMenu()).toBeNull();
  // Taken away while the finger rests: nothing opens later either.
  touch(words(), "pointerdown", 20, 5);
  await screen.rerender(answer(false));
  await screen.rerender(answer(true));
  await wait(600);
  expect(heldMenu()).toBeNull();
});

test("holding an answer opens Copy, Quote and Try again at its left edge; a link in it keeps its own hold", async () => {
  const screen = await render(
    <div style={{ width: 360, padding: "0 16px" }}>
      <MessageHold
        text="The order is drafted."
        actions={{ onQuote: vi.fn(), onRetry: vi.fn(), time: "Today, 7:31 PM" }}
      >
        <p>The order is drafted.</p>
        <a href="#order">Open it</a>
      </MessageHold>
    </div>,
  );
  touch(screen.getByRole("link").element(), "pointerdown", 4, 4);
  await wait(550);
  expect(heldMenu()).toBeNull();
  const answer = screen.container.querySelector('[data-slot="message-hold"]')!;
  touch(answer, "pointerdown", 20, 5);
  await vi.waitFor(() => expect(heldMenu()).not.toBeNull());
  await wait(300);
  const menu = heldMenu()!;
  expect(
    [...menu.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent),
  ).toEqual(["Copy", "Quote", "Try again"]);
  expect(
    Math.abs(
      menu.getBoundingClientRect().left - answer.getBoundingClientRect().left,
    ),
  ).toBeLessThan(1);
});
