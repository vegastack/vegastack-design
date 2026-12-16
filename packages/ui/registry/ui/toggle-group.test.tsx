import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

function Group({
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroup>) {
  return (
    <ToggleGroup aria-label="Text formatting" {...props}>
      {children}
    </ToggleGroup>
  );
}

test("single selection replaces the pressed item (Composition)", async () => {
  const screen = await render(
    <Group defaultValue={["a"]}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </Group>,
  );
  const a = screen.getByRole("button", { name: "A" });
  const b = screen.getByRole("button", { name: "B" });
  await expect.element(a).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(b);
  await expect.element(b).toHaveAttribute("aria-pressed", "true");
  await expect.element(a).toHaveAttribute("aria-pressed", "false");
});

test("multiple selection keeps both items pressed (Usage)", async () => {
  const screen = await render(
    <Group multiple defaultValue={["a"]}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </Group>,
  );
  const a = screen.getByRole("button", { name: "A" });
  const b = screen.getByRole("button", { name: "B" });
  await userEvent.click(b);
  await expect.element(a).toHaveAttribute("aria-pressed", "true");
  await expect.element(b).toHaveAttribute("aria-pressed", "true");
});

test("a disabled group disables every item (Disabled)", async () => {
  const screen = await render(
    <Group disabled>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </Group>,
  );
  for (const name of ["A", "B"]) {
    const item = screen.getByRole("button", { name });
    expect((item.element() as HTMLButtonElement).disabled).toBe(true);
  }
});

test("a controlled group reports the value it was given (Custom)", async () => {
  function Controlled() {
    const [value, setValue] = React.useState<string[]>(["normal"]);
    return (
      <ToggleGroup
        aria-label="Font weight"
        value={value}
        onValueChange={(next) => setValue(next.length ? next : value)}
      >
        <ToggleGroupItem value="normal">Normal</ToggleGroupItem>
        <ToggleGroupItem value="medium">Medium</ToggleGroupItem>
      </ToggleGroup>
    );
  }
  const screen = await render(<Controlled />);
  const medium = screen.getByRole("button", { name: "Medium" });
  await expect.element(medium).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(medium);
  await expect.element(medium).toHaveAttribute("aria-pressed", "true");
  await expect
    .element(screen.getByRole("button", { name: "Normal" }))
    .toHaveAttribute("aria-pressed", "false");
});

test("deselectable={false} keeps the pressed item pressed", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <ToggleGroup
      defaultValue={["mine"]}
      deselectable={false}
      onValueChange={onValueChange}
    >
      <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
      <ToggleGroupItem value="group">Group</ToggleGroupItem>
    </ToggleGroup>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Mine" }));
  await expect
    .element(screen.getByRole("button", { name: "Mine" }))
    .toHaveAttribute("aria-pressed", "true");
  expect(onValueChange).not.toHaveBeenCalledWith([], expect.anything());
});

test("API-23: Space on the pressed item keeps it pressed when deselectable={false}", async () => {
  const screen = await render(
    <Group defaultValue={["list"]} deselectable={false}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </Group>,
  );
  const list = screen.getByRole("button", { name: "List" });
  await userEvent.tab();
  expect(document.activeElement).toBe(list.element());
  await userEvent.keyboard(" ");
  await expect.element(list).toHaveAttribute("aria-pressed", "true");
  await userEvent.keyboard("{Enter}");
  await expect.element(list).toHaveAttribute("aria-pressed", "true");
  // Moving the selection still works: the group always has exactly one view.
  await userEvent.keyboard("{ArrowRight} ");
  await expect
    .element(screen.getByRole("button", { name: "Board" }))
    .toHaveAttribute("aria-pressed", "true");
  await expect.element(list).toHaveAttribute("aria-pressed", "false");
});

test("API-23: a controlled deselectable={false} group never reports an empty value", async () => {
  const seen: string[][] = [];
  function Controlled() {
    const [value, setValue] = React.useState<string[]>(["mine"]);
    return (
      <Group
        value={value}
        deselectable={false}
        onValueChange={(next) => {
          seen.push(next);
          setValue(next);
        }}
      >
        <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
        <ToggleGroupItem value="group">Group</ToggleGroupItem>
      </Group>
    );
  }
  const screen = await render(<Controlled />);
  await userEvent.click(screen.getByRole("button", { name: "Mine" }));
  await userEvent.click(screen.getByRole("button", { name: "Group" }));
  await userEvent.click(screen.getByRole("button", { name: "Group" }));
  await expect
    .element(screen.getByRole("button", { name: "Group" }))
    .toHaveAttribute("aria-pressed", "true");
  expect(seen).toEqual([["group"]]);
});

test("API-23: deselectable defaults to true — upstream's single mode can still empty", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Group defaultValue={["a"]} onValueChange={onValueChange}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </Group>,
  );
  const a = screen.getByRole("button", { name: "A" });
  await userEvent.click(a);
  await expect.element(a).toHaveAttribute("aria-pressed", "false");
  expect(onValueChange).toHaveBeenCalledWith([], expect.anything());
});

test("API-23: deselectable={false} does not apply in multiple mode", async () => {
  const screen = await render(
    <Group multiple defaultValue={["a"]} deselectable={false}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </Group>,
  );
  const a = screen.getByRole("button", { name: "A" });
  await userEvent.click(a);
  await expect.element(a).toHaveAttribute("aria-pressed", "false");
});

test("A11Y-20: a vertical group moves with up and down, not left and right (Vertical)", async () => {
  const screen = await render(
    <ToggleGroup orientation="vertical" aria-label="Alignment">
      <ToggleGroupItem value="top">Top</ToggleGroupItem>
      <ToggleGroupItem value="bottom">Bottom</ToggleGroupItem>
    </ToggleGroup>,
  );
  (
    screen.getByRole("button", { name: "Top" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("button", { name: "Bottom" }))
    .toHaveFocus();
  // role="group" takes no aria-orientation; the keys are the contract
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .element(screen.getByRole("button", { name: "Bottom" }))
    .toHaveFocus();
});
