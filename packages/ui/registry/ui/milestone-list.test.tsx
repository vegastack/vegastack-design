import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import {
  MilestoneList,
  type MilestoneListItem,
  type MilestoneMove,
} from "./milestone-list";

const ITEMS: MilestoneListItem[] = [
  { id: "a", name: "Discovery", state: "done", date: "2026-03-02" },
  {
    id: "b",
    name: "Beta",
    state: "late",
    date: "2026-04-10",
    weight: 3,
    tasks: { done: 3, total: 5 },
    warning: "After the target date",
  },
  { id: "c", name: "Launch", state: "open" },
];

function Editable({
  onMove,
  onAdd,
  onDoneChange,
}: {
  onMove: (id: string, to: MilestoneMove) => void;
  onAdd?: () => void;
  onDoneChange?: (id: string, done: boolean) => void;
}) {
  const [items, setItems] = React.useState(ITEMS);
  return (
    <MilestoneList
      items={items}
      onAdd={onAdd}
      onDoneChange={onDoneChange}
      getActions={(item) => [
        { label: "Rename", onSelect: () => {} },
        { label: `Remove ${item.name}`, destructive: true },
      ]}
      onMove={(id, to) => {
        onMove(id, to);
        setItems((prev) => {
          const moved = prev.find((item) => item.id === id)!;
          const rest = prev.filter((item) => item.id !== id);
          const at = to.before
            ? rest.findIndex((item) => item.id === to.before)
            : rest.length;
          rest.splice(at, 0, moved);
          return rest;
        });
      }}
    />
  );
}

test("rows stand on the list's edge with no grip; Move down in ⋯ names the new neighbours", async () => {
  const onMove = vi.fn();
  const screen = await render(<Editable onMove={onMove} />);
  const left = (slot: string) =>
    screen.container
      .querySelector(`[data-slot=${slot}]`)!
      .getBoundingClientRect().left;
  expect(left("milestone-glyph")).toBeCloseTo(left("milestone-list"), 0);
  await screen.getByRole("button", { name: "Actions for Discovery" }).click();
  await screen.getByRole("menuitem", { name: "Move down" }).click();
  expect(onMove).toHaveBeenCalledWith("a", { before: "c", after: "b" });
});

test("editor tools: the done toggle, the ⋯ menu and the add row", async () => {
  const onAdd = vi.fn();
  const onDoneChange = vi.fn();
  const screen = await render(
    <Editable onMove={() => {}} onAdd={onAdd} onDoneChange={onDoneChange} />,
  );
  await screen.getByRole("button", { name: "Mark Launch as done" }).click();
  expect(onDoneChange).toHaveBeenCalledWith("c", true);
  await screen
    .getByRole("button", { name: "Mark Discovery as not done" })
    .click();
  expect(onDoneChange).toHaveBeenCalledWith("a", false);
  await screen.getByRole("button", { name: "Add milestone" }).click();
  expect(onAdd).toHaveBeenCalledOnce();
  await screen.getByRole("button", { name: "Actions for Beta" }).click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Rename" }))
    .toBeVisible();
});

test("editable: a name saves on Enter, Escape puts it back, and the add row adds", async () => {
  const onRename = vi.fn();
  const onCreate = vi.fn();
  const screen = await render(
    <MilestoneList
      editable
      items={[{ id: "m1", name: "Survey", state: "open" }]}
      onRename={onRename}
      onCreate={onCreate}
    />,
  );
  const name = screen.getByRole("textbox", { name: "Name of Survey" });
  await name.fill("Survey signed off");
  await userEvent.keyboard("{Enter}");
  expect(onRename).toHaveBeenLastCalledWith("m1", "Survey signed off");
  await name.fill("Oops");
  await userEvent.keyboard("{Escape}");
  expect(onRename).toHaveBeenCalledTimes(1);
  await expect.element(name).toHaveValue("Survey");

  await screen.getByRole("button", { name: "Add milestone" }).click();
  const next = screen.getByRole("textbox", { name: "Milestone name" });
  await expect.element(next).toHaveFocus();
  await next.fill("Samples approved");
  await userEvent.keyboard("{Enter}");
  expect(onCreate).toHaveBeenLastCalledWith({ name: "Samples approved" });
  await expect.element(next).toHaveValue("");
});

test("editable: leaving the add row from its date still adds what was typed", async () => {
  const onCreate = vi.fn();
  const screen = await render(
    <>
      <MilestoneList editable items={[]} onCreate={onCreate} />
      <button type="button">Save project</button>
    </>,
  );
  await screen.getByRole("button", { name: "Add milestone" }).click();
  await screen
    .getByRole("textbox", { name: "Milestone name" })
    .fill("Handover");
  const date = screen.getByRole("button", {
    name: "Date for the new milestone",
  });
  await expect.element(date).toBeVisible();
  (date.element() as HTMLElement).focus();
  expect(onCreate).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Save project" }).click();
  expect(onCreate).toHaveBeenCalledExactlyOnceWith({ name: "Handover" });
});

test("editable: a rename the server refuses keeps the typed name and the caret, and the row keeps its facts", async () => {
  let settle!: { ok: () => void; no: () => void };
  const onRename = vi.fn(
    () =>
      new Promise<void>((ok, no) => {
        settle = { ok, no: () => no(new Error("offline")) };
      }),
  );
  const screen = await render(
    <MilestoneList
      editable
      items={[{ id: "b", name: "Beta", state: "open", weight: 3 }]}
      onRename={onRename}
    />,
  );
  await expect.element(screen.getByText("Weight 3")).toBeInTheDocument();
  const name = screen.getByRole("textbox", { name: "Name of Beta" });
  await name.fill("Beta signed off");
  await userEvent.keyboard("{Enter}");
  await expect.element(name).toHaveFocus();
  settle.no();
  await expect.element(name).toHaveAttribute("aria-invalid", "true");
  await expect.element(name).toHaveValue("Beta signed off");
  // Enter again is the retry, and once it lands the field shows the host's name.
  await userEvent.keyboard("{Enter}");
  expect(onRename).toHaveBeenCalledTimes(2);
  settle.ok();
  await expect.element(name).toHaveValue("Beta");
});

test("editable: with one milestone nothing drags, so text in its name selects", async () => {
  const screen = await render(
    <MilestoneList
      editable
      items={[{ id: "a", name: "Survey", state: "open" }]}
      onMove={() => {}}
      onRename={() => {}}
    />,
  );
  const name = screen.getByRole("textbox", { name: "Name of Survey" });
  await expect.element(name).toBeVisible();
  const row = name.element().closest<HTMLElement>("[data-drag-item]")!;
  const box = name.element().getBoundingClientRect();
  const drag = new DragEvent("dragstart", {
    bubbles: true,
    cancelable: true,
    dataTransfer: new DataTransfer(),
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2,
  });
  row.dispatchEvent(drag);
  await new Promise((resolve) => setTimeout(resolve, 60));
  expect(row.hasAttribute("data-dragging")).toBe(false);
});
