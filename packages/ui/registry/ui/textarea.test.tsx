import "../../test/geometry.css"; // compiled Tailwind + token theme
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { fieldWiringTests } from "../../test/field-wiring";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

const classesOf = (screen: { container: HTMLElement }) =>
  (screen.container.querySelector('[data-slot="textarea"]') as HTMLElement)
    .className;

test("renders a native textarea carrying data-slot (Usage)", async () => {
  const screen = await render(<Textarea aria-label="Message" />);
  const textarea = screen.getByRole("textbox", { name: "Message" });
  await expect.element(textarea).toBeInTheDocument();
  await expect.element(textarea).toHaveAttribute("data-slot", "textarea");
  expect((textarea.element() as HTMLElement).tagName).toBe("TEXTAREA");
});

test("typing updates the value", async () => {
  const screen = await render(<Textarea aria-label="Message" />);
  const textarea = screen.getByRole("textbox", { name: "Message" });
  await userEvent.fill(textarea, "hello");
  expect((textarea.element() as HTMLTextAreaElement).value).toBe("hello");
});

test("it sizes to its content rather than to a rows attribute (Usage)", async () => {
  const screen = await render(<Textarea aria-label="Message" />);
  expect(classesOf(screen)).toContain("field-sizing-content");
  expect(classesOf(screen)).toContain("min-h-16");
});

test("Field wires the label and description (Field)", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="message">Message</FieldLabel>
      <FieldDescription>Enter your message below.</FieldDescription>
      <Textarea id="message" />
    </Field>,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Message" }))
    .toBeInTheDocument();
});

test("disabled reaches the element (Disabled)", async () => {
  const screen = await render(<Textarea aria-label="Message" disabled />);
  await expect
    .element(screen.getByRole("textbox", { name: "Message" }))
    .toBeDisabled();
});

test("aria-invalid reaches the element (Invalid)", async () => {
  const screen = await render(<Textarea aria-label="Message" aria-invalid />);
  await expect
    .element(screen.getByRole("textbox", { name: "Message" }))
    .toHaveAttribute("aria-invalid", "true");
});

test("it composes with a submit Button (Button)", async () => {
  let submits = 0;
  const screen = await render(
    <div className="grid gap-2">
      <Textarea aria-label="Message" />
      <Button onClick={() => (submits += 1)}>Send message</Button>
    </div>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(submits).toBe(1);
});

test("RTL: the control inherits direction from its container (RTL)", async () => {
  const screen = await render(
    <div dir="rtl">
      <Textarea aria-label="التعليقات" />
    </div>,
  );
  const textarea = screen
    .getByRole("textbox", { name: "التعليقات" })
    .element() as HTMLElement;
  expect(getComputedStyle(textarea).direction).toBe("rtl");
});

test("FOC-1/FOC-6: the recipe carries no focus glow", async () => {
  const screen = await render(<Textarea aria-label="Message" />);
  const classes = classesOf(screen);
  expect(classes).not.toMatch(/ring-3|ring-\[3px\]|ring-ring\/\d+/);
  expect(classes).not.toContain("focus-visible:ring-");
  expect(classes).not.toContain("focus-visible:border-ring");
  expect(classes).not.toContain("aria-invalid:ring-destructive");
});

test("FOC-3/FOC-14: focus darkens the border subtly with an ease, with outline-hidden not outline-none", async () => {
  const screen = await render(<Textarea aria-label="Message" />);
  const classes = classesOf(screen);
  // Text entry's one focus cue: a subtle darker border, guarded so invalid wins, eased in.
  expect(classes.match(/\S*focus\S*:border-\S+/g)).toEqual([
    "focus:not-aria-invalid:not-read-only:border-input-focus",
  ]);
  expect(classes).toContain("duration-quick");
  expect(classes).toContain("ease-standard");
  expect(classes).toContain("outline-hidden");
  expect(classes).not.toMatch(/(?:^|\s)outline-none(?:\s|$)/);
});

test("FOC-16: hovering an invalid textarea keeps its destructive border", async () => {
  const screen = await render(
    <div>
      <Textarea aria-label="Notes" />
      <Textarea aria-label="Reason" aria-invalid />
    </div>,
  );
  const valid = screen
    .getByRole("textbox", { name: "Notes" })
    .element() as HTMLElement;
  const invalid = screen
    .getByRole("textbox", { name: "Reason" })
    .element() as HTMLElement;
  const rest = getComputedStyle(invalid).borderTopColor;
  expect(rest).not.toBe(getComputedStyle(valid).borderTopColor);
  await userEvent.hover(invalid);
  await new Promise((resolve) => setTimeout(resolve, 400)); // past the 150ms border ease
  expect(getComputedStyle(invalid).borderTopColor).toBe(rest);
});

test("FOC-14: the invalid border holds while the control is focused", async () => {
  const screen = await render(<Textarea aria-label="Message" aria-invalid />);
  expect(classesOf(screen)).toContain("aria-invalid:border-destructive");
  expect(classesOf(screen)).not.toContain("not-focus:");
});

test("no a11y violations — rest", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="ta-rest">Message</FieldLabel>
      <Textarea id="ta-rest" />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel htmlFor="ta-invalid">Message</FieldLabel>
      <Textarea id="ta-invalid" aria-invalid />
      <FieldError>Please enter a message.</FieldError>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — disabled", async () => {
  const screen = await render(
    <Field data-disabled>
      <FieldLabel htmlFor="ta-disabled">Message</FieldLabel>
      <Textarea id="ta-disabled" disabled />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — filled", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="ta-filled">Message</FieldLabel>
      <Textarea id="ta-filled" defaultValue="Filled" />
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

/* API-26 — the textarea renders through Base UI `Field.Control`, so a Field wires it */

test("API-26: inside a Field the textarea is labelled, described and invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel>Notes</FieldLabel>
      <Textarea />
      <FieldDescription>Up to 200 characters</FieldDescription>
      <FieldError>Too long</FieldError>
    </Field>,
  );
  const box = screen.getByRole("textbox", { name: "Notes" });
  await expect.element(box).toHaveAttribute("aria-invalid", "true");
  await expect.element(box).toHaveAccessibleDescription(/Up to 200 characters/);
  await expect.element(box).toHaveAccessibleDescription(/Too long/);
  expect((box.element() as HTMLElement).tagName).toBe("TEXTAREA");
});

test("API-26: an explicit id wins and the label follows it", async () => {
  const screen = await render(
    <Field>
      <FieldLabel htmlFor="api26-notes">Notes</FieldLabel>
      <Textarea id="api26-notes" />
    </Field>,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Notes" }))
    .toHaveAttribute("id", "api26-notes");
});

test("API-26: controlled value and onChange still work through Field.Control", async () => {
  function Controlled() {
    const [value, setValue] = React.useState("a");
    return (
      <>
        <Textarea
          aria-label="Controlled"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <output>{value}</output>
      </>
    );
  }
  const screen = await render(<Controlled />);
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Controlled" }),
    "typed",
  );
  await expect.element(screen.getByRole("status")).toHaveTextContent("typed");
});

test("API-26: outside a Field the textarea carries no Field wiring", async () => {
  const screen = await render(<Textarea aria-label="Loose" />);
  const box = screen.getByRole("textbox", { name: "Loose" }).element();
  expect(box.hasAttribute("aria-describedby")).toBe(false);
  expect(box.hasAttribute("aria-invalid")).toBe(false);
  expect(box.hasAttribute("aria-labelledby")).toBe(false);
});

test("no a11y violations — inside a Field, valid", async () => {
  const screen = await render(
    <Field>
      <FieldLabel>Notes</FieldLabel>
      <Textarea />
      <FieldDescription>Optional.</FieldDescription>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations — inside a Field, invalid", async () => {
  const screen = await render(
    <Field data-invalid>
      <FieldLabel>Notes</FieldLabel>
      <Textarea />
      <FieldError>Too long.</FieldError>
    </Field>,
  );
  await expectNoA11yViolations(screen.container);
});

fieldWiringTests({
  name: "Textarea",
  render: (props) => <Textarea {...props} />,
  find: (screen, name) => screen.getByRole("textbox", { name }),
});

test("API-26: a standalone textarea carries a generated id, as Base UI's Input does", async () => {
  const screen = await render(<Textarea aria-label="Standalone" />);
  const box = screen.getByRole("textbox", { name: "Standalone" }).element();
  expect(box.id).toMatch(/^base-ui-/);
});

test("API-40: ghost lg is borderless, starts at one row and grows with its text", async () => {
  const screen = await render(
    <div style={{ width: 240 }}>
      <Textarea variant="ghost" size="lg" aria-label="Title" />
    </div>,
  );
  const el = screen.container.querySelector("textarea")!;
  expect(el.dataset.variant).toBe("ghost");
  expect(el.dataset.size).toBe("lg");
  expect(el.rows).toBe(1);
  expect(el.className).toContain("border-0");
  expect(el.className).toContain("bg-transparent");
  expect(el.className).toContain("font-heading");
  expect(el.className).not.toContain("border-input");
  const before = el.getBoundingClientRect().height;
  await userEvent.type(
    el,
    "A task title long enough to wrap onto a second line here",
  );
  await expect
    .poll(() => el.getBoundingClientRect().height)
    .toBeGreaterThan(before);
  await expectNoA11yViolations(screen.container);
});

test("API-40: the default variant keeps upstream's bordered field", async () => {
  const screen = await render(<Textarea aria-label="Notes" />);
  const el = screen.container.querySelector("textarea")!;
  expect(el.dataset.variant).toBe("default");
  expect(el.className).toContain("border-input");
  expect(el.getAttribute("rows")).toBeNull();
});

test("API-40: submitOnEnter submits the form on Enter; Shift+Enter adds a line", async () => {
  let submits = 0;
  const screen = await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submits += 1;
      }}
    >
      <Textarea aria-label="Title" variant="ghost" submitOnEnter />
    </form>,
  );
  const el = screen.container.querySelector("textarea")!;
  await userEvent.type(el, "First");
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  expect(el.value).toBe("First\n");
  expect(submits).toBe(0);
  await userEvent.keyboard("{Enter}");
  expect(submits).toBe(1);
  expect(el.value).toBe("First\n");
});

test("API-40: without submitOnEnter, Enter adds a line and never submits", async () => {
  let submits = 0;
  const screen = await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submits += 1;
      }}
    >
      <Textarea aria-label="Notes" />
    </form>,
  );
  const el = screen.container.querySelector("textarea")!;
  await userEvent.type(el, "a{Enter}b");
  expect(el.value).toBe("a\nb");
  expect(submits).toBe(0);
});

test("submitOnEnter: the Enter that ends an IME composition (isComposing false, keyCode 229) never submits", async () => {
  let submits = 0;
  const screen = await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submits += 1;
      }}
    >
      <Textarea aria-label="Title" variant="ghost" submitOnEnter />
    </form>,
  );
  const el = screen.container.querySelector("textarea")!;
  el.focus();
  const ime = new KeyboardEvent("keydown", {
    key: "Enter",
    keyCode: 229,
    isComposing: false,
    bubbles: true,
    cancelable: true,
  });
  expect(ime.keyCode).toBe(229);
  el.dispatchEvent(ime);
  expect(submits).toBe(0);
  await userEvent.keyboard("{Enter}");
  expect(submits).toBe(1);
});
