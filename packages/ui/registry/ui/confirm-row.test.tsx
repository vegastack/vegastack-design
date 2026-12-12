import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ConfirmRow, ConfirmStrip } from "./confirm-row";

const buttonNames = (root: Element) =>
  [...root.querySelectorAll("button")].map((button) => button.textContent);

test("a pending row offers only Dismiss and Confirm; tapping the row opens it", async () => {
  const onConfirm = vi.fn();
  const onDismiss = vi.fn();
  const onOpen = vi.fn();
  const screen = await render(
    <ConfirmRow
      title="ABC Lighting"
      change={{ field: "Stage", before: "Proposal", after: "Won" }}
      source={{
        label: "Call with Vikram",
        quote: "We're going ahead with the order.",
      }}
      onConfirm={onConfirm}
      onDismiss={onDismiss}
      onOpen={onOpen}
    />,
  );
  expect(buttonNames(screen.container)).toEqual(["Dismiss", "Confirm"]);
  await screen.getByRole("button", { name: "Confirm" }).click();
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onOpen).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Dismiss" }).click();
  expect(onDismiss).toHaveBeenCalledOnce();
  await screen.getByText("We're going ahead with the order.").click();
  expect(onOpen).toHaveBeenCalledOnce();
  expect(screen.container.textContent).not.toMatch(/Accept|Skip|Discard/);
  await expectNoA11yViolations(screen.container);
});

test("read-only: no buttons and the row does not open", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <ConfirmRow
      title="Follow up with Vikram"
      readOnly
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
    />,
  );
  expect(
    screen.container.querySelectorAll("button, [role=button]"),
  ).toHaveLength(0);
  await screen.getByText("Follow up with Vikram").click();
  expect(onOpen).not.toHaveBeenCalled();
});

test("each state's words; changed and gone carry their note; the settled ones dim", async () => {
  const row = (state: Parameters<typeof ConfirmRow>[0]["state"]) => (
    <ConfirmRow
      title="Stage"
      state={state}
      note="The deal moved to Negotiation since."
      onConfirm={() => {}}
      onDismiss={() => {}}
      onUndo={() => {}}
    />
  );
  const screen = await render(row("changed"));
  expect(buttonNames(screen.container)).toEqual(["Dismiss", "Confirm again"]);
  await expectNoA11yViolations(screen.container);
  await expect
    .element(screen.getByText("The deal moved to Negotiation since."))
    .toBeVisible();
  await screen.rerender(row("gone"));
  expect(buttonNames(screen.container)).toEqual(["Dismiss"]);
  await expectNoA11yViolations(screen.container);
  await screen.rerender(row("confirmed"));
  expect(buttonNames(screen.container)).toEqual(["Undo"]);
  await expectNoA11yViolations(screen.container);
  await expect.element(screen.getByText("Confirmed")).toBeVisible();
  expect(
    screen.container.querySelector('[data-slot="confirm-row-note"]'),
  ).toBeNull();
  for (const [state, words] of [
    ["dismissed", "Dismissed"],
    ["superseded", "Replaced by a newer row"],
    ["already", "Already confirmed"],
  ] as const) {
    await screen.rerender(row(state));
    await expect.element(screen.getByText(words)).toBeVisible();
    expect(
      screen.container.querySelector('[data-slot="confirm-row"]')!.className,
    ).toContain("opacity-60");
    expect(buttonNames(screen.container)).toEqual([]);
    await expectNoA11yViolations(screen.container);
  }
});

test("a pending action shows its spinner and turns both buttons off", async () => {
  const screen = await render(
    <ConfirmRow
      title="Stage"
      pending="confirm"
      onConfirm={() => {}}
      onDismiss={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Confirm" }))
    .toHaveAttribute("aria-busy", "true");
  await expect
    .element(screen.getByRole("button", { name: "Dismiss" }))
    .toHaveAttribute("data-disabled");
  await expectNoA11yViolations(screen.container);
});

test("the strip: n to confirm, n waiting when read-only, nothing at 0", async () => {
  const rows = [
    { id: "a", title: "Stage", onConfirm: () => {}, onDismiss: () => {} },
    { id: "b", title: "Phone", onConfirm: () => {}, onDismiss: () => {} },
    { id: "c", title: "Email", onConfirm: () => {}, onDismiss: () => {} },
  ];
  const screen = await render(<ConfirmStrip rows={rows} />);
  await expect
    .element(screen.getByRole("heading", { name: "3 to confirm" }))
    .toBeVisible();
  await expectNoA11yViolations(screen.container);
  await screen.rerender(<ConfirmStrip rows={rows.slice(0, 2)} readOnly />);
  await expect
    .element(screen.getByRole("heading", { name: "2 waiting" }))
    .toBeVisible();
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
  await screen.rerender(<ConfirmStrip rows={[]} />);
  expect(
    screen.container.querySelector('[data-slot="confirm-strip"]'),
  ).toBeNull();
  const onRetry = vi.fn();
  await screen.rerender(<ConfirmStrip error onRetry={onRetry} />);
  await screen.getByRole("button", { name: "Retry" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

test("by keyboard the row's text opens it; Undo calls back", async () => {
  const onOpen = vi.fn();
  const onUndo = vi.fn();
  const screen = await render(
    <ConfirmRow
      title="Stage"
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
    />,
  );
  await userEvent.tab();
  await expect
    .element(
      screen.container.querySelector<HTMLElement>(
        '[data-slot="confirm-row-body"]',
      )!,
    )
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard(" ");
  expect(onOpen).toHaveBeenCalledTimes(2);
  await screen.rerender(
    <ConfirmRow title="Stage" state="confirmed" onUndo={onUndo} />,
  );
  await screen.getByRole("button", { name: "Undo" }).click();
  expect(onUndo).toHaveBeenCalledOnce();
});

test("the strip is named while it loads and when it fails, and axe-clean in both", async () => {
  const screen = await render(<ConfirmStrip loading />);
  await expect
    .element(screen.getByRole("region", { name: "Loading changes to confirm" }))
    .toHaveAttribute("aria-busy", "true");
  await expectNoA11yViolations(screen.container);
  await screen.rerender(<ConfirmStrip error onRetry={() => {}} />);
  await expect
    .element(
      screen.getByRole("region", { name: "Couldn't load these changes." }),
    )
    .toBeVisible();
  await expectNoA11yViolations(screen.container);
});
