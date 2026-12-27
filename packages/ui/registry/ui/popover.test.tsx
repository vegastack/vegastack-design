import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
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

test("above a phone's keyboard a popover's list ends in sight and its search field stays", async () => {
  await page.viewport(390, 844);
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  // A keyboard leaves the page as it is and makes only the part in sight shorter: here lower than
  // the panel is high.
  const whole = window.visualViewport!;
  let height = 844;
  const inSight = new Proxy(whole, {
    get(target, key) {
      if (key === "height") return height;
      const value = Reflect.get(target, key, target) as unknown;
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: inSight,
  });
  onTestFinished(async () => {
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: whole,
    });
    sheet.remove();
    await page.viewport(414, 896);
  });
  const screen = await render(
    <div style={{ paddingTop: 120 }}>
      <Popover>
        <PopoverTrigger>Country</PopoverTrigger>
        <PopoverContent className="gap-0 p-0">
          <Command>
            <CommandInput placeholder="Search" />
            <CommandList>
              <CommandGroup>
                {Array.from({ length: 30 }, (_, i) => (
                  <CommandItem key={i}>{`Country ${i + 1}`}</CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>,
  );
  await screen.getByRole("button", { name: "Country" }).click();
  const field = screen.getByPlaceholder("Search");
  await expect.element(field).toBeVisible();
  const last = screen.getByText("Country 30", { exact: true });
  height = 300;
  whole.dispatchEvent(new Event("resize"));
  const panel = document.querySelector('[data-slot="popover-content"]')!;
  await expect
    .poll(() => panel.getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(300);
  const list = document.querySelector('[data-slot="command-list"]')!;
  list.scrollTop = list.scrollHeight;
  expect(last.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(
    300,
  );
  const top = field.element().getBoundingClientRect().top;
  expect(top).toBeGreaterThanOrEqual(panel.getBoundingClientRect().top);
  expect(panel.scrollTop).toBe(0);
});
