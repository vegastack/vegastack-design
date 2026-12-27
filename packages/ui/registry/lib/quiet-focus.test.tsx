import "../../test/geometry.css";
import * as React from "react";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { SearchableSelect } from "../ui/searchable-select";

const items = ["Chennai", "Pune"];

function City() {
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <SearchableSelect
      aria-label="City"
      items={items}
      itemToKey={(item) => item}
      itemToStringLabel={(item) => item}
      value={value}
      onValueChange={setValue}
    />
  );
}
const tint = (element: Element) =>
  (element as HTMLElement).style.getPropertyValue("--state-focus");

test("a pick with a pointer leaves no focus tint on the field, and the next key brings it back", async () => {
  const screen = await render(<City />);
  const field = screen.getByRole("combobox", { name: "City" });
  await field.click();
  await screen.getByRole("option", { name: "Pune" }).click();
  await expect.element(field).toHaveFocus();
  expect(tint(field.element())).toBe("transparent");
  await userEvent.keyboard("{Shift}");
  expect(tint(field.element())).toBe("");
});

test("a pick with the keyboard keeps the tint", async () => {
  const screen = await render(<City />);
  const field = screen.getByRole("combobox", { name: "City" });
  (field.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("option", { name: "Pune" }))
    .toBeVisible();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await expect.element(field).toHaveFocus();
  expect(tint(field.element())).toBe("");
});
