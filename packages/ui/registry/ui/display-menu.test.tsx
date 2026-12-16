import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, test } from "vitest";
import { DisplayMenu, type DisplayMenuColumn } from "./display-menu";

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

test("Columns drills in within the same surface: eye toggles, Show all, back", async () => {
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "Display" }).click();
  await expect.element(screen.getByText("2 of 3")).toBeVisible();
  await screen.getByRole("button", { name: /Columns/ }).click();
  await screen.getByRole("button", { name: "Show Owner" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Hide Owner" }))
    .toBeVisible();
  // The locked column has no toggle.
  expect(document.querySelector('[aria-label="Hide Name"]')).toBeNull();
  await screen.getByRole("button", { name: "Back" }).click();
  await expect.element(screen.getByText("3 of 3")).toBeVisible();
});

test("a column's whole row toggles it, by pointer on its label and by keyboard", async () => {
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "Display" }).click();
  await screen.getByRole("button", { name: /Columns/ }).click();
  // The label is part of the toggle: pressing the name shows the column.
  await screen.getByText("Owner", { exact: true }).click();
  const row = screen.getByRole("button", { name: "Hide Owner" });
  await expect.element(row).toBeVisible();
  (row.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  const hidden = screen.getByRole("button", { name: "Show Owner" });
  await expect.element(hidden).toBeVisible();
  (hidden.element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  await expect
    .element(screen.getByRole("button", { name: "Hide Owner" }))
    .toBeVisible();
});
