import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { CountryFlag } from "./country-flag";

test("a flag is drawn once its set loads, hidden from assistive technology", async () => {
  const screen = await render(<CountryFlag country="in" />);
  const flag = screen.container.querySelector('[data-slot="country-flag"]')!;
  expect(flag.getAttribute("aria-hidden")).toBe("true");
  expect(flag.getAttribute("data-country")).toBe("IN");
  await expect.poll(() => flag.querySelector("svg")).not.toBeNull();
  await expectNoA11yViolations(screen.container);
});
