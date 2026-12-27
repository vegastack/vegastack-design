import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { ItemContent, ItemDescription, ItemTitle } from "./item";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="dropdown-menu-${name}"]`);
/** Upstream's "Complex" menu in miniature: one of every part, in one popup. */
function Everything({
  defaultOpen,
  contentProps,
}: {
  defaultOpen?: boolean;
  contentProps?: React.ComponentProps<typeof DropdownMenuContent>;
} = {}) {
  const [checked, setChecked] = React.useState(false);
  const [position, setPosition] = React.useState("bottom");

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent {...contentProps}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuItem>
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>API</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={checked}
            onCheckedChange={(next) => setChecked(next === true)}
          >
            Status Bar
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Panel Position</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
            <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A menu whose ONLY row is the submenu trigger, so one ArrowDown always lands on it. */
function WithSubmenu({ defaultOpen }: { defaultOpen?: boolean } = {}) {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Email</DropdownMenuItem>
              <DropdownMenuItem>Message</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

test("Escape closes the popup and returns focus to the trigger (Usage)", async () => {
  const screen = await render(<Everything />);
  const trigger = screen.getByRole("button", { name: "Open" });
  await userEvent.click(trigger);
  expect(slot("content")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  // `aria-expanded`, not the popup's presence: the popup plays an exit animation, so the element
  // outlives the state change by a frame or two and "is it gone" would be a timing assertion.
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  await expect.element(trigger).toHaveFocus();
});

test("ArrowRight on the sub trigger opens the submenu (Submenu)", async () => {
  const screen = await render(<WithSubmenu />);
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  // The popup mounts a frame or two after the click: wait for it.
  await expect.poll(() => slot("sub-trigger")).not.toBeNull();
  const subTrigger = slot("sub-trigger");
  expect(subTrigger!.getAttribute("aria-haspopup")).toBe("menu");

  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowRight}");

  await expect.element(screen.getByText("Email")).toBeInTheDocument();
  expect(slot("sub-content")).not.toBeNull();
});

test("a checkbox item toggles aria-checked (Checkboxes)", async () => {
  const screen = await render(<Everything />);
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  const checkbox = screen.getByRole("menuitemcheckbox", { name: "Status Bar" });
  await expect.element(checkbox).toHaveAttribute("aria-checked", "false");
  await userEvent.click(checkbox);
  await expect.element(checkbox).toHaveAttribute("aria-checked", "true");
});

test("a radio group selects exactly one value (Radio Group)", async () => {
  const screen = await render(<Everything />);
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  const top = screen.getByRole("menuitemradio", { name: "Top" });
  const bottom = screen.getByRole("menuitemradio", { name: "Bottom" });
  await expect.element(bottom).toHaveAttribute("aria-checked", "true");
  await expect.element(top).toHaveAttribute("aria-checked", "false");

  await userEvent.click(top);
  // One value, chosen: the menu closes (Base UI's own default keeps it open) and hands focus back.
  await expect.poll(() => slot("content")).toBeNull();
  const trigger = screen.getByRole("button", { name: "Open" });
  await expect.poll(() => document.activeElement).toBe(trigger.element());
  await userEvent.click(trigger);
  await expect.element(top).toHaveAttribute("aria-checked", "true");
  await expect.element(bottom).toHaveAttribute("aria-checked", "false");
});

test("closeOnClick={false} keeps the menu open for the next setting; a checkbox row stays open by itself", async () => {
  function Settings() {
    const [speed, setSpeed] = React.useState("1");
    const [captions, setCaptions] = React.useState(false);
    return (
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Settings</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
            <DropdownMenuRadioItem value="1" closeOnClick={false}>
              Normal
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="2" closeOnClick={false}>
              Double
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuCheckboxItem
            checked={captions}
            onCheckedChange={setCaptions}
          >
            Captions
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  const screen = await render(<Settings />);
  const double = screen.getByRole("menuitemradio", { name: "Double" });
  await userEvent.click(double);
  await expect.element(double).toHaveAttribute("aria-checked", "true");
  const captions = screen.getByRole("menuitemcheckbox", { name: "Captions" });
  await userEvent.click(captions);
  await expect.element(captions).toHaveAttribute("aria-checked", "true");
  expect(slot("content")!.hasAttribute("data-open")).toBe(true);
});

// ── D3 (Regent #138, DS-10): a disabled row keeps focus and carries its reason ────────────────
// No source hunk and no FRM-4 extension: Base UI's `useMenuItem` builds every row with
// `focusableWhenDisabled: true` and the menu root passes no `disabledIndices`, so arrow keys
// already land on a disabled row. This pins that engine behaviour, plus API-19's description line.
test("D3: arrow keys reach a disabled item and Enter does nothing", async () => {
  const onClick = vi.fn();
  const screen = await render(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem disabled onClick={onClick}>
          <ItemContent>
            <ItemTitle>Download data sheet</ItemTitle>
            <ItemDescription>No specs yet</ItemDescription>
          </ItemContent>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  // One key per settled focus: a key sent before focus has moved into the popup is dropped
  // (macOS Chromium measured it).
  await expect.element(screen.getByRole("menu")).toHaveFocus();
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

test("compact: a row's number key picks it and closes the menu; a disabled row's key does nothing", async () => {
  function Picker({ onModel }: { onModel: (value: string) => void }) {
    return (
      <DropdownMenu density="compact">
        <DropdownMenuTrigger>Model</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="sonnet" onValueChange={onModel}>
            <DropdownMenuRadioItem value="sonnet" aria-keyshortcuts="1">
              Sonnet 5.5
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="opus" aria-keyshortcuts="2">
              Opus 5.5
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="haiku" aria-keyshortcuts="3" disabled>
              Haiku 5
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  const onModel = vi.fn();
  const screen = await render(<Picker onModel={onModel} />);
  await userEvent.click(screen.getByRole("button", { name: "Model" }));
  await expect.poll(() => slot("content")).not.toBeNull();
  expect(slot("content")?.dataset.density).toBe("compact");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("3");
  expect(onModel).not.toHaveBeenCalled();
  expect(slot("content")).not.toBeNull();
  await userEvent.keyboard("2");
  expect(onModel).toHaveBeenCalledWith("opus", expect.anything());
  await expect.poll(() => slot("content")).toBeNull();
});

test("preferred: the row Enter takes is washed only while the menu's own field has the focus", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Add field</DropdownMenuTrigger>
      {/* A part built on the menu names its own slot. */}
      <DropdownMenuContent data-slot="field-menu">
        <input
          aria-label="Field name"
          onKeyDown={(event) => event.stopPropagation()}
        />
        <DropdownMenuItem preferred>Date</DropdownMenuItem>
        <DropdownMenuItem>Text</DropdownMenuItem>
        <DropdownMenuItem>Number</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const row = (name: string) =>
    screen.getByRole("menuitem", { name }).element() as HTMLElement;
  const washed = () =>
    ["Date", "Text"].filter(
      (name) =>
        getComputedStyle(row(name)).backgroundColor !==
        getComputedStyle(row("Number")).backgroundColor,
    );
  const field = screen.getByRole("textbox", { name: "Field name" });
  await userEvent.click(field);
  await expect.element(field).toHaveFocus();
  await expect.poll(washed).toEqual(["Date"]);
  row("Text").focus();
  await expect.poll(washed).toEqual(["Text"]);
  // Where the focus goes when the pointer leaves a row: Enter does nothing there.
  document.querySelector<HTMLElement>('[data-slot="field-menu"]')!.focus();
  await expect.poll(washed).toEqual([]);
});

test("a menu says it is loading while its rows are on their way, and only then", async () => {
  const menu = (loading: boolean, rows: string[]) => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Status</DropdownMenuTrigger>
      <DropdownMenuContent {...(loading ? { loading } : null)}>
        {rows.map((row) => (
          <DropdownMenuItem key={row}>{row}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const screen = await render(menu(true, []));
  await expect.element(screen.getByText("Loading…")).toBeVisible();
  expect(slot("content")!.getAttribute("aria-busy")).toBe("true");
  await screen.rerender(menu(false, ["Todo"]));
  await expect
    .element(screen.getByRole("menuitem", { name: "Todo" }))
    .toBeVisible();
  expect(slot("loading")).toBeNull();
  // Finished and empty isn't loading.
  await screen.rerender(menu(false, []));
  await expect
    .element(screen.getByRole("menuitem", { name: "Todo" }))
    .not.toBeInTheDocument();
  expect(slot("loading")).toBeNull();
  expect(slot("content")!.hasAttribute("aria-busy")).toBe(false);
});
