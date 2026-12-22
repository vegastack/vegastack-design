/**
 * `login-01.test.tsx` — the sign-in form's behaviour: validation focuses the first empty field,
 * and the alert appears only after a failed submit.
 */

import { render } from "vitest-browser-react";
import { expect, test } from "vitest";

import { LoginForm } from "./components/login-form";

test("login-01 shows a FieldError per empty field and focuses the first", async () => {
  let calls = 0;
  const screen = await render(
    <LoginForm
      signIn={async () => {
        calls++;
      }}
    />,
  );
  await screen.getByRole("button", { name: "Sign in" }).click();

  const email = screen.getByLabelText("Email");
  const passwordField = screen.getByLabelText("Password");
  await expect.element(email).toHaveAttribute("aria-invalid", "true");
  await expect.element(passwordField).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(email)
    .toHaveAccessibleDescription("Enter your email address");
  await expect
    .element(passwordField)
    .toHaveAccessibleDescription("Enter your password");
  await expect.element(email).toHaveFocus();
  // A field problem is not a failed sign-in: no request, and no form-level alert.
  expect(calls).toBe(0);
  expect(document.querySelector('[data-slot="alert"]')).toBeNull();

  await email.fill("ada");
  await screen.getByRole("button", { name: "Sign in" }).click();
  await expect
    .element(email)
    .toHaveAccessibleDescription(
      "Enter an email address like name@example.com",
    );
});

test("a submit before the page is ready never puts the password in the address", async () => {
  const screen = await render(<LoginForm />);
  const form = screen
    .getByLabelText("Password")
    .element()
    .closest("form") as HTMLFormElement;
  expect(form.method).toBe("post");
});
