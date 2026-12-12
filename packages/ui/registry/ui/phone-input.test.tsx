import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import type { PhoneResult } from "@/lib/contact-values";
import { PhoneInput, type PhoneInputValue } from "./phone-input";

function Harness({
  onCommit,
  initial = { text: "" },
}: {
  onCommit?: (result: PhoneResult) => void;
  initial?: PhoneInputValue;
}) {
  const [value, setValue] = React.useState<PhoneInputValue>(initial);
  return (
    <PhoneInput
      value={value}
      onChange={setValue}
      onCommit={onCommit}
      defaultCountry="IN"
    />
  );
}

test("a national number is read in the default country and formatted on blur", async () => {
  const onCommit = vi.fn();
  const screen = await render(<Harness onCommit={onCommit} />);
  const input = screen.getByRole("textbox", { name: "Phone number" });
  await input.click();
  await userEvent.keyboard("9876543210{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith({
    ok: true,
    e164: "+919876543210",
    country: "IN",
  });
  await expect.element(input).toHaveValue("098765 43210");
  await expect
    .element(screen.getByRole("button", { name: "Country: India +91" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("a typed + code picks the country; a refusal shows its words and marks the field", async () => {
  const screen = await render(<Harness />);
  const input = screen.getByRole("textbox", { name: "Phone number" });
  await input.click();
  await userEvent.keyboard("+971 50");
  await expect
    .element(
      screen.getByRole("button", {
        name: "Country: United Arab Emirates +971",
      }),
    )
    .toBeInTheDocument();
  await userEvent.clear(input);
  await userEvent.keyboard("12{Enter}");
  await expect
    .element(
      screen.getByText("This number is too short for United Arab Emirates."),
    )
    .toBeInTheDocument();
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("the country list searches by dial code", async () => {
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "Country: India +91" }).click();
  await userEvent.keyboard("+971");
  await expect
    .element(screen.getByRole("option", { name: /United Arab Emirates/ }))
    .toBeInTheDocument();
  await screen.getByRole("option", { name: /United Arab Emirates/ }).click();
  await expect
    .element(
      screen.getByRole("button", {
        name: "Country: United Arab Emirates +971",
      }),
    )
    .toBeInTheDocument();
});
