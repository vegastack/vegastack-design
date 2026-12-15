import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { Building2 } from "lucide-react";
import { expectNoA11yViolations } from "../../test/a11y";
import { RecordChip, RecordChipMenu } from "./record-chip";
import { Popover, PopoverTrigger } from "./popover";
import { Calendar } from "./calendar";

test("the picker is a button and a linked value adds the open link", async () => {
  const onClick = vi.fn();
  const screen = await render(
    <RecordChip
      icon={<Building2 />}
      value="Acme"
      href="/companies/acme"
      linkLabel="Open Acme"
      aria-label="Company: Acme"
      onClick={onClick}
    />,
  );
  await screen.getByRole("button", { name: "Company: Acme" }).click();
  expect(onClick).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByRole("link", { name: "Open Acme" }))
    .toHaveAttribute("href", "/companies/acme");
  await expectNoA11yViolations(screen.container);
});

test("an empty chip shows the placeholder and no link", async () => {
  const screen = await render(
    <RecordChip placeholder="Add company" href="/companies" />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Add company" }))
    .toBeVisible();
  expect(screen.container.querySelector("a")).toBeNull();
});

test("RecordChipMenu: a calendar inside it is transparent, so it never paints over the rounded border", async () => {
  const screen = await render(
    <Popover defaultOpen>
      <PopoverTrigger
        render={<RecordChip placeholder="Due date" aria-label="Set due date" />}
      />
      <RecordChipMenu width="fit">
        <Calendar mode="single" />
      </RecordChipMenu>
    </Popover>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Set due date" }))
    .toBeInTheDocument();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();
  const menu = document.querySelector<HTMLElement>(
    '[data-slot="record-chip-menu"]',
  )!;
  expect(menu.className).toContain("**:data-[slot=calendar]:bg-transparent");
});
