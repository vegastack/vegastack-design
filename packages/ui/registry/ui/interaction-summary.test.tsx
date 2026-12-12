import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ConnectionsList,
  InteractionCounts,
  InteractionSummary,
  InteractionTiles,
  StrengthMeter,
} from "./interaction-summary";

const NOW = Date.parse("2026-12-12T10:00:00Z");

test("the tiles: first and last with type · teammate, next with its title; absent reads None", async () => {
  const screen = await render(
    <InteractionTiles
      first={{
        at: "2026-03-02T09:00:00Z",
        type: "Meeting",
        teammate: "Priya Shah",
      }}
      last={{ at: "2026-12-10T09:00:00Z", type: "Call", teammate: "Manoj K" }}
    />,
  );
  await expect.element(screen.getByText("First interaction")).toBeVisible();
  await expect.element(screen.getByText("Meeting · Priya Shah")).toBeVisible();
  await expect.element(screen.getByText("Call · Manoj K")).toBeVisible();
  const next = screen.container.querySelector('[data-tile="next"]')!;
  expect(next.textContent).toBe("Next activityNone");
  await expectNoA11yViolations(screen.container);
});

test("the counts strip lists the types above 0 in the order given", async () => {
  const screen = await render(
    <InteractionCounts
      total={19}
      byType={[
        { id: "c", name: "Call", count: 10 },
        { id: "w", name: "WhatsApp", count: 0 },
        { id: "n", name: "Note", count: 3 },
        { id: "d", name: "Showroom demo", count: 6 },
      ]}
    />,
  );
  const entries = [
    ...screen.container.querySelectorAll('[data-slot="interaction-count"]'),
  ].map((entry) => entry.textContent);
  expect(entries).toEqual(["Call10", "Note3", "Showroom demo6"]);
  await expect
    .element(screen.getByText("Interactions (90 days)"))
    .toBeVisible();
  await expectNoA11yViolations(screen.container);
});

test("Connections: the strongest first, its meter's word; none reads No interactions yet", async () => {
  const screen = await render(
    <ConnectionsList
      now={NOW}
      connections={[
        {
          id: "p",
          person: { name: "Priya Shah", hue: "blue" },
          count: 12,
          lastAt: "2026-12-09T10:00:00Z",
          strength: 5,
        },
        {
          id: "m",
          person: { name: "Manoj K", hue: "green" },
          count: 1,
          lastAt: "2026-11-12T10:00:00Z",
          strength: 2,
        },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("heading", { name: "Connections" }))
    .toBeVisible();
  const rows = screen.container.querySelectorAll('[data-slot="connection"]');
  expect(rows[0]!.textContent).toContain(
    "Strongest connection · 12 interactions · 3d ago",
  );
  expect(rows[1]!.textContent).not.toContain("Strongest");
  const meters = screen.getByRole("meter").all();
  expect(meters).toHaveLength(2);
  await expect
    .element(meters[0]!)
    .toHaveAttribute("aria-valuetext", "Very strong");
  await expect.element(meters[1]!).toHaveAttribute("aria-valuetext", "Weak");
  await expectNoA11yViolations(screen.container);
  await screen.rerender(<ConnectionsList connections={[]} />);
  await expect.element(screen.getByText("No interactions yet")).toBeVisible();
  expect(screen.container.querySelector("button")).toBeNull();
});

test("the meter fills level bars; the summary shows its skeleton while loading", async () => {
  const screen = await render(<StrengthMeter level={3} />);
  expect(screen.container.querySelectorAll("[data-filled]")).toHaveLength(3);
  await screen.rerender(
    <InteractionSummary loading total={0} byType={[]} connections={[]} />,
  );
  expect(
    screen.container.querySelector(
      '[data-slot="interaction-summary-skeleton"]',
    ),
  ).not.toBeNull();
});

test("each band's word, and focus or a tap shows it in the tooltip", async () => {
  const screen = await render(
    <p>
      {([1, 2, 3, 4, 5] as const).map((level) => (
        <StrengthMeter key={level} level={level} />
      ))}
    </p>,
  );
  const meters = screen.getByRole("meter").all();
  expect(meters.map((m) => m.element().getAttribute("aria-valuetext"))).toEqual(
    ["Very weak", "Weak", "Medium", "Strong", "Very strong"],
  );
  await userEvent.tab();
  await expect.element(meters[0]!).toHaveFocus();
  // Base UI's tooltip popup is visual-only (no role); the meter's valuetext is what's announced.
  const tip = () =>
    document.querySelector('[data-slot="tooltip-content"]')?.textContent;
  await expect.poll(() => tip()).toBe("Very weak");
  await userEvent.tab({ shift: true });
  await meters[3]!.click();
  await expect.poll(() => tip()).toBe("Strong");
  await expectNoA11yViolations(screen.container);
});
