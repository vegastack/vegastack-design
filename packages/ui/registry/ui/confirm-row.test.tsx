import { createPortal } from "react-dom";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ConfirmBox, ConfirmRow, ConfirmStrip } from "./confirm-row";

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

test("a row without the additions draws none of their parts", async () => {
  const screen = await render(
    <ConfirmRow
      title="Stage"
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={() => {}}
    />,
  );
  const row = screen.container.querySelector('[data-slot="confirm-row"]')!;
  for (const slot of [
    "confirm-row-content",
    "confirm-row-changes",
    "confirm-row-meta",
    "confirm-row-select",
  ]) {
    expect(row.querySelector(`[data-slot="${slot}"]`), slot).toBeNull();
  }
  expect(row.hasAttribute("data-actions")).toBe(false);
  expect(row.hasAttribute("data-depth")).toBe(false);
  // The body is still the row's direct child, as before.
  expect(
    row.querySelector(':scope > [data-slot="confirm-row-body"]'),
  ).not.toBeNull();
  expect(
    row.querySelector('[data-slot="confirm-row-actions"]')!.className,
  ).not.toContain("opacity-0");
});

test("several change lines: a cleared value reads → none, and each × drops its line without opening the row", async () => {
  const onOpen = vi.fn();
  const onRemove = vi.fn();
  const changes = [
    { field: "Due", before: "Mon 7 Dec", after: "Fri 11 Dec", onRemove },
    { field: "Assignee", before: "Ravi" },
    { field: "Blocked by", after: "#161" },
    { field: "Place", before: "Showroom", after: "" },
  ];
  const screen = await render(
    <ConfirmRow
      title="#154 Fix the showroom lights"
      changes={changes}
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
    />,
  );
  const lines = screen.container.querySelectorAll(
    '[data-slot="confirm-row-change"]',
  );
  expect(lines).toHaveLength(4);
  expect(lines[3]!.textContent).toContain("none");
  expect(lines[1]!.textContent).toContain("Ravi");
  expect(lines[1]!.textContent).toContain("none");
  expect(lines[1]!.querySelector("del")!.textContent).toBe("Ravi");
  expect(lines[2]!.querySelector("del")).toBeNull();
  // The lines sit outside the row's button-role handle: no interactive content nests in it.
  expect(
    screen.container.querySelector(
      '[data-slot="confirm-row-body"] [data-slot="confirm-row-changes"]',
    ),
  ).toBeNull();
  expect(
    screen.container.querySelectorAll('button[aria-label^="Remove"]'),
  ).toHaveLength(1);
  await screen.getByRole("button", { name: "Remove Due" }).click();
  expect(onRemove).toHaveBeenCalledOnce();
  expect(onOpen).not.toHaveBeenCalled();
  await expectNoA11yViolations(screen.container);
  await screen.rerender(
    <ConfirmRow title="#154" changes={changes} readOnly onOpen={onOpen} />,
  );
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
  expect(
    screen.container.querySelectorAll('[data-slot="confirm-row-change"]'),
  ).toHaveLength(4);
});

test("selection: a checkbox named by the title; ticking it doesn't open the row; none when it can't be confirmed", async () => {
  const onOpen = vi.fn();
  const onCheckedChange = vi.fn();
  const row = (props: Partial<Parameters<typeof ConfirmRow>[0]> = {}) => (
    <ConfirmRow
      title="Send samples"
      checked={false}
      onCheckedChange={onCheckedChange}
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
      {...props}
    />
  );
  const screen = await render(row());
  const checkbox = screen.getByRole("checkbox", { name: "Send samples" });
  await expect.element(checkbox).not.toBeChecked();
  // The CSS-less harness gives the checkbox a zero-size box; a native click runs the same handler.
  (checkbox.element() as HTMLElement).click();
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(onOpen).not.toHaveBeenCalled();
  await expectNoA11yViolations(screen.container);
  await screen.rerender(row({ checked: true }));
  await expect.element(checkbox).toBeChecked();
  // Reading order: the checkbox, then the text, then Dismiss and Confirm.
  (document.activeElement as HTMLElement | null)?.blur();
  await userEvent.tab();
  await expect.element(checkbox).toHaveFocus();
  await userEvent.tab();
  await expect
    .element(
      screen.container.querySelector<HTMLElement>(
        '[data-slot="confirm-row-body"]',
      )!,
    )
    .toHaveFocus();
  for (const props of [{ readOnly: true }, { state: "gone" as const }]) {
    await screen.rerender(row(props));
    expect(screen.container.querySelector("[role=checkbox]")).toBeNull();
  }
});

test("the strip confirms the ticked rows: Confirm selected (n) with their ids, none while nothing is ticked", async () => {
  const onConfirmSelected = vi.fn();
  const rows = (ticked: string[]) =>
    ["a", "b", "c"].map((id) => ({
      id,
      title: `Task ${id}`,
      checked: ticked.includes(id),
      onCheckedChange: () => {},
      onConfirm: () => {},
      onDismiss: () => {},
    }));
  const screen = await render(
    <ConfirmStrip rows={rows([])} onConfirmSelected={onConfirmSelected} />,
  );
  expect(screen.container.textContent).not.toContain("Confirm selected");
  await screen.rerender(
    <ConfirmStrip
      rows={rows(["a", "c"])}
      onConfirmSelected={onConfirmSelected}
    />,
  );
  await expect
    .element(screen.getByRole("heading", { name: "3 to confirm" }))
    .toBeVisible();
  await screen.getByRole("button", { name: "Confirm selected (2)" }).click();
  expect(onConfirmSelected).toHaveBeenCalledWith(["a", "c"]);
  await expectNoA11yViolations(screen.container);
  await screen.rerender(
    <ConfirmStrip
      rows={rows(["a", "c"])}
      readOnly
      onConfirmSelected={onConfirmSelected}
    />,
  );
  expect(
    screen.container.querySelectorAll("button, [role=checkbox]"),
  ).toHaveLength(0);
});

test("meta: the host's fields, text when read-only; a click on a field or in its popup doesn't open the row", async () => {
  const onOpen = vi.fn();
  const onPick = vi.fn();
  const meta = ({ readOnly }: { readOnly: boolean }) =>
    readOnly ? (
      <span>Ravi</span>
    ) : (
      <>
        <button type="button" onClick={onPick}>
          Ravi
        </button>
        {createPortal(<div data-testid="popup">Fri 11 Dec</div>, document.body)}
      </>
    );
  const screen = await render(
    <ConfirmRow
      title="Send samples"
      meta={meta}
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
    />,
  );
  const line = screen.container.querySelector(
    '[data-slot="confirm-row-meta"]',
  )!;
  expect(line.className).toContain("text-xs");
  await screen.getByRole("button", { name: "Ravi" }).click();
  expect(onPick).toHaveBeenCalledOnce();
  await screen.getByTestId("popup").click();
  expect(onOpen).not.toHaveBeenCalled();
  await expectNoA11yViolations(screen.container);
  await screen.rerender(
    <ConfirmRow title="Send samples" meta={meta} readOnly onOpen={onOpen} />,
  );
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
  await expect.element(screen.getByText("Ravi")).toBeVisible();
});

test("actions on hover: hidden at rest only from md on a fine pointer, revealed by hover or focus, still in the tab order", async () => {
  const screen = await render(
    <ConfirmRow
      title="Stage"
      actionsOnHover
      onConfirm={() => {}}
      onDismiss={() => {}}
    />,
  );
  const row = screen.container.querySelector('[data-slot="confirm-row"]')!;
  expect(row.getAttribute("data-actions")).toBe("hover");
  const actions = row.querySelector('[data-slot="confirm-row-actions"]')!;
  expect(actions.className).toContain(
    "md:pointer-fine:[[data-slot=confirm-row]:not(:hover,:focus-within,:has([data-popup-open]))>&]:opacity-0",
  );
  // Nothing else hides them: below md, on touch, hovered or focused they show.
  expect(actions.className).not.toMatch(
    /(^|\s)(opacity-0|hidden|invisible)(\s|$)/,
  );
  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Dismiss" }))
    .toHaveFocus();
  // A settled row's words are not hover-only.
  await screen.rerender(
    <ConfirmRow
      title="Stage"
      actionsOnHover
      state="confirmed"
      onUndo={() => {}}
    />,
  );
  expect(
    row.querySelector('[data-slot="confirm-row-actions"]')!.className,
  ).not.toContain("opacity-0");
});

test("a box: a named group whose own Confirm confirms all; its rows have Dismiss only; a subtask is indented", async () => {
  const onConfirm = vi.fn();
  const screen = await render(
    <ConfirmBox
      title="Showroom refit"
      confirmLabel="Create project and 2 tasks"
      checked={false}
      onCheckedChange={() => {}}
      onConfirm={onConfirm}
      onDismiss={() => {}}
    >
      <ConfirmRow
        title="Order the track lights"
        checked={false}
        onCheckedChange={() => {}}
        onConfirm={() => {}}
        onDismiss={() => {}}
      />
      <ConfirmRow
        title="Get three quotes"
        depth={1}
        onConfirm={() => {}}
        onDismiss={() => {}}
      />
    </ConfirmBox>,
  );
  const group = screen.getByRole("group", { name: "Showroom refit" });
  await expect.element(group).toBeVisible();
  expect(buttonNames(screen.container)).toEqual([
    "Dismiss",
    "Create project and 2 tasks",
    "Dismiss",
    "Dismiss",
  ]);
  expect(screen.container.querySelectorAll("[role=checkbox]")).toHaveLength(1);
  await screen
    .getByRole("button", { name: "Create project and 2 tasks" })
    .click();
  expect(onConfirm).toHaveBeenCalledOnce();
  const sub = screen.container.querySelector('[data-depth="1"]')!;
  expect(sub.className).toContain("ms-7");
  await expectNoA11yViolations(screen.container);
});

test("the strip draws a row with rows as a box", async () => {
  const screen = await render(
    <ConfirmStrip
      rows={[
        {
          id: "p",
          title: "Showroom refit",
          confirmLabel: "Create project and 1 task",
          onConfirm: () => {},
          onDismiss: () => {},
          rows: [
            { id: "t", title: "Order the track lights", onDismiss: () => {} },
          ],
        },
        { id: "x", title: "Email", onConfirm: () => {}, onDismiss: () => {} },
      ]}
    />,
  );
  const group = screen.getByRole("group", { name: "Showroom refit" });
  await expect.element(group).toBeVisible();
  expect(buttonNames(group.element())).toEqual([
    "Dismiss",
    "Create project and 1 task",
    "Dismiss",
  ]);
  await expectNoA11yViolations(screen.container);
});

test("a read-only box makes its rows read-only: no buttons, no opening, meta told readOnly", async () => {
  const onOpen = vi.fn();
  const meta = vi.fn(({ readOnly }: { readOnly: boolean }) =>
    readOnly ? "text" : "picker",
  );
  const screen = await render(
    <ConfirmBox title="Showroom refit" readOnly onDismiss={() => {}}>
      <ConfirmRow
        title="Order the track lights"
        meta={meta}
        changes={[{ field: "Due", before: "Mon", onRemove: () => {} }]}
        onDismiss={() => {}}
        onOpen={onOpen}
      />
    </ConfirmBox>,
  );
  expect(
    screen.container.querySelectorAll("button, [role=button], [role=checkbox]"),
  ).toHaveLength(0);
  expect(meta).toHaveBeenLastCalledWith({ readOnly: true });
  await screen.getByText("Order the track lights").click();
  expect(onOpen).not.toHaveBeenCalled();
  await expectNoA11yViolations(screen.container);
});

test("a click on any control in the row is the control's: a switch or a text field doesn't open the row", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <ConfirmRow
      title="Send samples"
      meta={
        <>
          <span role="switch" aria-checked="false" tabIndex={0}>
            Billable
          </span>
          <span role="textbox" aria-label="Note" tabIndex={0} />
        </>
      }
      onConfirm={() => {}}
      onDismiss={() => {}}
      onOpen={onOpen}
    />,
  );
  (screen.getByRole("switch").element() as HTMLElement).click();
  (screen.getByRole("textbox").element() as HTMLElement).click();
  expect(onOpen).not.toHaveBeenCalled();
  await screen.getByText("Send samples").click();
  expect(onOpen).toHaveBeenCalledOnce();
});

test("a row with an action in flight is not confirmed again in bulk: its checkbox is off and it isn't counted", async () => {
  const onConfirmSelected = vi.fn();
  const row = (id: string, pending?: "confirm" | "dismiss") => ({
    id,
    title: `Task ${id}`,
    checked: true,
    pending,
    onCheckedChange: () => {},
    onConfirm: () => {},
    onDismiss: () => {},
  });
  const screen = await render(
    <ConfirmStrip
      rows={[row("a"), row("b", "confirm"), row("c", "dismiss")]}
      onConfirmSelected={onConfirmSelected}
    />,
  );
  await screen.getByRole("button", { name: "Confirm selected (1)" }).click();
  expect(onConfirmSelected).toHaveBeenCalledWith(["a"]);
  await expect
    .element(screen.getByRole("checkbox", { name: "Task b" }))
    .toHaveAttribute("data-disabled");
});
