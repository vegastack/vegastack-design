import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Select } from "./select";

/*
 * `Select search` loads its picker on demand (0.45.2). Until the code arrives it is still a form
 * field: it posts its value, `required` holds, its label and ref reach a real trigger, and what a
 * reader did on it (focus, a click) carries over to the picker. The import is held open here.
 */
const gate = vi.hoisted(() => {
  let open = () => {};
  return { ready: new Promise<void>((r) => (open = r)), open: () => open() };
});
vi.mock("@/components/ui/searchable-select", async (original) => {
  await gate.ready;
  return original();
});

const people = [
  { id: "p1", name: "Asha Nair" },
  { id: "p2", name: "Ravi Menon" },
];

test("the field works in a form before its picker loads, then hands over", async () => {
  const ref = React.createRef<HTMLButtonElement>();
  const onSubmit = vi.fn();
  function Form({ picked }: { picked: boolean }) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(new FormData(event.currentTarget).get("owner"));
        }}
      >
        <label htmlFor="owner">Owner</label>
        <Select
          search
          ref={ref}
          id="owner"
          name="owner"
          required
          items={people}
          itemToKey={(p) => p.id}
          itemToStringLabel={(p) => p.name}
          value={picked ? people[1]! : null}
          placeholder="Choose an owner"
        />
        <button type="submit">Save</button>
      </form>
    );
  }
  const screen = await render(<Form picked={false} />);
  const standIn = ref.current!;
  expect(standIn).toBeInstanceOf(HTMLButtonElement);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(onSubmit).not.toHaveBeenCalled();

  await screen.rerender(<Form picked />);
  await expect.element(screen.getByText("Ravi Menon")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(onSubmit).toHaveBeenLastCalledWith("p2");

  await userEvent.click(standIn);
  expect(document.activeElement).toBe(standIn);
  gate.open();
  // The click opens the picker once it is here: its options (a short list has no search row, from
  // nine options on it has one — the dropdown standard, TBH-7).
  await expect
    .element(screen.getByRole("option", { name: "Ravi Menon" }))
    .toBeVisible();
  expect(ref.current).not.toBe(standIn);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(ref.current);
});
