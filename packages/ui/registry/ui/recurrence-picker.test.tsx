import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import "../../test/stacking.css";
import { Button } from "./button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import {
  RecurrencePicker,
  type RecurrencePickerProps,
  type RecurrencePickerView,
  type RecurrencePreset,
  type RecurrenceValue,
} from "./recurrence-picker";

const NEVER = { kind: "never" } as const;

const PRESETS: RecurrencePreset[] = [
  {
    id: "daily",
    label: "Every day",
    value: { freq: "daily", interval: 1, ends: NEVER },
  },
  {
    id: "weekdays",
    label: "Every weekday (Mon–Fri)",
    value: {
      freq: "weekly",
      interval: 1,
      weekdays: ["MO", "TU", "WE", "TH", "FR"],
      ends: NEVER,
    },
  },
  {
    id: "weekly",
    label: "Every week on Monday",
    value: { freq: "weekly", interval: 1, weekdays: ["MO"], ends: NEVER },
  },
  {
    id: "monthly",
    label: "Every month on the 10th",
    value: {
      freq: "monthly",
      interval: 1,
      month: { kind: "day", day: 10 },
      ends: NEVER,
    },
  },
  {
    id: "monthly-nth",
    label: "Every month on the second Monday",
    value: {
      freq: "monthly",
      interval: 1,
      month: { kind: "weekday", ordinal: 2, weekday: "MO" },
      ends: NEVER,
    },
  },
  {
    id: "yearly",
    label: "Every year on 10 Nov",
    value: { freq: "yearly", interval: 1, ends: NEVER },
  },
];

/** A controlled picker that records every change and view request. */
function Harness({
  initial,
  initialView,
  onChange,
  onViewChange,
  ...props
}: Omit<RecurrencePickerProps, "value" | "onChange"> & {
  initial: RecurrenceValue | null;
  initialView?: RecurrencePickerView;
  onChange?: (value: RecurrenceValue | null) => void;
}) {
  const [value, setValue] = React.useState(initial);
  const [view, setView] = React.useState<RecurrencePickerView | undefined>(
    initialView,
  );
  return (
    <RecurrencePicker
      noneLabel="Doesn't repeat"
      presets={PRESETS}
      {...props}
      value={value}
      view={view}
      onViewChange={(next) => {
        setView(next);
        onViewChange?.(next);
      }}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

const radio = (name: string) => page.getByRole("radio", { name });

/** The unit select's face. */
const unitText = () =>
  document.querySelector(
    "[data-slot=recurrence-picker-unit] [data-slot=select-value]",
  )?.textContent;

/** Let popups finish closing, so the contrast check reads settled colours. */
const settle = () =>
  Promise.all(
    document
      .getAnimations()
      // The skeleton's pulse never finishes.
      .filter(
        (a) =>
          a.playState === "running" &&
          a.effect?.getTiming().iterations !== Infinity,
      )
      .map((a) => a.finished.catch(() => undefined)),
  );

test("presets: a radio group; the matching preset is checked and choosing one sends its rule", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      // Weekday order doesn't matter: this is the Mon–Fri preset.
      initial={{
        freq: "weekly",
        interval: 1,
        weekdays: ["FR", "MO", "TU", "WE", "TH"],
        ends: NEVER,
      }}
      onChange={onChange}
    />,
  );
  await expect
    .element(page.getByRole("radiogroup", { name: "Repeat" }))
    .toBeInTheDocument();
  expect(page.getByRole("radio").elements()).toHaveLength(8);
  await expect
    .element(radio("Every weekday (Mon–Fri)"))
    .toHaveAttribute("aria-checked", "true");

  await radio("Every week on Monday").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 1,
    weekdays: ["MO"],
    ends: { kind: "never" },
  });
  await expect
    .element(radio("Every week on Monday"))
    .toHaveAttribute("aria-checked", "true");

  await radio("Doesn't repeat").click();
  expect(onChange).toHaveBeenLastCalledWith(null);
  await expect
    .element(radio("Doesn't repeat"))
    .toHaveAttribute("aria-checked", "true");
});

test("Custom… asks for the custom editor, starts a rule from the host's weekday and focuses the interval", async () => {
  const onChange = vi.fn();
  const onViewChange = vi.fn();
  await render(
    <Harness initial={null} onChange={onChange} onViewChange={onViewChange} />,
  );
  await radio("Custom…").click();
  expect(onViewChange).toHaveBeenCalledWith("custom");
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 1,
    weekdays: ["MO"],
    ends: { kind: "never" },
  });
  const interval = page.getByRole("textbox", { name: "Every" });
  await expect.element(interval).toHaveFocus();
  expect(
    document
      .querySelector("[data-slot=recurrence-picker]")
      ?.getAttribute("data-view"),
  ).toBe("custom");
  await expect
    .element(page.getByRole("button", { name: "Monday" }))
    .toHaveAttribute("aria-pressed", "true");
});

test("Custom…, already checked, still opens the editor; keeps the rule", async () => {
  const onChange = vi.fn();
  const onViewChange = vi.fn();
  await render(
    <Harness
      initial={{ freq: "daily", interval: 3, ends: NEVER }}
      onChange={onChange}
      onViewChange={onViewChange}
    />,
  );
  await radio("Custom…").click();
  expect(onViewChange).toHaveBeenCalledWith("custom");
  expect(onChange).not.toHaveBeenCalled();
  await expect
    .element(page.getByRole("textbox", { name: "Every" }))
    .toHaveValue("3");
});

test("custom weekly: weekday buttons named in full, sorted, never empty; interval and unit", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{ freq: "weekly", interval: 2, weekdays: ["TH"], ends: NEVER }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  const group = page.getByRole("group", { name: "On" });
  await expect.element(group).toBeInTheDocument();
  expect(
    group
      .getByRole("button")
      .elements()
      .map((b) => b.getAttribute("aria-label")),
  ).toEqual([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]);
  await page.getByRole("button", { name: "Monday" }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 2,
    weekdays: ["MO", "TH"],
    ends: { kind: "never" },
  });
  await page.getByRole("button", { name: "Monday" }).click();
  onChange.mockClear();
  // The last day stays: a weekly rule keeps at least one.
  await page.getByRole("button", { name: "Thursday" }).click();
  expect(onChange).not.toHaveBeenCalled();
  await expect
    .element(page.getByRole("button", { name: "Thursday" }))
    .toHaveAttribute("aria-pressed", "true");

  expect(unitText()).toBe("weeks");
  await page.getByRole("textbox", { name: "Every" }).click();
  await userEvent.keyboard("{ArrowUp}");
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 3,
    weekdays: ["TH"],
    ends: { kind: "never" },
  });
});

test("custom monthly: the unit seeds the host's day; day, nth weekday and last day; the month-end hint", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{ freq: "weekly", interval: 1, weekdays: ["MO"], ends: NEVER }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  await page.getByRole("combobox", { name: "Unit" }).click();
  await page.getByRole("option", { name: "month" }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "day", day: 10 },
    ends: { kind: "never" },
  });
  await expect
    .element(page.getByRole("radiogroup", { name: "On" }))
    .toBeInTheDocument();
  await expect.element(radio("day")).toHaveAttribute("aria-checked", "true");

  await radio("the second Monday").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "weekday", ordinal: 2, weekday: "MO" },
    ends: { kind: "never" },
  });
  await page.getByRole("combobox", { name: "Week of the month" }).click();
  await page.getByRole("option", { name: "last" }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "weekday", ordinal: -1, weekday: "MO" },
    ends: { kind: "never" },
  });
  await page.getByRole("combobox", { name: "Day of the week" }).click();
  await page.getByRole("option", { name: "Friday" }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "weekday", ordinal: -1, weekday: "FR" },
    ends: { kind: "never" },
  });
  await expect
    .element(radio("the last Friday"))
    .toHaveAttribute("aria-checked", "true");

  await radio("the last day").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "last_day" },
    ends: { kind: "never" },
  });

  // Editing the day selects "day"; 29–31 explain the short months.
  const day = page.getByRole("textbox", { name: "Day of the month" });
  await day.fill("31");
  await day.element().blur();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "monthly",
    interval: 1,
    month: { kind: "day", day: 31 },
    ends: { kind: "never" },
  });
  await expect
    .element(page.getByText("Months without a 31st use their last day"))
    .toBeInTheDocument();
  const hint = document.getElementById(
    day.element().getAttribute("aria-describedby")!,
  );
  expect(hint?.textContent).toBe("Months without a 31st use their last day");
  await settle();
});

test("Ends: never, after n times (editing the count selects it), on a day", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{
        freq: "daily",
        interval: 1,
        ends: { kind: "on", date: "2027-03-31" },
      }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  await expect
    .element(page.getByRole("radiogroup", { name: "Ends" }))
    .toBeInTheDocument();
  await expect.element(radio("On")).toHaveAttribute("aria-checked", "true");
  await expect
    .element(page.getByRole("button", { name: "Mar 31, 2027" }))
    .toBeInTheDocument();

  await radio("After 10 times").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "after", count: 10 },
  });
  await radio("Never").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "never" },
  });
  // The day picked before comes back.
  await radio("On").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "on", date: "2027-03-31" },
  });
  const count = page.getByRole("textbox", { name: "Number of times" });
  await count.fill("4");
  await count.element().blur();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "after", count: 4 },
  });
  await expect
    .element(radio("After 4 times"))
    .toHaveAttribute("aria-checked", "true");
});

test("Ends › On with no day yet opens the calendar and changes nothing until a day is picked", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{ freq: "daily", interval: 1, ends: NEVER }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  await radio("On").click();
  await expect.element(page.getByRole("dialog")).toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
  await expect.element(radio("Never")).toHaveAttribute("aria-checked", "true");
  await expect
    .element(page.getByRole("button", { name: "Pick a date" }))
    .toBeInTheDocument();
});

test("showTime: a time row; a preset keeps the time and presets match whatever the time", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{
        freq: "daily",
        interval: 1,
        ends: NEVER,
        time: "09:00",
      }}
      showTime
      hourCycle={24}
      onChange={onChange}
    />,
  );
  await expect
    .element(radio("Every day"))
    .toHaveAttribute("aria-checked", "true");
  const time = page.getByRole("spinbutton", { name: "Time" });
  await expect.element(time).toHaveValue("09:00");
  await radio("Every week on Monday").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 1,
    weekdays: ["MO"],
    ends: { kind: "never" },
    time: "09:00",
  });
  await time.click();
  await userEvent.keyboard("{ArrowUp}");
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 1,
    weekdays: ["MO"],
    ends: { kind: "never" },
    time: "09:15",
  });
});

test("the arrow keys stay in a field inside a choice: they never pick another choice", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{
        freq: "monthly",
        interval: 1,
        month: { kind: "day", day: 15 },
        ends: { kind: "after", count: 17 },
      }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  const day = page.getByRole("textbox", { name: "Day of the month" });
  const caretAt = (field: typeof day, position: number) => {
    const input = field.element() as HTMLInputElement;
    input.focus();
    input.setSelectionRange(position, position);
  };
  caretAt(day, 2);
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(day).toHaveFocus();
  caretAt(day, 0);
  await userEvent.keyboard("{ArrowLeft}");
  await expect.element(day).toHaveFocus();
  const count = page.getByRole("textbox", { name: "Number of times" });
  caretAt(count, 2);
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(count).toHaveFocus();
  const ordinal = page.getByRole("combobox", { name: "Week of the month" });
  (ordinal.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(ordinal).toHaveFocus();
  const date = page.getByRole("button", { name: "Pick a date" });
  (date.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(date).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
});

test("arrowing onto Custom… only focuses it: browsing changes nothing, Space opens the editor", async () => {
  const onChange = vi.fn();
  const onViewChange = vi.fn();
  await render(
    <Harness initial={null} onChange={onChange} onViewChange={onViewChange} />,
  );
  (radio("Doesn't repeat").element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowUp}");
  await expect.element(radio("Custom…")).toHaveFocus();
  expect(onViewChange).not.toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
  await expect
    .element(radio("Doesn't repeat"))
    .toHaveAttribute("aria-checked", "true");
  await userEvent.keyboard(" ");
  expect(onViewChange).toHaveBeenCalledWith("custom");
  await expect
    .element(page.getByRole("textbox", { name: "Every" }))
    .toHaveFocus();
});

test("Ends: arrowing past On with no day doesn't open the calendar; Space does", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{ freq: "daily", interval: 1, ends: NEVER }}
      initialView="custom"
      onChange={onChange}
    />,
  );
  (radio("Never").element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(radio("On")).toHaveFocus();
  expect(page.getByRole("dialog").elements()).toHaveLength(0);
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard(" ");
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  (radio("On").element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "after", count: 10 },
  });
});

test("picking the end day already shown selects On and closes; the calendar starts on weekStartsOn", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={{
        freq: "daily",
        interval: 1,
        ends: { kind: "on", date: "2027-03-17" },
      }}
      initialView="custom"
      weekStartsOn={0}
      onChange={onChange}
    />,
  );
  await radio("Never").click();
  await page.getByRole("button", { name: "Mar 17, 2027" }).click();
  await expect.element(page.getByRole("dialog")).toBeVisible();
  const grid = page.getByRole("grid");
  await expect.element(grid).toBeInTheDocument();
  expect(
    grid.element().querySelector("thead th")?.getAttribute("aria-label"),
  ).toBe("Sunday");
  await page.getByRole("button", { name: /March 17th, 2027/ }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "daily",
    interval: 1,
    ends: { kind: "on", date: "2027-03-17" },
  });
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

test("with no weekly preset a new rule falls on the week's first day, never on none", async () => {
  const onChange = vi.fn();
  await render(
    <Harness
      initial={null}
      presets={PRESETS.slice(0, 1)}
      weekStartsOn={0}
      onChange={onChange}
    />,
  );
  await radio("Custom…").click();
  expect(onChange).toHaveBeenLastCalledWith({
    freq: "weekly",
    interval: 1,
    weekdays: ["SU"],
    ends: { kind: "never" },
  });
  await expect
    .element(page.getByRole("button", { name: "Sunday" }))
    .toHaveAttribute("aria-pressed", "true");
});

test("in a popover, focus starts on the selected preset", async () => {
  function RepeatPopover() {
    const [value, setValue] = React.useState<RecurrenceValue | null>(
      PRESETS[2]!.value,
    );
    return (
      <Popover>
        <PopoverTrigger render={<Button variant="outline">Repeat</Button>} />
        <PopoverContent aria-labelledby="repeat-title">
          <PopoverHeader>
            <PopoverTitle id="repeat-title">Repeat</PopoverTitle>
          </PopoverHeader>
          <RecurrencePicker
            value={value}
            onChange={setValue}
            noneLabel="Doesn't repeat"
            presets={PRESETS}
          />
        </PopoverContent>
      </Popover>
    );
  }
  await render(<RepeatPopover />);
  await page.getByRole("button", { name: "Repeat" }).click();
  await expect
    .element(page.getByRole("dialog", { name: "Repeat" }))
    .toBeVisible();
  await expect.element(radio("Every week on Monday")).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(radio("Every month on the 10th"))
    .toHaveAttribute("aria-checked", "true");
});
