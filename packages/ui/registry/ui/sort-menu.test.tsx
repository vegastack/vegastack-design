import * as React from "react";
import { render } from "vitest-browser-react";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, test, vi } from "vitest";
import { SortMenu, type SortMenuValue } from "./sort-menu";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const FIELDS = [
  { key: "due", label: "Due date", type: "date" as const },
  { key: "title", label: "Title", type: "text" as const },
  { key: "qty", label: "Quantity", type: "number" as const },
];

function Harness({ onChange }: { onChange?: (v: SortMenuValue) => void }) {
  const [value, setValue] = React.useState<SortMenuValue>({
    key: "due",
    direction: "asc",
  });
  return (
    <SortMenu
      fields={FIELDS}
      value={value}
      defaultValue={{ key: "due", direction: "asc" }}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

test("Reset shows only away from the default, and restores it", async () => {
  const onChange = vi.fn();
  const screen = await render(<Harness onChange={onChange} />);
  expect(document.querySelector('[data-slot="sort-menu-reset"]')).toBeNull();
  await screen.getByRole("radio", { name: "Newest first" }).click();
  await screen.getByRole("button", { name: "Reset" }).click();
  expect(onChange).toHaveBeenLastCalledWith({ key: "due", direction: "asc" });
});

test("a picked field starts in its natural direction, the page's default in its own", async () => {
  const onChange = vi.fn();
  const screen = await render(<Harness onChange={onChange} />);
  await screen.getByRole("radio", { name: "Quantity" }).click();
  expect(onChange).toHaveBeenLastCalledWith({ key: "qty", direction: "desc" });
  await screen.getByRole("radio", { name: "Title" }).click();
  expect(onChange).toHaveBeenLastCalledWith({ key: "title", direction: "asc" });
  await screen.getByRole("radio", { name: "Due date" }).click();
  expect(onChange).toHaveBeenLastCalledWith({ key: "due", direction: "asc" });
});
