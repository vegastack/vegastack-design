import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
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
  await screen.getByRole("button", { name: "Try again" }).click();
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

test("while discarding, Discard spins and nothing else can be pressed", async () => {
  for (const layout of ["card", "list"] as const) {
    const screen = await render(
      <ReviewBlock
        layout={layout}
        items={items}
        selected={[0, 1]}
        state="discarding"
        onApply={noop}
        onDiscard={noop}
      />,
    );
    const button = (action: string) =>
      screen.container.querySelector<HTMLButtonElement>(
        `[data-action="${action}"]`,
      )!;
    expect(button("discard").hasAttribute("data-loading")).toBe(true);
    expect(button("apply").querySelector("[data-slot=spinner]")).toBeNull();
    for (const action of ["apply", "discard"])
      expect(
        button(action).disabled ||
          button(action).getAttribute("aria-disabled") === "true",
      ).toBe(true);
    await screen.unmount();
  }
});

test("as the To-confirm list, Confirm waits for a pick and a row's warning sits on that row", async () => {
  const onSelectedChange = vi.fn();
  const listItems: ReviewItem[] = [
    { ...items[0]!, warning: "Anu changed this task after it was suggested" },
    items[1]!,
  ];
  const screen = await render(
    <ReviewBlock
      layout="list"
      items={listItems}
      selected={[]}
      onSelectedChange={onSelectedChange}
      onApply={noop}
      onDiscard={noop}
      applyLabel="Confirm 0"
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Confirm 0" }))
    .toBeDisabled();
  const warned = screen.container.querySelector(
    "[data-slot='review-block-item'][data-warning]",
  );
  expect(warned?.textContent).toContain("Anu changed this task");
  expect(
    screen.container.querySelectorAll("[data-slot='review-block-warning']"),
  ).toHaveLength(1);
  await screen.getByRole("button", { name: "Select all" }).click();
  expect(onSelectedChange).toHaveBeenCalledWith([0, 1]);
});

test("a locked row is out of Select all, the count and the picks", async () => {
  const onSelectedChange = vi.fn();
  const screen = await render(
    <ReviewBlock
      layout="list"
      items={[items[0]!, { ...items[1]!, locked: true }]}
      selected={[1]}
      onSelectedChange={onSelectedChange}
      onApply={noop}
      onDiscard={noop}
      applyLabel="Confirm 0"
    />,
  );
  expect(screen.container.querySelectorAll("[role='checkbox']")).toHaveLength(
    1,
  );
  await expect
    .element(screen.getByRole("button", { name: "Confirm 0" }))
    .toBeDisabled();
  await screen.getByRole("button", { name: "Select all" }).click();
  expect(onSelectedChange).toHaveBeenCalledWith([0]);
});

test("someone who can't confirm sees the list with no picks, Select all or Confirm", async () => {
  const screen = await render(
    <ReviewBlock
      layout="list"
      canApply={false}
      items={items}
      selected={[0]}
      onSelectedChange={noop}
      onApply={noop}
      onDiscard={noop}
      applyLabel="Confirm 1"
    />,
  );
  expect(
    screen.container.querySelectorAll("button, [role='checkbox']"),
  ).toHaveLength(0);
  expect(screen.container.textContent).toContain("Send samples");
});

test("the list announces its count, and settling moves focus to its heading", async () => {
  const props = {
    layout: "list" as const,
    items,
    selected: [0, 1],
    onSelectedChange: noop,
    onApply: noop,
    onDiscard: noop,
    applyLabel: "Confirm 2",
  };
  const screen = await render(<ReviewBlock {...props} />);
  const status = () =>
    screen.container.querySelector("[data-slot='review-block-status']");
  expect(status()?.textContent).toBe("2 of 2 selected");
  (
    screen.getByRole("button", { name: "Confirm 2" }).element() as HTMLElement
  ).focus();
  await screen.rerender(
    <ReviewBlock {...props} state="settled" settledLine="All set: 2 created" />,
  );
  await expect
    .poll(() => document.activeElement?.textContent)
    .toBe("To confirm");
  expect(status()?.textContent).toBe("All set: 2 created");
});

test("an app's own rule for the bar still lifts it over a phone's tab bar, with barContainer too", async () => {
  await page.viewport(390, 700);
  const rule = document.createElement("style");
  // As the app writes it: by the bar's slot, for whatever sticks at the page's foot.
  rule.textContent = '[data-slot="review-block-bar"] { bottom: 68px }';
  document.head.append(rule);
  onTestFinished(async () => {
    rule.remove();
    await page.viewport(414, 896);
  });
  const onApply = vi.fn();
  function Page({ foot }: { foot: boolean }) {
    const [column, setColumn] = React.useState<HTMLElement | null>(null);
    return (
      <div
        ref={setColumn}
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        <ReviewBlock
          layout="list"
          items={Array.from({ length: 30 }, (_, i) => ({
            id: String(i),
            title: `Send samples ${i}`,
            fields: [],
          }))}
          selected={[0]}
          onSelectedChange={() => {}}
          applyLabel="Confirm 1"
          onApply={onApply}
          onDiscard={() => {}}
          barContainer={foot ? column : undefined}
        />
        <div
          style={{
            position: "fixed",
            inset: "auto 0 0",
            height: 56,
            zIndex: 20,
          }}
        />
      </div>
    );
  }
  const screen = await render(<Page foot={false} />);
  for (const foot of [false, true]) {
    await screen.rerender(<Page foot={foot} />);
    const confirm = screen.getByRole("button", { name: "Confirm 1" });
    await expect.element(confirm).toBeVisible();
    const { x, y, width, height } = confirm.element().getBoundingClientRect();
    const hit = document.elementFromPoint(x + width / 2, y + height / 2);
    expect(confirm.element().contains(hit)).toBe(true);
    expect(
      document.querySelectorAll('[data-slot="review-block-bar"]'),
    ).toHaveLength(1);
  }
});

test("with barContainer the list's bar is last on the page, at its foot, and still confirms", async () => {
  const onApply = vi.fn();
  function Page() {
    const [column, setColumn] = React.useState<HTMLElement | null>(null);
    return (
      <div
        ref={setColumn}
        data-testid="column"
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          height: 600,
          width: 358,
          overflowY: "auto",
        }}
      >
        <ReviewBlock
          layout="list"
          title="Suggested"
          items={[{ id: "1", title: "Send samples", fields: [] }]}
          selected={[0]}
          onSelectedChange={() => {}}
          applyLabel="Confirm 1"
          onApply={onApply}
          onDiscard={() => {}}
          barContainer={column}
        />
        <p data-testid="after">From this recording</p>
      </div>
    );
  }
  const screen = await render(<Page />);
  const confirm = screen.getByRole("button", { name: "Confirm 1" });
  await expect.element(confirm).toBeVisible();
  const box = (el: Element) => el.getBoundingClientRect();
  const bar = box(document.querySelector('[data-slot="review-block-bar"]')!);
  expect(bar.top).toBeGreaterThanOrEqual(
    box(screen.getByTestId("after").element()).bottom,
  );
  expect(
    box(screen.getByTestId("column").element()).bottom - bar.bottom,
  ).toBeLessThanOrEqual(12);
  // Its group is named by the list it answers for, wherever it stands.
  await expect
    .element(screen.getByRole("group", { name: "Suggested" }))
    .toBeInTheDocument();
  await confirm.click();
  expect(onApply).toHaveBeenCalledOnce();
});

test("the main button is last", async () => {
  const screen = await render(
    <ReviewBlock items={items} onApply={noop} onEdit={noop} onDiscard={noop} />,
  );
  expect(
    [...screen.container.querySelectorAll("[data-action]")].map((b) =>
      b.getAttribute("data-action"),
    ),
  ).toEqual(["discard", "edit", "apply"]);
});
