import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ContactMenu } from "./contact-menu";

test("one number: Call and WhatsApp as links, with the extension in tel: only", async () => {
  const onAction = vi.fn();
  const screen = await render(
    <ContactMenu
      phones={[{ e164: "+919876543210", ext: "12", homeCountry: "IN" }]}
      emails={[{ address: "vikram@abc.in" }]}
      onAction={onAction}
    />,
  );
  await screen.getByRole("button", { name: "Contact" }).click();
  await expect
    .element(page.getByRole("menuitem", { name: "Call" }))
    .toHaveAttribute("href", "tel:+919876543210;ext=12");
  await expect
    .element(page.getByRole("menuitem", { name: "WhatsApp" }))
    .toHaveAttribute("href", "https://wa.me/919876543210");
  await expect
    .element(page.getByRole("menuitem", { name: "Email" }))
    .toHaveAttribute("href", "mailto:vikram@abc.in");
  // The formatter loads after mount: the copy item reads the national format with its extension.
  await expect
    .element(page.getByRole("menuitem", { name: "Copy 098765 43210 ext. 12" }))
    .toBeVisible();
  await page.getByRole("menuitem", { name: "Copy vikram@abc.in" }).click();
  expect(onAction).toHaveBeenCalledWith({
    kind: "copy",
    value: "vikram@abc.in",
  });
  await expectNoA11yViolations(document.body);
});

test("several numbers: a group per number headed by its label and number", async () => {
  const screen = await render(
    <ContactMenu
      phones={[
        { e164: "+919876543210", label: "Mobile", homeCountry: "IN" },
        { e164: "+912067452200", label: "Office", homeCountry: "IN" },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Contact" }).click();
  await expect.element(page.getByText("Mobile · 098765 43210")).toBeVisible();
  expect(page.getByRole("menuitem", { name: "Call" }).all()).toHaveLength(2);
});

test("Do not contact leaves only Copy; nothing to show renders nothing", async () => {
  const screen = await render(
    <ContactMenu
      phones={[{ e164: "+919876543210" }]}
      emails={[{ address: "vikram@abc.in" }]}
      doNotContact
    />,
  );
  await screen.getByRole("button", { name: "Contact" }).click();
  await expect
    .element(page.getByRole("menuitem", { name: "Copy vikram@abc.in" }))
    .toBeVisible();
  const items = page.getByRole("menuitem").all();
  expect(items).toHaveLength(2);
  for (const item of items)
    expect(item.element().textContent).toMatch(/^Copy /);
  await screen.rerender(<ContactMenu />);
  expect(screen.container.querySelector("button")).toBeNull();
});
