import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const items = [
  { label: "Select a fruit", value: null },
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
];

function Fruit({
  triggerProps,
  contentProps,
  ...rootProps
}: {
  triggerProps?: React.ComponentProps<typeof SelectTrigger>;
  contentProps?: React.ComponentProps<typeof SelectContent>;
} & React.ComponentProps<typeof Select>) {
  return (
    <Select items={items} {...rootProps}>
      <SelectTrigger aria-label="Fruit" {...triggerProps}>
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent {...contentProps}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={String(item.value)} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

test("choosing an option closes the popup and reports the value (Usage)", async () => {
  let picked: unknown;
  const screen = await render(
    <Fruit onValueChange={(next: unknown) => (picked = next)} />,
  );
  const trigger = screen.getByRole("combobox", { name: "Fruit" });
  await userEvent.click(trigger);
  // Keyboard, not pointer: it is the path WCAG requires, it drives the same selection code Base UI
  // runs for a pointer, and it does not depend on a hit test this CSS-free lane cannot give.
  //
  // A FIXED NUMBER OF PRESSES CANNOT BE RIGHT HERE, and that is what this test used to do.
  // Base UI's list navigation keeps its own cursor (`useListNavigation`'s `indexRef`) beside the
  // `activeIndex` that paints `data-highlighted`, and settles it asynchronously after the popup
  // opens — it waits for the items to register over a microtask and up to two animation frames,
  // and the roving focus moves from the trigger into the list somewhere in there. An ArrowDown
  // delivered before that settles moves the highlight one row; one delivered after it can be
  // absorbed by the same cursor and move it none. Nothing in the DOM tells the two apart, so two
  // presses meant "Apple" on a quiet machine and "Banana" on a loaded CI runner — which is
  // exactly the 'banana' this test failed with.
  //
  // Drive to the option under test instead, bounded by the item count so a component that never
  // moves the highlight still fails, and assert the highlight before Enter commits it. Enter can
  // then only ever commit the option the assertion named.
  const apple = screen.getByRole("option", { name: "Apple" });
  for (let press = 0; press < items.length; press += 1) {
    if (apple.query()?.hasAttribute("data-highlighted")) break;
    await userEvent.keyboard("{ArrowDown}");
  }
  await expect.element(apple).toHaveAttribute("data-highlighted", "");
  await userEvent.keyboard("{Enter}");
  // `aria-expanded`, not the popup's presence: the popup plays an exit animation, so the element
  // outlives the state change by a frame or two and "is it gone" would be a timing assertion.
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  expect(picked).toBe("apple");
  await expect
    .poll(
      () =>
        screen.container.querySelector('[data-slot="select-value"]')
          ?.textContent,
    )
    .toBe("Apple");
});

test("a disabled Select does not open (Disabled)", async () => {
  const screen = await render(<Fruit disabled />);
  const trigger = screen.getByRole("combobox", { name: "Fruit" });
  // `force` because Playwright refuses to click a control it considers unavailable; forcing is
  // what proves the trigger is inert rather than merely unreachable.
  await trigger.click({ force: true });
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  expect(document.querySelector('[data-slot="select-content"]')).toBeNull();
});

test("API-38: SelectContent shows a loading row, then an error with Try again", async () => {
  let retried = 0;
  function Async({ state }: { state: "loading" | "error" }) {
    return (
      <Select defaultOpen>
        <SelectTrigger aria-label="Owner">
          <SelectValue placeholder="Owner" />
        </SelectTrigger>
        <SelectContent
          loading={state === "loading"}
          error={state === "error" ? true : undefined}
          onRetry={() => retried++}
        />
      </Select>
    );
  }
  const screen = await render(<Async state="loading" />);
  await expect.element(screen.getByText("Loading…")).toBeVisible();
  const status = document.querySelector('[data-slot="select-status"]')!;
  expect(status.getAttribute("role")).toBe("status");
  expect(status.getAttribute("aria-busy")).toBe("true");
  await screen.rerender(<Async state="error" />);
  await expect
    .element(screen.getByText("Couldn't load the options."))
    .toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retried).toBe(1);
});

test("a value written in pieces reads as one text, beside its icon", async () => {
  const screen = await render(
    <Select items={items} defaultValue="apple">
      <SelectTrigger aria-label="Fruit">
        <SelectValue>
          {() => (
            <>
              <svg aria-hidden />
              {3} selected
            </>
          )}
        </SelectValue>
      </SelectTrigger>
    </Select>,
  );
  const texts = screen.container.querySelectorAll(
    "[data-slot=select-value-text]",
  );
  expect([...texts].map((text) => text.textContent)).toEqual(["3 selected"]);
});

test("a list with no options says so in place of an empty strip, whatever its children are", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const Options = ({ of }: { of: string[] }) =>
    of.map((name) => (
      <SelectItem key={name} value={name}>
        {name}
      </SelectItem>
    ));
  const list = (of: string[]) => (
    <Select defaultOpen>
      <SelectTrigger aria-label="Group by">
        <SelectValue placeholder="Choose a field" />
      </SelectTrigger>
      <SelectContent>
        <Options of={of} />
      </SelectContent>
    </Select>
  );
  const screen = await render(list([]));
  const none = screen.getByText("Nothing to choose");
  await expect.element(none).toBeVisible();
  await screen.rerender(list(["Stage"]));
  await expect
    .element(screen.getByRole("option", { name: "Stage" }))
    .toBeVisible();
  await expect.element(none).not.toBeVisible();
});
