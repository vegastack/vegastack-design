import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Button } from "./button";
import { Message, MessageContent } from "./message";
import { Toggle } from "./toggle";
import {
  MessageActions,
  MessageActivity,
  MessageActivityNote,
  MessageNotice,
  MessageStatus,
  MessageVersionSwitch,
} from "./message-parts";
import "../../test/geometry.css";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("status and notice lines stay silent unless marked live", async () => {
  const screen = await render(
    <>
      <MessageStatus>Reading…</MessageStatus>
      <MessageStatus status="error">It stopped.</MessageStatus>
      <MessageNotice action={<Button size="xs">Reply privately</Button>}>
        1 more source is private to you.
      </MessageNotice>
    </>,
  );
  const [progress, error] = screen.container.querySelectorAll<HTMLElement>(
    "[data-slot=message-status]",
  );
  const notice = slot(screen.container, "message-notice")!;
  expect(progress!.dataset.status).toBe("progress");
  expect(error!.dataset.status).toBe("error");
  expect(notice.dataset.status).toBe("info");
  // Inside a role="log" a live part would be read twice, and a past failure would interrupt.
  expect(
    screen.container.querySelector("[role=status],[role=alert]"),
  ).toBeNull();
  expect(notice.textContent).toContain("Reply privately");
  await screen.rerender(
    <MessageStatus status="error" live>
      It stopped.
    </MessageStatus>,
  );
  expect(screen.container.querySelector("[role=alert]")).not.toBeNull();
});

test("actions show on hover or focus and hold their place while hidden", async () => {
  const screen = await render(
    <Message data-testid="message">
      <MessageContent>
        <p>An answer.</p>
        <MessageActions>
          <Button size="icon-xs" variant="ghost" aria-label="Copy" />
        </MessageActions>
      </MessageContent>
    </Message>,
  );
  const row = slot(screen.container, "message-actions")!;
  const height = row.getBoundingClientRect().height;
  expect(row.dataset.reveal).toBe("hover");
  expect(getComputedStyle(row).opacity).toBe("0");
  expect(height).toBeGreaterThanOrEqual(24);
  await page.getByTestId("message").hover();
  await vi.waitFor(() => expect(getComputedStyle(row).opacity).toBe("1"));
  (page.getByRole("button", { name: "Copy" }).element() as HTMLElement).focus();
  await vi.waitFor(() => expect(getComputedStyle(row).opacity).toBe("1"));
  expect(row.getBoundingClientRect().height).toBe(height);
});

test("the version switch needs two versions and stops at each end", async () => {
  const onPrevious = vi.fn();
  const onNext = vi.fn();
  const props = { onPrevious, onNext };
  const screen = await render(
    <MessageVersionSwitch current={1} total={1} {...props} />,
  );
  expect(slot(screen.container, "message-version-switch")).toBeNull();
  await screen.rerender(
    <MessageVersionSwitch current={2} total={2} {...props} />,
  );
  const position = slot(screen.container, "message-version-switch-position")!;
  expect(position.textContent).toBe("2 of 2");
  const previous = page.getByRole("button", { name: "Previous version" });
  const next = page.getByRole("button", { name: "Next version" });
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  await previous.click();
  expect(onPrevious).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <MessageVersionSwitch current={1} total={2} {...props} />,
  );
  await expect.element(previous).toHaveAttribute("aria-disabled", "true");
  await next.click();
  expect(onNext).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <MessageVersionSwitch current={5} total={2} {...props} />,
  );
  expect(position.textContent).toBe("2 of 2");
});

test("activity opens while running, closes once a second after, and stays as the reader leaves it", async () => {
  function Turn() {
    const [running, setRunning] = React.useState(true);
    return (
      <>
        <button type="button" onClick={() => setRunning((value) => !value)}>
          Toggle run
        </button>
        <MessageActivity running={running} summary="Working">
          <MessageActivityNote>Planning.</MessageActivityNote>
        </MessageActivity>
      </>
    );
  }
  await render(<Turn />);
  const trigger = page.getByRole("button", { name: /Working/ });
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Toggle run" }).click();
  await vi.waitFor(
    () => expect(trigger.element().getAttribute("aria-expanded")).toBe("false"),
    { timeout: 3000 },
  );
  // The reader opens it; a new run and its end never close it again.
  await trigger.click();
  await page.getByRole("button", { name: "Toggle run" }).click();
  await page.getByRole("button", { name: "Toggle run" }).click();
  await new Promise((resolve) => setTimeout(resolve, 1300));
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
});
