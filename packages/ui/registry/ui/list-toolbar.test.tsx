import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { cdp, page, userEvent } from "vitest/browser";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, onTestFinished, test, vi } from "vitest";
import { Redo2, Undo2 } from "lucide-react";
import {
  ListToolbar,
  ListToolbarDrillHeader,
  ListToolbarMenu,
  ListToolbarPopover,
  ListToolbarSheetDone,
  type ListToolbarLayoutValue,
} from "./list-toolbar";
import { AddFilterMenu } from "./add-filter-menu";
import {
  FilterBuilder,
  SortBuilder,
  type SortBuilderEntry,
  type FilterField,
  type FilterNode,
} from "./filter-builder";
import { DataGrid } from "./data-grid";
import { DisplayMenu } from "./display-menu";
import { FilterRow } from "./filter-row";
import { SortMenu } from "./sort-menu";
import { Button } from "./button";
import { ButtonGroup, ButtonGroupSeparator } from "./button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { ScopeTabs } from "./scope-tabs";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const SORT_FIELDS = [
  { key: "due", label: "Due date", type: "date" as const },
  { key: "title", label: "Title" },
];

function Harness({ width = 1120 }: { width?: number }) {
  const [query, setQuery] = React.useState("");
  const [layout, setLayout] = React.useState<ListToolbarLayoutValue>("list");
  const [sort, setSort] = React.useState({
    key: "due",
    direction: "asc" as "asc" | "desc",
  });
  const [closed, setClosed] = React.useState(false);
  return (
    <div style={{ width }}>
      <ListToolbar
        tabs={
          <ScopeTabs
            label="Scope"
            items={[
              { value: "mine", label: "My tasks" },
              { value: "created", label: "Created by me" },
              { value: "reports", label: "My reports" },
              { value: "shared", label: "Shared with me" },
              { value: "all", label: "All" },
            ]}
          />
        }
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
        }}
        filterRow={<FilterRow chips={[]} />}
        sort={{
          content: (
            <SortMenu
              fields={SORT_FIELDS}
              value={sort}
              defaultValue={{ key: "due", direction: "asc" }}
              onValueChange={(next) => setSort(next)}
            />
          ),
          isDefault: sort.key === "due" && sort.direction === "asc",
          summary: "Due date",
        }}
        layout={{
          value: layout,
          options: ["list", "board"],
          onValueChange: setLayout,
        }}
        display={
          <DisplayMenu
            toggles={[
              {
                id: "closed",
                label: "Show closed",
                checked: closed,
                onCheckedChange: setClosed,
              },
            ]}
            isDefault={!closed}
            onReset={() => setClosed(false)}
          />
        }
        more={
          <ListToolbarMenu
            items={[
              { id: "reset", label: "Reset to default", onSelect: () => {} },
            ]}
          />
        }
      />
    </div>
  );
}
/** Every part of the row that shows, with where it stands. */
function rowParts(host: HTMLElement) {
  const row = host.querySelector<HTMLElement>(
    '[data-slot="list-toolbar-row"]',
  )!;
  const origin = row.getBoundingClientRect();
  const parts = [
    ...row.querySelectorAll<HTMLElement>(
      "button, [data-slot=list-toolbar-search]",
    ),
  ]
    .filter((node) => node.offsetWidth > 0)
    .filter(
      (node) => !node.parentElement?.closest("[data-slot=list-toolbar-search]"),
    )
    .map((node) => {
      const box = node.getBoundingClientRect();
      const name =
        node.dataset.slot === "list-toolbar-search"
          ? "field"
          : (node.getAttribute("aria-label") ?? node.textContent);
      return `${name} ${Math.round(box.left - origin.left)},${Math.round(box.top - origin.top)} ${Math.round(box.width)}`;
    });
  return [`row ${Math.round(origin.height)}`, ...parts];
}

/** A page's toolbar as the server sends it, for the first-paint tests. */
function PageToolbar({
  primary,
  size,
  value = "",
  bare,
  state,
  edit,
  count,
  icon,
  inline,
}: {
  primary?: string;
  size?: "compact";
  value?: string;
  /** Display holds nothing of its own. */
  bare?: boolean;
  /** The state button's width, in px. */
  state?: number;
  /** Undo and redo, with no ⋯ of the page's own. */
  edit?: boolean;
  count?: number;
  /** The search is an icon at every width. */
  icon?: boolean;
  /** The tabs stand on the row itself. */
  inline?: boolean;
}) {
  return (
    <ListToolbar
      size={size}
      tabs={inline ? <div>Views</div> : undefined}
      tabsPlacement={inline ? "inline" : undefined}
      search={{
        value,
        onValueChange: () => {},
        placeholder: "Search tasks",
        variant: icon ? "icon" : undefined,
      }}
      filter={{ count }}
      filterRow={<FilterRow chips={[]} />}
      sort={{ content: null }}
      layout={{
        value: "list",
        options: ["list", "board"],
        onValueChange: () => {},
      }}
      display={
        <DisplayMenu
          toggles={
            bare
              ? []
              : [
                  {
                    id: "closed",
                    label: "Show closed",
                    checked: false,
                    onCheckedChange: () => {},
                  },
                ]
          }
        />
      }
      more={
        edit ? undefined : (
          <ListToolbarMenu
            items={[{ id: "reset", label: "Reset", onSelect: () => {} }]}
          />
        )
      }
      state={
        state ? <Button style={{ width: state }}>Save view</Button> : undefined
      }
      edit={
        edit
          ? [
              { id: "undo", label: "Undo", icon: <Undo2 />, onSelect() {} },
              { id: "redo", label: "Redo", icon: <Redo2 />, onSelect() {} },
            ]
          : undefined
      }
      primary={primary ? <Button>{primary}</Button> : undefined}
    />
  );
}

/** The server's HTML on the page, and the page coming alive. */
function serverPage(toolbar: React.ReactElement, width: number) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = renderToString(toolbar);
  document.body.append(host);
  let root: ReturnType<typeof hydrateRoot> | undefined;
  return {
    host,
    async comeAlive() {
      const lead = () =>
        host.querySelector('[data-slot="list-toolbar-lead"]')?.className;
      const before = lead();
      root = hydrateRoot(host, toolbar);
      await expect.poll(lead, { interval: 5 }).not.toBe(before);
    },
    leave() {
      root?.unmount();
      host.remove();
    },
  };
}

test.each<[string, React.ComponentProps<typeof PageToolbar>]>([
  ["with a primary", { primary: "New task" }],
  ["without one", {}],
  ["compact", { primary: "New task", size: "compact" }],
  ["a Display that only holds what folds", { primary: "New task", bare: true }],
  ["holding a query", { primary: "New task", value: "orchid" }],
  [
    "a primary wider than the tools",
    { primary: "New project from a template" },
  ],
  ["a filter count", { primary: "New task", count: 12 }],
  ["a wide state button", { primary: "New row", state: 145 }],
  ["edit tools", { edit: true }],
  [
    "edit tools and a state button",
    { primary: "New row", edit: true, state: 86 },
  ],
  [
    "edit tools and a wide state button",
    { primary: "New row", edit: true, state: 145 },
  ],
  ["an icon search", { primary: "New task", icon: true }],
  [
    "an icon search holding a query",
    { primary: "New task", icon: true, value: "orchid" },
  ],
  ["inline tabs", { primary: "New row", inline: true }],
  [
    "inline tabs, edit tools and a state button",
    { primary: "New row", inline: true, edit: true, state: 86 },
  ],
  [
    "inline tabs and a query",
    { primary: "New row", inline: true, value: "orchid" },
  ],
])(
  "the server's HTML is already the measured row, at every width: %s",
  async (_name, props) => {
    // A phone's open search is the whole row at every width (see the phone test below).
    if (props.inline && props.value) {
      await page.viewport(1440, 900);
      onTestFinished(() => page.viewport(414, 896));
    }
    const seen = new Set<number>();
    const moved: Record<string, [string[], string[]]> = {};
    for (let width = 180; width <= 860; width += 10) {
      const page = serverPage(<PageToolbar {...props} />, width);
      try {
        const before = rowParts(page.host);
        await page.comeAlive();
        const after = rowParts(page.host);
        if (String(before) !== String(after))
          moved[`${width}px`] = [before, after];
        seen.add(before.length);
      } finally {
        page.leave();
      }
    }
    expect(moved).toEqual({});
    // The sweep crossed the folds: narrow rows show fewer parts than wide ones.
    expect(seen.size).toBeGreaterThan(1);
  },
);

test.each<[string, boolean, React.ReactElement, number]>([
  ["Search tasks", false, <PageToolbar primary="New task" />, 340],
  ["Search tasks", true, <PageToolbar primary="New task" />, 340],
  ["Search tasks", false, <PageToolbar icon />, 860],
  ["Search tasks", true, <PageToolbar icon />, 860],
  ["More", false, <PageToolbar edit />, 200],
  ["More", true, <PageToolbar edit />, 200],
])(
  "a stand-in used before the page is live hands over: %s, tapped %s",
  async (name, tapped, toolbar, width) => {
    const page = serverPage(toolbar, width);
    try {
      const standIn = [
        ...page.host.querySelectorAll<HTMLElement>(
          `button[aria-label="${name}"]`,
        ),
      ].find((node) => node.offsetWidth > 0)!;
      if (tapped) await userEvent.click(standIn);
      else
        for (let i = 0; i < 9 && document.activeElement !== standIn; i++)
          await userEvent.tab();
      expect(document.activeElement).toBe(standIn);
      await page.comeAlive();
      if (!tapped) {
        // Tabbed to: the real tool has the focus, and nothing opened.
        expect(page.host.contains(document.activeElement)).toBe(true);
        expect(document.activeElement?.getAttribute("aria-label")).toBe(name);
        expect(document.activeElement?.tagName).toBe("BUTTON");
      } else if (name === "More")
        await expect
          .poll(() => document.querySelector('[role="menu"]')?.textContent)
          .toContain("Undo");
      else
        await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
    } finally {
      page.leave();
    }
  },
);

test.each([
  ["covers the tabs where both don't fit", 420, "hidden", ""],
  ["covers them when its query came with the page", 420, "hidden", "orchid"],
  ["stands beside the tabs where they do", 1120, "visible", ""],
])(
  "inline tabs share the row with the tools; an open search %s",
  async (_name, width, tabsWhileOpen, value) => {
    // A wide screen's row at this width; a phone's is the test after the next.
    await page.viewport(1440, 900);
    onTestFinished(() => page.viewport(414, 896));
    function Page() {
      const [query, setQuery] = React.useState(value);
      return (
        <div style={{ width }}>
          <ListToolbar
            tabsPlacement="inline"
            tabs={
              <ScopeTabs
                label="Views"
                items={[
                  { value: "all", label: "All fixtures" },
                  { value: "status", label: "By status" },
                  { value: "date", label: "By date" },
                ]}
              />
            }
            search={{
              value: query,
              onValueChange: setQuery,
              placeholder: "Search rows",
            }}
            filterRow={<FilterRow chips={[]} />}
          />
        </div>
      );
    }
    const screen = await render(<Page />);
    // Against the row: the test window is narrower, so taking the focus can scroll it sideways.
    const box = (slot: string) => {
      const at = (name: string) =>
        screen.container
          .querySelector(`[data-slot="${name}"]`)!
          .getBoundingClientRect();
      const origin = at("list-toolbar-row");
      const { x, y, width, height } = at(slot);
      return new DOMRect(x - origin.x, y - origin.y, width, height);
    };
    const row = box("list-toolbar-row");
    const tabs = box("list-toolbar-tabs");
    const filter = box("list-toolbar-filter");
    const folded = () =>
      screen.container
        .querySelector('[data-slot="scope-tabs"]')!
        .hasAttribute("data-folded");
    expect(tabs.left).toBe(row.left);
    expect(tabs.top).toBeGreaterThanOrEqual(row.top);
    expect(tabs.bottom).toBeLessThanOrEqual(row.bottom);
    expect(tabs.right).toBeLessThan(filter.left);
    const strip = screen.container.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-tabs"]',
    )!;
    const field = screen.getByRole("searchbox", { name: "Search rows" });
    if (value) {
      // Nobody is searching: the views stay in reach beside the query.
      expect(getComputedStyle(strip).visibility).toBe("visible");
      await field.click();
      await userEvent.keyboard("{Escape}");
      await expect.element(field).toHaveValue("");
    } else await screen.getByRole("button", { name: "Search rows" }).click();
    await expect.element(field).toHaveFocus();
    // Polled: under reduced motion the base CSS turns every change into a frame's transition.
    await expect
      .poll(() => getComputedStyle(strip).visibility)
      .toBe(tabsWhileOpen);
    if (tabsWhileOpen === "visible")
      expect(box("list-toolbar-tabs").right).toBeLessThanOrEqual(
        box("list-toolbar-search").left,
      );
    else expect(box("list-toolbar-search").left).toBe(row.left);
    // The tools stay where they were, and the field ends before them.
    expect(box("list-toolbar-filter").left).toBe(filter.left);
    expect(box("list-toolbar-search").right).toBeLessThan(filter.left);
    await userEvent.keyboard("{Escape}");
    await expect.element(field).not.toBeInTheDocument();
    await expect.poll(() => getComputedStyle(strip).visibility).toBe("visible");
    // They fit beside the icon at both widths.
    await expect.poll(folded).toBe(false);
  },
);

// At the row widths of a 1038 and a 900 page, with as many views as nearly fill them.
test.each([
  [1038, 4],
  [900, 3],
] as const)(
  "beside an open search at %i, a view folds only when it lacks room: the field gives way from 280 to 240 first",
  async (base, count) => {
    await page.viewport(1440, 900);
    onTestFinished(() => page.viewport(414, 896));
    const views = (count: number) =>
      ["All requests", "Open", "By status", "My requests", "Delivered", "Late"]
        .slice(0, count)
        .map((label) => ({ value: label, label }));
    const Page = ({ width, count }: { width: number; count: number }) => (
      <div style={{ width }}>
        <ListToolbar
          tabsPlacement="inline"
          tabs={
            <ScopeTabs label="Views" items={views(count)} onCreate={() => {}} />
          }
          // A query holds the field open.
          search={{
            value: "oak",
            onValueChange: () => {},
            placeholder: "Search",
          }}
          filter={{}}
          sort={{ content: null }}
          display={<span />}
          primary={<button type="button">New row</button>}
        />
      </div>
    );
    const q = (slot: string) =>
      document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
    const rest = () => q("scope-tabs-rest");
    const screen = await render(<Page width={base} count={count} />);
    await expect
      .poll(() => q("list-toolbar-search")?.offsetWidth)
      .toBeGreaterThan(0);
    // What the views need with their +, measured with nothing folded, and what the tools take.
    await screen.rerender(<Page width={1400} count={count} />);
    await expect.poll(rest).toBeNull();
    const start = q("list-toolbar-start")!.getBoundingClientRect();
    const plus = q("list-toolbar-tabs")!
      .querySelector<HTMLElement>("[data-fold-reserve]")!
      .getBoundingClientRect();
    const need = Math.ceil(plus.right - start.left);
    const frames = async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    };
    const at = async (free: number) => {
      // The start box holds the views, an 8px gap and the field; the tools beside it may fold at a
      // narrower row, so the row is set until the start box is what is asked.
      let width = 1400 - start.width + need + 8 + 280 + free;
      for (let round = 0; round < 3; round++) {
        await screen.rerender(<Page width={Math.round(width)} count={count} />);
        await frames();
        const tools =
          width - q("list-toolbar-start")!.getBoundingClientRect().width;
        const next = tools + need + 8 + 280 + free;
        if (Math.abs(next - width) < 1) break;
        width = next;
      }
    };
    // 140px to spare: nothing folds, the field is 280.
    await at(140);
    await expect.poll(rest).toBeNull();
    expect(q("list-toolbar-search")!.offsetWidth).toBe(280);
    // 10px short of a 280 field: the field gives them, no view folds.
    await at(-10);
    await expect.poll(rest).toBeNull();
    await expect
      .poll(() => q("list-toolbar-search")!.offsetWidth)
      .toBeLessThanOrEqual(271);
    // 10px short of even a 240 field: one view folds into +N, the field keeps its 240.
    await at(-50);
    await expect.poll(rest).not.toBeNull();
    expect(q("list-toolbar-search")!.offsetWidth).toBeGreaterThanOrEqual(240);
  },
);

test.each([390, 360])(
  "on a %ipx phone a query left in the field keeps the whole row: the tools it covers stay away, it never shrinks to two fifths",
  async (width) => {
    await page.viewport(width, 844);
    onTestFinished(() => page.viewport(414, 896));
    const views = ["All", "Favourites", "Shared with me"].map((label) => ({
      value: label,
      label,
    }));
    function Page() {
      const [query, setQuery] = React.useState("");
      return (
        <>
          <ListToolbar
            tabsPlacement="inline"
            tabs={<ScopeTabs label="Views" items={views} />}
            search={{
              value: query,
              onValueChange: setQuery,
              placeholder: "Find a file",
            }}
            filter={{}}
            display={<span />}
          />
          <button type="button">A row</button>
        </>
      );
    }
    const screen = await render(<Page />);
    const q = (slot: string) =>
      document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
    await screen.getByRole("button", { name: "Find a file" }).click();
    const field = screen.getByRole("searchbox", { name: "Find a file" });
    await expect.element(field).toHaveFocus();
    await userEvent.keyboard("corvo");
    const covering = () => {
      const row = q("list-toolbar-row").getBoundingClientRect();
      const box = q("list-toolbar-search").getBoundingClientRect();
      return Math.round(box.width) >= Math.round(row.width) - 1;
    };
    await expect.poll(covering).toBe(true);
    // The focus goes (a file opened from the results, a tap on a row): the query stays, and so
    // does the field's row; the tools it covers don't come back beside a narrow field.
    await screen.getByRole("button", { name: "A row" }).click();
    await expect.element(field).not.toHaveFocus();
    await expect.element(field).toHaveValue("corvo");
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(covering()).toBe(true);
    expect(getComputedStyle(q("list-toolbar-tabs")).visibility).toBe("hidden");
    await screen.unmount();
  },
);

test.each([390, 600, 768])(
  "a query left in the field at %i: the field stays inside the start box, two fifths of it where there is no room for 240",
  async (width) => {
    await page.viewport(1440, 900);
    onTestFinished(() => page.viewport(414, 896));
    const views = ["All requests", "Open", "By status", "My requests"].map(
      (label) => ({ value: label, label }),
    );
    const screen = await render(
      <div style={{ width }}>
        <ListToolbar
          tabsPlacement="inline"
          tabs={<ScopeTabs label="Views" items={views} onCreate={() => {}} />}
          // A query holds the field open; the focus is elsewhere.
          search={{
            value: "oak",
            onValueChange: () => {},
            placeholder: "Search",
          }}
          filter={{}}
          sort={{ content: null }}
          display={<span />}
          primary={<button type="button">New row</button>}
        />
      </div>,
    );
    const q = (slot: string) =>
      document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
    await expect
      .poll(() => q("list-toolbar-search")?.offsetWidth)
      .toBeGreaterThan(0);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const start = q("list-toolbar-start")!.getBoundingClientRect();
    const field = q("list-toolbar-search")!.getBoundingClientRect();
    expect(field.right).toBeLessThanOrEqual(start.right + 0.5);
    expect(field.left).toBeGreaterThanOrEqual(start.left - 0.5);
    if (start.width < 408) {
      expect(field.width).toBeLessThanOrEqual(start.width * 0.4 + 0.5);
    } else {
      expect(field.width).toBeGreaterThanOrEqual(240);
    }
    await screen.unmount();
  },
);

test("inline views keep their places when the search opens: only those without room go into +N, and come back", async () => {
  await page.viewport(1440, 900);
  onTestFinished(() => page.viewport(414, 896));
  const page_ = (width: number) => (
    <div style={{ width }}>
      <ListToolbar
        tabsPlacement="inline"
        tabs={
          <ScopeTabs
            label="Views"
            items={[
              "All fixtures",
              "By status",
              "By date",
              "By supplier",
              "By owner",
              "Installed",
              "Snags",
            ].map((label) => ({ value: label, label }))}
            onCreate={() => {}}
          />
        }
        search={{
          value: "",
          onValueChange: () => {},
          placeholder: "Search rows",
        }}
        filter={{}}
      />
    </div>
  );
  const screen = await render(page_(1400));
  // 8px more than the views need beside the tools: every one in sight.
  const list = screen.container.querySelector<HTMLElement>(
    '[data-slot="scope-tabs"]',
  )!;
  const spare =
    list.clientWidth -
    screen.container.querySelector<HTMLElement>('[data-slot="tabs-list"]')!
      .scrollWidth -
    40;
  await screen.rerender(page_(1400 - spare + 8));
  const all = () => [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="scope-tabs-tab"]:not([data-no-room])',
    ),
  ];
  const left = (label: string) =>
    all()
      .find((tab) => tab.textContent?.includes(label))
      ?.getBoundingClientRect().left;
  const rest = () =>
    screen.container.querySelector('[data-slot="scope-tabs-rest"]');
  await expect.poll(rest).toBeNull();
  await expect.poll(() => all().length).toBe(7);
  const before = { first: left("All fixtures"), second: left("By status") };
  expect(
    screen.container
      .querySelector('[data-slot="scope-tabs"]')!
      .hasAttribute("data-folded"),
  ).toBe(false);
  await screen.getByRole("button", { name: "Search rows" }).click();
  await expect
    .element(screen.getByRole("searchbox", { name: "Search rows" }))
    .toHaveFocus();
  // The field takes 280px of their room: the last views go into +N, the first stay put.
  await expect.poll(rest).not.toBeNull();
  expect(left("All fixtures")).toBe(before.first);
  expect(left("By status")).toBe(before.second);
  // No one views menu in their place (it is the phone's, out of sight here).
  expect(
    screen.container.querySelector<HTMLElement>(
      '[data-slot="scope-tabs-fold-trigger"]',
    )?.offsetParent ?? null,
  ).toBeNull();
  // The + stands after the last view in sight.
  const plus = screen.container
    .querySelector('[data-slot="scope-tabs-create"]')!
    .getBoundingClientRect();
  expect(plus.left).toBeGreaterThan(rest()!.getBoundingClientRect().left);
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("searchbox", { name: "Search rows" }))
    .not.toBeInTheDocument();
  await expect.poll(rest).toBeNull();
});

test("on a phone the views are one menu on the current tab's pill with New view in it, the tools 36px, and an open search is the whole row", async () => {
  await page.viewport(390, 800);
  onTestFinished(() => page.viewport(414, 896));
  const onCreate = vi.fn();
  const screen = await render(
    <div style={{ width: 358 }}>
      <ListToolbar
        tabsPlacement="inline"
        tabs={
          <ScopeTabs
            label="Views"
            items={[
              { value: "all", label: "All items" },
              { value: "status", label: "By status" },
            ]}
            onCreate={onCreate}
          />
        }
        search={{
          value: "",
          onValueChange: () => {},
          placeholder: "Search rows",
        }}
        filter={{}}
        sort={{ content: <span /> }}
      />
    </div>,
  );
  const node = (slot: string) =>
    screen.container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  const trigger = node("scope-tabs-fold-trigger")!;
  expect(trigger.getBoundingClientRect().height).toBe(36);
  expect(getComputedStyle(trigger).backgroundColor).not.toBe(
    "rgba(0, 0, 0, 0)",
  );
  expect(node("list-toolbar-filter")!.getBoundingClientRect().width).toBe(36);
  // No + beside the views: it is New view in their menu.
  expect(
    [
      ...screen.container.querySelectorAll('[data-slot="scope-tabs-create"]'),
    ].some((el) => (el as HTMLElement).offsetParent != null),
  ).toBe(false);
  const rowHeight = node("list-toolbar-row")!.getBoundingClientRect().height;
  await trigger.click();
  await page.getByRole("menuitem", { name: "New view" }).click();
  expect(onCreate).toHaveBeenCalled();
  await screen.getByRole("button", { name: "Search rows" }).click();
  const field = node("list-toolbar-search")!;
  await expect.poll(() => field.getBoundingClientRect().width).toBe(358);
  expect(field.getBoundingClientRect().height).toBe(40);
  expect(node("list-toolbar-cluster")!.offsetParent).toBeNull();
  expect(node("list-toolbar-row")!.getBoundingClientRect().height).toBe(
    rowHeight,
  );
});

test("the edit group folds into ⋯ last", async () => {
  const undo = vi.fn();
  const screen = await render(
    <div style={{ width: 160 }}>
      <ListToolbar
        search={{
          value: "",
          onValueChange: () => {},
          placeholder: "Search rows",
        }}
        filter={{}}
        edit={[
          { id: "undo", label: "Undo", icon: <Undo2 />, onSelect: undo },
          {
            id: "redo",
            label: "Redo",
            icon: <Redo2 />,
            onSelect: () => {},
            disabled: true,
          },
        ]}
        display={
          <DisplayMenu
            toggles={[
              {
                id: "a",
                label: "Show empty groups",
                checked: false,
                onCheckedChange: () => {},
              },
            ]}
          />
        }
      />
    </div>,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="list-toolbar-edit"]'))
    .toBeNull();
  await screen.getByRole("button", { name: "More" }).click();
  await screen.getByRole("menuitem", { name: "Undo" }).click();
  expect(undo).toHaveBeenCalled();
});

test("/ focuses the search and F opens the filter row", async () => {
  const screen = await render(<Harness />);
  (document.activeElement as HTMLElement | null)?.blur();
  await userEvent.keyboard("/");
  expect(document.activeElement).toBe(
    screen.getByRole("searchbox", { name: "Search tasks" }).element(),
  );
  (document.activeElement as HTMLElement).blur();
  await userEvent.keyboard("f");
  await expect
    .element(screen.getByRole("button", { name: "Filter", exact: true }))
    .toHaveAttribute("aria-expanded", "true");
});

test("an icon search opens with focus, stays while it holds text, and closes on Escape or when left empty", async () => {
  const committed = vi.fn();
  function Page() {
    const [query, setQuery] = React.useState("");
    return (
      <div style={{ width: 900 }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            onValueCommitted: committed,
            placeholder: "Search tasks",
            variant: "icon",
          }}
          filter={{}}
          filterRow={<FilterRow chips={[]} />}
        />
      </div>
    );
  }
  const screen = await render(<Page />);
  const icon = screen.getByRole("button", { name: "Search tasks" });
  const field = screen.getByRole("searchbox", { name: "Search tasks" });
  await expect.element(icon).toBeVisible();
  expect(field.query()).toBeNull();

  await icon.click();
  await expect.element(field).toHaveFocus();
  expect(icon.query()).toBeNull();
  await userEvent.keyboard("orchid");
  await userEvent.tab();
  await userEvent.tab();
  await expect.element(field).not.toHaveFocus();
  await expect.element(field).toHaveValue("orchid");

  // Escape clears the words, then closes it, focus back on the icon.
  await field.click();
  await userEvent.keyboard("{Escape}");
  await expect.element(field).toHaveValue("");
  await expect.element(field).toHaveFocus();
  expect(committed).toHaveBeenLastCalledWith("");
  await userEvent.keyboard("{Escape}");
  await expect.element(icon).toHaveFocus();

  // `/` opens it; left empty, it closes.
  (document.activeElement as HTMLElement).blur();
  await userEvent.keyboard("/");
  await expect.element(field).toHaveFocus();
  await userEvent.tab();
  await expect.element(icon).toBeVisible();
  expect(field.query()).toBeNull();
});

test("an icon search opens into a field wide enough to read on a phone, and the row comes back", async () => {
  function Page() {
    const [query, setQuery] = React.useState("");
    return (
      <div data-testid="page" style={{ width: 322 }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search tasks",
            variant: "icon",
          }}
          filter={{ count: 1 }}
          filterRow={<FilterRow chips={[]} />}
          sort={{ content: null }}
          layout={{
            value: "list",
            options: ["list", "board"],
            onValueChange: () => {},
          }}
          display={<DisplayMenu toggles={[]} />}
          more={
            <ListToolbarMenu
              items={[{ id: "reset", label: "Reset", onSelect: () => {} }]}
            />
          }
          primary={<Button>New task</Button>}
        />
      </div>
    );
  }
  const screen = await render(<Page />);
  const host = screen.getByTestId("page").element() as HTMLElement;
  const names = () =>
    rowParts(host)
      .slice(1)
      .map((part) => part.replace(/ [-\d]+,[-\d]+ \d+$/, ""));
  const closed = rowParts(host);
  const tools = names().slice(1);
  await screen.getByRole("button", { name: "Search tasks" }).click();
  const field = screen.getByRole("searchbox", { name: "Search tasks" });
  await expect.element(field).toHaveFocus();
  const box = () =>
    host
      .querySelector('[data-slot="list-toolbar-search"]')!
      .getBoundingClientRect();
  await expect.poll(() => box().width).toBeGreaterThanOrEqual(144);
  // The same tools beside it, none cut or moved out of the row.
  expect(names().slice(1)).toEqual(tools);
  const row = host.querySelector('[data-slot="list-toolbar-row"]')!;
  await expect.poll(() => row.scrollWidth).toBeLessThanOrEqual(322);
  await userEvent.keyboard("orchid");
  expect(box().width).toBeGreaterThanOrEqual(144);
  await userEvent.keyboard("{Escape}{Escape}");
  await expect.poll(() => rowParts(host)).toEqual(closed);
});

/** The mouse's own events at the middle of `node`, one at a time: `userEvent` only has whole clicks. */
async function mouse(
  type: "mouseMoved" | "mousePressed" | "mouseReleased",
  at: DOMRect,
) {
  const frame = window.frameElement!.getBoundingClientRect();
  const scale = frame.width / window.innerWidth;
  await (
    cdp() as unknown as {
      send: (method: string, params: object) => Promise<unknown>;
    }
  ).send("Input.dispatchMouseEvent", {
    type,
    x: frame.left + (at.left + at.width / 2) * scale,
    y: frame.top + (at.top + at.height / 2) * scale,
    button: type === "mouseMoved" ? "none" : "left",
    clickCount: type === "mouseMoved" ? 0 : 1,
  });
}

test.each(["New task", "Filter"])(
  "a press on %s from an open, empty icon search is heard, then the search closes",
  async (name) => {
    const pressed = vi.fn();
    const screen = await render(
      <div style={{ width: 343 }} onClick={pressed}>
        <ListToolbar
          search={{
            value: "",
            onValueChange: () => {},
            placeholder: "Search tasks",
            variant: "icon",
          }}
          filter={{}}
          filterRow={<FilterRow chips={[]} />}
          sort={{ content: null }}
          display={<DisplayMenu toggles={[]} />}
          more={
            <ListToolbarMenu
              items={[{ id: "reset", label: "Reset", onSelect: () => {} }]}
            />
          }
          primary={<Button>New task</Button>}
        />
      </div>,
    );
    const icon = screen.getByRole("button", { name: "Search tasks" });
    const field = screen.getByRole("searchbox", { name: "Search tasks" });
    const target = screen.getByRole("button", { name, exact: true });
    const spot = () => target.element().getBoundingClientRect();
    // Its place without the press's own scale.
    const place = () => {
      const box = spot();
      return `${Math.round(box.left + box.width / 2)} ${Math.round(box.top + box.height / 2)}`;
    };
    const settled = () => new Promise((resolve) => setTimeout(resolve, 100));
    const closed = place();
    await icon.click();
    await expect.element(field).toHaveFocus();
    pressed.mockClear();
    await expect.poll(place).not.toBe(closed);
    await settled();
    const at = spot();
    const held = place();
    await mouse("mousePressed", at);
    // A person holds the button for a moment; nothing moves under it.
    await settled();
    expect(place()).toBe(held);
    await mouse("mouseReleased", at);
    await expect.poll(() => pressed.mock.calls.length).toBe(1);
    expect(target.element().contains(pressed.mock.calls[0]![0].target)).toBe(
      true,
    );
    await expect.element(icon).toBeVisible();
    expect(field.query()).toBeNull();

    // Pressed, then let go elsewhere: no click comes, and it still closes.
    await icon.click();
    await expect.element(field).toHaveFocus();
    await settled();
    await mouse("mousePressed", spot());
    await mouse("mouseReleased", new DOMRect(300, 500, 2, 2));
    await expect.element(icon).toBeVisible();
  },
);

function SuggestionHarness({
  onSelect,
  isQuestion,
}: {
  onSelect: (value: string) => void;
  isQuestion?: (value: string) => boolean;
}) {
  const [query, setQuery] = React.useState("");
  return (
    <div style={{ width: 900 }}>
      <ListToolbar
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
          suggestion: { label: "Refine with words", onSelect, isQuestion },
        }}
      />
      <output data-testid="query">{query}</output>
      <button onClick={() => setQuery("overdue tasks of mine")}>
        Apply view
      </button>
    </div>
  );
}

test("search suggestion: shows for a phrase, Enter still searches, ↓ Enter picks it", async () => {
  const onSelect = vi.fn();
  const screen = await render(<SuggestionHarness onSelect={onSelect} />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("two words");
  expect(document.querySelector('[role="listbox"]')).toBeNull();
  await userEvent.keyboard(" and more");
  await expect
    .element(screen.getByRole("option", { name: "Refine with words" }))
    .toBeVisible();
  await expect.element(field).toHaveAttribute("aria-expanded", "true");
  // Enter with the row not reached: a plain search, nothing picked.
  await userEvent.keyboard("{Enter}");
  expect(onSelect).not.toHaveBeenCalled();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(field).toHaveAttribute("aria-activedescendant");
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith("two words and more");
  // Picked: the row hides until the query changes.
  expect(document.querySelector('[role="listbox"]')).toBeNull();
});

test("search offers in a list: the first is highlighted, ↓ ↑ move in order, Enter takes the highlighted one, Escape hides them", async () => {
  const ask = vi.fn();
  const go = vi.fn();
  function Offers() {
    const [query, setQuery] = React.useState("");
    return (
      <div style={{ width: 900 }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search tasks",
            suggestion: [
              { label: `Ask: ${query}`, minWords: 1, onSelect: ask },
              { label: "Go to Status", minWords: 1, onSelect: go },
            ],
          }}
        />
      </div>
    );
  }
  const screen = await render(<Offers />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("status");
  const options = () => [...document.querySelectorAll('[role="option"]')];
  await vi.waitFor(() => expect(options()).toHaveLength(2));
  const active = () => field.element().getAttribute("aria-activedescendant");
  expect(active()).toBe(options()[0]!.id);
  await userEvent.keyboard("{ArrowDown}");
  expect(active()).toBe(options()[1]!.id);
  // The last stays the last.
  await userEvent.keyboard("{ArrowDown}");
  expect(active()).toBe(options()[1]!.id);
  await userEvent.keyboard("{ArrowUp}");
  expect(active()).toBe(options()[0]!.id);
  // Up past the first: back in the field, Enter searches and takes nothing.
  await userEvent.keyboard("{ArrowUp}");
  expect(active()).toBeNull();
  await userEvent.keyboard("{Enter}");
  expect(ask).not.toHaveBeenCalled();
  expect(go).not.toHaveBeenCalled();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(go).toHaveBeenCalledWith("status");
  expect(ask).not.toHaveBeenCalled();
  // A new word shows them again, the first highlighted; Escape hides them.
  await userEvent.keyboard(" open");
  await vi.waitFor(() => expect(options()).toHaveLength(2));
  expect(active()).toBe(options()[0]!.id);
  await userEvent.keyboard("{Escape}");
  expect(document.querySelector('[role="listbox"]')).toBeNull();
});

test("search offers that arrive while the field has the focus show at once", async () => {
  function Late() {
    const [query, setQuery] = React.useState("");
    return (
      <div style={{ width: 900 }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search tasks",
            // No offers when the field takes the focus; they come with the words, as a page's do.
            suggestion: query
              ? { label: "Go to Status", minWords: 1, onSelect: () => {} }
              : undefined,
          }}
        />
      </div>
    );
  }
  const screen = await render(<Late />);
  await userEvent.click(
    screen.getByRole("searchbox", { name: "Search tasks" }),
  );
  await userEvent.keyboard("status");
  await expect
    .element(screen.getByRole("option", { name: "Go to Status" }))
    .toBeVisible();
});

test("when the offers get fewer, Enter on a highlight that is gone searches as usual", async () => {
  const picked = vi.fn();
  const committed = vi.fn();
  let shrink = () => {};
  function Shrinking() {
    const [query, setQuery] = React.useState("");
    const [short, setShort] = React.useState(false);
    shrink = () => setShort(true);
    return (
      <div style={{ width: 900 }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            onValueCommitted: committed,
            // Only Enter commits within the test.
            debounceMs: 60_000,
            placeholder: "Search tasks",
            suggestion: [
              { label: "Ask", minWords: 1, onSelect: picked },
              { label: "Go to Status", minWords: 1, onSelect: picked },
              ...(short
                ? []
                : [{ label: "Go to Owner", minWords: 1, onSelect: picked }]),
            ],
          }}
        />
      </div>
    );
  }
  const screen = await render(<Shrinking />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("status{ArrowDown}{ArrowDown}");
  await vi.waitFor(() =>
    expect(field.element().getAttribute("aria-activedescendant")).toBe(
      document.querySelectorAll('[role="option"]')[2]!.id,
    ),
  );
  // The highlighted third offer goes, the words unchanged.
  shrink();
  await vi.waitFor(() =>
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(2),
  );
  expect(field.element().getAttribute("aria-activedescendant")).toBeNull();
  await userEvent.keyboard("{Enter}");
  expect(picked).not.toHaveBeenCalled();
  expect(committed).toHaveBeenCalledWith("status");
});

test("search suggestion: a pointer over the row never lets Enter ask; a question's row is reached, and Enter asks", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <SuggestionHarness
      onSelect={onSelect}
      isQuestion={(value) => value.endsWith("?")}
    />,
  );
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("open tasks today");
  const option = screen.getByRole("option", { name: "Refine with words" });
  await userEvent.hover(option);
  await expect.element(option).toHaveAttribute("data-highlighted");
  await userEvent.keyboard("{Enter}");
  expect(onSelect).not.toHaveBeenCalled();
  await userEvent.keyboard("?");
  await expect.element(option).toHaveAttribute("aria-selected", "true");
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith("open tasks today?");
});

test("search suggestion: never lies over the list, and holds its place when a result is pressed", async () => {
  const screen = await render(<SuggestionHarness onSelect={() => {}} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Search tasks" }));
  await userEvent.keyboard("open tasks due today");
  const top = () =>
    screen.getByTestId("query").element().getBoundingClientRect().top;
  const row = screen.getByRole("option").element().getBoundingClientRect();
  expect(row.bottom).toBeLessThanOrEqual(top());
  const before = top();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.getAttribute("role")).not.toBe("combobox");
  expect(top()).toBe(before);
});

test("search suggestion: Enter searches though the row appears under a resting pointer; a view's query offers nothing", async () => {
  const onSelect = vi.fn();
  const screen = await render(<SuggestionHarness onSelect={onSelect} />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  const box = field.element().getBoundingClientRect();
  await mouse("mouseMoved", new DOMRect(box.left + 20, box.bottom + 20, 2, 2));
  (field.element() as HTMLElement).focus();
  await field.fill("open tasks today");
  await expect.element(screen.getByRole("option")).toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(onSelect).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Apply view" }));
  await expect
    .element(screen.getByTestId("query"))
    .toHaveTextContent("overdue tasks of mine");
  expect(document.querySelector('[role="listbox"]')).toBeNull();
});

test("search suggestion: Escape hides it, a second Escape clears the field", async () => {
  const onSelect = vi.fn();
  const screen = await render(<SuggestionHarness onSelect={onSelect} />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("open tasks due today");
  await expect.element(screen.getByRole("option")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  expect(document.querySelector('[role="listbox"]')).toBeNull();
  await expect
    .element(screen.getByTestId("query"))
    .toHaveTextContent("open tasks due today");
  await userEvent.keyboard("{Escape}");
  await expect.element(screen.getByTestId("query")).toHaveTextContent("");
  expect(onSelect).not.toHaveBeenCalled();
});

test("search suggestion: a dismissal ends with the next edit, even back to the same phrase", async () => {
  const screen = await render(<SuggestionHarness onSelect={() => {}} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Search tasks" }));
  await userEvent.keyboard("show open tasks");
  await expect.element(screen.getByRole("option")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  expect(document.querySelector('[role="listbox"]')).toBeNull();
  await userEvent.keyboard(" today");
  await userEvent.keyboard("{Backspace>6/}");
  await expect
    .element(screen.getByTestId("query"))
    .toHaveTextContent("show open tasks");
  await expect.element(screen.getByRole("option")).toBeVisible();
});

test("search suggestion: leaving the field forgets the reached row", async () => {
  const onSelect = vi.fn();
  const screen = await render(<SuggestionHarness onSelect={onSelect} />);
  const field = screen.getByRole("combobox", { name: "Search tasks" });
  await userEvent.click(field);
  await userEvent.keyboard("show me open things{ArrowDown}");
  await expect.element(field).toHaveAttribute("aria-activedescendant");
  await userEvent.keyboard("{Tab}");
  await userEvent.click(field);
  await userEvent.keyboard("{Enter}");
  expect(onSelect).not.toHaveBeenCalled();
});

test("B-90: Tab through the tools shows one tooltip at a time, and leaving closes it", async () => {
  const tips = () =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="tooltip-content"]',
      ),
    ].map((tip) => tip.textContent);
  const screen = await render(<Harness />);
  await screen.getByRole("searchbox", { name: "Search tasks" }).click();
  await userEvent.tab();
  await vi.waitFor(() => expect(tips()).toContain("FilterF"));
  expect(tips()).toEqual(["FilterF"]);
  await userEvent.tab();
  await vi.waitFor(() => expect(tips()).toContain("Sort"));
  expect(tips()).toEqual(["Sort"]);
  await userEvent.tab({ shift: true });
  await userEvent.tab({ shift: true });
  await vi.waitFor(() => expect(tips()).toEqual([]));
});

test("a tool's tip: a person's focus shows it, the focus the toolbar hands back does not", async () => {
  await page.viewport(1440, 900);
  onTestFinished(() => page.viewport(414, 896));
  const tips = () =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="tooltip-content"]',
      ),
    ].map((tip) => tip.textContent ?? "");
  function Page() {
    const [chips, setChips] = React.useState([
      { id: "s", label: "Status", value: "Open", onRemove: () => setChips([]) },
    ]);
    return (
      <ListToolbar
        filter={{ defaultOpen: true, count: chips.length }}
        filterRow={<FilterRow chips={chips} />}
      />
    );
  }
  const screen = await render(<Page />);
  const filter = screen
    .getByRole("button", { name: /^Filter/ })
    .element() as HTMLElement;
  // Open from the start (`aria-expanded`), reached by a Tab from nothing before it (the browser's
  // own bar): a person's focus, so its tip shows.
  (document.activeElement as HTMLElement | null)?.blur();
  await userEvent.tab();
  expect(document.activeElement).toBe(filter);
  await vi.waitFor(() => expect(tips().join()).toMatch(/^Filter/));
  // The last chip's × closes the row and hands the focus back to Filter: no tip.
  const clear = screen.getByRole("button", { name: /^(Clear|Remove) / });
  (clear.element() as HTMLElement).focus();
  await vi.waitFor(() => expect(tips()).toEqual([]));
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => document.activeElement).toBe(filter);
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(tips()).toEqual([]);
});

test("a tool's menu closed by a press into another field leaves the focus in that field", async () => {
  await page.viewport(1440, 900);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <>
      <ListToolbar
        sort={{ content: <p>Sort rows</p> }}
        more={
          <ListToolbarMenu
            items={[{ id: "note", label: "Add a note", onSelect: () => {} }]}
          />
        }
      />
      {/* Above the ⋯ menu's backdrop, as a field in a bar over the page is, so a press reaches it. */}
      <input aria-label="Notes" className="relative z-[100]" />
    </>,
  );
  const sort = screen.getByRole("button", { name: /^Sort/ });
  const notes = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(sort);
  await expect.element(screen.getByText("Sort rows")).toBeVisible();
  await userEvent.click(notes);
  await expect.element(screen.getByText("Sort rows")).not.toBeInTheDocument();
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(document.activeElement).toBe(notes.element());
  expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull();
  // The ⋯ menu (modal, so Base UI's own focus-out check never runs): the press lands in the field,
  // and typing stays there.
  await userEvent.click(screen.getByRole("button", { name: /^More/ }));
  await expect
    .element(screen.getByRole("menuitem", { name: "Add a note" }))
    .toBeVisible();
  await userEvent.click(notes);
  await expect
    .element(screen.getByRole("menuitem", { name: "Add a note" }))
    .not.toBeInTheDocument();
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(document.activeElement).toBe(notes.element());
  await userEvent.keyboard("ab ");
  expect((notes.element() as HTMLInputElement).value).toBe("ab ");
  expect(document.querySelector('[role="menu"]')).toBeNull();
  // Escape still hands the focus back to the tool, with no tip.
  await userEvent.click(sort);
  await expect.element(screen.getByText("Sort rows")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(sort.element());
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull();
});

test("phonePrimary float: on a phone the main button shows, and makes way for the bar of picked rows", async () => {
  await page.viewport(390, 700);
  onTestFinished(() => page.viewport(414, 896));
  const rows = [{ id: "a", name: "Sample request 1" }];
  function Page() {
    const [selected, setSelected] = React.useState(() => new Set<string>());
    return (
      <>
        <ListToolbar
          tabs={
            <ScopeTabs label="Views" items={[{ value: "all", label: "All" }]} />
          }
          tabsPlacement="inline"
          phonePrimary="float"
          primary={<Button>New row</Button>}
        />
        <DataGrid
          page
          aria-label="Rows"
          columnPicker={false}
          columns={[{ key: "name", header: "Name", width: 200 }]}
          data={rows}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
          selectionActions={() => <Button>Archive</Button>}
        />
        <button type="button" onClick={() => setSelected(new Set(["a"]))}>
          Pick
        </button>
        <button type="button" onClick={() => setSelected(new Set())}>
          Unpick
        </button>
      </>
    );
  }
  const screen = await render(<Page />);
  const add = screen.getByText("New row");
  await expect.element(add).toBeVisible();
  await screen.getByText("Pick", { exact: true }).click();
  await expect.element(add).not.toBeVisible();
  await screen.getByText("Unpick", { exact: true }).click();
  await expect.element(add).toBeVisible();
});

test("phonePrimary float: a split floats as one round capsule, its arrow centred and still while its menu opens", async () => {
  await page.viewport(390, 700);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <ListToolbar
      tabs={
        <ScopeTabs label="Views" items={[{ value: "all", label: "All" }]} />
      }
      tabsPlacement="inline"
      phonePrimary="float"
      primary={
        <ButtonGroup>
          <Button>New row</Button>
          <ButtonGroupSeparator on="primary" />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size="icon"
                  aria-label="More ways to add"
                  data-split="arrow"
                />
              }
            >
              <svg aria-hidden viewBox="0 0 16 16" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Import rows</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      }
    />,
  );
  const arrow = screen.getByRole("button", { name: "More ways to add" });
  const node = arrow.element() as HTMLElement;
  const group = node.closest<HTMLElement>("[data-slot=button-group]")!;
  const label = screen.getByRole("button", { name: "New row" }).element();
  // One 44px capsule: no padding of its own around the buttons, its ends round, the label's
  // padding even.
  expect(group.getBoundingClientRect().height).toBe(44);
  expect(getComputedStyle(group).paddingLeft).toBe("0px");
  expect(getComputedStyle(group).borderTopLeftRadius).toBe("9999px");
  expect(getComputedStyle(label).paddingLeft).toBe(
    getComputedStyle(label).paddingRight,
  );
  const centre = () => {
    const box = node.getBoundingClientRect();
    const glyph = node.querySelector("svg")!.getBoundingClientRect();
    return {
      button: box.left + box.width / 2,
      glyph: glyph.left + glyph.width / 2,
    };
  };
  const shut = centre();
  expect(Math.abs(shut.glyph - shut.button)).toBeLessThan(1);
  await arrow.click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Import rows" }))
    .toBeVisible();
  expect(centre()).toEqual(shut);
  // A worded menu button in a floating group is no arrow, named or not: its words keep 16px and
  // show whole.
  await userEvent.keyboard("{Escape}");
  const worded = await render(
    <ListToolbar
      phonePrimary="float"
      primary={
        <ButtonGroup>
          <Button>New</Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button aria-label="Import records from a file" />}
            >
              Import records
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>From a file</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      }
    />,
  );
  const words = worded
    .getByRole("button", { name: "Import records from a file" })
    .element() as HTMLElement;
  expect(getComputedStyle(words).paddingLeft).toBe("16px");
  expect(words.scrollWidth).toBeLessThanOrEqual(words.clientWidth);
});

test("a set tool shows a dot, never a number: its count is in its tooltip and its name", async () => {
  const screen = await render(
    <div style={{ width: 900 }}>
      <ListToolbar
        search={{ value: "", onValueChange: () => {}, placeholder: "Search" }}
        filter={{ count: 2 }}
        filterRow={<FilterRow chips={[]} />}
        sort={{ content: null }}
      />
    </div>,
  );
  const filter = screen.getByRole("button", { name: /^Filter/ });
  const node = filter.element() as HTMLElement;
  expect(node.hasAttribute("data-dot")).toBe(true);
  expect(node.textContent).not.toMatch(/\d/);
  expect(node.getAttribute("aria-label")).toContain("2 active");
  // The set icon is drawn in ink, the resting one in grey: the computed colour, light and dark.
  const sortNode = screen.getByRole("button", { name: /^Sort/ }).element();
  const ink = (el: Element) => getComputedStyle(el.querySelector("svg")!).color;
  for (const dark of [false, true]) {
    document.documentElement.classList.toggle("dark", dark);
    expect(ink(node)).toBe(getComputedStyle(node).color);
    expect(ink(node)).not.toBe(ink(sortNode));
  }
  document.documentElement.classList.remove("dark");
  await filter.hover();
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="tooltip-content"]')?.textContent,
    ).toBe("Filter (2)"),
  );
  // A tool at its default has no dot.
  const sort = screen.getByRole("button", { name: /^Sort/ });
  expect((sort.element() as HTMLElement).hasAttribute("data-dot")).toBe(false);
});

test("with a filter menu, the second row shows only while it holds something, and the first row never moves", async () => {
  function Page() {
    const [chips, setChips] = React.useState<string[]>([]);
    return (
      <div style={{ width: 900 }}>
        <ListToolbar
          search={{ value: "", onValueChange: () => {}, placeholder: "Search" }}
          filter={{
            count: chips.length,
            menu: (trigger) =>
              React.cloneElement(
                trigger as React.ReactElement<{ onClick?: () => void }>,
                { onClick: () => setChips(["s"]) },
              ),
          }}
          filterRow={
            <FilterRow
              chips={chips.map((id) => ({
                id,
                label: "Status",
                operator: "is",
                value: "Ordered",
                onRemove: () => setChips([]),
              }))}
            />
          }
        />
      </div>
    );
  }
  const screen = await render(<Page />);
  const row = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-filter-row"]',
    );
  const shown = () => row() != null && !row()!.inert;
  const top = () =>
    document
      .querySelector('[data-slot="list-toolbar-row"]')!
      .getBoundingClientRect().top;
  const before = top();
  expect(shown()).toBe(false);
  await screen.getByRole("button", { name: /^Filter/ }).click();
  await vi.waitFor(() => expect(shown()).toBe(true));
  expect(top()).toBe(before);
  // The last chip's × takes the row away and hands focus back to Filter.
  await screen.getByRole("button", { name: "Clear Status" }).click();
  await vi.waitFor(() => expect(shown()).toBe(false));
  expect(top()).toBe(before);
  await expect
    .element(screen.getByRole("button", { name: /^Filter/ }))
    .toHaveFocus();
});

test("from 300 to 360px, with a short or a long primary, a dot, the second row, Save view and an open search never move a tool of the first line", async () => {
  function Page({ width, primary }: { width: number; primary: string }) {
    const [query, setQuery] = React.useState("");
    const [chips, setChips] = React.useState<string[]>([]);
    return (
      <div data-testid="page" style={{ width }}>
        <ListToolbar
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search tasks",
            variant: "icon",
          }}
          filter={{
            count: chips.length,
            menu: (trigger) =>
              React.cloneElement(
                trigger as React.ReactElement<{ onClick?: () => void }>,
                {
                  onClick: () => setChips((all) => [...all, `c${all.length}`]),
                },
              ),
          }}
          filterRow={
            <FilterRow
              chips={chips.map((id) => ({
                id,
                label: "Status",
                operator: "is",
                value: id,
                onRemove: () =>
                  setChips((all) => all.filter((other) => other !== id)),
              }))}
              onClear={() => setChips([])}
              saveView={{ changed: chips.length > 0, onSave() {} }}
            />
          }
          sort={{ content: null, isDefault: chips.length === 0 }}
          layout={{
            value: "list",
            options: ["list", "board"],
            onValueChange: () => {},
          }}
          display={<DisplayMenu toggles={[]} />}
          more={
            <ListToolbarMenu
              items={[{ id: "reset", label: "Reset", onSelect: () => {} }]}
            />
          }
          primary={<Button>{primary}</Button>}
        />
      </div>
    );
  }
  for (const primary of ["New task", "New purchase request"])
    for (let width = 300; width <= 360; width += 6) {
      const screen = await render(<Page width={width} primary={primary} />);
      const host = screen.getByTestId("page").element() as HTMLElement;
      // The tools by kind, wherever the row puts them: what is folded must never change.
      const tools = () =>
        [
          ...host.querySelectorAll<HTMLElement>(
            '[data-slot="list-toolbar-row"] [data-slot^="list-toolbar-"]:is(button,[role=button])',
          ),
        ]
          .filter((node) => node.getClientRects().length > 0)
          .map((node) => node.dataset.slot)
          .filter((slot) => !slot?.startsWith("list-toolbar-search"));
      const lineTop = () =>
        host
          .querySelector('[data-slot="list-toolbar-row"]')!
          .getBoundingClientRect().top;
      const first = tools();
      const top = lineTop();
      const filter = screen.getByRole("button", { name: /^Filter/ });
      await filter.click();
      await filter.click();
      // Two chips: a dot, and the second row with Clear and Save view.
      await expect
        .poll(() => host.querySelector('[data-slot="filter-row-save-view"]'))
        .not.toBeNull();
      await expect.poll(tools, { timeout: 2000 }).toEqual(first);
      expect(lineTop()).toBe(top);
      await screen.getByRole("button", { name: "Search tasks" }).click();
      await expect
        .element(screen.getByRole("searchbox", { name: "Search tasks" }))
        .toHaveFocus();
      await userEvent.keyboard("orchid");
      await expect.poll(tools, { timeout: 2000 }).toEqual(first);
      expect(lineTop()).toBe(top);
      await userEvent.keyboard("{Escape}{Escape}");
      await expect.poll(tools, { timeout: 2000 }).toEqual(first);
      await screen.unmount();
    }
});

function StatefulSorts({
  vocabulary,
}: {
  vocabulary: { key: string; label: string }[];
}) {
  const [value, setValue] = React.useState<SortBuilderEntry[]>([
    { key: "due", dir: "asc" },
    { key: "qty", dir: "desc" },
  ]);
  return (
    <SortBuilder vocabulary={vocabulary} value={value} onChange={setValue} />
  );
}

// Every line in a toolbar's phone sheet runs from edge to edge, and a search row's glyph stands
// on the rows' words: Filter's list (which names its search row with a slot of its own), Advanced
// filter, SortBuilder's field list and its sorts with the foot over Add sort.
test("every line in a toolbar's phone sheet reaches the sheet's edges; a search glyph stands on the rows' words", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const fields = [
    { key: "name", label: "Name" },
    { key: "due", label: "Due" },
    { key: "qty", label: "Qty" },
  ];
  const conditions: FilterField<string>[] = [
    {
      key: "name",
      label: "Name",
      type: "text",
      operators: [{ value: "is", label: "is" }],
    },
    {
      key: "due",
      label: "Due",
      type: "text",
      operators: [{ value: "is", label: "is" }],
    },
  ];
  const tree = {
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "name", operator: "is", value: "a" },
      { type: "condition", field: "due", operator: "is", value: "b" },
    ],
  } as FilterNode<string> & { type: "group" };
  const screen = await render(
    <div>
      <AddFilterMenu
        fields={fields}
        trigger={<button type="button">Open filter</button>}
        advanced={
          <FilterBuilder
            vocabulary={conditions}
            value={tree}
            onValueChange={() => {}}
          />
        }
      />
      <ListToolbarPopover
        title="Sort"
        trigger={<button type="button">Open sort</button>}
      >
        <SortBuilder vocabulary={fields} value={[]} onChange={() => {}} />
      </ListToolbarPopover>
      <ListToolbarPopover
        title="Sorts"
        trigger={<button type="button">Open sorts</button>}
      >
        <StatefulSorts vocabulary={fields} />
      </ListToolbarPopover>
    </div>,
  );
  const content = () =>
    [
      ...document.querySelectorAll<HTMLElement>('[data-slot="drawer-content"]'),
    ].find((el) => el.checkVisibility());
  // Every hairline across the sheet's body (a seen top or bottom border on a box with no side
  // borders, so a bordered card or a ghost button's clear border is none): how far it stops short
  // of either edge.
  const seen = (cs: CSSStyleDeclaration, side: string) =>
    parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 &&
    !/rgba\(.*,\s*0\)$|transparent/.test(
      cs.getPropertyValue(`border-${side.toLowerCase()}-color`),
    );
  const lines = () => {
    const box = content()!;
    const b = box.getBoundingClientRect();
    const body = box.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-sheet-body"]',
    )!;
    return [body, ...body.querySelectorAll<HTMLElement>("*")]
      .filter((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (
          el.checkVisibility() &&
          r.width > b.width / 2 &&
          ["Top", "Bottom"].some((side) => seen(cs, side)) &&
          !["Left", "Right"].some((side) => seen(cs, side))
        );
      })
      .map((el) => {
        const r = el.getBoundingClientRect();
        return `${el.dataset.slot ?? el.tagName} ${Math.round(r.left - b.left)}/${Math.round(b.right - r.right)}`;
      });
  };
  const glyphOnWords = () => {
    const box = content()!;
    const search = box.querySelector<HTMLElement>("[data-panel-search]")!;
    const glyph = search.querySelector("svg")!.getBoundingClientRect();
    const row = box.querySelector<HTMLElement>('[role="option"]')!;
    const text = [row, ...row.querySelectorAll("*")]
      .flatMap((el) => [...el.childNodes])
      .find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())!;
    const words = document.createRange();
    words.selectNodeContents(text);
    return Math.abs(glyph.left - words.getBoundingClientRect().left) <= 1;
  };
  const check = async (search: boolean, atLeast: number) => {
    await expect.poll(() => lines().length).toBeGreaterThanOrEqual(atLeast);
    await expect
      .poll(() => lines().filter((line) => !/ 0\/0$/.test(line)))
      .toEqual([]);
    if (search) await expect.poll(glyphOnWords).toBe(true);
  };
  const close = async () => {
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => content()).toBeUndefined();
  };
  await screen.getByRole("button", { name: "Open filter" }).click();
  await expect
    .poll(() => content()?.querySelector("[data-panel-search]"))
    .toBeTruthy();
  await check(true, 1);
  (
    content()!.querySelector(
      '[data-slot="add-filter-menu-advanced"]',
    ) as HTMLElement
  ).click();
  await expect
    .poll(() =>
      content()?.querySelector('[data-slot="filter-builder-summary"]'),
    )
    .toBeTruthy();
  await check(false, 0);
  await close();
  await screen.getByRole("button", { name: "Open sort" }).click();
  await expect
    .poll(() => content()?.querySelector("[data-panel-search]"))
    .toBeTruthy();
  await check(true, 1);
  await close();
  await screen.getByRole("button", { name: "Open sorts" }).click();
  // sort390: no line over Add sort; the sheet's title is the only "Sort" and Clear is in its head.
  await expect
    .poll(() =>
      content()?.querySelector(
        '[data-slot="list-toolbar-sheet-header"] [data-slot="list-toolbar-sheet-clear"]',
      ),
    )
    .toBeTruthy();
  expect(
    content()!.querySelector('[data-slot="sort-builder-header"]'),
  ).toBeNull();
  await check(false, 0);
  // Clear by keys: the sorts go, the sheet stays, and the keys land on the field list's search.
  content()!
    .querySelector<HTMLElement>('[data-slot="list-toolbar-sheet-clear"]')!
    .focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .poll(() => document.activeElement?.closest("[data-panel-search]"))
    .toBeTruthy();
  expect(content()).toBeTruthy();
  await close();
});

// A phone's filter row hands its Clear to the Filter sheet's head (filter390) and draws none; the
// first page's Clear never stands on a page drilled into from there, where the page's own Done is.
test("on a phone the filter row's Clear is the Filter sheet's, on its first page only", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const cleared = vi.fn();
  function Page() {
    const [chips, setChips] = React.useState([
      { id: "status", label: "Status", operator: "is", value: "Ordered" },
      { id: "owner", label: "Owner", operator: "is", value: "Sam" },
    ]);
    return (
      <ListToolbar
        filter={{
          menu: (trigger) => (
            <AddFilterMenu
              trigger={trigger}
              fields={[
                {
                  key: "status",
                  label: "Status",
                  editor: <span>Status values</span>,
                },
              ]}
            />
          ),
        }}
        filterRow={
          <FilterRow
            chips={chips.map((chip) => ({
              ...chip,
              onRemove: () =>
                setChips((all) => all.filter((c) => c.id !== chip.id)),
            }))}
            onClear={() => {
              cleared();
              setChips([]);
            }}
          />
        }
        sort={{ content: null }}
      />
    );
  }
  const screen = await render(<Page />);
  // Two filters set: no Clear in the row on a phone.
  await expect
    .poll(() => document.querySelectorAll('[data-slot="filter-chip"]').length)
    .toBe(2);
  expect(document.querySelector('[data-slot="filter-row-clear"]')).toBeNull();
  const sheetClear = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-sheet-header"] [data-slot="list-toolbar-sheet-clear"]',
    );
  await screen.getByRole("button", { name: /^Filter/ }).click();
  await expect.poll(sheetClear).toBeTruthy();
  // A field's page: its Done, and the first page's Clear gone from the head.
  (
    document.querySelector(
      '[data-slot="drawer-content"] [data-slot="add-filter-menu-field"]',
    ) as HTMLElement
  ).click();
  await expect
    .poll(() =>
      document.querySelector(
        '[data-slot="list-toolbar-sheet-header"] [data-slot="list-toolbar-sheet-done"]',
      ),
    )
    .toBeTruthy();
  expect(sheetClear()).toBeNull();
  (
    document.querySelector(
      '[data-slot="list-toolbar-sheet-back"]',
    ) as HTMLElement
  ).click();
  await expect.poll(sheetClear).toBeTruthy();
  sheetClear()!.click();
  expect(cleared).toHaveBeenCalledOnce();
  await expect
    .poll(() => document.querySelectorAll('[data-slot="filter-chip"]').length)
    .toBe(0);
  await expect.poll(sheetClear).toBeNull();
});

// A part's action in the head (SortBuilder's Clear) leaves the page's title and ‹ as they are, and
// gives the page's own action back when it goes: one action at the head's end at a time.
test("a sort's Clear in a drilled-in page keeps the page's head, and the page's Done comes back", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  function Sorts() {
    const [value, setValue] = React.useState<SortBuilderEntry[]>([
      { key: "due", dir: "asc" },
    ]);
    return (
      <ListToolbarPopover
        title="View options"
        trigger={<button type="button">Open options</button>}
      >
        <ListToolbarDrillHeader
          title="Sort"
          onBack={() => {}}
          sheetAction={<ListToolbarSheetDone />}
        />
        <SortBuilder
          vocabulary={[
            { key: "due", label: "Due" },
            { key: "qty", label: "Qty" },
          ]}
          value={value}
          onChange={setValue}
        />
      </ListToolbarPopover>
    );
  }
  const screen = await render(<Sorts />);
  const trigger = screen
    .getByRole("button", { name: "Open options" })
    .element();
  await screen.getByRole("button", { name: "Open options" }).click();
  const head = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="list-toolbar-sheet-header"]',
    );
  const end = () =>
    [...head()!.querySelectorAll<HTMLElement>("[data-sheet-end] button")].map(
      (button) => button.dataset.slot,
    );
  await expect
    .poll(() => head() && end())
    .toEqual(["list-toolbar-sheet-clear"]);
  expect(
    head()!.querySelector('[data-slot="list-toolbar-sheet-back"]'),
  ).toBeTruthy();
  expect(head()!.textContent).toContain("Sort");
  head()!
    .querySelector<HTMLElement>('[data-slot="list-toolbar-sheet-clear"]')!
    .click();
  await expect.poll(end).toEqual(["list-toolbar-sheet-done"]);
  expect(
    head()!.querySelector('[data-slot="list-toolbar-sheet-back"]'),
  ).toBeTruthy();
  expect(head()!.textContent).toContain("Sort");
  // Done at once after Clear: the keys end where a closed sheet returns them, and stay there.
  head()!
    .querySelector<HTMLElement>('[data-slot="list-toolbar-sheet-done"]')!
    .click();
  await expect.poll(() => document.activeElement).toBe(trigger);
  await new Promise((resolve) => setTimeout(resolve, 150));
  expect(document.activeElement).toBe(trigger);
});
