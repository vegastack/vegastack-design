import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { PersonAvatar } from "./person-avatar";
import {
  AgentName,
  agentOf,
  NoNameCards,
  PersonHoverCard,
  PersonHoverCardProvider,
  PersonName,
  type Agent,
} from "./person-hover-card";
import { AgentCard, PersonCard } from "./person-card";

test('trigger="name" renders the name as an inline text button that opens the card', async () => {
  const screen = await render(
    <p>
      <PersonHoverCard
        person={{ name: "Asha Rao", email: "asha@acme.com" }}
        trigger="name"
      >
        Asha Rao
      </PersonHoverCard>{" "}
      commented
    </p>,
  );
  const name = screen.getByRole("button", { name: "Asha Rao" });
  await expect
    .element(name)
    .toHaveAttribute("data-slot", "person-hover-card-name");
  await name.click();
  await expect.element(screen.getByText("asha@acme.com")).toBeVisible();
  await expectNoA11yViolations(screen.container);
});

test("PersonHoverCardProvider draws the host's card for the people it knows, PersonCard otherwise", async () => {
  const screen = await render(
    <PersonHoverCardProvider
      value={{
        card: (p, close) =>
          p.id === "c1" ? (
            <button type="button" onClick={close}>
              Agent card for {p.name}
            </button>
          ) : null,
      }}
    >
      <PersonHoverCard
        person={{
          id: "c1",
          name: "Claude Code",
          kind: "agent",
          forPerson: { name: "Asha" },
        }}
        trigger="name"
      >
        Claude Code
      </PersonHoverCard>{" "}
      <PersonHoverCard
        person={{ name: "Asha Rao", email: "asha@acme.com" }}
        trigger="name"
      >
        Asha Rao
      </PersonHoverCard>
    </PersonHoverCardProvider>,
  );
  await screen.getByRole("button", { name: "Claude Code" }).click();
  const custom = page.getByRole("button", {
    name: "Agent card for Claude Code",
  });
  await expect.element(custom).toBeVisible();
  await custom.click();
  await expect.element(custom).not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Asha Rao" }).click();
  await expect.element(page.getByText("asha@acme.com")).toBeVisible();
});

test("PersonCard: the email copies, the groups as text, and while away until when and who to go to", async () => {
  const screen = await render(
    <PersonCard
      person={{
        id: "u1",
        name: "Asha Rao",
        email: "asha@acme.com",
        groups: [
          { id: "g1", name: "Sales" },
          { id: "g2", name: "Design" },
        ],
        away: {
          until: "2026-12-12",
          goTo: [
            { id: "u2", name: "Anil Shah", label: "Quotes" },
            { id: "u3", name: "Dev Menon", label: null },
          ],
        },
      }}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Copy asha@acme.com" }))
    .toBeVisible();
  const slot = (name: string) =>
    screen.container.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  expect(slot("person-card-groups")!.textContent).toBe("Sales · Design");
  const away = slot("person-card-away")!;
  expect(away.textContent).toContain("Away until Sat 12 Dec");
  expect([...away.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
    "Anil Shah · Quotes",
    "Dev Menon",
  ]);
  await expectNoA11yViolations(screen.container);
});

test("PersonCard: someone who left reads Inactive, with no groups or Away", async () => {
  const screen = await render(
    <PersonCard
      person={{
        name: "Ravi Kumar",
        status: "inactive",
        groups: [{ id: "g1", name: "Sales" }],
        away: { until: "2026-12-12", goTo: [] },
      }}
    />,
  );
  const slot = (name: string) =>
    screen.container.querySelector(`[data-slot="${name}"]`);
  expect(slot("person-card-inactive")!.textContent).toBe("Inactive");
  expect(slot("person-card-groups")).toBeNull();
  expect(slot("person-card-away")).toBeNull();
});

test("NoNameCards makes every name inside it plain text", async () => {
  const screen = await render(
    <a href="#task">
      <NoNameCards>
        <PersonName person={{ id: "u1", name: "Asha Rao" }} />
      </NoNameCards>
    </a>,
  );
  expect(screen.container.querySelector("button")).toBeNull();
  await expect
    .element(screen.getByRole("link", { name: "Asha Rao" }))
    .toBeVisible();
  await expectNoA11yViolations(screen.container);
});

test("card replaces the card's body; an avatar trigger is named by the person", async () => {
  const screen = await render(
    <PersonHoverCard
      person={{ id: "u1", name: "Asha Rao" }}
      card={(close) => (
        <button type="button" onClick={close}>
          Asha's own card
        </button>
      )}
    >
      <PersonAvatar person={{ name: "Asha Rao" }} />
    </PersonHoverCard>,
  );
  await screen.getByRole("button", { name: "Asha Rao" }).click();
  const custom = page.getByRole("button", { name: "Asha's own card" });
  await expect.element(custom).toBeVisible();
  await custom.click();
  await expect.element(custom).not.toBeInTheDocument();
});

/* AgentName and AgentCard */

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
