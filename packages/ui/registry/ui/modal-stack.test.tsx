import * as React from "react";
import { Menu } from "@base-ui/react/menu";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { Drawer, DrawerContent, DrawerTitle } from "./drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import {
  DropdownMenuAtPoint,
  type DropdownMenuPoint,
} from "./dropdown-menu-form";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
// The real CSS: without it nothing covers anything, and a pointer lands anywhere.
import "../../test/geometry.css";

// What a modal makes inert is what is behind it: never what opened on top of it.
const modals = {
  Dialog: ({ children, ...props }: React.ComponentProps<typeof Dialog>) => (
    <Dialog {...props}>
      <DialogContent>
        <DialogTitle>Table settings</DialogTitle>
        {children as React.ReactNode}
      </DialogContent>
    </Dialog>
  ),
  Drawer: ({
    children,
    open,
    onOpenChange,
  }: {
    children?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  }) => (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerTitle>Table settings</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  ),
};
const el = (name: string) =>
  document.querySelector<HTMLElement>(`[data-testid="${name}"]`);
const isInert = (name: string) => Boolean(el(name)?.closest("[inert]"));
const aSecond = () => new Promise((done) => setTimeout(done, 1000));

test.each([
  ["Dialog", "beside"],
  ["Dialog", "inside"],
  ["Drawer", "beside"],
  ["Drawer", "inside"],
] as const)(
  "%s: a submenu of a menu rendered %s it opens once under the mouse, stays open, and takes a click",
  async (kind, where) => {
    await page.viewport(1280, 800);
    const Modal = modals[kind];
    const subOpen = vi.fn();
    const picked = vi.fn();
    function Page() {
      const [point, setPoint] = React.useState<DropdownMenuPoint | null>(null);
      const rows = (
        <>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuSub onOpenChange={(open) => subOpen(open)}>
            <DropdownMenuSubTrigger>Who fills it</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={picked}>Agents</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </>
      );
      return (
        <>
          <Modal open>
            {where === "inside" ? (
              <DropdownMenu>
                <DropdownMenuTrigger>Edit field</DropdownMenuTrigger>
                <DropdownMenuContent>{rows}</DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                type="button"
                onClick={() => setPoint({ x: 200, y: 200 })}
              >
                Edit field
              </button>
            )}
          </Modal>
          {where === "beside" ? (
            <DropdownMenuAtPoint point={point} onClose={() => setPoint(null)}>
              {rows}
            </DropdownMenuAtPoint>
          ) : null}
        </>
      );
    }
    await render(<Page />);
    await userEvent.click(page.getByRole("button", { name: "Edit field" }));
    const trigger = page.getByRole("menuitem", { name: "Who fills it" });
    await userEvent.hover(trigger);
    await expect.element(page.getByText("Agents")).toBeVisible();
    await aSecond();
    await userEvent.click(trigger);
    await aSecond();
    expect(subOpen.mock.calls).toEqual([[true]]);
    await userEvent.click(page.getByText("Agents"));
    expect(picked).toHaveBeenCalledOnce();
  },
);

test("a popover opened over a modal keeps working while the select in it is open", async () => {
  await page.viewport(1280, 800);
  function Page() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Table settings</DialogTitle>
            <button type="button" onClick={() => setOpen(true)}>
              Filter
            </button>
          </DialogContent>
        </Dialog>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="fixed top-10 left-10">
            Anchor
          </PopoverTrigger>
          <PopoverContent data-testid="popover">
            <Select items={{ a: "Any", b: "All" }}>
              <SelectTrigger aria-label="Match">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">Any</SelectItem>
                <SelectItem value="b">All</SelectItem>
              </SelectContent>
            </Select>
          </PopoverContent>
        </Popover>
      </>
    );
  }
  await render(<Page />);
  await userEvent.click(page.getByRole("button", { name: "Filter" }));
  await userEvent.click(page.getByRole("combobox", { name: "Match" }));
  await expect.element(page.getByRole("option", { name: "All" })).toBeVisible();
  await aSecond();
  expect(isInert("popover")).toBe(false);
  await userEvent.click(page.getByRole("option", { name: "All" }));
  await expect
    .element(
      page.getByRole("combobox", { name: "Match" }).filter({ hasText: "All" }),
    )
    .toBeVisible();
});

test("a menu that was open when the modal opened is inert, also while a menu is open over the modal", async () => {
  await page.viewport(1280, 800);
  function Page({ modal, over }: { modal: boolean; over: boolean }) {
    return (
      <>
        <button type="button" data-testid="page">
          Page
        </button>
        <DropdownMenu open modal={false}>
          <DropdownMenuTrigger>Behind</DropdownMenuTrigger>
          <DropdownMenuContent data-testid="behind">
            <DropdownMenuItem>Old</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={modal}>
          <DialogContent>
            <DialogTitle>Table settings</DialogTitle>
          </DialogContent>
        </Dialog>
        <DropdownMenuAtPoint
          point={over ? { x: 300, y: 300 } : null}
          onClose={() => {}}
        >
          <DropdownMenuItem data-testid="over">New</DropdownMenuItem>
        </DropdownMenuAtPoint>
      </>
    );
  }
  const screen = await render(<Page modal={false} over={false} />);
  await expect.poll(() => el("behind")).not.toBeNull();
  expect(isInert("behind")).toBe(false);
  await screen.rerender(<Page modal over={false} />);
  await expect.poll(() => isInert("behind")).toBe(true);
  expect(isInert("page")).toBe(true);
  await screen.rerender(<Page modal over />);
  await expect.poll(() => el("over")).not.toBeNull();
  await aSecond();
  expect(isInert("over")).toBe(false);
  expect(isInert("behind")).toBe(true);
  await screen.rerender(<Page modal={false} over={false} />);
  await expect.poll(() => isInert("behind")).toBe(false);
  expect(isInert("page")).toBe(false);
});

test.each(["inside", "beside"] as const)(
  "a second modal rendered %s the first makes it inert, its own menus don't, and what it covered comes back",
  async (where) => {
    await page.viewport(1280, 800);
    function Page({ first, last }: { first: boolean; last: boolean }) {
      const [point, setPoint] = React.useState<DropdownMenuPoint | null>(null);
      const second = (
        <Dialog open={last}>
          <DialogContent>
            <DialogTitle>Second</DialogTitle>
            <button
              type="button"
              data-testid="second"
              onClick={() => setPoint({ x: 20, y: 20 })}
            >
              More
            </button>
            <DropdownMenuAtPoint point={point} onClose={() => setPoint(null)}>
              <DropdownMenuItem data-testid="item">Pick</DropdownMenuItem>
            </DropdownMenuAtPoint>
          </DialogContent>
        </Dialog>
      );
      return (
        <>
          <button type="button" data-testid="page">
            Page
          </button>
          <Drawer open={first}>
            <DrawerContent>
              <DrawerTitle>First</DrawerTitle>
              <button type="button" data-testid="first">
                First
              </button>
              {where === "inside" ? second : null}
            </DrawerContent>
          </Drawer>
          {where === "beside" ? second : null}
        </>
      );
    }
    const screen = await render(<Page first last={false} />);
    await expect.poll(() => isInert("page")).toBe(true);
    expect(isInert("first")).toBe(false);
    await screen.rerender(<Page first last />);
    await expect.poll(() => isInert("first")).toBe(true);
    expect(isInert("second")).toBe(false);
    await userEvent.click(page.getByTestId("second"));
    await expect.poll(() => el("item")).not.toBeNull();
    await aSecond();
    expect(isInert("item")).toBe(false);
    // The first modal leaves the second alone too: only a menu's own scrim stands over it.
    expect(isInert("second")).toBe(false);
    await userEvent.click(page.getByTestId("item"));
    await screen.rerender(<Page first last={false} />);
    await expect.poll(() => isInert("first")).toBe(false);
    expect(isInert("page")).toBe(true);
    await screen.rerender(<Page first={false} last={false} />);
    await expect.poll(() => isInert("page")).toBe(false);
  },
);

test("a menu kept mounted while closed is behind until it opens over the modal, each time", async () => {
  await page.viewport(1280, 800);
  const picked = vi.fn();
  function Page() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Table settings</DialogTitle>
            <button type="button" onClick={() => setOpen(true)}>
              Open menu
            </button>
          </DialogContent>
        </Dialog>
        <Menu.Root open={open} onOpenChange={setOpen}>
          <Menu.Trigger className="fixed top-4 left-4">Anchor</Menu.Trigger>
          <Menu.Portal keepMounted>
            {/* Earlier in the page than the dialog, so it needs a step more to be drawn over it. */}
            <Menu.Positioner style={{ zIndex: 60 }}>
              <Menu.Popup className="bg-popover p-2">
                <Menu.Item data-testid="kept" onClick={picked}>
                  Kept
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </>
    );
  }
  await render(<Page />);
  await expect.poll(() => isInert("kept")).toBe(true);
  for (const time of [1, 2]) {
    await userEvent.click(page.getByRole("button", { name: "Open menu" }));
    await expect.poll(() => isInert("kept")).toBe(false);
    await userEvent.click(page.getByTestId("kept"));
    expect(picked).toHaveBeenCalledTimes(time);
    await expect
      .poll(() => el("kept")!.closest("[data-closed]"))
      .not.toBeNull();
  }
});

test("Tab stays in the modal, before and after a menu opened over it", async () => {
  await page.viewport(1280, 800);
  const before = document.createElement("button");
  before.textContent = "Before";
  document.body.prepend(before);
  onTestFinished(() => before.remove());
  function Page() {
    const [point, setPoint] = React.useState<DropdownMenuPoint | null>(null);
    return (
      <>
        <button type="button">Page</button>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Table settings</DialogTitle>
            <button type="button" onClick={() => setPoint({ x: 200, y: 200 })}>
              Edit field
            </button>
          </DialogContent>
        </Dialog>
        <DropdownMenuAtPoint point={point} onClose={() => setPoint(null)}>
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuAtPoint>
      </>
    );
  }
  await render(<Page />);
  const stays = async () => {
    for (let press = 0; press < 6; press += 1) {
      await userEvent.keyboard(press < 3 ? "{Tab}" : "{Shift>}{Tab}{/Shift}");
      await expect
        .poll(() => document.activeElement?.closest("[role=dialog]"))
        .not.toBeNull();
    }
  };
  await stays();
  await userEvent.click(page.getByRole("button", { name: "Edit field" }));
  await expect
    .element(page.getByRole("menuitem", { name: "Rename" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull();
  await userEvent.click(page.getByRole("button", { name: "Edit field" }));
  await userEvent.click(page.getByRole("menuitem", { name: "Rename" }));
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull();
  await stays();
});

test("of two modals opened at once, side by side, the later one works and the first is inert", async () => {
  await page.viewport(1280, 800);
  const picked = vi.fn();
  function Page({ first, last }: { first: boolean; last: boolean }) {
    return (
      <>
        {(["first", "last"] as const).map((name) => (
          <Dialog key={name} open={name === "first" ? first : last}>
            <DialogContent>
              <DialogTitle>{name}</DialogTitle>
              <button type="button" data-testid={name} onClick={picked}>
                {name}
              </button>
            </DialogContent>
          </Dialog>
        ))}
      </>
    );
  }
  const screen = await render(<Page first last />);
  await expect.poll(() => isInert("first")).toBe(true);
  await aSecond();
  expect(isInert("last")).toBe(false);
  await userEvent.click(page.getByTestId("last"));
  expect(picked).toHaveBeenCalledOnce();
  await screen.rerender(<Page first last={false} />);
  await expect.poll(() => isInert("first")).toBe(false);
});
