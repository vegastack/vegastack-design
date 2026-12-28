// A11Y-24: under a finger every row of a menu or a list of options is 44px at least, by the pointer
// and never the width; under a mouse it keeps its 28px. A message's own buttons never overlap. Real
// layout, from the compiled token CSS.
import type * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeEach, expect, test } from "vitest";
import geometryCss from "./geometry.css?inline";
import { AddFilterMenu } from "../registry/ui/add-filter-menu";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../registry/ui/combobox";
import { Command, CommandItem, CommandList } from "../registry/ui/command";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../registry/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../registry/ui/dropdown-menu";
import {
  DropdownMenuAtPoint,
  DropdownMenuSwitchItem,
} from "../registry/ui/dropdown-menu-form";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "../registry/ui/menubar";
import { ReactionAdd, Reactions } from "../registry/ui/reactions";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "../registry/ui/responsive-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../registry/ui/select";
import { ThreadMessage } from "../registry/ui/thread-message";

const sheet = document.createElement("style");
document.head.append(sheet);
const pointer = (kind: "mouse" | "finger") => {
  sheet.textContent =
    kind === "finger"
      ? geometryCss.replace(/\(pointer:\s*coarse\)/g, "all")
      : geometryCss;
};
beforeEach(() => page.viewport(390, 844));

const menus: Record<string, React.ReactElement> = {
  DropdownMenu: (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked>Pinned</DropdownMenuCheckboxItem>
        <DropdownMenuSwitchItem label="Required" checked />
        <DropdownMenuRadioGroup value="a">
          <DropdownMenuRadioItem value="a">Newest</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub defaultOpen>
          <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Product</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  "a compact DropdownMenu": (
    <DropdownMenu density="compact" defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuRadioGroup value="a">
          <DropdownMenuRadioItem value="a">Newest</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  DropdownMenuAtPoint: (
    <DropdownMenuAtPoint point={{ x: 40, y: 40 }} onClose={() => {}}>
      <DropdownMenuItem>Insert left</DropdownMenuItem>
    </DropdownMenuAtPoint>
  ),
  ContextMenu: (
    <ContextMenu defaultOpen>
      <ContextMenuTrigger>Page</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuCheckboxItem checked>Pinned</ContextMenuCheckboxItem>
        <ContextMenuRadioGroup value="a">
          <ContextMenuRadioItem value="a">Newest</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSub defaultOpen>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Product</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  ),
  Menubar: (
    <Menubar>
      <MenubarMenu defaultOpen>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Rename</MenubarItem>
          <MenubarCheckboxItem checked>Pinned</MenubarCheckboxItem>
          <MenubarRadioGroup value="a">
            <MenubarRadioItem value="a">Newest</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSub defaultOpen>
            <MenubarSubTrigger>Move to</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Product</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
  Select: (
    <Select defaultOpen defaultValue="view">
      <SelectTrigger variant="ghost">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="view">Can view</SelectItem>
        <SelectItem value="full">Can manage people and access</SelectItem>
      </SelectContent>
    </Select>
  ),
  Combobox: (
    <Combobox items={["Acme", "Globex"]} defaultOpen>
      <ComboboxInput aria-label="Company" />
      <ComboboxContent>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
  Command: (
    <Command>
      <CommandList>
        <CommandItem>Home</CommandItem>
        <CommandItem data-checked="true">Inbox</CommandItem>
      </CommandList>
    </Command>
  ),
  AddFilterMenu: (
    <AddFilterMenu
      open
      onOpenChange={() => {}}
      fields={[
        { key: "status", label: "Status" },
        { key: "priority", label: "Priority", editor: "High" },
      ]}
    />
  ),
};

/** So that a menu that never opened, or lost a kind of row, isn't a pass. */
const ROWS: Record<string, number> = {
  DropdownMenu: 6,
  "a compact DropdownMenu": 2,
  DropdownMenuAtPoint: 1,
  ContextMenu: 5,
  Menubar: 5,
  Select: 2,
  Combobox: 2,
  Command: 2,
  AddFilterMenu: 2,
};

/** Every row in the open popups; the bar's own triggers are no rows. */
const rows = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      ':is([role^="menuitem"], [role="option"]):not([data-slot="menubar-trigger"])',
    ),
  ].map((row) => ({
    row: row.textContent,
    height: Math.round(row.offsetHeight),
    text: getComputedStyle(row).fontSize,
    cut: row.scrollWidth > row.clientWidth,
  }));

test.each(Object.entries(menus))(
  "%s: a finger's rows are 44px at least, in 16px, and show their words; a mouse's are as they were",
  async (name, menu) => {
    pointer("mouse");
    await render(menu);
    await expect.poll(() => rows().length).toBe(ROWS[name]);
    const mouse = /^a compact|^Command$/.test(name) ? 32 : 28;
    await expect
      .poll(() => rows().filter((r) => r.height !== mouse))
      .toEqual([]);
    pointer("finger");
    await expect
      .poll(() =>
        rows().filter((r) => r.height < 44 || r.text !== "16px" || r.cut),
      )
      .toEqual([]);
  },
);

test("a long menu under a finger stays on the screen and scrolls to its last row", async () => {
  pointer("finger");
  await page.viewport(667, 375);
  const screen = await render(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        {Array.from({ length: 30 }, (_, i) => (
          <DropdownMenuItem key={i}>Space {i + 1}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const last = screen.getByRole("menuitem", { name: "Space 30" });
  await expect.element(last).toBeInTheDocument();
  const scroller = document.querySelector<HTMLElement>(
    '[data-slot="dropdown-menu-scroller"]',
  )!;
  await expect
    .poll(() => {
      scroller.scrollTop = scroller.scrollHeight;
      const box = last.element().getBoundingClientRect();
      const at = document.elementFromPoint(box.left + 20, box.top + 22);
      return box.bottom <= innerHeight && last.element().contains(at);
    })
    .toBe(true);
});

/** Opens a select the way that pointer does: Base UI lays the list over the field for a mouse only. */
const openSelect = async (
  kind: "mouse" | "finger" | "focused" | "keyboard",
) => {
  const field = page.getByRole("combobox", { name: "Reason" });
  await expect.element(field).toBeVisible();
  // The sheet has slid in: its field no longer moves.
  let top = Number.NaN;
  await expect
    .poll(() => {
      const was = top;
      top = field.element().getBoundingClientRect().top;
      return top === was;
    })
    .toBe(true);
  if (kind === "focused" || kind === "keyboard") {
    (field.element() as HTMLElement).focus();
    // Base UI mounts the list, hidden, as its field takes focus.
    await expect
      .poll(() => document.querySelectorAll('[role="option"]').length)
      .toBeGreaterThan(0);
    if (kind === "keyboard") return userEvent.keyboard("{Enter}");
  }
  if (kind !== "finger") return userEvent.click(field);
  // A tap: the finger's own events, then the mouse ones the browser sends after it.
  const el = field.element();
  const finger = { bubbles: true, cancelable: true, pointerType: "touch" };
  el.dispatchEvent(new PointerEvent("pointerdown", finger));
  el.dispatchEvent(new PointerEvent("pointerup", finger));
  const mouse = { bubbles: true, cancelable: true, detail: 1 };
  el.dispatchEvent(new MouseEvent("mousedown", mouse));
  el.dispatchEvent(new MouseEvent("mouseup", mouse));
  el.dispatchEvent(new PointerEvent("click", { ...finger, detail: 1 }));
};
const reasons = (count: number) => (
  <Select>
    <SelectTrigger aria-label="Reason">
      <SelectValue placeholder="Choose a reason" />
    </SelectTrigger>
    <SelectContent>
      {Array.from({ length: count }, (_, i) => (
        <SelectItem key={i} value={i}>
          Reason {i + 1}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
/** How many rows of the open list are in sight, whole; a list still hidden has none. */
const inSight = () => {
  const list = document.querySelector('[data-slot="select-list"]');
  if (!list) return 0;
  const box = list.getBoundingClientRect();
  return [...list.querySelectorAll('[role="option"]')].filter((row) => {
    const { top, bottom, height } = row.getBoundingClientRect();
    return (
      height > 0 &&
      top >= Math.max(0, box.top) - 1 &&
      bottom <= Math.min(innerHeight, box.bottom) + 1
    );
  }).length;
};

test.each([
  ["mouse", 12, 5],
  ["mouse", 4, 4],
  ["focused", 12, 5],
  ["keyboard", 12, 5],
  ["finger", 12, 5],
  ["finger", 4, 4],
] as const)(
  "a select low in a phone's sheet opens where its rows fit (%s, %i options)",
  async (kind, count, least) => {
    pointer(kind === "finger" ? "finger" : "mouse");
    await render(
      <ResponsiveDialog open>
        <ResponsiveDialogContent>
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle>Mark as lost?</ResponsiveDialogTitle>
          </ResponsiveDialogHeader>
          <ResponsiveDialogBody>
            {reasons(count)}
            <div className="h-10" />
          </ResponsiveDialogBody>
        </ResponsiveDialogContent>
      </ResponsiveDialog>,
    );
    await openSelect(kind);
    await expect.poll(inSight).toBeGreaterThanOrEqual(least);
  },
);

test("with room below, a mouse's select still lies over its field", async () => {
  pointer("mouse");
  // The dropdown standard (TBH-7): a list shows ten whole rows; a longer one opens under its field.
  await render(<div className="p-4 pt-40">{reasons(10)}</div>);
  await openSelect("mouse");
  await expect.poll(inSight).toBe(10);
  expect(
    document.querySelector<HTMLElement>('[data-slot="select-content"]')!.dataset
      .side,
  ).toBe("none");
});

test.each([
  ["finger", [-21, 0, 21]],
  ["mouse", [-11, 0, 11]],
] as const)(
  "under a %s no button of your own message lies on another or under the next message",
  async (kind, steps) => {
    pointer(kind);
    const nothing = () => {};
    const actions = <ReactionAdd onSelect={nothing} />;
    const image = { url: "/plan.png", mediaType: "image/png" };
    const screen = await render(
      <div className="thread-rhythm p-4">
        <ThreadMessage
          text="Check these"
          time="8m"
          onEdit={nothing}
          actions={actions}
          reactions={
            <Reactions
              reactions={[..."👍🎉🔥👀🙏🚀💯👏🤝"].map((emoji) => ({
                emoji,
                count: 2,
                users: [],
                reacted: false,
              }))}
              onToggle={nothing}
              showAdd={false}
            />
          }
        />
        <ThreadMessage
          text="And the lobby"
          time="8m"
          onEdit={nothing}
          actions={actions}
          files={[image]}
        />
        <ThreadMessage
          text="And this"
          files={[{ ...image, url: "/two.png" }]}
          actions={actions}
        />
      </div>,
    );
    const hit = (button: Element) => {
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      return steps.every(
        (step) =>
          document.elementFromPoint(x, y + step)?.closest("button") === button,
      );
    };
    // Three rows (8 buttons), nine pills, which wrap, two pictures.
    await expect
      .poll(() => screen.container.querySelectorAll("button").length)
      .toBe(19);
    await expect
      .poll(() =>
        [...screen.container.querySelectorAll("button")]
          .filter((button) => !hit(button))
          .map((button) => button.ariaLabel),
      )
      .toEqual([]);
  },
);
