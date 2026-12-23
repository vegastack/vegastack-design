import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ItemContent, ItemDescription, ItemTitle } from "./item";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="context-menu-${name}"]`);

/**
 * A real secondary-button click through Playwright, not a synthesised `contextmenu` event: the
 * whole point of this component is that the platform gesture opens it, and a dispatched event
 * would pass even if the trigger stopped listening for the real one.
 */
const rightClick = (element: Element) =>
  userEvent.click(element as HTMLElement, { button: "right" });

/** Padding keeps the pointer away from the viewport edges, so the positioner never has to flip. */
function Frame({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: 160 }}>{children}</div>;
}

/** One of every part, in one popup. */
function Everything({
  contentProps,
}: {
  contentProps?: React.ComponentProps<typeof ContextMenuContent>;
} = {}) {
  const [checked, setChecked] = React.useState(false);
  const [theme, setTheme] = React.useState("light");

  return (
    <Frame>
      <ContextMenu>
        <ContextMenuTrigger>Right click here</ContextMenuTrigger>
        <ContextMenuContent {...contentProps}>
          <ContextMenuGroup>
            <ContextMenuLabel>Navigation</ContextMenuLabel>
            <ContextMenuItem>
              Back
              <ContextMenuShortcut>⌘[</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem disabled>Forward</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>View</ContextMenuLabel>
            <ContextMenuCheckboxItem
              checked={checked}
              onCheckedChange={(next) => setChecked(next === true)}
            >
              Show Bookmarks Bar
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Theme</ContextMenuLabel>
            <ContextMenuRadioGroup value={theme} onValueChange={setTheme}>
              <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
              <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </Frame>
  );
}

/** A menu whose ONLY row is the submenu trigger, so one ArrowDown always lands on it. */
function WithSubmenu() {
  return (
    <Frame>
      <ContextMenu>
        <ContextMenuTrigger>Right click here</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Save Page...</ContextMenuItem>
              <ContextMenuItem>Developer Tools</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </Frame>
  );
}

test("Escape closes the popup (Usage)", async () => {
  const screen = await render(<Everything />);
  await rightClick(screen.getByText("Right click here").element());
  expect(slot("content")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  // The trigger's own open flag, not the popup's presence: the popup plays an exit animation, so
  // the element outlives the state change by a frame or two.
  await expect
    .element(screen.getByText("Right click here"))
    .not.toHaveAttribute("data-popup-open");
});

test("ArrowRight on the sub trigger opens the submenu (Submenu)", async () => {
  const screen = await render(<WithSubmenu />);
  await rightClick(screen.getByText("Right click here").element());
  const subTrigger = slot("sub-trigger");
  expect(subTrigger).not.toBeNull();
  expect(subTrigger!.getAttribute("aria-haspopup")).toBe("menu");

  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowRight}");

  await expect.element(screen.getByText("Developer Tools")).toBeInTheDocument();
  expect(slot("sub-content")).not.toBeNull();
});

test("a checkbox item toggles aria-checked (Checkboxes)", async () => {
  const screen = await render(<Everything />);
  await rightClick(screen.getByText("Right click here").element());
  const checkbox = screen.getByRole("menuitemcheckbox", {
    name: "Show Bookmarks Bar",
  });
  await expect.element(checkbox).toHaveAttribute("aria-checked", "false");
  await userEvent.click(checkbox);
  await expect.element(checkbox).toHaveAttribute("aria-checked", "true");
});

test("a radio group selects exactly one value (Radio)", async () => {
  const screen = await render(<Everything />);
  await rightClick(screen.getByText("Right click here").element());
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Light" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Dark" }))
    .toHaveAttribute("aria-checked", "false");

  // One value, chosen: the menu closes. It shows the choice when it opens again.
  await userEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull();
  await rightClick(screen.getByText("Right click here").element());
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Dark" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Light" }))
    .toHaveAttribute("aria-checked", "false");
});

// ── D3 (Regent #138, DS-10): a disabled row keeps focus and carries its reason ────────────────
// No source hunk and no FRM-4 extension: Base UI's `useMenuItem` builds every row with
// `focusableWhenDisabled: true` and the menu root passes no `disabledIndices`, so arrow keys
// already land on a disabled row. This pins that engine behaviour, plus API-19's description line.
test("D3: arrow keys reach a disabled item and Enter does nothing", async () => {
  const onClick = vi.fn();
  const screen = await render(
    <Frame>
      <ContextMenu>
        <ContextMenuTrigger>Right click here</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Edit</ContextMenuItem>
          <ContextMenuItem disabled onClick={onClick}>
            <ItemContent>
              <ItemTitle>Download data sheet</ItemTitle>
              <ItemDescription>No specs yet</ItemDescription>
            </ItemContent>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </Frame>,
  );
  await rightClick(screen.getByText("Right click here").element());
  // One key per settled focus: a second key sent while the first still moves focus into the
  // popup is dropped (macOS Chromium measured it).
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Edit" }))
    .toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  const item = screen.getByRole("menuitem", { name: /Download data sheet/ });
  await expect.element(item).toHaveFocus();
  await expect.element(item).toHaveAccessibleDescription("No specs yet");
  await userEvent.keyboard("{Enter}");
  expect(onClick).not.toHaveBeenCalled();
});
