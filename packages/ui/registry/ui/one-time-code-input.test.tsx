import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Button } from "./button";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { OneTimeCodeInput } from "./one-time-code-input";

const paste = (input: HTMLInputElement, text: string) => {
  const clipboardData = new DataTransfer();
  clipboardData.setData("text/plain", text);
  input.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  );
};

test("a code pastes with the words and spaces around it, and completes once", async () => {
  const onComplete = vi.fn();
  const onValueChange = vi.fn();
  const screen = await render(
    <form>
      <OneTimeCodeInput
        aria-label="Code"
        name="code"
        onValueChange={onValueChange}
        onComplete={onComplete}
      />
    </form>,
  );
  const input = screen
    .getByRole("textbox", { name: "Code" })
    .element() as HTMLInputElement;
  input.focus();
  paste(input, "Your code is 123 456");
  await vi.waitFor(() => expect(onComplete).toHaveBeenCalledWith("123456"));
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenLastCalledWith("123456");
  // It submits as one value, and the phone's keyboard knows what to offer.
  expect(new FormData(input.form!).get("code")).toBe("123456");
  expect(input.autocomplete).toBe("one-time-code");
});

test("one field to a screen reader and the Tab key, with its Field's label, help and error", async () => {
  const screen = await render(
    <>
      <Field data-invalid>
        <FieldLabel>Code from your app</FieldLabel>
        <OneTimeCodeInput />
        <FieldDescription>It changes every 30 seconds.</FieldDescription>
        <FieldError>That code isn't right.</FieldError>
      </Field>
      <Button>Verify</Button>
    </>,
  );
  const input = screen.getByRole("textbox", { name: "Code from your app" });
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(input)
    .toHaveAccessibleDescription(/30 seconds.*isn't right/);
  await userEvent.tab();
  await expect.element(input).toHaveFocus();
  await userEvent.keyboard("12");
  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Verify" }))
    .toHaveFocus();
});
