import { expect, test } from "vitest";
import { chartChange, formatUsd } from "./chart-format";

test("money reads in whole cents half up, under a cent as < $0.01, never $0.00 for a charge", () => {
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
  // A change takes the same rule.
  expect(chartChange(200, 100, "usd", "down").text).toBe("↑ < $0.01");
  expect(chartChange(100, 200, "usd", "down").text).toBe("↓ < $0.01");
});
