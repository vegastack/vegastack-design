import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { BoardCard } from "./board-card";

test("the round tick toggles done and strikes the title", async () => {
  function Toggle() {
    const [done, setDone] = React.useState(false);
    return <BoardCard title="Ship it" done={done} onDoneChange={setDone} />;
  }
  const screen = await render(<Toggle />);
  const tick = screen.getByRole("checkbox", { name: "Mark done" });
  await expect.element(tick).toHaveAttribute("data-shape", "circle");
  (tick.element() as HTMLElement).click();
  await expect.element(tick).toBeChecked();
  const root = screen.container.querySelector(
    '[data-slot="board-card-content"]',
  )!;
  expect(root.hasAttribute("data-done")).toBe(true);
});
