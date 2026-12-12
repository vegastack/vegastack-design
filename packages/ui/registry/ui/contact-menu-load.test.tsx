import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";

// The formatting module fails to load (its evaluation throws).
const load = vi.hoisted(() => ({ fail: true }));
vi.mock("@/lib/contact-values", async (importOriginal) => {
  const actual = await importOriginal<object>();
  const mocked = { ...actual };
  for (const key of Object.keys(actual))
    Object.defineProperty(mocked, key, {
      enumerable: true,
      get() {
        if (load.fail) {
          load.fail = false;
          throw new Error("chunk failed");
        }
        return (actual as Record<string, unknown>)[key];
      },
    });
  return mocked;
});

import { ContactMenu, type ContactMenuPhone } from "./contact-menu";

const PHONES: ContactMenuPhone[] = [
  { e164: "+919876543210", homeCountry: "IN" },
];

// A failed load is handled (an unhandled rejection fails the run) and the number reads as stored.
// The loader also forgets the failure so a later mount asks again; that half can't be shown here,
// since the browser caches a module whose evaluation threw.
test("a failed formatter load keeps the stored number, with the rejection handled", async () => {
  const screen = await render(<ContactMenu phones={PHONES} />);
  await screen.getByRole("button", { name: "Contact" }).click();
  await expect
    .element(page.getByRole("menuitem", { name: "Call" }))
    .toHaveAttribute("href", "tel:+919876543210");
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(load.fail).toBe(false);
  await expect
    .element(page.getByRole("menuitem", { name: "Copy +919876543210" }))
    .toBeVisible();
});
