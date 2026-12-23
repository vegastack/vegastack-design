import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ItemContent, ItemDescription, ItemTitle } from "./item";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./menubar";

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="menubar-${name}"]`);

/** Padding keeps the bar away from the viewport edges, so the positioner never has to flip. */
function Frame({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: 80 }}>{children}</div>;
}

/** One of every part, across two menus on one bar. */
function Everything({
  contentProps,
}: {
  contentProps?: React.ComponentProps<typeof MenubarContent>;
} = {}) {
  const [checked, setChecked] = React.useState(false);
  const [profile, setProfile] = React.useState("benoit");

  return (
    <Frame>
      <Menubar {...(contentProps?.dir ? { dir: contentProps.dir } : {})}>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent {...contentProps}>
            <MenubarGroup>
              <MenubarLabel>Document</MenubarLabel>
              <MenubarItem>
                New Tab <MenubarShortcut>⌘T</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>New Incognito Window</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel>View</MenubarLabel>
              <MenubarCheckboxItem
                checked={checked}
                onCheckedChange={(next) => setChecked(next === true)}
              >
                Full URLs
              </MenubarCheckboxItem>
              <MenubarCheckboxItem disabled>Bookmarks Bar</MenubarCheckboxItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel>Profile</MenubarLabel>
              <MenubarRadioGroup value={profile} onValueChange={setProfile}>
                <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
                <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Delete</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent {...contentProps}>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Frame>
  );
}

/** A menu whose ONLY row is the submenu trigger, so one ArrowDown always lands on it. */
function WithSubmenu() {
  return (
    <Frame>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
                <MenubarItem>Messages</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Frame>
  );
}

test("with one menu open, ArrowRight moves along the bar and opens the next (Usage)", async () => {
  const screen = await render(<Everything />);
  await userEvent.click(screen.getByText("File"));
  // The popup mounts after the click settles; a loaded runner can take longer than one tick.
  await expect.poll(() => slot("content")).not.toBeNull();
  await expect.element(screen.getByText("Document")).toBeInTheDocument();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(screen.getByText("Undo")).toBeInTheDocument();
  // The File menu's own rows are gone: a menubar shows one menu at a time.
  expect(slot("radio-group")).toBeNull();
});

test("a checkbox item toggles aria-checked (Checkbox)", async () => {
  const screen = await render(<Everything />);
  await userEvent.click(screen.getByText("File"));
  // The popup mounts after the click settles; a loaded runner can take longer than one tick.
  await expect.poll(() => slot("content")).not.toBeNull();
  const checkbox = screen.getByRole("menuitemcheckbox", { name: "Full URLs" });
  await expect.element(checkbox).toHaveAttribute("aria-checked", "false");
  await userEvent.click(checkbox);
  await expect.element(checkbox).toHaveAttribute("aria-checked", "true");
});

test("a radio group selects exactly one value (Radio)", async () => {
  const screen = await render(<Everything />);
  await userEvent.click(screen.getByText("File"));
  // The popup mounts after the click settles; a loaded runner can take longer than one tick.
  await expect.poll(() => slot("content")).not.toBeNull();
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Benoit" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Andy" }))
    .toHaveAttribute("aria-checked", "false");

  // One value, chosen: the menu closes. It shows the choice when it opens again.
  await userEvent.click(screen.getByRole("menuitemradio", { name: "Andy" }));
  await expect.poll(() => slot("content")).toBeNull();
  await userEvent.click(screen.getByText("File"));
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Andy" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Benoit" }))
    .toHaveAttribute("aria-checked", "false");
});

test("ArrowRight on the sub trigger opens the submenu (Submenu)", async () => {
  const screen = await render(<WithSubmenu />);
  await userEvent.click(screen.getByText("File"));
  // The popup mounts after the click settles; a loaded runner can take longer than one tick.
  await expect.poll(() => slot("content")).not.toBeNull();
  const subTrigger = slot("sub-trigger");
  expect(subTrigger).not.toBeNull();
  expect(subTrigger!.getAttribute("aria-haspopup")).toBe("menu");

  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowRight}");

  await expect.element(screen.getByText("Messages")).toBeInTheDocument();
  expect(slot("sub-content")).not.toBeNull();
});

// ── D3 (Regent #138, DS-10): a disabled row keeps focus and carries its reason ────────────────
// No source hunk and no FRM-4 extension: Base UI's `useMenuItem` builds every row — the item,
// menubar's own checkbox item and radio item alike — with `focusableWhenDisabled: true`, and the
// menu root passes no `disabledIndices`, so arrow keys already land on a disabled row. This pins
// that engine behaviour for all three row kinds, plus API-19's description line on each.
function DisabledRows({
  onClick,
  onCheckedChange,
  onValueChange,
}: {
  onClick: () => void;
  onCheckedChange: () => void;
  onValueChange: () => void;
}) {
  return (
    <Frame>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Edit</MenubarItem>
            <MenubarItem disabled onClick={onClick}>
              <ItemContent>
                <ItemTitle>Download data sheet</ItemTitle>
                <ItemDescription>No specs yet</ItemDescription>
              </ItemContent>
            </MenubarItem>
            <MenubarCheckboxItem
              disabled
              checked={false}
              onCheckedChange={onCheckedChange}
            >
              <ItemContent>
                <ItemTitle>Show ruler</ItemTitle>
                <ItemDescription>Only in page view</ItemDescription>
              </ItemContent>
            </MenubarCheckboxItem>
            <MenubarRadioGroup value="light" onValueChange={onValueChange}>
              <MenubarRadioItem value="dark" disabled>
                <ItemContent>
                  <ItemTitle>Dark</ItemTitle>
                  <ItemDescription>Managed by your admin</ItemDescription>
                </ItemContent>
              </MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Frame>
  );
}

test("D3: arrow keys reach disabled item, checkbox and radio rows, and Enter does nothing", async () => {
  const onClick = vi.fn();
  const onCheckedChange = vi.fn();
  const onValueChange = vi.fn();
  const screen = await render(
    <DisabledRows
      onClick={onClick}
      onCheckedChange={onCheckedChange}
      onValueChange={onValueChange}
    />,
  );
  await userEvent.click(screen.getByText("File"));
  // The popup mounts after the click settles; a loaded runner can take longer than one tick.
  await expect.poll(() => slot("content")).not.toBeNull();
  await expect.element(screen.getByText("Edit")).toBeInTheDocument();

  // One key per settled focus: a second key sent while the first is still moving focus into the
  // popup is dropped (macOS Chromium measured it every run).
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Edit" }))
    .toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  const item = screen.getByRole("menuitem", { name: /Download data sheet/ });
  await expect.element(item).toHaveFocus();
  await expect.element(item).toHaveAccessibleDescription("No specs yet");
  await userEvent.keyboard("{Enter}");

  await userEvent.keyboard("{ArrowDown}");
  const checkbox = screen.getByRole("menuitemcheckbox", { name: /Show ruler/ });
  await expect.element(checkbox).toHaveFocus();
  await expect
    .element(checkbox)
    .toHaveAccessibleDescription("Only in page view");
  await userEvent.keyboard("{Enter}");

  await userEvent.keyboard("{ArrowDown}");
  const radio = screen.getByRole("menuitemradio", { name: /Dark/ });
  await expect.element(radio).toHaveFocus();
  await expect
    .element(radio)
    .toHaveAccessibleDescription("Managed by your admin");
  await userEvent.keyboard("{Enter}");

  expect(onClick).not.toHaveBeenCalled();
  expect(onCheckedChange).not.toHaveBeenCalled();
  expect(onValueChange).not.toHaveBeenCalled();
});
