import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import type { AddressValue } from "@/lib/contact-values";
import { AddressInput } from "./address-input";

test("a new address starts in the default country; the postal code is named as the country names it", async () => {
  let latest: AddressValue | undefined;
  function Harness() {
    const [value, setValue] = React.useState<AddressValue | undefined>();
    latest = value;
    return (
      <AddressInput value={value} onChange={setValue} defaultCountry="IN" />
    );
  }
  const screen = await render(<Harness />);
  await expect.element(screen.getByLabelText("PIN code")).toBeInTheDocument();
  await screen.getByLabelText("City").click();
  await userEvent.keyboard("Pune");
  expect(latest).toEqual({ lines: [], country: "IN", city: "Pune" });
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("a US address asks for a ZIP code", async () => {
  const screen = await render(
    <AddressInput
      value={{ lines: ["500 Congress Ave"], city: "Austin", country: "US" }}
      onChange={() => {}}
    />,
  );
  await expect.element(screen.getByLabelText("ZIP code")).toBeInTheDocument();
});

test("the country field shows the country's name, not the object", async () => {
  const screen = await render(
    <AddressInput
      value={{ lines: [], city: "Austin", country: "US" }}
      onChange={() => {}}
    />,
  );
  const country = screen.getByRole("combobox");
  await expect.element(country).toHaveValue("United States");
  expect((country.element() as HTMLInputElement).value).not.toContain("{");
});
