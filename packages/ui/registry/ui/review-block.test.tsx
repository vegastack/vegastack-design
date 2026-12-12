import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import { ReviewBlock, type ReviewItem } from "./review-block";

const items: ReviewItem[] = [
  {
    id: "t1",
    icon: null,
    title: "Send samples",
    href: "/tasks/1",
    fields: [{ label: "Status", before: "To do", after: "Done" }],
  },
  {
    id: "t2",
    icon: null,
    title: "Call Shah",
    fields: [{ label: "Due", after: "Monday" }],
  },
];
const noop = () => {};

test("before is struck through, after is plain; a new item shows only after", async () => {
  const screen = await render(
    <ReviewBlock items={items} onApply={noop} onDiscard={noop} onEdit={noop} />,
  );
  const befores = screen.container.querySelectorAll("del");
  expect(befores).toHaveLength(1);
  expect(befores[0]).toHaveTextContent("To do");
  expect(screen.container.querySelectorAll("ins")).toHaveLength(2);
  const actions = [...screen.container.querySelectorAll("[data-action]")].map(
    (b) => b.textContent,
  );
  expect(actions).toEqual(["Apply", "Edit", "Discard"]);
  await expectNoA11yViolations(screen.container);
});

test("as a list the person picks from, Apply waits for a pick", async () => {
  const onSelectedChange = vi.fn();
  const screen = await render(
    <ReviewBlock
      items={items}
      onApply={noop}
      onDiscard={noop}
      selectable
      selected={[]}
      onSelectedChange={onSelectedChange}
      applyLabel="Apply 0 of 2"
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Apply 0 of 2" }))
    .toBeDisabled();
  await screen.getByRole("checkbox", { name: "Include Call Shah" }).click();
  expect(onSelectedChange).toHaveBeenCalledWith([1]);
});

test("after applying, a failed row says why and retries on its own", async () => {
  const onRetry = vi.fn();
  const screen = await render(
    <ReviewBlock
      items={items}
      state="settled"
      settledLine="Applied 1 change"
      onApply={noop}
      onDiscard={noop}
      onRetry={onRetry}
      results={[
        { index: 0, status: "done", at: "14:02" },
        { index: 1, status: "failed", error: "The task was deleted" },
      ]}
    />,
  );
  await expect.element(screen.getByText("Applied 14:02")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Couldn't apply: The task was deleted"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Retry" }).click();
  expect(onRetry).toHaveBeenCalledWith(1);
});

test("while applying the block holds its buttons", async () => {
  const screen = await render(
    <ReviewBlock
      items={items}
      state="applying"
      onApply={noop}
      onDiscard={noop}
    />,
  );
  const apply = screen.container.querySelector<HTMLButtonElement>(
    '[data-action="apply"]',
  )!;
  expect(apply.disabled || apply.getAttribute("aria-disabled") === "true").toBe(
    true,
  );
});
