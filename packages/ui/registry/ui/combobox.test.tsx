import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  ComboboxValue,
} from "./combobox";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];

function Basic(props: Partial<React.ComponentProps<typeof ComboboxInput>>) {
  return (
    <Combobox items={frameworks}>
      <ComboboxInput
        aria-label="Framework"
        placeholder="Select a framework"
        {...props}
      />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

/** The one real `<input>` a Combobox renders, whatever it is labelled. */
const input = (screen: { container: HTMLElement }) =>
  screen.container.querySelector(
    '[data-slot="input-group-control"]',
  ) as HTMLInputElement;

test("typing filters the list (Basic, Custom Items)", async () => {
  const screen = await render(<Basic />);
  const control = input(screen);
  await userEvent.click(control);
  await userEvent.fill(control, "Rem");
  const labels = [...document.querySelectorAll('[role="option"]')].map(
    (option) => option.textContent,
  );
  expect(labels).toEqual(["Remix"]);
});

test("choosing an option writes it back into the input (Basic)", async () => {
  const screen = await render(<Basic />);
  const control = input(screen);
  await userEvent.click(control);
  await userEvent.click([...document.querySelectorAll('[role="option"]')][0]!);
  expect(control.value).toBe("Next.js");
});

test("an object list filters through itemToStringValue (Custom Items)", async () => {
  const objects = [
    { label: "Next.js", value: "next" },
    { label: "Remix", value: "remix" },
  ];
  const screen = await render(
    <Combobox
      items={objects}
      itemToStringValue={(item: (typeof objects)[number]) => item.label}
    >
      <ComboboxInput aria-label="Framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: (typeof objects)[number]) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  const control = input(screen);
  await userEvent.click(control);
  await userEvent.fill(control, "Rem");
  expect(
    [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent),
  ).toEqual(["Remix"]);
});

test("autoHighlight marks the first match as active (Auto Highlight)", async () => {
  const screen = await render(
    <Combobox items={frameworks} autoHighlight>
      <ComboboxInput aria-label="Framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  const control = input(screen);
  await userEvent.click(control);
  await userEvent.fill(control, "Rem");
  expect(
    document.querySelector('[role="option"][data-highlighted]'),
  ).not.toBeNull();
});

test("A11Y-3/A11Y-4: the empty region stays mounted and is never display:none", async () => {
  const screen = await render(<Basic />);
  await userEvent.click(screen.getByRole("combobox", { name: "Framework" }));
  const empty = document.querySelector(
    '[data-slot="combobox-empty"]',
  ) as HTMLElement;
  expect(empty).not.toBeNull();
  expect(empty.className).not.toMatch(/(?:^|\s)hidden(?:\s|$)/);
  // It is in the layout with zero height while the list has results, so the platform has been
  // observing it by the time the filter empties.
  expect(getComputedStyle(empty).display).not.toBe("none");
});

test("A11Y-9: nothing inside the open popup's aria-hidden addon is tabbable", async () => {
  const screen = await render(<Basic />);
  const addon = screen.container.querySelector(
    '[data-slot="input-group-addon"]',
  ) as HTMLElement;
  const toggle = addon.querySelector("button") as HTMLButtonElement;
  // Closed, the addon is exposed to assistive technology; the toggle is still out of the tab
  // sequence, exactly as Base UI's own `Combobox.Clear` is and as APG's editable combobox asks.
  expect(addon.getAttribute("aria-hidden")).toBe(null);
  expect(toggle.tabIndex).toBe(-1);

  await userEvent.click(screen.getByRole("combobox", { name: "Framework" }));
  // Open, Base UI hides the whole addon from assistive technology. Pin that shape: the day Base UI
  // stops hiding it, this fails as stale rather than lingering as a silent exemption.
  expect(addon.getAttribute("aria-hidden")).toBe("true");
  expect(
    [
      ...addon.querySelectorAll<HTMLElement>("button,input,a,[tabindex]"),
    ].filter((element) => element.tabIndex >= 0),
  ).toEqual([]);
});

test("A11Y-9: the toggle still works with a mouse, so it is not inert (Usage)", async () => {
  const screen = await render(<Basic />);
  const addon = screen.container.querySelector(
    '[data-slot="input-group-addon"]',
  ) as HTMLElement;
  expect(addon.hasAttribute("inert")).toBe(false);
  await userEvent.click(addon.querySelector("button") as HTMLElement);
  expect(
    document.querySelector('[data-slot="combobox-content"]'),
  ).not.toBeNull();
});

function WithStatus({
  status,
  visible,
}: {
  status: React.ReactNode;
  visible?: boolean;
}) {
  return (
    <Combobox items={["a"]}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxStatus visible={visible}>{status}</ComboboxStatus>
        <ComboboxList>
          {(i: string) => (
            <ComboboxItem key={i} value={i}>
              {i}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

test("API-27: the region stays mounted when its message clears, so the next one is announced", async () => {
  const screen = await render(<WithStatus status="Searching…" />);
  await screen.getByRole("combobox").click();
  const before = document.querySelector('[data-slot="combobox-status"]');
  await screen.rerender(<WithStatus status={null} />);
  const after = document.querySelector(
    '[data-slot="combobox-status"]',
  ) as HTMLElement;
  expect(after).toBe(before);
  expect(after.textContent).toBe("");
  expect(getComputedStyle(after).display).not.toBe("none");
  expect(after.hasAttribute("hidden")).toBe(false);
  expect(after.getAttribute("aria-hidden")).toBe(null);
});

/* API-34 — clear controls: a clear-all on the chips field, keyboard-reachable while closed */

function ChipsWithClear() {
  return (
    <Combobox multiple items={frameworks} defaultValue={["Astro", "Remix"]}>
      <ComboboxChips showClear>
        <ComboboxValue>
          {(values: string[]) => (
            <React.Fragment>
              {values.map((value) => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Add framework" />
            </React.Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

test("API-34: showClear on ComboboxChips removes every chip in one press", async () => {
  const screen = await render(<ChipsWithClear />);
  expect(
    screen.container.querySelectorAll('[data-slot="combobox-chip"]').length,
  ).toBe(2);
  const clear = screen.getByRole("button", { name: "Clear all" });
  await clear.click();
  expect(
    screen.container.querySelectorAll('[data-slot="combobox-chip"]').length,
  ).toBe(0);
  // With nothing selected there is nothing to clear, so the control leaves.
  await expect
    .poll(() => screen.container.querySelector('[data-slot="combobox-clear"]'))
    .toBeNull();
});

test("API-34: the clear × is muted and a keyboard stop while the list is closed", async () => {
  const screen = await render(<ChipsWithClear />);
  const clear = screen.container.querySelector(
    '[data-slot="combobox-clear"]',
  ) as HTMLButtonElement;
  expect(clear.className).toContain("text-muted-foreground");
  expect(clear.tabIndex).toBe(0);
  clear.focus();
  await userEvent.keyboard("{Enter}");
  expect(
    screen.container.querySelectorAll('[data-slot="combobox-chip"]').length,
  ).toBe(0);
});

test("API-34: the single-value clear is a keyboard stop while closed", async () => {
  const screen = await render(
    <Combobox items={frameworks} defaultValue={frameworks[0]}>
      <ComboboxInput aria-label="Framework" showClear />
      <ComboboxContent>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  const clear = screen
    .getByRole("button", { name: "Clear selection" })
    .element() as HTMLButtonElement;
  expect(clear.tabIndex).toBe(0);
  await userEvent.click(screen.getByRole("combobox", { name: "Framework" }));
  await expect.poll(() => clear.tabIndex).toBe(-1);
});

/* API-34 — Escape never clears: with the list closed it belongs to the dialog around the field */

function InDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>New company</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

const dialog = () => document.querySelector('[role="dialog"]');
const list = () => document.querySelector('[data-slot="combobox-content"]');

test("API-34: Escape closes the list, then the dialog, and the value stays", async () => {
  const values: unknown[] = [];
  await render(
    <InDialog>
      <Combobox
        items={frameworks}
        defaultValue="Astro"
        onValueChange={(value) => values.push(value)}
      >
        <ComboboxInput aria-label="Framework" />
        <ComboboxContent>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </InDialog>,
  );
  const control = document.querySelector(
    '[data-slot="input-group-control"]',
  ) as HTMLInputElement;
  control.select();
  // Typed, unpicked text goes first; the chosen value comes back.
  await userEvent.keyboard("Rem");
  await expect.poll(list).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(list).toBeNull();
  await expect.poll(() => control.value).toBe("Astro");
  expect(dialog()).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(dialog).toBeNull();
  expect(values).toEqual([]);
});

test("API-34: Escape keeps the chips of a closed multiple field and closes the dialog", async () => {
  const values: unknown[] = [];
  await render(
    <InDialog>
      <Combobox
        multiple
        items={frameworks}
        defaultValue={["Astro", "Remix"]}
        onValueChange={(value) => values.push(value)}
      >
        <ComboboxChips>
          <ComboboxChip>Astro</ComboboxChip>
          <ComboboxChip>Remix</ComboboxChip>
          <ComboboxChipsInput aria-label="Add framework" />
        </ComboboxChips>
      </Combobox>
    </InDialog>,
  );
  (
    document.querySelector(
      '[data-slot="combobox-chip-input"]',
    ) as HTMLInputElement
  ).focus();
  await userEvent.keyboard("{Escape}");
  await expect.poll(dialog).toBeNull();
  expect(values).toEqual([]);
});
