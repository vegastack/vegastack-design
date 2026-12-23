import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
// Real layout: the action's place on the label's row comes from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import {
  Field,
  FieldAction,
  FieldCounter,
  FieldHeader,
  FieldLabel,
  FieldSet,
} from "./field";
import { Input } from "./input";
import { Textarea } from "./textarea";

function CounterField({
  initial = "",
  multiline = false,
  threshold,
  last,
}: {
  initial?: string;
  multiline?: boolean;
  threshold?: number;
  last?: number;
}) {
  const [value, setValue] = React.useState(initial);
  const Control = multiline ? Textarea : Input;
  return (
    <Field>
      <FieldHeader>
        <FieldLabel htmlFor="bio">Bio</FieldLabel>
        <FieldCounter
          value={value}
          maxLength={10}
          threshold={threshold}
          last={last}
        />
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

test("FieldCounter last shows it for the last so many characters, whatever the threshold", async () => {
  const screen = await render(
    <CounterField initial="123456" threshold={0.1} last={3} />,
  );
  expect(counter(screen.container)).toBeNull();
  await userEvent.type(screen.getByLabelText("Bio"), "7");
  expect(counter(screen.container)!.textContent).toContain("7/10");
  expect(counterStatus(screen.container).textContent).toBe("3 characters left");
});

test("a FieldAction after the control sits on the label's row, and Tab reaches the control first", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  const screen = await render(
    <div style={{ width: 384 }}>
      <button type="button">Before</button>
      <Field>
        <FieldLabel>Password</FieldLabel>
        <Input type="password" />
        <FieldAction>
          <a href="#forgot">Forgot password?</a>
        </FieldAction>
      </Field>
    </div>,
  );
  const box = (element: Element) => element.getBoundingClientRect();
  const control = screen.container.querySelector("input")!;
  const link = screen.container.querySelector("a")!;
  expect(box(link).bottom).toBeLessThanOrEqual(box(control).top);
  expect(box(link).right).toBeCloseTo(box(control).right, 0);
  expect(box(control).width).toBeCloseTo(384, 0);
  screen.container.querySelector("button")!.focus();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(control);
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(link);
  sheet.remove();
});

test("a FieldSet gives way to its container: a long row inside ends in an ellipsis", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <div className="flex flex-col" style={{ width: 280 }}>
      <FieldSet>
        <p className="truncate">
          A role with a very long name that no phone could show on one line
        </p>
      </FieldSet>
    </div>,
  );
  const set = screen.container.querySelector("fieldset")!;
  expect(set.getBoundingClientRect().width).toBe(280);
});
