import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ACTIVITY_TYPE_ICONS,
  ActivityTypeChips,
  type ActivityTypeChip,
} from "./activity-type-chips";

const TYPES: ActivityTypeChip[] = (
  [
    ["call", "Call"],
    ["whatsapp", "WhatsApp"],
    ["email", "Email"],
    ["meeting", "Meeting"],
    ["site_visit", "Site visit"],
    ["note", "Note"],
  ] as const
).map(([key, label]) => {
  const Icon = ACTIVITY_TYPE_ICONS[key];
  return { id: key, label, icon: <Icon /> };
});

function Controlled({ onChange }: { onChange: (id: string) => void }) {
  const [value, setValue] = React.useState<string | null>("whatsapp");
  return (
    <ActivityTypeChips
      types={TYPES}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange(id);
      }}
    />
  );
}

test("a preselected type shows chosen; choosing another selects one; the chosen one stays chosen", async () => {
  const onChange = vi.fn();
  const screen = await render(<Controlled onChange={onChange} />);
  const chip = (name: string) => screen.getByRole("button", { name });
  await expect
    .element(chip("WhatsApp"))
    .toHaveAttribute("aria-pressed", "true");
  const pressed = chip("WhatsApp").element();
  expect(getComputedStyle(pressed).backgroundColor).not.toBe(
    getComputedStyle(chip("Call").element()).backgroundColor,
  );
  await chip("Site visit").click();
  expect(onChange).toHaveBeenLastCalledWith("site_visit");
  await expect
    .element(chip("Site visit"))
    .toHaveAttribute("aria-pressed", "true");
  await expect
    .element(chip("WhatsApp"))
    .toHaveAttribute("aria-pressed", "false");
  await chip("Site visit").click();
  await expect
    .element(chip("Site visit"))
    .toHaveAttribute("aria-pressed", "true");
  await expectNoA11yViolations(screen.container);
});

test("disabled chips can't be pressed; loading shows six skeletons", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <ActivityTypeChips
      types={TYPES}
      value={null}
      onChange={onChange}
      disabled
    />,
  );
  const call = screen.getByRole("button", { name: "Call" });
  (call.element() as HTMLElement).click();
  expect(onChange).not.toHaveBeenCalled();
  await screen.rerender(
    <ActivityTypeChips
      types={TYPES}
      value={null}
      onChange={onChange}
      loading
    />,
  );
  expect(
    screen.container.querySelectorAll('[data-slot="skeleton"]'),
  ).toHaveLength(6);
  await expectNoA11yViolations(screen.container);
});
