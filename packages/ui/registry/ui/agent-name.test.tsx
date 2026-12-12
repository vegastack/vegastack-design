import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { AgentCard, AgentName, agentOf, type Agent } from "./agent-name";

const scout: Agent = {
  id: "a1",
  name: "Scout",
  face: null,
  status: "active",
  description: "Finds follow-ups in meetings.",
  maintainers: [{ id: "u1", name: "Asha Rao" }],
  canOpen: true,
  href: "/agents/a1",
};
const manoj = { id: "m1", name: "Manoj", email: "manoj@acme.com" };

const openLinks = () =>
  document.querySelectorAll('[data-slot="agent-card-open"]');

test("AgentName opens its AgentCard: what it does, its Maintainers and Open agent", async () => {
  const screen = await render(
    <p>
      <AgentName agent={scout} /> replied
    </p>,
  );
  const trigger = screen.getByRole("button", { name: /^Scout ?, agent$/ });
  await expect
    .element(trigger)
    .toHaveAttribute("data-slot", "name-card-trigger");
  await expectNoA11yViolations(screen.container);
  await trigger.click();
  await expect
    .element(page.getByText("Finds follow-ups in meetings."))
    .toBeVisible();
  await expect
    .element(page.getByRole("link", { name: "Open agent" }))
    .toHaveAttribute("href", "/agents/a1");
  // A Maintainer inside the card is text: the card is the action.
  const maintainers = document.querySelector(
    '[data-slot="agent-card-maintainers"]',
  )!;
  expect(maintainers.textContent).toBe("Maintainers Asha Rao");
  expect(maintainers.querySelector("button")).toBeNull();
});

test('"Scout, for Manoj" is two names, each opening its own card', async () => {
  const screen = await render(<AgentName agent={scout} forPerson={manoj} />);
  expect(
    screen.container.querySelector('[data-slot="agent-name-for"]')!.textContent,
  ).toBe(", for Manoj");
  await expect
    .element(screen.getByRole("button", { name: /^Scout ?, agent$/ }))
    .toBeVisible();
  await screen.getByRole("button", { name: "Manoj" }).click();
  await expect.element(page.getByText("manoj@acme.com")).toBeVisible();
  expect(document.querySelector('[data-slot="person-card"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="agent-card"]')).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a removed agent reads Removed, and its card says so without Open agent", async () => {
  const removed = agentOf({
    id: "a2",
    name: "Nightly digest",
    kind: "agent",
    status: "inactive",
  });
  expect(removed.status).toBe("removed");
  const screen = await render(
    <AgentName
      agent={{ ...removed, canOpen: true, href: "/agents/a2" }}
      variant="row"
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="agent-name-removed"]')!
      .textContent,
  ).toBe("Removed");
  await screen
    .getByRole("button", { name: /^Nightly digest ?, agent$/ })
    .click();
  await expect.element(page.getByText("This agent was removed.")).toBeVisible();
  expect(openLinks()).toHaveLength(0);
  await expectNoA11yViolations(screen.container);
});

test("AgentCard: Open agent only when canOpen is true; a placeholder while it is unknown", async () => {
  const onOpenAgent = vi.fn();
  const screen = await render(
    <div>
      <div data-testid="open">
        <AgentCard
          agent={{ ...scout, href: undefined }}
          onOpenAgent={onOpenAgent}
        />
      </div>
      <div data-testid="closed">
        <AgentCard agent={{ ...scout, canOpen: false }} />
      </div>
      <div data-testid="loading">
        <AgentCard agent={{ ...scout, canOpen: undefined }} />
      </div>
    </div>,
  );
  const part = (id: string) =>
    screen.container.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
  await screen.getByRole("button", { name: "Open agent" }).click();
  expect(onOpenAgent).toHaveBeenCalledTimes(1);
  expect(
    part("closed").querySelector('[data-slot="agent-card-open"]'),
  ).toBeNull();
  expect(
    part("closed").querySelector('[data-slot="agent-card-description"]'),
  ).toBeNull();
  const loading = part("loading");
  expect(loading.querySelector('[data-slot="skeleton-text"]')).not.toBeNull();
  expect(loading.querySelector('[data-slot="agent-card-open"]')).toBeNull();
  expect(
    loading.querySelector('[data-slot="agent-card-description"]'),
  ).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("an agent with no id is its name, with no card", async () => {
  const screen = await render(<AgentName agent={{ ...scout, id: null }} />);
  expect(screen.container.querySelector("button")).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="agent-name"]')!.textContent,
  ).toBe("Scout, agent");
});
