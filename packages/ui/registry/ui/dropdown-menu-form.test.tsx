import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "./dropdown-menu";
import {
  DropdownMenuAtPoint,
  DropdownMenuInput,
  DropdownMenuSwitchItem,
  stopMenuTyping,
} from "./dropdown-menu-form";

function keyEvent(key: string) {
  const stopPropagation = vi.fn();
  stopMenuTyping({ key, stopPropagation } as unknown as React.KeyboardEvent);
  return stopPropagation;
}

test("stopMenuTyping keeps every key but Escape and Tab; passArrows also lets the vertical arrows through", () => {
  expect(keyEvent("a")).toHaveBeenCalledTimes(1);
  expect(keyEvent("ArrowDown")).toHaveBeenCalledTimes(1);
  expect(keyEvent("Escape")).not.toHaveBeenCalled();
  expect(keyEvent("Tab")).not.toHaveBeenCalled();
  const stopPropagation = vi.fn();
  stopMenuTyping(
    { key: "ArrowUp", stopPropagation } as unknown as React.KeyboardEvent,
    true,
  );
  expect(stopPropagation).not.toHaveBeenCalled();
});

test("DropdownMenuInput keeps typing off the menu, and its arrows too unless passArrows", async () => {
  const outer = vi.fn();
  const screen = await render(
    <div onKeyDown={(event) => outer(event.key)}>
      <DropdownMenuInput aria-label="Name" />
      <DropdownMenuInput aria-label="First" passArrows />
    </div>,
  );
  await screen.getByRole("textbox", { name: "Name" }).click();
  await userEvent.keyboard("ab{ArrowDown}{Tab}");
  expect(outer.mock.calls.map(([key]) => key)).toEqual(["Tab"]);
  outer.mockClear();
  await screen.getByRole("textbox", { name: "First" }).click();
  await userEvent.keyboard("a{ArrowDown}");
  expect(outer.mock.calls.map(([key]) => key)).toEqual(["ArrowDown"]);
});

test("DropdownMenuSwitchItem: the whole row toggles, with a hint, and the switch only draws it", async () => {
  const onCheckedChange = vi.fn();
  const screen = await render(
    <DropdownMenu open>
      <DropdownMenuContent>
        <DropdownMenuSwitchItem
          label="Required"
          hint="A row can't be saved without it."
          checked={false}
          onCheckedChange={onCheckedChange}
        />
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const row = screen.getByRole("menuitemcheckbox", { name: /Required/ });
  await expect.element(row).toHaveAttribute("aria-checked", "false");
  expect(row.element().textContent).toContain("A row can't be saved");
  // The switch is decorative: inert, so neither focusable nor read.
  const decorative = row.element().querySelector('[data-slot="switch"]')!;
  expect(decorative.closest("[inert]")).not.toBeNull();
  expect(decorative.closest("[aria-hidden]")).not.toBeNull();
  await row.click();
  expect(onCheckedChange).toHaveBeenCalledTimes(1);
  expect(onCheckedChange.mock.calls[0]![0]).toBe(true);
});

test("DropdownMenuAtPoint opens at the point, stays there while closing, and reports a close", async () => {
  const onClose = vi.fn();
  const screen = await render(
    <DropdownMenuAtPoint point={{ x: 120, y: 80 }} onClose={onClose}>
      <DropdownMenuSwitchItem
        label="Notify"
        checked
        onCheckedChange={() => {}}
      />
    </DropdownMenuAtPoint>,
  );
  await expect
    .element(screen.getByRole("menuitemcheckbox", { name: "Notify" }))
    .toBeInTheDocument();
  const trigger = document.querySelector<HTMLElement>(
    '[data-slot="dropdown-menu-point"]',
  )!;
  expect(trigger.style.getPropertyValue("--anchor-x")).toBe("120px");
  expect(trigger.style.getPropertyValue("--anchor-y")).toBe("80px");
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  // Closed by the host: the point it had is kept, not reset to the corner.
  await screen.rerender(
    <DropdownMenuAtPoint point={null} onClose={onClose}>
      <span>Notify</span>
    </DropdownMenuAtPoint>,
  );
  expect(
    document
      .querySelector<HTMLElement>('[data-slot="dropdown-menu-point"]')!
      .style.getPropertyValue("--anchor-x"),
  ).toBe("120px");
});

test("DropdownMenuInput error: shown under the field, which turns invalid and is described by it, without losing focus", async () => {
  function Host() {
    const [error, setError] = React.useState<string | null>(null);
    return (
      <DropdownMenuInput
        aria-label="Field name"
        error={error}
        onChange={(event) =>
          setError(
            event.target.value.length > 3
              ? "Name can be up to 3 characters."
              : null,
          )
        }
      />
    );
  }
  const screen = await render(<Host />);
  const field = screen.getByRole("textbox", { name: "Field name" });
  await field.click();
  await expect.element(field).not.toHaveAttribute("aria-invalid");
  await userEvent.keyboard("abcd");
  await expect
    .element(screen.getByText("Name can be up to 3 characters."))
    .toBeVisible();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect.element(field).toHaveFocus();
  const error = screen.container.querySelector(
    '[data-slot="dropdown-menu-input-error"]',
  )!;
  await expect.element(field).toHaveAttribute("aria-describedby", error.id);
});

test("a menu with fields between its rows: a named dialog with menus in it, one run for the arrow keys", async () => {
  await render(
    <DropdownMenuAtPoint
      role="dialog"
      aria-label="Edit field"
      point={{ x: 20, y: 20 }}
      onClose={() => {}}
    >
      <DropdownMenuInput passArrows aria-label="Name" />
      <div role="menu" aria-label="Kind">
        <DropdownMenuItem>Type</DropdownMenuItem>
      </div>
      <textarea aria-label="Description" />
      <div role="menu" aria-label="Rules">
        <DropdownMenuSwitchItem label="Required" checked={false} />
        <DropdownMenuItem>Delete</DropdownMenuItem>
      </div>
    </DropdownMenuAtPoint>,
  );
  const dialog = page.getByRole("dialog", { name: "Edit field" });
  await expect.element(dialog).toBeVisible();
  // No compiled colours here (see the helper).
  await expectNoA11yViolations(dialog.element(), ["color-contrast"]);
  await userEvent.click(page.getByRole("textbox", { name: "Name" }));
  const rows: (string | null)[] = [];
  for (let press = 0; press < 3; press += 1) {
    await userEvent.keyboard("{ArrowDown}");
    rows.push(document.activeElement!.textContent);
  }
  expect(rows).toEqual(["Type", "Required", "Delete"]);
});

test("DropdownMenuInput: a pointer that passes over a row gives the focus back; rows reached by key keep it", async () => {
  await render(
    <DropdownMenuAtPoint point={{ x: 20, y: 20 }} onClose={() => {}}>
      <DropdownMenuInput passArrows aria-label="Name" />
      <DropdownMenuItem>Type</DropdownMenuItem>
      <p>Not a row</p>
    </DropdownMenuAtPoint>,
  );
  const field = page.getByRole("textbox", { name: "Name" });
  const row = page.getByRole("menuitem", { name: "Type" });
  await userEvent.click(field);
  await userEvent.keyboard("Deli");
  await userEvent.hover(row);
  await expect.element(row).toHaveFocus();
  await userEvent.hover(page.getByText("Not a row"));
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("very");
  await expect.element(field).toHaveValue("Delivery");
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(row).toHaveFocus();
  await userEvent.hover(row);
  await userEvent.hover(page.getByText("Not a row"));
  await new Promise((done) => setTimeout(done, 60));
  await expect.element(field).not.toHaveFocus();
});

test("DropdownMenuInput: the focus comes back after a sub-menu opened on the way", async () => {
  await render(
    <DropdownMenuAtPoint point={{ x: 20, y: 20 }} onClose={() => {}}>
      <DropdownMenuInput passArrows aria-label="Name" />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Colour</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Blue</DropdownMenuItem>
          <DropdownMenuItem>Green</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <p>Not a row</p>
    </DropdownMenuAtPoint>,
  );
  const field = page.getByRole("textbox", { name: "Name" });
  await userEvent.click(field);
  await userEvent.keyboard("ab");
  await userEvent.hover(page.getByRole("menuitem", { name: "Colour" }));
  await expect
    .element(page.getByRole("menuitem", { name: "Blue" }))
    .toBeVisible();
  await new Promise((done) => setTimeout(done, 150));
  // Below the row, beside the taller sub-menu: Base UI closes that a moment later, after the popup
  // has taken the focus. It also holds the pointer off the rows; a mouse moves on regardless.
  await userEvent.hover(page.getByText("Not a row"), { force: true });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("c");
  await expect.element(field).toHaveValue("abc");
});

test("a box that opens under a resting pointer keeps the focus in its field, and gives it to finalFocus as it closes", async () => {
  function Name() {
    const ref = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => {
      const frame = requestAnimationFrame(() => ref.current?.focus());
      return () => cancelAnimationFrame(frame);
    }, []);
    return <DropdownMenuInput ref={ref} aria-label="Name" />;
  }
  function Host() {
    const [point, setPoint] = React.useState<{ x: number; y: number } | null>(
      null,
    );
    const back = React.useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={back}>Header</button>
        <button
          style={{ position: "fixed", left: 40, top: 80, width: 160 }}
          onClick={() => setPoint({ x: 30, y: 20 })}
        >
          Insert
        </button>
        <DropdownMenuAtPoint
          point={point}
          onClose={() => setPoint(null)}
          finalFocus={back}
        >
          <Name />
          {["Text", "Number", "Date", "File", "Person"].map((name) => (
            <DropdownMenuSub key={name}>
              <DropdownMenuSubTrigger>{name}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>{name} kind</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ))}
        </DropdownMenuAtPoint>
      </>
    );
  }
  await render(<Host />);
  await userEvent.click(page.getByRole("button", { name: "Insert" }));
  const field = page.getByRole("textbox", { name: "Name" });
  await expect.element(field).toHaveFocus();
  // Longer than the menu takes to open and a browser to say what is under the pointer now.
  await new Promise((r) => setTimeout(r, 400));
  await userEvent.keyboard("Delivery");
  await expect.element(field).toHaveValue("Delivery");
  await userEvent.hover(page.getByRole("menuitem", { name: "Person" }));
  await expect
    .element(page.getByRole("menuitem", { name: "Person kind" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await userEvent.keyboard("{Escape}");
  await expect
    .element(page.getByRole("button", { name: "Header" }))
    .toHaveFocus();
});
