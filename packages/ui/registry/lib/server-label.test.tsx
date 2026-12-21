import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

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
