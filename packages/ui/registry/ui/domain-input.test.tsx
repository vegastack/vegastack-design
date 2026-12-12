import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { DomainInput } from "./domain-input";

function Harness() {
  const [value, setValue] = React.useState("");
  return <DomainInput aria-label="Domain" value={value} onChange={setValue} />;
}

test("a URL is reduced to its domain in place; a free mail domain is refused", async () => {
  const screen = await render(<Harness />);
  const input = screen.getByRole("textbox", { name: "Domain" });
  await input.click();
  await userEvent.keyboard("https://www.ABC.in/about/{Enter}");
  await expect.element(input).toHaveValue("abc.in");
  await userEvent.clear(input);
  await userEvent.keyboard("www.gmail.com{Enter}");
  await expect
    .element(
      screen.getByText(
        "gmail.com is a free mail domain, so it can't identify a company.",
      ),
    )
    .toBeInTheDocument();
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
