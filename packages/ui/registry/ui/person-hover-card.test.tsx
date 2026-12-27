import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { NoNameCards, PersonName } from "./person-hover-card";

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
