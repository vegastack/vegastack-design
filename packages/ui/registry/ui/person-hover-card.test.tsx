import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeEach, expect, test } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { NoNameCards, PersonName } from "./person-hover-card";

// The pointer rests where the test file before this one left it, which can be on a name here, and
// its card then opens first. It starts in a far corner instead.
beforeEach(async () => {
  const corner = document.createElement("div");
  corner.style.cssText =
    "position:fixed;right:0;bottom:0;width:8px;height:8px;";
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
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
});

test("a lazy name is text until focus asks for its card, and focus moves onto the name", async () => {
  const screen = await render(
    <p>
      Made by <PersonName person={{ id: "u1", name: "Asha Rao" }} lazy />
    </p>,
  );
  expect(screen.container.querySelector("button")).toBeNull();
  await userEvent.tab();
  await expect
    .poll(() => document.activeElement?.getAttribute("data-slot"))
    .toBe("name-card-trigger");
});

test("one card is open at a time: the pointer's closes the keyboard's", async () => {
  const screen = await render(
    <p>
      {["Deal", "Invoice"].map((name) => (
        <HoverCard key={name}>
          <HoverCardTrigger href={`#${name}`} delay={0}>
            {name}
          </HoverCardTrigger>
          <HoverCardContent>About {name}</HoverCardContent>
        </HoverCard>
      ))}
    </p>,
  );
  await userEvent.tab();
  await expect.element(screen.getByText("About Deal")).toBeVisible();
  await userEvent.hover(screen.getByText("Invoice", { exact: true }));
  await expect.element(screen.getByText("About Invoice")).toBeVisible();
  await expect.element(screen.getByText("About Deal")).not.toBeInTheDocument();
});

test("a card that is mounted open or opened by its host closes the other too, and leaves when closed", async () => {
  const cards = (host: boolean | null) => (
    <p>
      <HoverCard>
        <HoverCardTrigger href="#deal" delay={0}>
          Deal
        </HoverCardTrigger>
        <HoverCardContent>About Deal</HoverCardContent>
      </HoverCard>
      {host === null ? null : (
        <HoverCard open={host}>
          <HoverCardTrigger href="#invoice">Invoice</HoverCardTrigger>
          <HoverCardContent>About Invoice</HoverCardContent>
        </HoverCard>
      )}
    </p>
  );
  const screen = await render(cards(null));
  await userEvent.tab();
  await expect.element(screen.getByText("About Deal")).toBeVisible();
  await screen.rerender(cards(true));
  await expect.element(screen.getByText("About Invoice")).toBeVisible();
  await expect.element(screen.getByText("About Deal")).not.toBeInTheDocument();
  await screen.rerender(cards(false));
  await expect
    .element(screen.getByText("About Invoice"))
    .not.toBeInTheDocument();
  await userEvent.hover(screen.getByText("Deal", { exact: true }));
  await expect.element(screen.getByText("About Deal")).toBeVisible();
});
