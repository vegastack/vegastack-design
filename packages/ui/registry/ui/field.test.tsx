import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { Field, FieldCounter, FieldHeader, FieldLabel } from "./field";
import { Input } from "./input";
import { Textarea } from "./textarea";

function CounterField({
  initial = "",
  multiline = false,
  threshold,
}: {
  initial?: string;
  multiline?: boolean;
  threshold?: number;
}) {
  const [value, setValue] = React.useState(initial);
  const Control = multiline ? Textarea : Input;
  return (
    <Field>
      <FieldHeader>
        <FieldLabel htmlFor="bio">Bio</FieldLabel>
        <FieldCounter value={value} maxLength={10} threshold={threshold} />
      </FieldHeader>
      <Control
        id="bio"
        maxLength={10}
        value={value}
        onChange={(
          event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>,
        ) => setValue(event.target.value)}
      />
    </Field>
  );
}

const counter = (root: ParentNode) =>
  root.querySelector<HTMLElement>('[data-slot="field-counter"]');
const counterStatus = (root: ParentNode) =>
  root.querySelector<HTMLElement>('[data-slot="field-counter-status"]')!;

test("FieldCounter announces only when it crosses a threshold, never per keystroke", async () => {
  const screen = await render(<CounterField initial="12345" />);
  const control = screen.getByLabelText("Bio");
  const status = counterStatus(screen.container);
  expect(status.getAttribute("aria-live")).toBe("polite");
  expect(status.textContent).toBe("");
  await userEvent.type(control, "678");
  expect(status.textContent).toBe("2 characters left");
  // Another keystroke inside the same band changes the visible count, not the announcement.
  await userEvent.type(control, "9");
  expect(counter(screen.container)!.textContent).toContain("9/10");
  expect(status.textContent).toBe("2 characters left");
  await userEvent.type(control, "0");
  expect(status.textContent).toBe("Character limit reached");
  await userEvent.type(
    control,
    "{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}",
  );
  expect(counter(screen.container)).toBeNull();
  expect(status.textContent).toBe("");
});
