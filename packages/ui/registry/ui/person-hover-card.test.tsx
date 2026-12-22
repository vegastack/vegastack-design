import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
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
