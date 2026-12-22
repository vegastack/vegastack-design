import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, test, vi } from "vitest";
import { Redo2, Undo2 } from "lucide-react";
import {
  ListToolbar,
  ListToolbarMenu,
  type ListToolbarLayoutValue,
} from "./list-toolbar";
import { DisplayMenu } from "./display-menu";
import { FilterRow } from "./filter-row";
import { SortMenu } from "./sort-menu";
import { Button } from "./button";
import { Tabs, TabsList, TabsTrigger } from "./tabs";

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
          <Tabs defaultValue="mine">
            <TabsList overflow="menu" aria-label="Scope">
              <TabsTrigger value="mine">My tasks</TabsTrigger>
              <TabsTrigger value="created">Created by me</TabsTrigger>
              <TabsTrigger value="reports">My reports</TabsTrigger>
              <TabsTrigger value="shared">Shared with me</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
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

test.each<
  [
    string,
    { primary: boolean; size?: "compact"; value?: string; bare?: boolean },
  ]
>([
  ["with a primary", { primary: true }],
  ["without one", { primary: false }],
  ["compact", { primary: true, size: "compact" }],
  ["a Display that only holds what folds", { primary: true, bare: true }],
  ["holding a query", { primary: true, value: "orchid" }],
])(
  "the server's HTML is already the measured row, at every width: %s",
  async (_name, { primary, size, value = "", bare }) => {
    const toolbar = (
      <ListToolbar
        size={size}
        search={{ value, onValueChange: () => {}, placeholder: "Search tasks" }}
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
          <ListToolbarMenu
            items={[{ id: "reset", label: "Reset", onSelect: () => {} }]}
          />
        }
        primary={primary ? <Button>New task</Button> : undefined}
      />
    );
    const html = renderToString(toolbar);
    const seen = new Set<number>();
    for (let width = 180; width <= 700; width += 13) {
      const host = document.createElement("div");
      host.style.width = `${width}px`;
      host.innerHTML = html;
      document.body.append(host);
      const before = rowParts(host);
      const root = hydrateRoot(host, toolbar);
      try {
        await expect
          .poll(
            () =>
              host.querySelector('[data-slot="list-toolbar-lead"]')?.className,
            { interval: 5 },
          )
          .toBe("contents");
        expect(before, `${width}px`).toEqual(rowParts(host));
      } finally {
        root.unmount();
        host.remove();
      }
      seen.add(before.length);
    }
    // The sweep crossed the folds: narrow rows show fewer parts than wide ones.
    expect(seen.size).toBeGreaterThan(1);
  },
);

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

function SuggestionHarness({
  onSelect,
}: {
  onSelect: (value: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  return (
    <div style={{ width: 900 }}>
      <ListToolbar
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
          suggestion: { label: "Refine with words", onSelect },
        }}
      />
      <output data-testid="query">{query}</output>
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
