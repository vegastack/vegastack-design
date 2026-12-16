import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
// The compiled lane stylesheet, mounted only for the truncation test: the rest run without CSS.
import geometryCss from "../../test/geometry.css?inline";
import { ViewTabs, type ViewTabsView } from "./view-tabs";

// The tabs collapse to a select by MEASURING the tab row against the room it has, which needs real
// layout: every test here mounts the compiled lane stylesheet.
const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const VIEWS: ViewTabsView[] = [
  { id: "mine", name: "My follow-ups", kind: "grid", scope: "personal" },
  { id: "all", name: "All requests", kind: "grid", scope: "shared" },
  { id: "board", name: "By status", kind: "board", scope: "locked" },
];

/** Give the root a width (container queries need a real box; the harness has no CSS). */
function Harness(
  props: Partial<React.ComponentProps<typeof ViewTabs>> & { width?: number },
) {
  const [value, setValue] = React.useState("all");
  return (
    <div style={{ width: props.width ?? 900 }}>
      <ViewTabs
        views={VIEWS}
        value={value}
        onValueChange={setValue}
        {...props}
      />
    </div>
  );
}

test("shared views first, then Mine; a lock on the locked view; arrows rove the tabs", async () => {
  await render(<Harness />);
  const tabs = [
    ...document.querySelectorAll<HTMLElement>('[data-slot="view-tabs-tab"]'),
  ];
  expect(tabs.map((tab) => tab.textContent)).toEqual([
    "All requests",
    "By status, locked",
    "My follow-ups",
  ]);
  expect(tabs[1]!.querySelector('[data-slot="view-tabs-lock"]')).not.toBeNull();
  expect(
    document.querySelector('[data-slot="view-tabs-divider"]'),
  ).not.toBeNull();
  tabs[0]!.focus();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await expect.poll(() => tabs[1]!.getAttribute("aria-selected")).toBe("true");
});

test("the + menu offers a grid or a board, and reports only the kind", async () => {
  const onCreate = vi.fn();
  const screen = await render(<Harness onCreate={onCreate} />);
  await screen.getByRole("button", { name: "New view" }).click();
  const items = screen.getByRole("menuitem");
  await expect.poll(() => items.elements().length).toBe(2);
  expect(items.elements().map((item) => item.textContent?.trim())).toEqual([
    "Grid view",
    "Board view",
  ]);
  await items.nth(1).click();
  expect(onCreate).toHaveBeenCalledWith("board");
});

test("tabs stay inline while they fit and collapse to the select only when they don't — and come back", async () => {
  function Sized() {
    const [width, setWidth] = React.useState(420);
    const [value, setValue] = React.useState("g");
    return (
      <>
        <button
          type="button"
          onClick={() => setWidth((w) => (w === 420 ? 120 : 420))}
        >
          Resize
        </button>
        <div style={{ width }}>
          <ViewTabs
            views={[
              { id: "g", name: "Grid", kind: "grid", scope: "shared" },
              { id: "b", name: "Board", kind: "board", scope: "shared" },
            ]}
            value={value}
            onValueChange={setValue}
            onCreate={() => {}}
          />
        </div>
      </>
    );
  }
  const screen = await render(<Sized />);
  const root = () =>
    screen.container.querySelector<HTMLElement>('[data-slot="view-tabs"]')!;
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-narrow")).toBe(false),
  );
  expect(screen.container.querySelector('[role="combobox"]')).toBeNull();
  await screen.getByRole("button", { name: "Resize" }).click();
  await vi.waitFor(() => expect(root().hasAttribute("data-narrow")).toBe(true));
  // Collapsed: the tab row stays mounted (to be measured) but is hidden and inert.
  const tabs = root().querySelector('[role="tablist"]')!.closest("[inert]");
  expect(tabs).not.toBeNull();
  await screen.getByRole("button", { name: "Resize" }).click();
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-narrow")).toBe(false),
  );
});

test("in a flex host, a collapsed row widens back to tabs; dropping the + re-measures", async () => {
  function Host() {
    const [width, setWidth] = React.useState(120);
    const [create, setCreate] = React.useState(true);
    const [value, setValue] = React.useState("g");
    return (
      <>
        <button
          type="button"
          onClick={() => setWidth((w) => (w === 120 ? 420 : 120))}
        >
          Resize
        </button>
        <button type="button" onClick={() => setCreate((c) => !c)}>
          Toggle create
        </button>
        <div style={{ display: "flex", width }}>
          <ViewTabs
            views={[
              { id: "g", name: "Grid", kind: "grid", scope: "shared" },
              { id: "b", name: "Board", kind: "board", scope: "shared" },
            ]}
            value={value}
            onValueChange={setValue}
            onCreate={create ? () => {} : undefined}
          />
        </div>
      </>
    );
  }
  const screen = await render(<Host />);
  const root = () =>
    screen.container.querySelector<HTMLElement>('[data-slot="view-tabs"]')!;
  await vi.waitFor(() => expect(root().hasAttribute("data-narrow")).toBe(true));
  await screen.getByRole("button", { name: "Resize" }).click();
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-narrow")).toBe(false),
  );
  await screen.getByRole("button", { name: "Resize" }).click();
  await vi.waitFor(() => expect(root().hasAttribute("data-narrow")).toBe(true));
  // The + toggled away changes neither observed box; the row still re-measures.
  await screen.getByRole("button", { name: "Toggle create" }).click();
  await vi.waitFor(() =>
    expect(root().querySelector('[data-slot="view-tabs-create"]')).toBeNull(),
  );
});
