import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
// The fold measures the row against its room, which needs real layout.
import geometryCss from "../../test/geometry.css?inline";
import { DropdownMenuItem } from "./dropdown-menu";
import { ScopeTabs, type ScopeTabsItem } from "./scope-tabs";
import { TabsFoldContext } from "./use-overflow";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const LINKS: ScopeTabsItem[] = [
  { value: "overview", label: "Overview", href: "/p/12" },
  { value: "tasks", label: "Tasks", href: "/p/12/tasks", count: 4 },
  {
    value: "files",
    label: "Files",
    href: "/p/12/files",
    also: ["/p/12/files/9"],
  },
];

/** Links that never navigate: the test drives `currentHref` itself, as a router would. */
function Inert(props: React.ComponentProps<"a">) {
  return (
    <a
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        event.preventDefault();
      }}
    />
  );
}

const link = (href: string) =>
  document.querySelector<HTMLAnchorElement>(
    `nav [data-slot="tabs-list"] a[href="${href}"]`,
  )!;

test("links: a click is current at once and pending until currentHref moves; also paths count", async () => {
  function Host() {
    const [path, setPath] = React.useState("/p/12");
    return (
      <>
        <ScopeTabs
          label="Project tabs"
          items={LINKS}
          currentHref={path}
          linkRender={<Inert />}
        />
        <button type="button" onClick={() => setPath("/p/12/files/9")}>
          land
        </button>
      </>
    );
  }
  const screen = await render(<Host />);
  const nav = screen.getByRole("navigation", { name: "Project tabs" });
  expect(link("/p/12").getAttribute("aria-current")).toBe("page");
  link("/p/12/tasks").click();
  await expect
    .poll(() => link("/p/12/tasks").getAttribute("aria-current"))
    .toBe("page");
  expect(link("/p/12/tasks").hasAttribute("data-pending")).toBe(true);
  expect(link("/p/12").getAttribute("aria-current")).toBeNull();
  await expect.element(nav).toHaveAttribute("aria-busy", "true");

  await screen.getByRole("button", { name: "land" }).click();
  await expect
    .poll(() => link("/p/12/files").getAttribute("aria-current"))
    .toBe("page");
  expect(link("/p/12/tasks").hasAttribute("data-pending")).toBe(false);
  await expect.element(nav).not.toHaveAttribute("aria-busy");
});

const VIEWS: ScopeTabsItem[] = [
  { value: "all", label: "All requests" },
  { value: "board", label: "By status", locked: true },
  { value: "mine", label: "My follow-ups", changed: true, section: "Mine" },
];

function Views(
  props: Partial<React.ComponentProps<typeof ScopeTabs<"grid" | "board">>> & {
    width?: number;
  },
) {
  const [value, setValue] = React.useState("all");
  return (
    <div style={{ width: props.width ?? 900 }}>
      <ScopeTabs<"grid" | "board">
        label="Views"
        items={VIEWS}
        value={value}
        onValueChange={setValue}
        {...props}
      />
    </div>
  );
}

test("saved views: marks read aloud, a section label, and the + reports only the kind", async () => {
  const onCreate = vi.fn();
  const screen = await render(
    <Views
      onCreate={onCreate}
      createKinds={[
        { value: "grid", label: "Grid" },
        { value: "board", label: "Board" },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("tab", { name: /^By status ?, locked$/ }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("tab", { name: /^My follow-ups ?, changed$/ }))
    .toBeVisible();
  expect(
    screen.container.querySelector('[data-slot="scope-tabs-section"]')
      ?.textContent,
  ).toBe("Mine");
  await screen.getByRole("button", { name: "New view" }).click();
  await screen.getByRole("menuitem", { name: "Board" }).click();
  expect(onCreate).toHaveBeenCalledWith("board");
});

test("no audience lost: without onCreate or actions, no + and no ⋯ are drawn", async () => {
  const screen = await render(
    <Views getItemActions={(item) => (item.locked ? null : null)} />,
  );
  await expect.element(screen.getByRole("tablist")).toBeVisible();
  expect(
    screen.container.querySelector(
      '[data-slot="scope-tabs-create"], [data-slot="scope-tabs-actions"]',
    ),
  ).toBeNull();
});

test("actionsIn tab: a second press or ↓ opens the open tab's menu, the first press only opens the view", async () => {
  const screen = await render(
    <Views
      actionsIn="tab"
      onCreate={() => {}}
      getItemActions={() => <DropdownMenuItem>Rename</DropdownMenuItem>}
    />,
  );
  const rename = screen.getByRole("menuitem", { name: "Rename" });
  await screen.getByRole("tab", { name: /My follow-ups/ }).click();
  await expect
    .element(screen.getByRole("tab", { name: /My follow-ups/ }))
    .toHaveAttribute("aria-selected", "true");
  expect(rename.query()).toBeNull();
  await screen.getByRole("tab", { name: /My follow-ups/ }).click();
  await expect.element(rename).toBeVisible();
  await expect
    .element(screen.getByRole("menu", { name: "My follow-ups options" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(rename).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("tab", { name: /My follow-ups/ }))
    .toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(rename).toBeVisible();
});

test("actionsIn tab: the + goes into the open tab's menu before the tabs fold", async () => {
  const views = (width: number) => (
    <Views
      width={width}
      actionsIn="tab"
      onCreate={() => {}}
      getItemActions={() => <DropdownMenuItem>Rename</DropdownMenuItem>}
    />
  );
  const screen = await render(views(900));
  const strip = screen.container.querySelector<HTMLElement>(
    "[data-fold-content]",
  )!;
  const need = Math.ceil(strip.scrollWidth);
  await screen.rerender(views(need + 16));
  const row = screen.container.querySelector("[data-slot=scope-tabs]")!;
  await expect
    .poll(() => row.querySelector("[data-slot=scope-tabs-create]"))
    .toBeNull();
  expect(row.hasAttribute("data-folded")).toBe(false);
});

test("the current view's actions sit in a ⋯; folded, the + and the ⋯ become one ⋯", async () => {
  function Sized() {
    const [width, setWidth] = React.useState(900);
    return (
      <>
        <button type="button" onClick={() => setWidth(160)}>
          Narrow
        </button>
        <Views
          width={width}
          onCreate={() => {}}
          getItemActions={() => <DropdownMenuItem>Rename</DropdownMenuItem>}
        />
      </>
    );
  }
  const screen = await render(<Sized />);
  await expect
    .element(screen.getByRole("button", { name: "All requests options" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "New view" }))
    .toBeVisible();

  await screen.getByRole("button", { name: "Narrow" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Views: All requests" }))
    .toBeVisible();
  // Folded: the row stays mounted (to be measured) but hidden and inert.
  expect(
    screen.container.querySelector('[role="tablist"]')!.closest("[inert]"),
  ).not.toBeNull();
  expect(
    screen.container.querySelector('[data-slot="scope-tabs-create"]'),
  ).toBeNull();
  await screen.getByRole("button", { name: "All requests options" }).click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Rename" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("menuitem", { name: "New view" }))
    .toBeVisible();
});

test("onReorder: Alt+Shift+arrow moves a tab one place in its own section, and never past it", async () => {
  const onReorder = vi.fn();
  const screen = await render(<Views onReorder={onReorder} />);
  await screen.getByRole("tab", { name: "All requests" }).click();
  await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
  expect(onReorder).toHaveBeenCalledExactlyOnceWith("all", 1);
  onReorder.mockClear();
  await userEvent.keyboard("{Alt>}{Shift>}{ArrowLeft}{/Shift}{/Alt}");
  expect(onReorder).not.toHaveBeenCalled();
  // Nor past a tab that keeps its place.
  await screen.rerender(
    <Views onReorder={onReorder} canReorder={(item) => item.value === "all"} />,
  );
  await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
  expect(onReorder).not.toHaveBeenCalled();
});

test("overflow rest: the tabs that fit stay with the current one, the others are in a menu", async () => {
  function Row() {
    const [view, setView] = React.useState("a");
    return (
      <div style={{ width: 260 }}>
        <ScopeTabs
          label="Views"
          overflow="rest"
          value={view}
          onValueChange={setView}
          items={["a", "b", "c", "d"].map((value) => ({
            value,
            label: `View number ${value}`,
          }))}
        />
      </div>
    );
  }
  const screen = await render(<Row />);
  const inRow = () =>
    [
      ...screen.container.querySelectorAll<HTMLElement>(
        "[data-slot=scope-tabs-tab]:not([data-no-room])",
      ),
    ].map((tab) => tab.textContent);
  const menu = screen.container.querySelector("[data-slot=scope-tabs-rest]");
  expect(menu).not.toBeNull();
  expect(inRow()[0]).toBe("View number a");
  expect(inRow().length).toBeLessThan(4);

  await userEvent.click(menu!);
  await screen.getByRole("menuitemradio", { name: "View number d" }).click();
  await expect.poll(inRow).toContain("View number d");
  const row = screen.container.querySelector("[data-slot=scope-tabs]")!;
  expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
});

test("overflow rest: more room shows its tabs in the same picture", async () => {
  const screen = await render(
    <div data-testid="room" style={{ width: 170 }}>
      <ScopeTabs
        label="Views"
        overflow="rest"
        value="a"
        onValueChange={() => {}}
        items={["a", "b", "c"].map((value) => ({
          value,
          label: `View number ${value}`,
        }))}
      />
    </div>,
  );
  const room = screen.getByTestId("room").element() as HTMLElement;
  const menu = () =>
    screen.container.querySelector("[data-slot=scope-tabs-rest]");
  expect(menu()).not.toBeNull();
  // Runs after the row's own observer, before the browser paints.
  const painted = await new Promise((resolve) => {
    const observer = new ResizeObserver(() => {
      if (room.clientWidth !== 600) return;
      observer.disconnect();
      resolve(menu());
    });
    observer.observe(screen.container.querySelector("[data-slot=scope-tabs]")!);
    room.style.width = "600px";
  });
  expect(painted).toBeNull();
});

test("overflow rest: the focus of a tab without room goes to the menu, and back once it has room", async () => {
  const items = ["a", "b", "c"].map((value) => ({
    value,
    label: `View number ${value}`,
  }));
  const screen = await render(
    <div data-testid="room" style={{ width: 600 }}>
      <ScopeTabs
        label="Views"
        overflow="rest"
        value="a"
        onValueChange={() => {}}
        items={items}
      />
    </div>,
  );
  const room = screen.getByTestId("room").element() as HTMLElement;
  const menu = () =>
    screen.container.querySelector("[data-slot=scope-tabs-rest]");
  await expect.poll(menu).toBeNull();
  const tab = (name: string) =>
    screen.container.querySelector<HTMLElement>(
      `[data-slot=scope-tabs-tab]:nth-of-type(${name === "a" ? 1 : 3})`,
    )!;
  tab("a").focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.poll(() => document.activeElement).toBe(tab("c"));
  room.style.width = "170px";
  await expect.poll(() => menu() !== null).toBe(true);
  await expect.poll(() => document.activeElement).toBe(menu());
  room.style.width = "600px";
  await expect.poll(menu).toBeNull();
  await expect.poll(() => document.activeElement).toBe(tab("a"));
});

test("overflow rest with links: the links without room go to +n as real links, out of the Tab order", async () => {
  const items = ["a", "b", "c"].map((value) => ({
    value,
    label: `Family number ${value}`,
    href: `/families/${value}`,
  }));
  const screen = await render(
    <div data-testid="room" style={{ width: 170 }}>
      <ScopeTabs
        label="Families"
        overflow="rest"
        items={items}
        currentHref="/families/a"
        linkRender={<Inert />}
      />
    </div>,
  );
  const menu = () =>
    screen.container.querySelector<HTMLElement>("[data-slot=scope-tabs-rest]");
  await expect.poll(() => menu() !== null).toBe(true);
  // The current one keeps its place; one without room is no stop of the Tab key.
  expect(link("/families/a").hasAttribute("data-no-room")).toBe(false);
  expect(link("/families/c").hasAttribute("data-no-room")).toBe(true);
  expect(link("/families/c").tabIndex).toBe(-1);
  await userEvent.click(menu()!);
  const row = screen.getByRole("menuitem", { name: "Family number c" });
  await expect.element(row).toBeVisible();
  expect((row.element() as HTMLAnchorElement).getAttribute("href")).toBe(
    "/families/c",
  );
  await userEvent.keyboard("{Escape}");
  (screen.getByTestId("room").element() as HTMLElement).style.width = "600px";
  await expect.poll(menu).toBeNull();
});

test("a toolbar's views: a focused tab hands its focus to the menu as the window folds them below sm, and back", async () => {
  await page.viewport(1024, 700);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <TabsFoldContext.Provider value="rest">
      <ScopeTabs
        label="Views"
        value="a"
        onValueChange={() => {}}
        items={["a", "b"].map((value) => ({ value, label: `View ${value}` }))}
        onCreate={() => {}}
      />
    </TabsFoldContext.Provider>,
  );
  const tab = screen.container.querySelector<HTMLElement>(
    "[data-slot=scope-tabs-tab]",
  )!;
  const trigger = screen.container.querySelector<HTMLElement>(
    "[data-fold-trigger]",
  )!;
  await expect.poll(() => tab.checkVisibility()).toBe(true);
  tab.focus();
  await page.viewport(390, 700);
  await expect.poll(() => document.activeElement).toBe(trigger);
  await page.viewport(1024, 700);
  await expect.poll(() => document.activeElement).toBe(tab);
  // The + beside the strip folds into the same menu: its focus goes there too.
  const create = screen.container.querySelector<HTMLElement>(
    "[data-slot=scope-tabs-create]",
  )!;
  create.focus();
  await page.viewport(390, 700);
  await expect.poll(() => document.activeElement).toBe(trigger);
  await page.viewport(1024, 700);
});
