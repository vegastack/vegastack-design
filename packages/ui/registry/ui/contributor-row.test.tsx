import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { agentFaceFor } from "./agent-face";
import { ContributorRow, ContributorSummary } from "./contributor-row";

const scout = agentFaceFor({ name: "Scout" });

const slot = (c: Element, name: string) =>
  c.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("a person's row: avatar, name and a named × that removes them", async () => {
  const onRemove = vi.fn();
  const screen = await render(
    <ContributorRow
      who={{
        kind: "person",
        avatar: <span aria-hidden>P</span>,
        name: "Priya Raman",
      }}
      onRemove={onRemove}
      removeLabel="Remove Priya Raman"
    />,
  );
  const row = slot(screen.container, "contributor-row")!;
  expect(row.dataset.kind).toBe("person");
  expect(slot(row, "agent-state-badge")).toBeNull();
  expect(slot(row, "contributor-row-name")!.textContent).toBe("Priya Raman");
  await screen.getByRole("button", { name: "Remove Priya Raman" }).click();
  expect(onRemove).toHaveBeenCalledTimes(1);
  await expectNoA11yViolations(screen.container);
});

test("an agent's row: its face in its state, the badge, and its status line", async () => {
  const screen = await render(
    <ContributorRow
      who={{ kind: "agent", face: scout, name: "Scout" }}
      state="working"
      statusLine="Reading the 3 linked pages"
      removeLabel="Remove Scout"
    />,
  );
  const row = slot(screen.container, "contributor-row")!;
  expect(row.dataset.state).toBe("working");
  // The face loads on demand (it stays out of the first bundle).
  await vi.waitFor(() => expect(slot(row, "agent-face")).not.toBeNull());
  expect(slot(row, "agent-face")!.dataset.state).toBe("working");
  expect(slot(row, "agent-state-badge")!.textContent).toBe("Working");
  expect(slot(row, "contributor-row-status")!.textContent).toBe(
    "Reading the 3 linked pages",
  );
  // Read-only: no × and no Start now.
  expect(row.querySelector("button")).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("queued: After the agent before it and Start now; pending start marks the row busy", async () => {
  const onStartNow = vi.fn();
  const screen = await render(
    <div>
      <ContributorRow
        data-testid="named"
        who={{ kind: "agent", face: scout, name: "Scout" }}
        state="queued"
        after="Atlas"
        onStartNow={onStartNow}
        removeLabel="Remove Scout"
      />
      <ContributorRow
        data-testid="unnamed"
        who={{ kind: "agent", face: scout, name: "Orbit" }}
        state="queued"
        removeLabel="Remove Orbit"
      />
      <ContributorRow
        data-testid="working"
        who={{ kind: "agent", face: scout, name: "Vega" }}
        state="working"
        onStartNow={onStartNow}
        removeLabel="Remove Vega"
      />
    </div>,
  );
  const row = (id: string) =>
    screen.container.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
  expect(slot(row("named"), "contributor-row-queue")!.textContent).toBe(
    "After AtlasStart now",
  );
  expect(slot(row("unnamed"), "contributor-row-queue")!.textContent).toBe(
    "After the agent before it",
  );
  // Start now is for a queued agent only.
  expect(slot(row("working"), "contributor-row-start")).toBeNull();
  await page.getByRole("button", { name: "Start now" }).click();
  expect(onStartNow).toHaveBeenCalledTimes(1);

  await screen.rerender(
    <ContributorRow
      who={{ kind: "agent", face: scout, name: "Scout" }}
      state="queued"
      after="Atlas"
      onStartNow={onStartNow}
      onRemove={() => {}}
      removeLabel="Remove Scout"
      pending="start"
    />,
  );
  const busy = slot(screen.container, "contributor-row")!;
  expect(busy.getAttribute("aria-busy")).toBe("true");
  const start = slot(busy, "contributor-row-start")!;
  expect(start.querySelector("[data-slot=text-spinner]")).not.toBeNull();
  expect(start.getAttribute("aria-disabled")).toBe("true");
});

test("summary: the most urgent badge first, each agent's words, nothing under two agents", async () => {
  const screen = await render(
    <div>
      <ContributorSummary
        items={[
          { name: "Scout", state: "working" },
          { name: "Atlas", state: "queued" },
          { name: "Orbit", state: "needs-you" },
        ]}
      />
      <ContributorSummary items={[{ name: "Vega", state: "working" }]} />
    </div>,
  );
  const lines = screen.container.querySelectorAll<HTMLElement>(
    "[data-slot=contributor-summary]",
  );
  expect(lines).toHaveLength(1);
  expect(lines[0]!.dataset.state).toBe("needs-you");
  expect(slot(lines[0]!, "agent-state-badge")!.dataset.state).toBe("needs-you");
  expect(
    [...lines[0]!.querySelectorAll("[data-slot=contributor-summary-item]")].map(
      (item) => item.textContent,
    ),
  ).toEqual(["Scout is working,", "Atlas is queued,", "Orbit needs you"]);
  await expectNoA11yViolations(screen.container);
});
