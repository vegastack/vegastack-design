import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ContactValue } from "./contact-value";

test("a phone links with its extension; its actions are Call, WhatsApp and Copy", async () => {
  const screen = await render(
    <ContactValue
      kind="phone"
      value={{ e164: "+919876543210", ext: "12" }}
      homeCountry="IN"
      label="Work"
    />,
  );
  const link = screen.container.querySelector(
    '[data-slot="contact-value-link"]',
  )!;
  expect(link.getAttribute("href")).toBe("tel:+919876543210;ext=12");
  expect(link.textContent).toBe("098765 43210 ext. 12");
  await expect
    .element(screen.getByRole("link", { name: "Call" }))
    .toHaveAttribute("href", "tel:+919876543210;ext=12");
  await expect
    .element(screen.getByRole("link", { name: "WhatsApp" }))
    .toHaveAttribute("href", "https://wa.me/919876543210");
  await expect
    .element(screen.getByRole("button", { name: "Copy" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("actions show only on hover or focus; Do not contact keeps Copy alone", async () => {
  const screen = await render(
    <ContactValue kind="email" value="asha@studio.in" doNotContact />,
  );
  const actions = screen.container.querySelector<HTMLElement>(
    '[data-slot="contact-value-actions"]',
  )!;
  expect(getComputedStyle(actions).opacity).toBe("0");
  expect(screen.container.querySelector('a[aria-label="Email"]')).toBeNull();
  // The value itself is no mailto link either.
  expect(screen.container.querySelector('a[href^="mailto:"]')).toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Copy" }))
    .toBeInTheDocument();
});

test("an address's local part can't add headers to its mailto link", async () => {
  const screen = await render(
    <ContactValue kind="email" value="a?bcc=x@studio.in" />,
  );
  const link = screen.container.querySelector(
    '[data-slot="contact-value-link"]',
  )!;
  expect(link.getAttribute("href")).toBe("mailto:a%3Fbcc%3Dx@studio.in");
});

test("a number that needs repair shows its text, the badge and Repair", async () => {
  const onRepair = vi.fn();
  const screen = await render(
    <ContactValue
      kind="phone"
      value={{ e164: "020-6745-22" }}
      needsRepair={{ text: "020-6745-22", onRepair }}
    />,
  );
  await expect.element(screen.getByText("Needs repair")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Repair" }).click();
  expect(onRepair).toHaveBeenCalled();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
