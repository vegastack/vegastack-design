import { render } from "vitest-browser-react";
// Real layout: the faces, the pill and the count measure from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, test } from "vitest";
import { MembersStack } from "./members-stack";
import { PeopleRow } from "./people-row";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const PEOPLE = [
  { name: "Asha Rao", email: "asha@acme.com", hue: "blue" as const },
  { name: "Dev Menon", hue: "green" as const },
  { name: "Kavya Iyer" },
  { name: "Ravi Shah" },
  { name: "Mira Das" },
];

test("in a clickable row, the stack and its popover never open the row", async () => {
  let opened = 0;
  const screen = await render(
    <div onClick={() => (opened += 1)}>
      <MembersStack
        people={PEOPLE}
        footer={<button type="button">Manage members</button>}
      />
    </div>,
  );
  await screen.getByRole("button", { name: /^Members:/ }).click();
  await screen.getByText("Dev Menon").click();
  await screen.getByRole("button", { name: "Manage members" }).click();
  expect(opened).toBe(0);
});

test("a people row stays inside a phone's width, its names whole", async () => {
  const { container } = await render(
    <div style={{ width: 240 }}>
      <PeopleRow
        assignee={PEOPLE[0]}
        contributors={[
          { name: "Christopher Montgomery" },
          { name: "Alexandria Fitzgerald" },
          { name: "Quote check", kind: "agent" },
        ]}
        renderField={(_, trigger) => trigger}
      />
    </div>,
  );
  const row = container.querySelector("[data-slot=people-row]")!;
  const edge = row.getBoundingClientRect().right;
  for (const element of row.querySelectorAll("*"))
    expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1);
});
