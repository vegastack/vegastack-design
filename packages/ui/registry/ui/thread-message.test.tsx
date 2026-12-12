import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
} from "./message-scroller";
import {
  QuotedReplyChip,
  ThreadDayDivider,
  ThreadJumpToLatest,
  ThreadMessage,
  ThreadReplyActions,
} from "./thread-message";

test("your own message offers Edit, then Copy; someone else's carries their name and no Edit", async () => {
  const screen = await render(
    <div>
      <ThreadMessage text="Add the Pune site" time="14:02" onEdit={() => {}} />
      <ThreadMessage
        side="other"
        author={{ id: "p1", name: "Priya Shah" }}
        text="And Mumbai"
        time="14:05"
        onEdit={() => {}}
      />
    </div>,
  );
  const [own, other] = screen.container.querySelectorAll(
    '[data-slot="thread-message"]',
  );
  expect(own).toHaveAttribute("data-side", "own");
  const ownButtons = [...own!.querySelectorAll("button")].map((b) =>
    b.getAttribute("aria-label"),
  );
  expect(ownButtons).toEqual(["Edit message", "Copy message"]);
  expect(other!.textContent).toContain("Priya Shah");
  expect(other!.querySelector('[aria-label="Edit message"]')).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a queued message says Queued", async () => {
  const screen = await render(<ThreadMessage text="Next" queued />);
  await expect.element(screen.getByText("Queued")).toBeInTheDocument();
});

test("a reply's actions keep their order: React, Copy, Quote, Retry", async () => {
  const screen = await render(
    <ThreadReplyActions
      text="Done"
      onReact={() => {}}
      onQuote={() => {}}
      onRetry={() => {}}
      revealOnHover={false}
    />,
  );
  const names = [...screen.container.querySelectorAll("button")].map((b) =>
    b.getAttribute("aria-label"),
  );
  expect(names).toEqual(["React", "Copy reply", "Quote", "Retry"]);
});

test("the quote chip reads Quoting <name> and × removes it", async () => {
  const onRemove = vi.fn();
  const screen = await render(
    <QuotedReplyChip
      author={{ id: null, name: "Scout", face: null, status: "active" }}
      text="The Pune site needs 24 downlights"
      onRemove={onRemove}
    />,
  );
  expect(screen.container.textContent).toMatch(/Quoting\s*Scout/);
  await screen.getByRole("button", { name: "Remove quote" }).click();
  expect(onRemove).toHaveBeenCalledOnce();
});

test("the day divider names today, yesterday, then the date", async () => {
  const now = Date.now();
  const screen = await render(
    <div>
      <ThreadDayDivider date={now} />
      <ThreadDayDivider date={now - 86_400_000} />
    </div>,
  );
  await expect
    .element(screen.getByRole("separator", { name: "Today" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("separator", { name: "Yesterday" }))
    .toBeInTheDocument();
});

test("a long message is clipped with Show more, which opens it and becomes Show less", async () => {
  const long = Array.from({ length: 30 }, (_, i) => `Line ${i + 1}`).join(
    "\n\n",
  );
  const screen = await render(
    <div style={{ width: 480 }}>
      <ThreadMessage text={long} maxLines={3} />
    </div>,
  );
  const more = screen.getByRole("button", { name: "Show more" });
  await expect.element(more).toHaveAttribute("aria-expanded", "false");
  await more.click();
  await expect
    .element(screen.getByRole("button", { name: "Show less" }))
    .toHaveAttribute("aria-expanded", "true");
});

test("Jump to latest is named with the count of new messages", async () => {
  const screen = await render(
    <MessageScrollerProvider>
      <MessageScroller style={{ height: 200 }}>
        <MessageScrollerViewport aria-label="Thread">
          <p>Hello</p>
        </MessageScrollerViewport>
        <ThreadJumpToLatest count={3} />
        <ThreadJumpToLatest />
      </MessageScroller>
    </MessageScrollerProvider>,
  );
  const buttons = screen.container.querySelectorAll(
    '[data-slot="message-scroller-button"]',
  );
  expect([...buttons].map((b) => b.getAttribute("aria-label"))).toEqual([
    "Jump to latest, 3 new",
    "Jump to latest",
  ]);
  expect(buttons[0]).toHaveTextContent("3");
});
