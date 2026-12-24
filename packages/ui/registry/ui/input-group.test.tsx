import "../../test/geometry.css"; // compiled Tailwind + token theme
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./input-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

test("clicking the addon focuses the control (Align, Icon)", async () => {
  const screen = await render(
    <InputGroup>
      <InputGroupInput aria-label="Search" />
      <InputGroupAddon>
        <InputGroupText>@</InputGroupText>
      </InputGroupAddon>
    </InputGroup>,
  );
  const addon = screen.container.querySelector(
    '[data-slot="input-group-addon"]',
  ) as HTMLElement;
  addon.click();
  expect(document.activeElement).toBe(
    screen.getByRole("textbox", { name: "Search" }).element(),
  );
});

test("clicking a button inside the addon does not steal focus to the control (Button)", async () => {
  let clicks = 0;
  const screen = await render(
    <InputGroup>
      <InputGroupInput aria-label="Share link" readOnly />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Copy" onClick={() => (clicks += 1)}>
          copy
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(clicks).toBe(1);
});

test("INT-14: a click bubbled from a portalled menu does not focus the input; the addon itself still does", async () => {
  const screen = await render(
    <InputGroup>
      <InputGroupInput aria-label="Query" />
      <InputGroupAddon align="inline-end">
        <DropdownMenu>
          <DropdownMenuTrigger render={<span>Menu</span>} />
          <DropdownMenuContent>
            <DropdownMenuItem>First</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <InputGroupText data-testid="plain">Hint</InputGroupText>
      </InputGroupAddon>
    </InputGroup>,
  );
  const input = screen.getByLabelText("Query").element() as HTMLInputElement;
  await userEvent.click(screen.getByText("Menu"));
  const item = screen.getByRole("menuitem", { name: "First" });
  await expect.element(item).toBeVisible();
  input.blur();
  await userEvent.click(item);
  expect(document.activeElement).not.toBe(input);
  await userEvent.click(screen.getByTestId("plain"));
  expect(document.activeElement).toBe(input);
});

test("a focused field draws no shadow, on the group or the control: its border is the cue (Input, Textarea)", async () => {
  const screen = await render(
    <>
      <InputGroup>
        <InputGroupInput aria-label="Search" />
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Note" />
      </InputGroup>
    </>,
  );
  const shadow = (el: Element) => getComputedStyle(el).boxShadow;
  for (const name of ["Search", "Note"]) {
    const control = screen.getByRole("textbox", { name }).element();
    (control as HTMLElement).focus();
    const group = control.closest('[data-slot="input-group"]')!;
    await Promise.all(group.getAnimations().map((change) => change.finished));
    // Tailwind's `shadow-none` computes to transparent, zero-sized layers.
    for (const part of [group, control])
      expect(shadow(part)).not.toMatch(/[1-9]\d*px/);
  }
});
