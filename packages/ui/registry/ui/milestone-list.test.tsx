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

test("the keyboard reorders from the grip and onMove names the new neighbours", async () => {
  const onMove = vi.fn();
  const screen = await render(<Editable onMove={onMove} />);
  const grip = screen.getByRole("button", { name: "Reorder Discovery" });
  (grip.element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{Escape}");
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
