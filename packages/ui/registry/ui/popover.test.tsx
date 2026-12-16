import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

function Example({
  contentProps,
  ...rootProps
}: {
  contentProps?: React.ComponentProps<typeof PopoverContent>;
} & React.ComponentProps<typeof Popover>) {
  return (
    <Popover {...rootProps}>
      <PopoverTrigger>Open Popover</PopoverTrigger>
      <PopoverContent {...contentProps}>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>
            Set the dimensions for the layer.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}

const popup = () =>
  document.querySelector('[data-slot="popover-content"]') as HTMLElement | null;

test("Escape closes the popover and returns focus to the trigger (Usage)", async () => {
  const screen = await render(<Example />);
  const trigger = screen.getByRole("button", { name: "Open Popover" });
  await userEvent.click(trigger);
  expect(popup()).not.toBeNull();

  await userEvent.keyboard("{Escape}");
  // `aria-expanded`, not the popup's presence: the popup plays an exit animation, so the element
  // outlives the state change by a frame or two and "is it gone" would be a timing assertion.
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => document.activeElement).toBe(trigger.element());
});
