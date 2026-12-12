import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { MultiValueField, type MultiValueItem } from "./multi-value-field";

type Email = MultiValueItem & { text: string };

test("the primary is first; Make primary and Remove are in the row's menu", async () => {
  const onMakePrimary = vi.fn();
  const onRemove = vi.fn();
  const items: Email[] = [
    { id: "b", primary: false, text: "b@studio.in" },
    { id: "a", primary: true, text: "a@studio.in" },
  ];
  const screen = await render(
    <MultiValueField
      items={items}
      renderValue={(item) => <span>{item.text}</span>}
      onAdd={() => {}}
      onRemove={onRemove}
      onMakePrimary={onMakePrimary}
      addLabel="Add email"
    />,
  );
  const rows = screen.container.querySelectorAll(
    '[data-slot="multi-value-field-row"]',
  );
  expect(rows[0]?.textContent).toContain("a@studio.in");
  expect(rows[0]?.textContent).toContain("Primary");
  const menus = screen.getByRole("button", { name: "More actions" });
  await menus.nth(1).click();
  await screen.getByRole("menuitem", { name: "Make primary" }).click();
  expect(onMakePrimary).toHaveBeenCalledWith("b");
  await menus.nth(0).click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Make primary" }))
    .not.toBeInTheDocument();
  await screen.getByRole("menuitem", { name: "Remove" }).click();
  expect(onRemove).toHaveBeenCalledWith("a");
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("with no values one empty row is added; disabled shows no menu and no Add", async () => {
  const onAdd = vi.fn();
  const screen = await render(
    <>
      <MultiValueField
        items={[]}
        renderValue={() => null}
        onAdd={onAdd}
        onRemove={() => {}}
        onMakePrimary={() => {}}
        addLabel="Add phone"
      />
      <div data-testid="disabled">
        <MultiValueField
          items={[{ id: "a", primary: true }]}
          renderValue={() => <span>+91 98220 41234</span>}
          onAdd={() => {}}
          onRemove={() => {}}
          onMakePrimary={() => {}}
          addLabel="Add phone"
          disabled
        />
      </div>
    </>,
  );
  expect(onAdd).toHaveBeenCalledTimes(1);
  const disabled = screen.getByTestId("disabled").element();
  expect(
    disabled.querySelector('[data-slot="multi-value-field-actions"]'),
  ).toBeNull();
  expect(
    disabled.querySelector('[data-slot="multi-value-field-add"]'),
  ).toBeNull();
});
