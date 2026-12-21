import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** The name a control has in the server's HTML, before any of the page's code runs. */
function serverName(markup: React.ReactElement, selector: string): string {
  const doc = new DOMParser().parseFromString(
    renderToString(markup),
    "text/html",
  );
  const control = doc.querySelector(selector)!;
  const refs = control.getAttribute("aria-labelledby");
  if (refs)
    return refs
      .split(" ")
      .map((id) => doc.getElementById(id)?.textContent ?? "")
      .join("")
      .trim();
  const id = control.getAttribute("id");
  return (id && doc.querySelector(`label[for="${id}"]`)?.textContent) || "";
}

test("a control is named in the server's HTML, in a Field or beside a Label", () => {
  expect(
    serverName(
      <Field orientation="horizontal">
        <Checkbox />
        <FieldLabel>Hard disks</FieldLabel>
      </Field>,
      "[role=checkbox]",
    ),
  ).toBe("Hard disks");
  expect(
    serverName(
      <div>
        <Switch id="grid-lines" />
        <Label htmlFor="grid-lines">Column lines</Label>
      </div>,
      "[role=switch]",
    ),
  ).toBe("Column lines");
  expect(
    serverName(
      <Field>
        <FieldLabel htmlFor="slug">Slug</FieldLabel>
        <Input id="slug" />
      </Field>,
      "input",
    ),
  ).toBe("Slug");
});

test("an id with a space still names its control, before and after hydration", async () => {
  // `aria-labelledby` is a list: a space in the label's id would point at two ids that don't exist.
  const field = (
    <Field orientation="horizontal">
      <Checkbox id="notify-Due dates" />
      <FieldLabel htmlFor="notify-Due dates">Due dates</FieldLabel>
    </Field>
  );
  const plain = (
    <div>
      <Switch id="grid lines" />
      <Label htmlFor="grid lines">Column lines</Label>
    </div>
  );
  expect(serverName(field, "[role=checkbox]")).toBe("Due dates");
  expect(serverName(plain, "[role=switch]")).toBe("Column lines");
  const screen = await render(
    <>
      {field}
      {plain}
    </>,
  );
  await expect
    .element(screen.getByRole("checkbox", { name: "Due dates" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("switch", { name: "Column lines" }))
    .toBeInTheDocument();
});
