import { expect, test } from "vitest";
import {
  clampRange,
  formatRange,
  previousPeriod,
  rangeDays,
  resolvePreset,
  todayIn,
} from "./analytics-range";

test("presets resolve to whole calendar days ending today", () => {
  const today = "2027-03-15";
  expect(resolvePreset("last-7-days", today)).toEqual({
    from: "2027-03-09",
    to: today,
  });
  expect(rangeDays(resolvePreset("last-30-days", today).from, today)).toBe(30);
  expect(resolvePreset("this-month", today)).toEqual({
    from: "2027-03-01",
    to: today,
  });
  expect(resolvePreset("last-month", today)).toEqual({
    from: "2027-02-01",
    to: "2027-02-28",
  });
  expect(resolvePreset("last-month", "2027-01-10")).toEqual({
    from: "2026-12-01",
    to: "2026-12-31",
  });
  expect(resolvePreset("this-quarter", "2027-05-20")).toEqual({
    from: "2027-04-01",
    to: "2027-05-20",
  });
  expect(resolvePreset("year-to-date", today)).toEqual({
    from: "2027-01-01",
    to: today,
  });
});

test("the previous period has the same length and ends the day before", () => {
  expect(previousPeriod({ from: "2027-03-01", to: "2027-03-31" })).toEqual({
    from: "2027-01-29",
    to: "2027-02-28",
  });
});

test("a custom range stays within the last 365 days and never passes today", () => {
  const today = "2027-03-15";
  expect(clampRange({ from: "2025-01-01", to: "2027-04-01" }, today)).toEqual({
    from: "2026-03-16",
    to: today,
  });
  expect(clampRange({ from: "2027-03-10", to: "2027-03-01" }, today)).toEqual({
    from: "2027-03-01",
    to: "2027-03-10",
  });
  expect(
    clampRange({ from: "2020-01-01", to: "2020-02-01" }, today),
  ).toBeNull();
});

test("today is the workspace's day; labels say the preset or the days", () => {
  const instant = Date.UTC(2027, 2, 15, 20, 0);
  expect(todayIn("Asia/Kolkata", instant)).toBe("2027-03-16");
  expect(todayIn("America/New_York", instant)).toBe("2027-03-15");
  expect(formatRange({ preset: "last-30-days", from: "x", to: "y" })).toBe(
    "Last 30 days",
  );
  expect(
    formatRange({ preset: "custom", from: "2027-01-01", to: "2027-01-31" }),
  ).toBe("Jan 1 – Jan 31");
});

test("no preset spans more than 365 days, leap years included", () => {
  expect(resolvePreset("year-to-date", "2028-12-31")).toEqual({
    from: "2028-01-02",
    to: "2028-12-31",
  });
  expect(rangeDays("2028-01-02", "2028-12-31")).toBe(365);
});
