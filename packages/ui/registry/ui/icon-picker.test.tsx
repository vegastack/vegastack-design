import "../../test/geometry.css";
import * as React from "react";
import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./dialog";
import { IconPicker } from "./icon-picker";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group";

test("single-mode picker hides tabs and emits a canonical icon", async () => {
  const picked = vi.fn();
  const screen = await render(
    <IconPicker modes={["icon"]} onValueChange={picked} />,
  );
  await screen.getByRole("button", { name: "Choose an icon" }).click();
  await screen
    .getByRole("searchbox", { name: "Search icons…" })
    .fill("briefcase");
  await screen.getByRole("button", { name: "Briefcase Business" }).click();
  expect(picked).toHaveBeenCalledWith({
    kind: "icon",
    name: "briefcase-business",
  });
  expect(document.querySelector('[role="tab"]')).toBeNull();
});
test("footer swatches set the hue inline and Remove sits beside them", async () => {
  const hue = vi.fn();
  const removed = vi.fn();
  const screen = await render(
    <Dialog open>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Identity</DialogTitle>
        </DialogHeader>
        <IconPicker
          onValueChange={() => {}}
          onHueChange={hue}
          onRemove={removed}
          closeOnSelect={false}
        />
      </DialogContent>
    </Dialog>,
  );
  await screen.getByRole("button", { name: "Choose an icon" }).click();
  const group = screen.getByRole("radiogroup", { name: "Icon colour" });
  const radios = group.element().querySelectorAll('[role="radio"]');
  expect(radios[0]?.getAttribute("aria-label")).toBe("No colour");
  await group.getByRole("radio", { name: "Blue", exact: true }).click();
  expect(hue).toHaveBeenLastCalledWith("blue");
  await expect
    .element(group.getByRole("radio", { name: "Blue", exact: true }))
    .toHaveAttribute("aria-checked", "true");
  await userEvent.keyboard("{ArrowLeft}");
  await expect
    .element(group.getByRole("radio", { name: "No colour" }))
    .toHaveFocus();
  expect(hue).toHaveBeenLastCalledWith(null);
  await userEvent.keyboard("{ArrowLeft}");
  await expect
    .element(group.getByRole("radio", { name: "Purple" }))
    .toHaveAttribute("aria-checked", "true");
  expect(hue).toHaveBeenLastCalledWith("purple");
  await expect
    .element(screen.getByRole("button", { name: "Icon colour" }))
    .not.toBeInTheDocument();
  await screen.getByRole("tab", { name: "Emoji" }).click();
  await expect
    .element(screen.getByRole("radiogroup", { name: "Icon colour" }))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Remove icon" }).click();
  expect(removed).toHaveBeenCalled();
});
test("explicit No colour wins over a remembered hue and opening emits no changes", async () => {
  localStorage.setItem("picker-test:hue", JSON.stringify("blue"));
  const changed = vi.fn();
  const screen = await render(
    <IconPicker
      preferenceKey="picker-test"
      hue={null}
      onHueChange={changed}
      onValueChange={() => {}}
    />,
  );
  await screen.getByRole("button", { name: "Choose an icon" }).click();
  expect(changed).not.toHaveBeenCalled();
  await expect
    .element(screen.getByRole("radio", { name: "No colour" }))
    .toHaveAttribute("aria-checked", "true");
});

test("inside an InputGroup addon the search keeps focus and typing never reaches the field input", async () => {
  const screen = await render(
    <InputGroup>
      <InputGroupAddon>
        <IconPicker
          onValueChange={() => {}}
          trigger={
            <InputGroupButton size="icon-xs" aria-label="Choose an icon" />
          }
        />
      </InputGroupAddon>
      <InputGroupInput aria-label="Name" defaultValue="Sales" />
    </InputGroup>,
  );
  await screen.getByRole("button", { name: "Choose an icon" }).click();
  const search = screen.getByRole("searchbox", { name: "Search icons…" });
  // Opened by pointer, the search field takes focus so typing filters at once.
  await expect.element(search).toHaveFocus();
  await search.click();
  await expect.element(search).toHaveFocus();
  await userEvent.keyboard("rocket");
  await expect.element(search).toHaveValue("rocket");
  await expect.element(search).toHaveFocus();
  await expect
    .element(screen.getByRole("textbox", { name: "Name" }))
    .toHaveValue("Sales");
  // A click on the popup's chrome (the tab bar) does not hand focus to the field either.
  await screen.getByRole("tab", { name: "Emoji" }).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Name" }))
    .not.toHaveFocus();
});
