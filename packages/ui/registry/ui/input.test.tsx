import "../../test/geometry.css"; // compiled Tailwind + token theme
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { fieldWiringTests } from "../../test/field-wiring";
import { Input } from "./input";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

/** True when a computed box-shadow paints nothing: `none`, or only Tailwind's transparent layers. */
function paintsNoShadow(value: string) {
  return (
    value === "none" ||
    value
      .split(/,\s*(?![^()]*\))/)
      .every((layer) => layer.startsWith("rgba(0, 0, 0, 0)"))
  );
}

/** The chrome string the component renders, read off a mounted element. */
async function classesOf(element: HTMLElement) {
  return element.className;
}

test("renders a native input carrying data-slot", async () => {
  const screen = await render(<Input aria-label="Email" />);
  const input = screen.getByRole("textbox", { name: "Email" });
  await expect.element(input).toBeInTheDocument();
  await expect.element(input).toHaveAttribute("data-slot", "input");
  expect((input.element() as HTMLInputElement).tagName).toBe("INPUT");
});

test("the type prop reaches the element (Usage, File)", async () => {
  const screen = await render(
    <div>
      <Input aria-label="Email" type="email" />
      <Input aria-label="Picture" type="file" />
    </div>,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Email" }))
    .toHaveAttribute("type", "email");
  const file =
    screen.container.querySelector<HTMLInputElement>('input[type="file"]');
  expect(file).not.toBeNull();
  expect(file?.getAttribute("data-slot")).toBe("input");
});

test("typing updates the value (Basic)", async () => {
  const screen = await render(<Input aria-label="Username" />);
  const input = screen.getByRole("textbox", { name: "Username" });
  await userEvent.fill(input, "max");
  expect((input.element() as HTMLInputElement).value).toBe("max");
});

test("Field wires the label, description and error (Field, Field Group)", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" aria-invalid />
      <FieldDescription>We never share it.</FieldDescription>
      <FieldError>Enter a valid email address.</FieldError>
    </Field>,
  );
  const input = screen.getByRole("textbox", { name: "Email" });
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(screen.getByText("Enter a valid email address."))
    .toBeInTheDocument();
});

test("required and disabled reach the element (Required, Disabled)", async () => {
  const screen = await render(
    <div>
      <Input aria-label="Required" required />
      <Input aria-label="Disabled" disabled />
    </div>,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Required" }))
    .toBeRequired();
  await expect
    .element(screen.getByRole("textbox", { name: "Disabled" }))
    .toBeDisabled();
});

test("FOC-1/FOC-6: the recipe carries no focus glow", async () => {
  const screen = await render(<Input aria-label="Email" />);
  const classes = await classesOf(
    screen.getByRole("textbox", { name: "Email" }).element() as HTMLElement,
  );
  expect(classes).not.toMatch(/ring-3|ring-\[3px\]|ring-ring\/\d+/);
  expect(classes).not.toContain("focus-visible:ring-");
  expect(classes).not.toContain("focus-visible:border-ring");
  expect(classes).not.toContain("aria-invalid:ring-destructive");
});

test("FOC-3/FOC-14: focus darkens the border subtly with an ease, with outline-hidden not outline-none", async () => {
  const screen = await render(<Input aria-label="Email" />);
  const classes = await classesOf(
    screen.getByRole("textbox", { name: "Email" }).element() as HTMLElement,
  );
  // Text entry's one focus cue: a subtle darker border, guarded so invalid wins, eased in.
  expect(classes.match(/\S*focus\S*:border-\S+/g)).toEqual([
    "focus:not-aria-invalid:not-read-only:not-[[type=file]]:border-input-focus",
  ]);
  expect(classes).toContain("duration-quick");
  expect(classes).toContain("ease-standard");
  expect(classes).toContain("outline-hidden");
  expect(classes).not.toMatch(/(?:^|\s)outline-none(?:\s|$)/);
});

test("FOC-16: a focused field draws no ring or glow, valid or invalid", async () => {
  const screen = await render(
    <div>
      <Input aria-label="Email" />
      <Input aria-label="Phone" aria-invalid />
    </div>,
  );
  for (const name of ["Email", "Phone"]) {
    const input = screen
      .getByRole("textbox", { name })
      .element() as HTMLElement;
    input.focus();
    expect(document.activeElement).toBe(input);
    expect(input.className).not.toContain("halo");
    expect(paintsNoShadow(getComputedStyle(input).boxShadow)).toBe(true);
  }
});

test("FOC-16: hovering an invalid field keeps its destructive border", async () => {
  const screen = await render(
    <div>
      <Input aria-label="Email" />
      <Input aria-label="Phone" aria-invalid />
    </div>,
  );
  const valid = screen
    .getByRole("textbox", { name: "Email" })
    .element() as HTMLElement;
  const invalid = screen
    .getByRole("textbox", { name: "Phone" })
    .element() as HTMLElement;
  const rest = getComputedStyle(invalid).borderTopColor;
  // The styles are loaded: the invalid border differs from a valid field's at rest.
  expect(rest).not.toBe(getComputedStyle(valid).borderTopColor);
  await userEvent.hover(invalid);
  await new Promise((resolve) => setTimeout(resolve, 400)); // past the 150ms border ease
  expect(getComputedStyle(invalid).borderTopColor).toBe(rest);
  expect(valid.className).toContain(
    "hover:not-read-only:not-aria-invalid:border-input-hover",
  );
});

test("FOC-14: the invalid border holds while the control is focused", async () => {
  const screen = await render(<Input aria-label="Email" aria-invalid />);
  const classes = await classesOf(
    screen.getByRole("textbox", { name: "Email" }).element() as HTMLElement,
  );
  expect(classes).toContain("aria-invalid:border-destructive");
  expect(classes).not.toContain("not-focus:");
});

test("FRM-4: the recipe never removes pointer events from a disabled input", async () => {
  const screen = await render(<Input aria-label="Email" disabled />);
  const classes = await classesOf(
    screen.getByRole("textbox", { name: "Email" }).element() as HTMLElement,
  );
  expect(classes).not.toContain("disabled:pointer-events-none");
  // Base UI's Input has no `focusableWhenDisabled`, so the NATIVE attribute stays: this is the
  // pointer half of FRM-4 only, and the docs page says so.
  expect(
    (
      screen
        .getByRole("textbox", { name: "Email" })
        .element() as HTMLInputElement
    ).disabled,
  ).toBe(true);
});

test("no a11y violations — rest", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="a11y-rest">Email</FieldLabel>
      <Input id="a11y-rest" />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel htmlFor="a11y-invalid">Email</FieldLabel>
      <Input id="a11y-invalid" aria-invalid />
      <FieldError>Enter a valid email address.</FieldError>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — disabled", async () => {
  const screen = await render(
    <Field data-disabled>
      <FieldLabel htmlFor="a11y-disabled">Email</FieldLabel>
      <Input id="a11y-disabled" disabled />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — filled", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="a11y-filled">Email</FieldLabel>
      <Input id="a11y-filled" defaultValue="name@example.com" />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

/* API-26 — no hunk: Base UI's Input IS `Field.Control`, so it reads the Field with no code */

test("API-26 (engine): inside a Field the input is labelled, described and invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" />
      <FieldDescription>We never share it.</FieldDescription>
      <FieldError>Enter a valid email.</FieldError>
    </Field>,
  );
  const input = screen.getByRole("textbox", { name: "Email" });
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect.element(input).toHaveAccessibleDescription(/We never share it/);
  await expect
    .element(input)
    .toHaveAccessibleDescription(/Enter a valid email/);
});

test("no a11y violations — automatic Field wiring, valid", async () => {
  const screen = await render(
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" />
      <FieldDescription>We never share it.</FieldDescription>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — automatic Field wiring, invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" />
      <FieldError>Enter a valid email.</FieldError>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

fieldWiringTests({
  name: "Input",
  render: (props) => <Input {...props} />,
  find: (screen, name) => screen.getByRole("textbox", { name }),
});

test("FRM-17: credential={false} keeps password managers off a name field; autoComplete still wins", async () => {
  const screen = await render(
    <>
      <Input aria-label="Table name" credential={false} />
      <Input aria-label="Email" credential={false} autoComplete="email" />
      <Input aria-label="Plain" />
    </>,
  );
  const name = screen.getByRole("textbox", { name: "Table name" }).element();
  expect(name.getAttribute("autocomplete")).toBe("off");
  expect(name.hasAttribute("data-1p-ignore")).toBe(true);
  expect(name.getAttribute("data-lpignore")).toBe("true");
  expect(name.hasAttribute("data-bwignore")).toBe(true);
  expect(
    screen
      .getByRole("textbox", { name: "Email" })
      .element()
      .getAttribute("autocomplete"),
  ).toBe("email");
  expect(
    screen
      .getByRole("textbox", { name: "Plain" })
      .element()
      .hasAttribute("data-1p-ignore"),
  ).toBe(false);
});
