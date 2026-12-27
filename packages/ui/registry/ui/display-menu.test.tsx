import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, onTestFinished, test } from "vitest";
import { DisplayMenu, type DisplayMenuColumn } from "./display-menu";
import { SortBuilder } from "./filter-builder";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

function Harness({ onReset = () => {} }: { onReset?: () => void }) {
  const [closed, setClosed] = React.useState(false);
  const [height, setHeight] = React.useState("comfortable");
  const [columns, setColumns] = React.useState<DisplayMenuColumn[]>([
    { id: "name", label: "Name", visible: true, locked: true },
    { id: "due", label: "Due", visible: true },
    { id: "owner", label: "Owner", visible: false },
  ]);
  return (
    <DisplayMenu
      rowHeight={{
        value: height,
        options: [
          { value: "compact", label: "Compact" },
          { value: "comfortable", label: "Comfortable" },
        ],
        onValueChange: setHeight,
      }}
      columns={{
        items: columns,
        onToggle: (id, visible) =>
          setColumns((all) =>
            all.map((c) => (c.id === id ? { ...c, visible } : c)),
          ),
        onShowAll: () =>
          setColumns((all) => all.map((c) => ({ ...c, visible: true }))),
      }}
      toggles={[
        {
          id: "closed",
          label: "Show closed",
          checked: closed,
          onCheckedChange: setClosed,
        },
      ]}
      isDefault={!closed && height === "comfortable"}
      onReset={() => {
        setClosed(false);
        setHeight("comfortable");
        onReset();
      }}
    />
  );
}

test("a field's whole row is its switch, by pointer and by keyboard; a locked field can't turn off", async () => {
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "View options" }).click();
  await expect.element(screen.getByText("2 of 3")).toBeVisible();
  await screen.getByRole("button", { name: /Columns/ }).click();
  const owner = screen.getByRole("switch", { name: "Owner" });
  await expect.element(owner).toHaveAttribute("aria-checked", "false");
  // The name is part of the switch: pressing it shows the field.
  await screen.getByText("Owner", { exact: true }).click();
  await expect.element(owner).toHaveAttribute("aria-checked", "true");
  (owner.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(owner).toHaveAttribute("aria-checked", "false");
  await userEvent.keyboard(" ");
  await expect.element(owner).toHaveAttribute("aria-checked", "true");
  const name = screen.getByRole("switch", { name: "Name" });
  await expect.element(name).toHaveAttribute("aria-disabled", "true");
  await screen.getByRole("button", { name: "Back" }).click();
  await expect.element(screen.getByText("3 of 3")).toBeVisible();
});

test("Group reports the field picked, and None", async () => {
  const picked: (string | null)[] = [];
  function GroupHarness() {
    const [group, setGroup] = React.useState<string | null>(null);
    return (
      <DisplayMenu
        group={{
          value: group,
          options: [
            { value: "status", label: "Status" },
            { value: "owner", label: "Owner" },
          ],
          onValueChange: (next) => {
            picked.push(next);
            setGroup(next);
          },
        }}
      />
    );
  }
  const screen = await render(<GroupHarness />);
  await screen.getByRole("button", { name: "View options" }).click();
  await screen.getByRole("button", { name: /Group/ }).click();
  await screen.getByRole("radio", { name: "Status" }).click();
  // Back on the menu, the row says what the rows are grouped by.
  const groupRow = () =>
    document.querySelector<HTMLElement>('[data-slot="display-menu-group"]');
  await expect.poll(() => groupRow()?.textContent).toBe("GroupStatus");
  groupRow()!.click();
  await expect
    .element(screen.getByRole("radio", { name: "Status" }))
    .toHaveAttribute("aria-checked", "true");
  await screen.getByRole("radio", { name: "None" }).click();
  expect(picked).toEqual(["status", null]);
});

test("under a finger a row's words are the row's own: the grip's 44px end before them", async () => {
  await page.viewport(390, 844);
  sheet.textContent = geometryCss.replace(/\(pointer:\s*coarse\)/g, "all");
  onTestFinished(async () => {
    sheet.textContent = geometryCss;
    await page.viewport(414, 896);
  });
  // What a finger meets at the words' first pixel, and at both ends of the 44px before them.
  const meets = (row: HTMLElement, control: Element, words: Element) => {
    const range = document.createRange();
    range.selectNodeContents(words);
    const { left, top, height } = range.getBoundingClientRect();
    const at = (x: number) => document.elementFromPoint(x, top + height / 2)!;
    const grip = row.querySelector('[data-slot="sortable-list-handle"]')!;
    expect(control.contains(at(left + 0.5))).toBe(true);
    expect(grip.contains(at(left - 1.5))).toBe(true);
    expect(grip.contains(at(left - 44))).toBe(true);
  };

  const columns = await render(
    <DisplayMenu
      columns={{
        items: ["Due", "Owner"].map((label) => ({
          id: label,
          label,
          visible: true,
        })),
        onToggle: () => {},
        onReorder: () => {},
      }}
    />,
  );
  await columns.getByRole("button", { name: "View options" }).click();
  await columns.getByRole("button", { name: /Columns/ }).click();
  const column = columns.getByRole("switch", { name: "Owner" });
  await expect.element(column).toBeVisible();
  // The panel has arrived once a row is drawn at its full height.
  await expect
    .poll(() => column.element().getBoundingClientRect().height)
    .toBe(44);
  meets(
    column.element().closest<HTMLElement>('[data-slot="sortable-list-item"]')!,
    column.element(),
    column.getByText("Owner").element(),
  );
  await columns.unmount();

  const sorts = await render(
    <div style={{ padding: "0 20px" }}>
      <SortBuilder
        vocabulary={["Due", "Owner"].map((label) => ({ key: label, label }))}
        value={["Due", "Owner"].map((key) => ({
          key,
          dir: "asc" as const,
        }))}
        onChange={() => {}}
      />
    </div>,
  );
  const sort = sorts.container.querySelectorAll<HTMLElement>(
    '[data-slot="sortable-list-item"]',
  )[1]!;
  // A sort row names its field in words (TBH-6); the direction is the row's one picker.
  const field = sort.querySelector<HTMLElement>(
    '[data-slot="sort-builder-field"]',
  )!;
  await expect.element(sorts.getByText("Owner")).toBeVisible();
  meets(sort, field, field.querySelector("span")!);
});

test("on a phone the sheet has one head: a page's ‹ and name take the ×'s and title's place", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "View options" }).click();
  const heads = () =>
    document.querySelectorAll('[data-slot="list-toolbar-sheet-header"]').length;
  await expect.poll(heads).toBe(1);
  await page.getByRole("button", { name: /Columns/ }).click();
  await expect
    .element(page.getByRole("button", { name: "Back" }))
    .toHaveAttribute("data-slot", "list-toolbar-sheet-back");
  expect(heads()).toBe(1);
  expect(
    document.querySelector('[data-slot="list-toolbar-drill-header"]'),
  ).toBeNull();
  await page.getByRole("button", { name: "Back" }).click();
  await expect.element(page.getByText("2 of 3")).toBeVisible();
  expect(
    document.querySelector('[data-slot="list-toolbar-sheet-back"]'),
  ).toBeNull();
});
