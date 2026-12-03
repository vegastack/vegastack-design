import { expect, test } from "vitest";
import {
  chartChange,
  formatBytes,
  formatChartDate,
  formatChartValue,
  formatPercent,
  formatUsd,
  percentOf,
} from "./chart-format";

test("money keeps its precision: whole cents half up, sub-cent kept, never $0.00 for a charge", () => {
  expect(formatUsd(0)).toBe("$0.00");
  expect(formatUsd(1_005_000)).toBe("$1.01");
  expect(formatUsd(1_234_500_000)).toBe("$1,234.50");
  expect(formatUsd(50_000)).toBe("$0.05");
  expect(formatUsd(4_200)).toBe("$0.0042");
  expect(formatUsd(100)).toBe("$0.0001");
  expect(formatUsd(3)).toBe("<$0.0001");
  // Below one micro-dollar is still a charge: only an exact zero reads $0.00.
  expect(formatUsd(0.015)).toBe("<$0.0001");
  expect(formatUsd(0.4)).toBe("<$0.0001");
  expect(formatUsd(0.5)).toBe("<$0.0001");
  expect(formatUsd(-0.015)).toBe(">-$0.0001");
  expect(formatUsd(-0)).toBe("$0.00");
  expect(formatUsd(-4_200)).toBe("-$0.0042");
  expect(formatUsd(1_200_000_000, { compact: true })).toBe("$1.2K");
  expect(formatUsd(1_200_000, { compact: true })).toBe("$1.20");
});

test("a percentage is rounded once and never claims 0% or 100% falsely", () => {
  expect(percentOf(1, 4)).toBe(0.25);
  expect(percentOf(3, 0)).toBeNull();
  expect(formatPercent(0.256)).toBe("26%");
  expect(formatPercent(0.042)).toBe("4.2%");
  expect(formatPercent(0)).toBe("0%");
  expect(formatPercent(1)).toBe("100%");
  expect(formatPercent(0.0000_4)).toBe("0.004%");
  expect(formatPercent(0.9996)).toBe("99.96%");
});

test("bytes use binary units with three significant figures", () => {
  expect(formatBytes(512)).toBe("512 B");
  expect(formatBytes(469 * 1024 ** 2)).toBe("469 MB");
  expect(formatBytes(4.82 * 1024 ** 3)).toBe("4.82 GB");
  expect(formatBytes(1023.9 * 1024)).toBe("1 MB");
});

test("calendar days never shift, and follow the workspace's date order", () => {
  expect(formatChartDate("2026-12-02", "date:day")).toBe("Dec 2");
  const dmy = { dateFormat: { dateStyle: "dmy", hourCycle: "h23" } } as const;
  expect(formatChartDate("2026-12-02", "date:day", dmy)).toBe("2 Dec");
  expect(
    formatChartDate("2027-01-19", "date:day", { ...dmy, long: true }),
  ).toBe("Tue 19 Jan");
  expect(
    formatChartDate("2026-11-30", "date:week", { ...dmy, long: true }),
  ).toBe("Week of 30 Nov");
  expect(formatChartDate("2026-12-01", "date:month", { long: true })).toBe(
    "December 2026",
  );
});

test("no value reads as a dash, never zero; changes are in the values' own unit", () => {
  expect(formatChartValue(null, "usd")).toBe("—");
  expect(formatChartValue(90, "duration")).toBe("1m 30s");
  expect(chartChange(31, 22, "number")).toEqual({
    direction: "up",
    tone: "positive",
    text: "↑ 9",
  });
  expect(chartChange(5_000_000, 6_200_000, "usd", "down")).toEqual({
    direction: "down",
    tone: "positive",
    text: "↓ $1.20",
  });
  expect(chartChange(0.5, 0.42, "percent").text).toBe("↑ 8 pts");
  expect(chartChange(3, 3, "number").text).toBe("–");
  expect(chartChange(3, null, "number").text).toBe("");
});

test("percentages round half up on the decimal written, and keep precision at the ends", () => {
  expect(formatPercent(percentOf(11, 2000)!)).toBe("0.6%");
  expect(formatPercent(0.995)).toBe("99.5%");
  expect(formatPercent(0.004, { compact: true })).toBe("0.4%");
  expect(formatPercent(0.9999999)).toBe(">99.999%");
  expect(formatPercent(-0.0000001)).toBe(">-0.001%");
  expect(formatPercent(-0.25)).toBe("-25%");
  expect(chartChange(0.6, 0.5995, "percent").text).toBe("↑ 0.1 pts");
});

test("bytes round once to three significant figures", () => {
  expect(formatBytes(1_024_000)).toBe("0.977 MB");
  expect(formatBytes(1024)).toBe("1 KB");
});

test("dates: impossible days stay as written, early years stay themselves, weeks start Monday", () => {
  expect(formatChartDate("2026-02-30", "date:day")).toBe("2026-02-30");
  expect(formatChartDate("2026-02-03x", "date:day")).toBe("2026-02-03x");
  expect(formatChartDate("0099-01-01", "date:month", { long: true })).toBe(
    "January 99",
  );
  expect(formatChartDate("2027-01-03", "date:week", { long: true })).toBe(
    "Week of Dec 28",
  );
  expect(formatChartDate("2026-12-02T09:30:00Z", "date:day")).toBe("Dec 2");
});

test("a percentage change is rounded once from the exact difference", () => {
  expect(chartChange(0.61, 0.599500001, "percent").text).toBe("↑ 1 pts");
  expect(chartChange(0.61, 0.5995, "percent").text).toBe("↑ 1.1 pts");
  expect(chartChange(0.61, 0.599499999, "percent").text).toBe("↑ 1.1 pts");
  expect(chartChange(0.1, 1e-7, "percent").text).toBe("↑ 10 pts");
});
