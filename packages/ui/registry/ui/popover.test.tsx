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

test.each([
  ["a phone held upright", 844, 120, 480],
  ["a screen lower than the panel", 844, 120, 300],
  ["a phone on its side", 390, 8, 160],
])(
  "above the keyboard of %s a popover stands whole in sight, its last row within reach",
  async (_name, screenHeight, down, inSightHeight) => {
    await page.viewport(390, screenHeight);
    const sheet = document.createElement("style");
    sheet.textContent = geometryCss;
    document.head.append(sheet);
    // A keyboard leaves the page as it is and makes only the part in sight shorter.
    const whole = window.visualViewport!;
    let height = screenHeight;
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
      <div style={{ paddingTop: down }}>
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
    height = inSightHeight;
    whole.dispatchEvent(new Event("resize"));
    const panel = document.querySelector('[data-slot="popover-content"]')!;
    const box = (el: Element) => el.getBoundingClientRect();
    await expect
      .poll(() => box(panel).bottom)
      .toBeLessThanOrEqual(inSightHeight);
    await expect.poll(() => box(panel).top).toBeGreaterThanOrEqual(0);
    const list = document.querySelector('[data-slot="command-list"]')!;
    list.scrollTop = list.scrollHeight;
    expect(box(last.element()).bottom).toBeLessThanOrEqual(inSightHeight);
    // The field didn't scroll away with the rows.
    expect(panel.scrollTop).toBe(0);
    expect(box(field.element()).top).toBeGreaterThanOrEqual(box(panel).top);
    expect(box(field.element()).bottom).toBeLessThanOrEqual(inSightHeight);
  },
);
