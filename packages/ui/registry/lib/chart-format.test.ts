import { expect, test } from "vitest";
import { chartChange, formatUsd } from "./chart-format";

test("money reads in whole cents, under a cent as < $0.01; a change below the display precision is no change", () => {
  expect(formatUsd(0)).toBe("$0.00");
  expect(formatUsd(-0)).toBe("$0.00");
  expect(formatUsd(1_005_000)).toBe("$1.01");
  expect(formatUsd(1_234_500_000)).toBe("$1,234.50");
  expect(formatUsd(50_000)).toBe("$0.05");
  expect(formatUsd(10_000)).toBe("$0.01");
  // Under a cent is still a charge, and never a fraction of a cent or a cent it isn't.
  expect(formatUsd(9_999.6)).toBe("< $0.01");
  expect(formatUsd(4_200)).toBe("< $0.01");
  expect(formatUsd(100)).toBe("< $0.01");
  expect(formatUsd(0.015)).toBe("< $0.01");
  expect(formatUsd(-0.015)).toBe("> -$0.01");
  expect(formatUsd(-4_200)).toBe("> -$0.01");
  expect(formatUsd(-50_000)).toBe("-$0.05");
  expect(formatUsd(1_200_000_000, { compact: true })).toBe("$1.2K");
  expect(formatUsd(1_200_000, { compact: true })).toBe("$1.20");
  // A change below the display precision is no change, in every unit: neutral, no arrow.
  const none = { direction: "flat", tone: "neutral", text: "No change" };
  expect(chartChange(100, 0, "usd", "down")).toMatchObject(none);
  expect(chartChange(100, 200, "usd", "down")).toMatchObject(none);
  expect(chartChange(5_180_000_000, 5_180_000_100, "bytes")).toMatchObject(
    none,
  );
  expect(chartChange(12.001, 12, "number")).toMatchObject(none);
  expect(chartChange(0.12341, 0.1234, "percent")).toMatchObject(none);
  expect(chartChange(5, 5, "number")).toMatchObject(none);
  expect(chartChange(1_210_000, 0, "usd", "down")).toMatchObject({
    direction: "up",
    tone: "negative",
    text: "↑ $1.21",
  });
  expect(chartChange(31, 22, "number").text).toBe("↑ 9");
});
