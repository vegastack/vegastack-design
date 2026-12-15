import { expect, test } from "vitest";
import { formatUsd } from "./chart-format";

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
