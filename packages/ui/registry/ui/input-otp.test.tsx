import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "./input-otp";

/**
 * `OTPInput`'s props are a union over `render` vs `children`, so a `Partial<...>` spread widens to
 * "either branch" and stops assigning. The fixture therefore takes the handful of props these tests
 * actually vary, each explicitly typed.
 */
function Six(props: {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <InputOTP maxLength={6} aria-label="Code" {...props}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}

const slots = (screen: { container: HTMLElement }) =>
  screen.container.querySelectorAll('[data-slot="input-otp-slot"]');

test("typing fills the slots in order (Usage)", async () => {
  const screen = await render(<Six />);
  const input = screen.container.querySelector("input") as HTMLInputElement;
  await userEvent.fill(input, "123");
  expect(slots(screen)[0]?.textContent).toBe("1");
  expect(slots(screen)[2]?.textContent).toBe("3");
});

test("a pattern rejects characters it does not accept (Pattern, Four Digits)", async () => {
  const screen = await render(
    <InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS} aria-label="PIN">
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>,
  );
  const input = screen.container.querySelector("input") as HTMLInputElement;
  input.focus();
  // `fill` sets the whole value at once, which the pattern rejects wholesale; typing is what the
  // filter is written for, and what a person does.
  await userEvent.keyboard("12ab");
  expect(input.value).toBe("12");
});

test("an alphanumeric pattern accepts letters (Alphanumeric)", async () => {
  const screen = await render(
    <InputOTP
      maxLength={4}
      pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
      aria-label="Code"
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>,
  );
  const input = screen.container.querySelector("input") as HTMLInputElement;
  input.focus();
  await userEvent.keyboard("a1b2");
  expect(input.value).toBe("a1b2");
});

test("a controlled field reports every change (Controlled)", async () => {
  let value = "";
  const screen = await render(
    <Six value={value} onChange={(next: string) => (value = next)} />,
  );
  const input = screen.container.querySelector("input") as HTMLInputElement;
  await userEvent.fill(input, "12");
  expect(value).toBe("12");
});
