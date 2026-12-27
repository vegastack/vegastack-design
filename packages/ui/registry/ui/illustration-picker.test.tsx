import "../../test/geometry.css";
import * as React from "react";
import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import type { IllustrationName } from "./illustration";
import { IllustrationPicker } from "./illustration-picker";

test("a tile emits its drawing once and closes, the current one emits nothing, and none emits null", async () => {
  const picked = vi.fn();
  function Host() {
    const [art, setArt] = React.useState<IllustrationName | null>(
      "sketch-done",
    );
    return (
      <IllustrationPicker
        value={art}
        onValueChange={(next) => {
          picked(next);
          setArt(next);
        }}
      />
    );
  }
  const screen = await render(<Host />);
  const open = () =>
    screen.getByRole("button", { name: /^Choose an illustration/ }).click();
  await open();
  await screen
    .getByRole("button", { name: "Flag on a hill", exact: true })
    .click();
  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  expect(picked).not.toHaveBeenCalled();
  await open();
  await screen
    .getByRole("button", { name: "Letter with a heart", exact: true })
    .click();
  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  expect(picked.mock.calls).toEqual([["sketch-invite"]]);
  await open();
  await screen.getByRole("button", { name: "No illustration" }).click();
  expect(picked).toHaveBeenLastCalledWith(null);
  await expect
    .element(screen.getByRole("button", { name: "Add an illustration" }))
    .toBeVisible();
});
