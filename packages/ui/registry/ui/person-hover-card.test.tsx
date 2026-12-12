import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  NoNameCards,
  PersonCard,
  PersonHoverCard,
  PersonHoverCardProvider,
} from "./person-hover-card";
import { PersonAvatar, PersonName } from "./person-avatar";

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
