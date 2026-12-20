import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import "../../test/stacking.css";
import {
  AgentEditBanner,
  type AgentEditBannerProps,
} from "./agent-edit-banner";

const NOW = Date.parse("2026-10-14T12:00:00Z");
const MINUTE = 60_000;

const slot = (c: Element, name: string) =>
  c.querySelector<HTMLElement>(`[data-slot="agent-edit-banner-${name}"]`);

/** The text a sighted reader sees: `AgentName`'s sr-only ", agent" left out. */
const visible = (el: Element) => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll(".sr-only").forEach((n) => n.remove());
  return copy.textContent;
};

/** The banner's own buttons, not the name cards' triggers. */
const ACTION = "button:not([data-slot=name-card-trigger])";

const base: AgentEditBannerProps = {
  agent: {
    id: "a1",
    name: "Claude",
    status: "active",
    forPerson: { id: "m1", name: "Manoj", email: "manoj@acme.com" },
  },
  changeCount: 3,
  at: NOW - 2 * MINUTE,
  now: NOW,
};

const UNDO = "Undo Claude, for Manoj's changes";
const VIEW = "View Claude, for Manoj's changes";
const APPROVE = "Approve Claude, for Manoj's changes";

test("undoing: Undo spins and both buttons are disabled", async () => {
  const onUndo = vi.fn();
  const onViewChanges = vi.fn();
  const screen = await render(
    <AgentEditBanner
      {...base}
      status="undoing"
      onViewChanges={onViewChanges}
      onUndo={onUndo}
      onDismiss={vi.fn()}
    />,
  );
  const undo = screen.getByRole("button", { name: UNDO });
  await expect.element(undo).toHaveAttribute("aria-busy", "true");
  await expect.element(undo).toHaveAttribute("data-disabled");
  // The spinner shows after the Button pending delay of 300 ms (DS-2.15).
  await expect
    .poll(() => undo.element().querySelector("[data-slot=spinner], svg"))
    .not.toBeNull();
  await expect
    .element(screen.getByRole("button", { name: VIEW }))
    .toHaveAttribute("data-disabled");
  (undo.element() as HTMLElement).click();
  (screen.getByRole("button", { name: VIEW }).element() as HTMLElement).click();
  expect(onUndo).not.toHaveBeenCalled();
  expect(onViewChanges).not.toHaveBeenCalled();
});

test("approve: Approve sits beside Undo in the actions and calls onApprove", async () => {
  const onApprove = vi.fn();
  const onUndo = vi.fn();
  const screen = await render(
    <AgentEditBanner
      {...base}
      onViewChanges={vi.fn()}
      onApprove={onApprove}
      onUndo={onUndo}
      onDismiss={vi.fn()}
    />,
  );
  const actions = slot(screen.container, "actions")!;
  const names = Array.from(actions.querySelectorAll("button")).map((b) =>
    b.getAttribute("aria-label"),
  );
  // View changes, then Approve, then Undo: Approve leads Undo.
  expect(names).toEqual([VIEW, APPROVE, UNDO]);
  const approve = screen.getByRole("button", { name: APPROVE });
  expect(approve.element().textContent).toBe("Approve");
  expect(approve.element().getAttribute("data-variant")).toBe("ghost");
  await approve.click();
  expect(onApprove).toHaveBeenCalledTimes(1);
  expect(onUndo).not.toHaveBeenCalled();
});

test("approving: Approve spins and every action is disabled; undoing disables Approve", async () => {
  const onApprove = vi.fn();
  const onUndo = vi.fn();
  const onViewChanges = vi.fn();
  const props = {
    ...base,
    onViewChanges,
    onApprove,
    onUndo,
    onDismiss: vi.fn(),
  };
  const screen = await render(
    <AgentEditBanner {...props} status="approving" />,
  );
  const banner = screen.container.querySelector<HTMLElement>(
    "[data-slot=agent-edit-banner]",
  )!;
  expect(banner.dataset.status).toBe("approving");
  const approve = screen.getByRole("button", { name: APPROVE });
  await expect.element(approve).toHaveAttribute("aria-busy", "true");
  for (const name of [APPROVE, UNDO, VIEW])
    await expect
      .element(screen.getByRole("button", { name }))
      .toHaveAttribute("data-disabled");
  for (const name of [APPROVE, UNDO, VIEW])
    (screen.getByRole("button", { name }).element() as HTMLElement).click();
  expect(onApprove).not.toHaveBeenCalled();
  expect(onUndo).not.toHaveBeenCalled();
  expect(onViewChanges).not.toHaveBeenCalled();

  await screen.rerender(<AgentEditBanner {...props} status="undoing" />);
  await expect
    .element(screen.getByRole("button", { name: UNDO }))
    .toHaveAttribute("aria-busy", "true");
  const approveWhileUndoing = screen.getByRole("button", { name: APPROVE });
  await expect.element(approveWhileUndoing).toHaveAttribute("data-disabled");
  await expect.element(approveWhileUndoing).not.toHaveAttribute("aria-busy");
  (approveWhileUndoing.element() as HTMLElement).click();
  expect(onApprove).not.toHaveBeenCalled();
});

test("more agents: the line ends with +N more agents, a popover with each one's own Approve and Undo", async () => {
  const undoPriya = vi.fn();
  const approvePriya = vi.fn();
  const screen = await render(
    <AgentEditBanner
      {...base}
      onUndo={vi.fn()}
      moreAgents={[
        {
          id: "priya",
          agent: { name: "Codex", forPerson: { name: "Priya" } },
          changeCount: 2,
          at: NOW - 10 * MINUTE,
          onUndo: undoPriya,
          onApprove: approvePriya,
        },
        {
          id: "asha",
          agent: { name: "Claude", forPerson: { name: "Asha" } },
          changeCount: 1,
          at: NOW - 20 * MINUTE,
          status: "undoing",
          onUndo: vi.fn(),
          onApprove: vi.fn(),
        },
        {
          id: "ravi",
          agent: { name: "Gemini", forPerson: { name: "Ravi" } },
          changeCount: 4,
          at: NOW - 30 * MINUTE,
          status: "refused",
          onUndo: vi.fn(),
        },
      ]}
    />,
  );
  expect(visible(slot(screen.container, "summary")!)).toBe(
    "Edited by Claude, for Manoj · 3 changes · 2m · +3 more agents",
  );
  await screen.getByRole("button", { name: "+3 more agents" }).click();
  const items = document.body.querySelectorAll<HTMLElement>(
    "[data-slot=agent-edit-banner-more-item]",
  );
  expect(items).toHaveLength(3);
  expect(visible(items[0]!)).toContain(
    "Edited by Codex, for Priya · 2 changes · 10m",
  );
  await screen
    .getByRole("button", { name: "Undo Codex, for Priya's changes" })
    .click();
  expect(undoPriya).toHaveBeenCalledTimes(1);
  await screen
    .getByRole("button", { name: "Approve Codex, for Priya's changes" })
    .click();
  expect(approvePriya).toHaveBeenCalledTimes(1);
  // A row's undo in flight holds its Approve too.
  await expect
    .element(
      screen.getByRole("button", {
        name: "Approve Claude, for Asha's changes",
      }),
    )
    .toHaveAttribute("data-disabled");
  await expect
    .element(
      screen.getByRole("button", { name: "Undo Claude, for Asha's changes" }),
    )
    .toHaveAttribute("aria-busy", "true");
  expect(items[2]!.dataset.status).toBe("refused");
  expect(items[2]!.querySelector(ACTION)).toBeNull();
  expect(items[2]!.textContent).toContain(
    "Couldn't undo only Gemini's changes because people edited the page since.",
  );
});
