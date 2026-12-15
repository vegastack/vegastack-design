import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
// The compiled lane stylesheet as a STRING, mounted only for the popup-surface tests below: every
// other test here is structural and must not see real CSS.
import * as React from "react";
import {
  DatePicker,
  DateTimePicker,
  type DateTimePickerProps,
} from "./date-picker";
import { DateRangePicker, type DateRange } from "./date-range-picker";
import { TimeZoneProvider } from "./relative-time";
import { zonedParts } from "../lib/date-time";

// A fixed month so the grid is deterministic regardless of the run date. `DatePicker` derives the
// visible month from `value`, so seeding `value` to a June 2026 date pins the calendar on June 2026.
const JUNE_ANCHOR = new Date(2026, 5, 1);

/**
 * Find a portaled day button by the day-of-month number in its text content. `data-day` is the
 * hook upstream's `CalendarDayButton` writes on every cell; its `data-slot` is `button`, because
 * the day button IS upstream's `Button`.
 */
function dayButton(day: number): HTMLElement {
  const buttons = Array.from(
    document.querySelectorAll<HTMLElement>("button[data-day]"),
  ).filter(
    (b) =>
      b.getAttribute("aria-disabled") !== "true" &&
      !b.hasAttribute("data-disabled"),
  );
  const match = buttons.find((b) => b.textContent?.trim() === String(day));
  expect(match, `expected a calendar day button for "${day}"`).toBeTruthy();
  return match!;
}

/** Poll until the popover content (single or range) has left the DOM (after the exit transition). */
async function waitForClosed() {
  await expect
    .poll(
      () =>
        document.querySelector(
          '[data-slot="date-picker-content"], [data-slot="date-range-picker-content"]',
        ),
      { timeout: 2000 },
    )
    .toBeNull();
}

/** Controlled single-date picker seeded onto June 2026 for deterministic grid assertions. */
function ControlledPicker({
  onPick,
}: {
  onPick: (d: Date | undefined) => void;
}) {
  const [date, setDate] = React.useState<Date | undefined>(JUNE_ANCHOR);
  return (
    <DatePicker
      value={date}
      onValueChange={(d) => {
        onPick(d);
        setDate(d);
      }}
    />
  );
}

function ControlledRangePicker({
  onPick,
}: {
  onPick: (range: DateRange | undefined) => void;
}) {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 5, 10),
    to: new Date(2026, 5, 20),
  });
  return (
    <DateRangePicker
      value={range}
      numberOfMonths={1}
      onValueChange={(next) => {
        onPick(next);
        setRange(next);
      }}
    />
  );
}

test("opening a below-the-fold picker does not scroll the page (autoFocus preventScroll)", async () => {
  // Regression: rdp's autoFocus day-focus fires while the portaled popup is still unpositioned
  // at the document top — a plain .focus() scrolled the page to the top on every open. Render
  // the trigger below a tall spacer, scroll to it, open, and assert the viewport stayed put
  // while keyboard focus still landed on the focused day.
  const screen = await render(
    <div>
      <div style={{ height: "2000px" }} />
      <DatePicker value={JUNE_ANCHOR} />
    </div>,
  );
  const trigger = screen.getByRole("button", { name: /Jun 1, 2026/ });
  (await trigger.element()).scrollIntoView({ block: "center" });
  const before = window.scrollY;
  expect(before).toBeGreaterThan(0);
  await trigger.click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();
  // The day focus effect runs post-paint; poll until focus settles on a day, then check scroll.
  await expect
    .poll(() => document.activeElement?.hasAttribute("data-day"))
    .toBe(true);
  expect(Math.abs(window.scrollY - before)).toBeLessThan(2);
});

test("selecting a day fires onValueChange, closes, and shows the formatted date", async () => {
  const onPick = vi.fn();
  const screen = await render(<ControlledPicker onPick={onPick} />);

  // Open (the trigger initially shows the seeded June 1 date).
  await screen.getByRole("button", { name: /Jun 1, 2026/ }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  // Select June 21, 2026.
  await userEvent.click(dayButton(21));

  await waitForClosed();
  expect(onPick).toHaveBeenCalledTimes(1);
  const selected = onPick.mock.calls[0]![0] as Date;
  expect(selected.getFullYear()).toBe(2026);
  expect(selected.getMonth()).toBe(5);
  expect(selected.getDate()).toBe(21);

  // Trigger now reflects the new selection via Intl short format.
  await expect.element(screen.getByText("Jun 21, 2026")).toBeInTheDocument();
});

test("onOpenChange reports the calendar opening and closing — a dismissal with no day, or a pick after its onValueChange; open controls it", async () => {
  const order: string[] = [];
  const onOpenChange = vi.fn((open: boolean) => order.push(`open:${open}`));
  const onPick = vi.fn(() => order.push("pick"));
  const screen = await render(
    <DatePicker
      value={JUNE_ANCHOR}
      onValueChange={onPick}
      onOpenChange={onOpenChange}
    />,
  );
  await screen.getByRole("button", { name: /Jun 1, 2026/ }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();
  // Escape closes it with no day: only the open state moves.
  await userEvent.keyboard("{Escape}");
  await waitForClosed();
  expect(order).toEqual(["open:true", "open:false"]);
  expect(onPick).not.toHaveBeenCalled();

  // A pick fires onValueChange first, then reports the close.
  order.length = 0;
  await screen.getByRole("button", { name: /Jun 1, 2026/ }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();
  await userEvent.click(dayButton(21));
  await waitForClosed();
  expect(order).toEqual(["open:true", "pick", "open:false"]);

  // Controlled: `open` opens it with no press, and the host decides when it closes.
  const closed = vi.fn();
  await screen.rerender(
    <DatePicker
      key="controlled"
      value={JUNE_ANCHOR}
      open
      onOpenChange={closed}
    />,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => closed.mock.calls.length).toBeGreaterThan(0);
  expect(closed.mock.calls[0]![0]).toBe(false);
  // The host did not close it, so it stays open.
  expect(document.querySelector('[data-slot="calendar"]')).not.toBeNull();
});

test("presets select a date and close the popover", async () => {
  const onPick = vi.fn();
  const pinned = new Date(2026, 5, 15);
  const screen = await render(
    <DatePicker
      onValueChange={onPick}
      presets={[{ label: "Pinned", date: pinned }]}
    />,
  );
  await screen.getByRole("button", { name: "Pick a date" }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  await screen.getByRole("button", { name: "Pinned" }).click();
  await waitForClosed();
  expect(onPick).toHaveBeenCalledWith(pinned);
});

test("a single-date preset whose date is disabled cannot emit a value", async () => {
  const onPick = vi.fn();
  const blocked = new Date(2026, 5, 15);
  const screen = await render(
    <DatePicker
      onValueChange={onPick}
      presets={[{ label: "Blocked", date: blocked }]}
      disabledDates={blocked}
    />,
  );
  await screen.getByRole("button", { name: "Pick a date" }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  // The preset button is rendered disabled. Since audit D7 that is the `aria-disabled` form —
  // the control stays focusable and hoverable so a Tooltip can explain the block.
  const presetEl = document.querySelector<HTMLButtonElement>(
    '[data-slot="date-picker-presets"] button',
  )!;
  expect(presetEl.getAttribute("aria-disabled")).toBe("true");

  // Force the click past the disabled UI: the handler guard must still refuse to emit.
  presetEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  expect(onPick).not.toHaveBeenCalled();
});

test("a range preset that intersects disabled dates cannot emit a value", async () => {
  const onPick = vi.fn();
  // Preset spans Jun 10–20; a single day inside it (Jun 15) is disabled → whole preset is blocked.
  const presetRange: DateRange = {
    from: new Date(2026, 5, 10),
    to: new Date(2026, 5, 20),
  };
  const screen = await render(
    <DateRangePicker
      onValueChange={onPick}
      presets={[{ label: "Spans blocked day", range: presetRange }]}
      disabledDates={new Date(2026, 5, 15)}
    />,
  );
  await screen.getByRole("button", { name: "Pick a date range" }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  const presetEl = document.querySelector<HTMLButtonElement>(
    '[data-slot="date-picker-presets"] button',
  )!;
  expect(presetEl.getAttribute("aria-disabled")).toBe("true");

  // Force the click: the range guard must still refuse to emit a range crossing a blocked day.
  presetEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  expect(onPick).not.toHaveBeenCalled();
});

test("an enabled preset still emits even when disabledDates is set (regression)", async () => {
  const onPick = vi.fn();
  const allowed = new Date(2026, 5, 12);
  const screen = await render(
    <DatePicker
      onValueChange={onPick}
      presets={[{ label: "Allowed", date: allowed }]}
      // Disable a different day — the allowed preset must remain fully functional.
      disabledDates={new Date(2026, 5, 15)}
    />,
  );
  await screen.getByRole("button", { name: "Pick a date" }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  const preset = screen.getByRole("button", { name: "Allowed" });
  await expect.element(preset).not.toBeDisabled();

  await preset.click();
  await waitForClosed();
  expect(onPick).toHaveBeenCalledWith(allowed);
});

test("an enabled range preset still emits when disabledDates is set (regression)", async () => {
  const onPick = vi.fn();
  // Preset spans Jun 1–5; the disabled day (Jun 15) is outside it → preset stays enabled.
  const presetRange: DateRange = {
    from: new Date(2026, 5, 1),
    to: new Date(2026, 5, 5),
  };
  const screen = await render(
    <DateRangePicker
      onValueChange={onPick}
      presets={[{ label: "Clear range", range: presetRange }]}
      disabledDates={new Date(2026, 5, 15)}
    />,
  );
  await screen.getByRole("button", { name: "Pick a date range" }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  const preset = screen.getByRole("button", { name: "Clear range" });
  await expect.element(preset).not.toBeDisabled();

  await preset.click();
  await waitForClosed();
  expect(onPick).toHaveBeenCalledWith(presetRange);
});

test("closes on Escape without selecting", async () => {
  const screen = await render(<DatePicker value={JUNE_ANCHOR} />);
  await screen.getByRole("button", { name: /Jun 1, 2026/ }).click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  await userEvent.keyboard("{Escape}");
  await waitForClosed();
});

test("DateRangePicker keeps open for a new start and closes after the new end", async () => {
  const onPick = vi.fn();
  const screen = await render(<ControlledRangePicker onPick={onPick} />);
  await screen
    .getByRole("button", { name: /Jun 10, 2026.*Jun 20, 2026/ })
    .click();
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  await userEvent.click(dayButton(5));
  await expect.poll(() => onPick.mock.calls.length).toBe(1);
  const openRange = onPick.mock.calls[0]![0] as DateRange;
  expect(openRange.from?.getDate()).toBe(5);
  expect(openRange.to).toBeUndefined();
  expect(
    document.querySelector('[data-slot="date-range-picker-content"]'),
  ).not.toBeNull();

  await userEvent.click(dayButton(15));
  await expect.poll(() => onPick.mock.calls.length).toBe(2);
  const completedRange = onPick.mock.calls[1]![0] as DateRange;
  expect(completedRange.from?.getDate()).toBe(5);
  expect(completedRange.to?.getDate()).toBe(15);
  await waitForClosed();
});

/* ── The popup surface, measured on the compiled CSS ─────────────────────────────────────────── */

/* DS-17 — the inline tier, clearable, renderValue */

test("DS-17: clearable shows a sibling clear control that reports undefined and returns focus to the trigger", async () => {
  function Clearable() {
    const [date, setDate] = React.useState<Date | undefined>(
      new Date(2026, 8, 27),
    );
    return (
      <DatePicker
        aria-label="Due"
        clearable
        value={date}
        onValueChange={setDate}
        locale="en-US"
      />
    );
  }
  const screen = await render(<Clearable />);
  const trigger = screen.getByRole("button", { name: "Due" });
  const clear = screen.getByRole("button", { name: "Clear date" });
  // Never nested: the clear control is not inside the trigger.
  expect(trigger.element().contains(clear.element())).toBe(false);
  await clear.click();
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAttribute("data-empty", "");
  expect(
    screen.container.querySelector('[data-slot="date-picker-clear"]'),
  ).toBeNull();
});

/* ------------------------------------------------------------------------------------------------
 * DateTimePicker
 * ----------------------------------------------------------------------------------------------*/

const KOLKATA = "Asia/Kolkata";
/** 3 November 2026, 09:00 in Kolkata. */
const NOV_3_9AM = new Date("2026-11-03T03:30:00Z");

/** A DateTimePicker that holds its own value, reporting each change. */
function HeldDateTime({
  initial,
  onValueChange,
  ...props
}: Omit<DateTimePickerProps, "value"> & { initial?: Date }) {
  const [value, setValue] = React.useState<Date | undefined>(initial);
  return (
    <DateTimePicker
      aria-label="Due"
      timeZone={KOLKATA}
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
    />
  );
}

const timeField = () =>
  document.querySelector<HTMLInputElement>(
    '[data-slot="date-time-picker-time"] input',
  )!;
const timeOption = (text: string) =>
  Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-slot="date-time-picker-times"] [data-slot="toggle-group-item"]',
    ),
  ).find((el) => el.textContent?.trim() === text)!;
const openDateTime = async (screen: { getByRole: typeof page.getByRole }) => {
  await screen.getByRole("button", { name: "Due" }).click();
  await expect
    .poll(() => document.querySelector("button[data-day]"))
    .not.toBeNull();
};
const kolkata = (date: Date) => zonedParts(date.toISOString(), KOLKATA);

test("DateTimePicker: one trigger shows the date and time on the zone's clock", async () => {
  const screen = await render(
    <DateTimePicker aria-label="Due" timeZone={KOLKATA} value={NOV_3_9AM} />,
  );
  const trigger = screen.getByRole("button", { name: "Due" });
  await expect.element(trigger).toHaveTextContent("Nov 3, 2026, 9:00 AM");
  const el = trigger.element() as HTMLElement;
  expect(el.dataset.slot).toBe("date-time-picker-trigger");
  expect(el.dataset.size).toBe("default");
  expect(el.dataset.variant).toBe("outline");
  expect(el.hasAttribute("data-empty")).toBe(false);
});

test("DateTimePicker: a day keeps the popup open for the time; a time closes it", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HeldDateTime initial={NOV_3_9AM} onValueChange={onValueChange} />,
  );
  await openDateTime(screen);
  await userEvent.click(dayButton(20));
  const moved = onValueChange.mock.calls.at(-1)?.[0] as Date;
  expect(kolkata(moved)).toEqual({ day: "2026-11-20", time: "09:00" });
  // Still open: the time is next.
  expect(
    document.querySelector('[data-slot="date-time-picker-content"]'),
  ).not.toBeNull();
  await userEvent.click(timeOption("2:30 PM"));
  const timed = onValueChange.mock.calls.at(-1)?.[0] as Date;
  expect(kolkata(timed)).toEqual({ day: "2026-11-20", time: "14:30" });
  await expect
    .poll(() =>
      document.querySelector('[data-slot="date-time-picker-content"]'),
    )
    .toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Due" }))
    .toHaveTextContent("Nov 20, 2026, 2:30 PM");
});

test("DateTimePicker: a day picked on its own takes defaultTime", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HeldDateTime defaultTime="10:30" onValueChange={onValueChange} />,
  );
  await openDateTime(screen);
  await userEvent.click(dayButton(15));
  expect(kolkata(onValueChange.mock.calls.at(-1)?.[0] as Date).time).toBe(
    "10:30",
  );
});

test.each([
  ["930", "09:30"],
  ["9:30 pm", "21:30"],
  ["9:3", "09:30"],
  ["21:05", "21:05"],
  ["12am", "00:00"],
])(
  "DateTimePicker: typing %s and pressing Enter sets %s and closes",
  async (typed, expected) => {
    const onValueChange = vi.fn();
    const screen = await render(
      <HeldDateTime initial={NOV_3_9AM} onValueChange={onValueChange} />,
    );
    await openDateTime(screen);
    await userEvent.fill(timeField(), typed);
    await userEvent.keyboard("{Enter}");
    const next = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(kolkata(next)).toEqual({ day: "2026-11-03", time: expected });
    await expect
      .poll(() =>
        document.querySelector('[data-slot="date-time-picker-content"]'),
      )
      .toBeNull();
  },
);

test("DateTimePicker: a typed time that is not one is invalid and changes nothing; Escape drops it", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HeldDateTime initial={NOV_3_9AM} onValueChange={onValueChange} />,
  );
  await openDateTime(screen);
  await userEvent.fill(timeField(), "soon");
  expect(timeField().getAttribute("aria-invalid")).toBe("true");
  await userEvent.keyboard("{Enter}");
  expect(onValueChange).not.toHaveBeenCalled();
  await userEvent.fill(timeField(), "11");
  await userEvent.keyboard("{Escape}");
  // The first Escape drops the text; the popup stays.
  expect(timeField().value).toBe("9:00 AM");
  expect(
    document.querySelector('[data-slot="date-time-picker-content"]'),
  ).not.toBeNull();
  expect(onValueChange).not.toHaveBeenCalled();
});

test("DateTimePicker: a time picked before any day lands on today", async () => {
  const onValueChange = vi.fn();
  const screen = await render(<HeldDateTime onValueChange={onValueChange} />);
  await openDateTime(screen);
  await userEvent.click(timeOption("9:00 AM"));
  const next = onValueChange.mock.calls.at(-1)?.[0] as Date;
  expect(kolkata(next)).toEqual({
    day: zonedParts(new Date().toISOString(), KOLKATA).day,
    time: "09:00",
  });
});

test("DateTimePicker: a wall time the zone skips moves past the gap", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HeldDateTime
      timeZone="America/New_York"
      initial={new Date("2026-03-08T06:00:00Z")}
      onValueChange={onValueChange}
    />,
  );
  await openDateTime(screen);
  await userEvent.fill(timeField(), "2:30");
  await userEvent.keyboard("{Enter}");
  const moved = onValueChange.mock.calls.at(-1)?.[0] as Date;
  expect(zonedParts(moved.toISOString(), "America/New_York").time).toBe(
    "03:30",
  );
});

test("DateTimePicker: the reader's zone comes from TimeZoneProvider", async () => {
  const screen = await render(
    <TimeZoneProvider timeZone="America/New_York">
      <DateTimePicker aria-label="Due" value={NOV_3_9AM} />
    </TimeZoneProvider>,
  );
  // 03:30Z is 10:30 PM on the 2nd in New York.
  await expect
    .element(screen.getByRole("button", { name: "Due" }))
    .toHaveTextContent("Nov 2, 2026, 10:30 PM");
});

test("DateTimePicker: clearable reports undefined; sm ghost and disabled reflect on the trigger", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HeldDateTime
      clearable
      initial={NOV_3_9AM}
      onValueChange={onValueChange}
    />,
  );
  await screen.getByRole("button", { name: "Clear date and time" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(undefined);

  await screen.rerender(
    <DateTimePicker
      aria-label="Due"
      size="sm"
      variant="ghost"
      disabled
      aria-invalid
      value={NOV_3_9AM}
      timeZone={KOLKATA}
    />,
  );
  const trigger = screen
    .getByRole("button", { name: "Due" })
    .element() as HTMLElement;
  expect(trigger.dataset.size).toBe("sm");
  expect(trigger.dataset.variant).toBe("ghost");
  expect(trigger.hasAttribute("data-disabled")).toBe(true);
  expect(trigger.getAttribute("aria-invalid")).toBe("true");
});

